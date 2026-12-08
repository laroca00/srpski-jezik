import type { LessonState, UnitState } from '@/types/lesson';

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

/** Madalyon kutlamasının settings anahtarı: son kutlanan ünitenin kimliği ("" = henüz yok). */
export const MEDALLION_SETTING_KEY = 'path.medallionCelebrated';

export interface MedallionDecision {
  /** Madalyonu açılacak ünite; yoksa null. */
  celebrate: string | null;
  /** settings'e yazılacak değer; null = yazma. */
  store: string | null;
}

/**
 * Madalyon kutlaması (Aralık kuyruğu B3): ünitenin tekrar dersi İLK kez
 * bitince yola dönüşte madalyon bir kez açılır. Saklanan değer son kutlanan
 * ünite; tekrar dersi bitmiş en ileri ünite ondan ilerideyse kutlanır.
 *
 * Anahtar hiç yoksa (güncellemeden önce kurulmuş uygulama, ya da yolun ilk
 * açılışı) kutlama YOK, yalnızca bugünkü durum yazılır: eski kullanıcı
 * aylar önce bitirdiği ünite için kutlama görmesin. Yeni kullanıcıda ilk
 * açılışta hiçbir tekrar bitmemiştir, "" yazılır, 1. ünitenin tekrarı kutlanır.
 */
export function medallionCelebration(units: readonly UnitState[], stored: string | null): MedallionDecision {
  let latest = -1;
  units.forEach((state, index) => {
    if (state.lessons.some((item) => item.lesson.kind === 'review' && item.isCompleted)) latest = index;
  });
  const latestId = latest >= 0 ? units[latest].unit.id : '';
  if (stored === null) return { celebrate: null, store: latestId };
  const storedIndex = stored === '' ? -1 : units.findIndex((state) => state.unit.id === stored);
  if (latest > storedIndex) return { celebrate: latestId, store: latestId };
  return { celebrate: null, store: null };
}
