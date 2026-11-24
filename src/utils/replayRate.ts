/**
 * Aynı sesi ikinci kez dinleyen öğrenci büyük ihtimalle ilkinde kaçırmıştır: tekrarlar
 * yavaş çalar. Ayrı "yavaş" düğmesi yerine dokunuşun kendisi uyarlanır (kelime kartı,
 * dinleme sorusu, dikte). Devam ettirme (duraklatıp sürdürme) yeni dinleme sayılmaz.
 */
export const SLOW_REPLAY_FACTOR = 0.75;
export const SLOW_REPLAY_MIN = 0.6;

export function replayRate(baseRate: number, previousStarts: number): number {
  if (previousStarts <= 0) return baseRate;
  return Math.max(SLOW_REPLAY_MIN, baseRate * SLOW_REPLAY_FACTOR);
}
