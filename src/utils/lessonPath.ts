import type { LessonState } from '@/types/lesson';

/**
 * Dersler yolunun (kilim yolu, 2 Aralık) saf kuralları: durakların zikzak
 * kayması ve durağın durumu. Ekran bunlardan okur; çizim kararı burada değil.
 */

/** Sekiz durakta bir tam dalga: merkezden sağa, merkeze, sola, merkeze. -1…1 arası, genişliğin oranı. */
const WAVE = [0, 0.5, 0.8, 0.5, 0, -0.5, -0.8, -0.5] as const;

/**
 * Ünitedeki sıraya göre yatay kayma oranı. Her ünite merkezden başlar ki şerit
 * altında yol hep ortadan çıksın; tek sayılı ünitelerde dalga ters döner, yol
 * sayfa boyunca aynı tarafa yığılmaz.
 */
export function pathOffset(indexInUnit: number, unitOrder: number): number {
  const value = WAVE[((indexInUnit % WAVE.length) + WAVE.length) % WAVE.length];
  return unitOrder % 2 === 0 ? -value : value;
}

/**
 * Fotoğraf yolun boş kaldığı tarafa konur: dalganın ilk yarısı sağa
 * kıvrılıyorsa fotoğraf solda.
 */
export function photoSide(unitOrder: number): 'left' | 'right' {
  return pathOffset(2, unitOrder) > 0 ? 'left' : 'right';
}

export type PathNodeState = 'done' | 'current' | 'open' | 'locked';

/** Sıradaki ders "current"; bitmiş "done"; açık ama sırada olmayan (tekrar edilebilir değil, atlanmış) "open"; geri kalanı kilitli. */
export function pathNodeState(state: LessonState, nextLessonId: string | undefined): PathNodeState {
  if (state.lesson.id === nextLessonId) return 'current';
  if (state.isCompleted) return 'done';
  if (state.isLocked) return 'locked';
  return 'open';
}
