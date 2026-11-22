import { MAX_HEARTS } from './hearts';

/**
 * Sunucunun (supabase/migrations/*_hearts_usage.sql) her çağrıda döndüğü
 * anlık görüntü — saf, ağa dokunmaz. Zaman alanları SUNUCU saatidir; ekrana
 * giden geri sayım `toLocalTime` ile cihaz saatine çevrilir, böylece cihaz
 * saati yanlış olsa da "3 sa 12 dk" doğru görünür.
 */
export interface ServerSnapshot {
  hearts: number;
  /** Sunucu saatiyle bir sonraki dolum (epoch ms); can tamsa null. */
  nextRefillAt: number | null;
  /** Cevabın üretildiği sunucu anı (epoch ms). */
  serverNow: number;
  /** Cihazın sunucudaki "bugün"ü, YYYY-AA-GG. */
  day: string;
  lessons: number;
  speaking: number;
}

/** Çevrimdışıyken biriken, bağlantı gelince sunucuya iletilecek işlemler. */
export interface PendingOps {
  spends: number;
  lessons: number;
  speaking: number;
}

export const NO_PENDING: PendingOps = { spends: 0, lessons: 0, speaking: 0 };

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/** Sunucu zamanları epoch milisaniye tamsayı olarak gelir (ISO ayrıştırmaya güvenilmez). */
function parseTime(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** RPC cevabını doğrular; biçim bozuksa null (çağıran bunu "sunucuya ulaşılamadı" sayar). */
export function parseServerSnapshot(raw: unknown): ServerSnapshot | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const value = raw as Record<string, unknown>;
  const { hearts, lessons, speaking, day } = value;
  if (!isCount(hearts) || hearts > MAX_HEARTS || !isCount(lessons) || !isCount(speaking)) return null;
  if (typeof day !== 'string' || !DAY_PATTERN.test(day)) return null;
  const serverNow = parseTime(value.server_now);
  if (serverNow === null) return null;
  let nextRefillAt: number | null = null;
  if (value.next_refill_at !== null) {
    nextRefillAt = parseTime(value.next_refill_at);
    if (nextRefillAt === null) return null;
  }
  // Can tam değilken dolum anı olmak zorunda (sunucu kuralı); yoksa cevap tutarsız.
  if ((hearts < MAX_HEARTS) !== (nextRefillAt !== null)) return null;
  return { hearts, nextRefillAt, serverNow, day, lessons, speaking };
}

/**
 * Sunucu saatindeki bir anı cihaz saatine çevirir: cevap `localReceivedAt`'te
 * alındıysa aradaki fark sunucu ile cihaz arasındaki kaymadır.
 */
export function toLocalTime(serverTime: number, snapshot: Pick<ServerSnapshot, 'serverNow'>, localReceivedAt: number): number {
  return localReceivedAt + (serverTime - snapshot.serverNow);
}

/**
 * Bekleyen işlemleri son bilinen görüntüye uygular — çevrimdışıyken ekranın
 * gösterdiği değer. Can 0'ın altına inmez; dolum hesaplanmaz (saat güvenilmez).
 */
export function applyPending(snapshot: ServerSnapshot, pending: PendingOps): ServerSnapshot {
  const hearts = Math.max(0, snapshot.hearts - pending.spends);
  const nextRefillAt =
    hearts >= MAX_HEARTS ? null : (snapshot.nextRefillAt ?? snapshot.serverNow + 4 * 60 * 60 * 1000);
  return {
    ...snapshot,
    hearts,
    nextRefillAt,
    lessons: snapshot.lessons + pending.lessons,
    speaking: snapshot.speaking + pending.speaking,
  };
}

export function parsePendingOps(raw: string | null): PendingOps {
  if (!raw) return NO_PENDING;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return NO_PENDING;
    const { spends, lessons, speaking } = value as Record<string, unknown>;
    return {
      spends: isCount(spends) ? spends : 0,
      lessons: isCount(lessons) ? lessons : 0,
      speaking: isCount(speaking) ? speaking : 0,
    };
  } catch {
    return NO_PENDING;
  }
}

export function hasPending(pending: PendingOps): boolean {
  return pending.spends > 0 || pending.lessons > 0 || pending.speaking > 0;
}

/** Cihaz kimliğini sunucuya ham göndermemek için: SHA-512 özetinin ilk 32 baytı, hex. */
export function deviceKeyFromDigest(platform: string, digest: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < 32 && i < digest.length; i++) {
    hex += digest[i].toString(16).padStart(2, '0');
  }
  return `${platform}:${hex}`;
}
