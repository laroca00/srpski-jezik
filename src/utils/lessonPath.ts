/**
 * Ana sayfa ders yolunun penceresi: ünitede `max`'tan fazla ders varsa sıradaki
 * ders ortada kalacak şekilde ardışık bir dilim gösterilir; kenarda kesilen
 * taraf için `clippedStart` / `clippedEnd` "devamı var" işaretini açar.
 */
export interface PathWindow {
  start: number;
  /** Dahil değil. */
  end: number;
  clippedStart: boolean;
  clippedEnd: boolean;
}

export function lessonPathWindow(total: number, current: number, max = 5): PathWindow {
  if (total <= 0 || max <= 0) return { start: 0, end: 0, clippedStart: false, clippedEnd: false };
  if (total <= max) return { start: 0, end: total, clippedStart: false, clippedEnd: false };
  const safeCurrent = Math.min(Math.max(current, 0), total - 1);
  const start = Math.min(Math.max(safeCurrent - Math.floor(max / 2), 0), total - max);
  const end = start + max;
  return { start, end, clippedStart: start > 0, clippedEnd: end < total };
}
