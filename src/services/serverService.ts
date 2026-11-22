import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import * as Application from 'expo-application';
import Storage from 'expo-sqlite/kv-store';
import nacl from 'tweetnacl';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SERVER_TIMEOUT_MS, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/config/server';
import {
  applyPending,
  deviceKeyFromDigest,
  parsePendingOps,
  parseServerSnapshot,
  toLocalTime,
  type PendingOps,
  type ServerSnapshot,
} from '@utils/serverSnapshot';
import { getSetting, saveSetting } from './settingsService';

/**
 * Sunucu durumu (bkz. docs/dev/server.md, aşama 1): canlar ve günlük ücretsiz
 * sayaçlar sunucuda, saat sunucunun. Her RPC aynı anlık görüntüyü döner; son
 * görüntü settings'e önbelleklenir ki çevrimdışı ekran bir sayı gösterebilsin.
 *
 * Çevrimdışı oturum ortasında harcanan can / biten ders kaybolmaz: bekleyen
 * işlem olarak yazılır, bir sonraki başarılı çağrıdan önce sunucuya iletilir.
 * Yeni oturum ise çevrimdışı başlamaz (useSessionPrerequisites), bu yüzden
 * bekleyen işlemler hile yolu değil.
 */

const KEY_CACHE = 'server.snapshot';
const KEY_PENDING = 'server.pending';
const KEY_DEVICE_FALLBACK = 'server.deviceFallback';

export class ServerUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Sunucuya ulaşılamadı');
    this.name = 'ServerUnavailableError';
    if (cause !== undefined) this.cause = cause;
  }
}

/** Ekranın kullandığı biçim: zamanlar CİHAZ saatine çevrilmiş. */
export interface ServerView {
  hearts: number;
  nextRefillAt: number | null;
  day: string;
  lessons: number;
  speaking: number;
  /** false: sunucuya ulaşılamadı, değerler son bilinen görüntü + bekleyen işlemler. */
  online: boolean;
}

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { storage: Storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    });
  }
  return client;
}

function withTimeout<T>(promise: PromiseLike<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new ServerUnavailableError('timeout')), SERVER_TIMEOUT_MS);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

let sessionPromise: Promise<void> | null = null;

/** Kayıt ekranı yok: oturum yoksa sessizce anonim hesap açılır. */
async function ensureSession(): Promise<void> {
  const supabase = getClient();
  const { data } = await withTimeout(supabase.auth.getSession());
  if (data.session) return;
  const { error } = await withTimeout(supabase.auth.signInAnonymously());
  if (error) throw new ServerUnavailableError(error);
}

function session(): Promise<void> {
  if (!sessionPromise) {
    sessionPromise = ensureSession().catch((error: unknown) => {
      sessionPromise = null;
      throw error instanceof ServerUnavailableError ? error : new ServerUnavailableError(error);
    });
  }
  return sessionPromise;
}

let deviceKeyPromise: Promise<string> | null = null;

async function readRawDeviceId(): Promise<{ platform: string; id: string }> {
  try {
    if (Platform.OS === 'android') {
      const id = Application.getAndroidId();
      if (id) return { platform: 'android', id };
    } else if (Platform.OS === 'ios') {
      const id = await Application.getIosIdForVendorAsync();
      if (id) return { platform: 'ios', id };
    }
  } catch (error) {
    console.warn('[serverService] Cihaz kimliği okunamadı:', error);
  }
  // Kimlik yoksa (web, hata) kurulum başına rastgele; sıfırlamada değişir.
  let fallback = await getSetting(KEY_DEVICE_FALLBACK);
  if (!fallback) {
    const bytes = nacl.randomBytes(16);
    fallback = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    await saveSetting(KEY_DEVICE_FALLBACK, fallback);
  }
  return { platform: 'local', id: fallback };
}

function deviceKey(): Promise<string> {
  if (!deviceKeyPromise) {
    deviceKeyPromise = readRawDeviceId().then(({ platform, id }) =>
      deviceKeyFromDigest(platform, nacl.hash(new TextEncoder().encode(`fica:${id}`))),
    );
  }
  return deviceKeyPromise;
}

async function rpc(name: string, args: Record<string, unknown>): Promise<ServerSnapshot> {
  await session();
  const device = await deviceKey();
  let result: { data: unknown; error: unknown };
  try {
    result = await withTimeout(getClient().rpc(name, { p_device: device, ...args }));
  } catch (error) {
    throw error instanceof ServerUnavailableError ? error : new ServerUnavailableError(error);
  }
  if (result.error) throw new ServerUnavailableError(result.error);
  const snapshot = parseServerSnapshot(result.data);
  if (!snapshot) throw new ServerUnavailableError('bad_snapshot');
  return snapshot;
}

async function readPending(): Promise<PendingOps> {
  return parsePendingOps(await getSetting(KEY_PENDING));
}

async function writePending(pending: PendingOps): Promise<void> {
  await saveSetting(KEY_PENDING, JSON.stringify(pending));
}

/** Bekleyen işlemleri tek tek iletir; her başarılı adım hemen düşülür (yarıda kesilirse tekrar sayılmaz). */
async function flushPending(): Promise<ServerSnapshot | null> {
  let pending = await readPending();
  let last: ServerSnapshot | null = null;
  while (pending.spends > 0) {
    last = await rpc('fica_spend_heart', {});
    pending = { ...pending, spends: pending.spends - 1 };
    await writePending(pending);
  }
  while (pending.lessons > 0) {
    last = await rpc('fica_record_lesson', {});
    pending = { ...pending, lessons: pending.lessons - 1 };
    await writePending(pending);
  }
  if (pending.speaking > 0) {
    last = await rpc('fica_record_speaking', { p_count: Math.min(pending.speaking, 50) });
    pending = { ...pending, speaking: Math.max(0, pending.speaking - 50) };
    await writePending(pending);
  }
  return last;
}

function toView(snapshot: ServerSnapshot, receivedAt: number, online: boolean): ServerView {
  return {
    hearts: snapshot.hearts,
    nextRefillAt: snapshot.nextRefillAt === null ? null : toLocalTime(snapshot.nextRefillAt, snapshot, receivedAt),
    day: snapshot.day,
    lessons: snapshot.lessons,
    speaking: snapshot.speaking,
    online,
  };
}

interface CachedSnapshot {
  snapshot: ServerSnapshot;
  receivedAt: number;
}

async function readCache(): Promise<CachedSnapshot | null> {
  const raw = await getSetting(KEY_CACHE);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const { snapshot, receivedAt } = value as Record<string, unknown>;
    const parsed = snapshot && typeof snapshot === 'object' ? (snapshot as ServerSnapshot) : null;
    if (!parsed || typeof receivedAt !== 'number') return null;
    return { snapshot: parsed, receivedAt };
  } catch {
    return null;
  }
}

/** Hiç sunucu görüntüsü yokken (ilk açılış çevrimdışı) gösterilen değer: tam can, sıfır sayaç. */
function emptySnapshot(now: number): ServerSnapshot {
  const date = new Date(now);
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return { hearts: 5, nextRefillAt: null, serverNow: now, day, lessons: 0, speaking: 0 };
}

async function offlineView(): Promise<ServerView> {
  const now = Date.now();
  const cached = await readCache();
  const base = cached ?? { snapshot: emptySnapshot(now), receivedAt: now };
  return toView(applyPending(base.snapshot, await readPending()), base.receivedAt, false);
}

let timeZoneSent = false;

/**
 * Tek giriş noktası: önce bekleyenleri iletir, sonra istenen işlemi yapar.
 * Sunucuya ulaşılamazsa `ServerUnavailableError` atar; çağıran çevrimdışı
 * davranışı seçer (bkz. aşağıdaki dışa açık fonksiyonlar).
 */
let queue: Promise<unknown> = Promise.resolve();

function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function call(name: string, args: Record<string, unknown> = {}): Promise<ServerView> {
  return serialized(async () => {
    await flushPending();
    if (!timeZoneSent) {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (timeZone) await rpc('fica_set_time_zone', { p_time_zone: timeZone });
      timeZoneSent = true;
    }
    const snapshot = await rpc(name, args);
    const receivedAt = Date.now();
    await saveSetting(KEY_CACHE, JSON.stringify({ snapshot, receivedAt } satisfies CachedSnapshot));
    return toView(snapshot, receivedAt, true);
  });
}

async function callOrOffline(name: string, args: Record<string, unknown> = {}): Promise<ServerView> {
  try {
    return await call(name, args);
  } catch (error) {
    if (!(error instanceof ServerUnavailableError)) throw error;
    console.warn(`[serverService] ${name} çevrimdışı:`, error.cause ?? error.message);
    return offlineView();
  }
}

/** Bekleyen işlemi yazar ve çevrimdışı görünümü döner. */
async function queueOffline(change: Partial<PendingOps>): Promise<ServerView> {
  const pending = await readPending();
  await writePending({
    spends: pending.spends + (change.spends ?? 0),
    lessons: pending.lessons + (change.lessons ?? 0),
    speaking: pending.speaking + (change.speaking ?? 0),
  });
  return offlineView();
}

async function callOrQueue(name: string, args: Record<string, unknown>, change: Partial<PendingOps>): Promise<ServerView> {
  try {
    return await call(name, args);
  } catch (error) {
    if (!(error instanceof ServerUnavailableError)) throw error;
    return queueOffline(change);
  }
}

// ---------------------------------------------------------------------------
// Dışa açık işlemler
// ---------------------------------------------------------------------------

export function getServerState(): Promise<ServerView> {
  return callOrOffline('fica_state');
}

export function spendHeartOnServer(): Promise<ServerView> {
  return callOrQueue('fica_spend_heart', {}, { spends: 1 });
}

/** Ödül çevrimdışı kuyruğa alınmaz: can sunucu vermeden verilmiş sayılmaz. */
export function rewardHeartOnServer(reason: 'practice' | 'ad'): Promise<ServerView> {
  return callOrOffline('fica_reward_hearts', { p_reason: reason });
}

export function recordLessonOnServer(): Promise<ServerView> {
  return callOrQueue('fica_record_lesson', {}, { lessons: 1 });
}

export function recordSpeakingOnServer(count: number): Promise<ServerView> {
  if (count <= 0) return getServerState();
  return callOrQueue('fica_record_speaking', { p_count: Math.min(count, 50) }, { speaking: count });
}
