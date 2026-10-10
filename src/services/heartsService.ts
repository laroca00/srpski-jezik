import { getSetting, saveSetting } from './settingsService';
import { fullHearts, gainHearts, loseHeart, resolveHearts, type HeartsState, type ResolvedHearts } from '@utils/hearts';

const KEY_HEARTS = 'hearts.count';
const KEY_ANCHOR = 'hearts.anchor';

/**
 * Canlar settings tablosunda iki anahtar olarak durur — ayrı tablo açmaya
 * değmeyen skaler durum. Kural `utils/hearts.ts`'te; burası oku-uygula-yaz.
 * Kayıt yoksa (ilk açılış, "Verileri Sıfırla") kullanıcı tam canla başlar.
 */
async function readState(now: number): Promise<HeartsState> {
  const [hearts, anchor] = await Promise.all([getSetting(KEY_HEARTS), getSetting(KEY_ANCHOR)]);
  if (hearts === null || anchor === null) return fullHearts(now);
  return { hearts: Number(hearts), anchor: Number(anchor) };
}

async function writeState(state: HeartsState): Promise<void> {
  await saveSetting(KEY_HEARTS, String(state.hearts));
  await saveSetting(KEY_ANCHOR, String(state.anchor));
}

export async function getHearts(now: number = Date.now()): Promise<ResolvedHearts> {
  const resolved = resolveHearts(await readState(now), now);
  await writeState(resolved.state);
  return resolved;
}

export async function spendHeart(now: number = Date.now()): Promise<ResolvedHearts> {
  const next = loseHeart(await readState(now), now);
  await writeState(next);
  return resolveHearts(next, now);
}

export async function addHearts(amount: number, now: number = Date.now()): Promise<ResolvedHearts> {
  const next = gainHearts(await readState(now), now, amount);
  await writeState(next);
  return resolveHearts(next, now);
}
