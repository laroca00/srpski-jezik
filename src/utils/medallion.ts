import type { UnitState } from '@/types/lesson';

/**
 * Ders yolunda madalyon kutlaması (Aralık kuyruğu B3): bir ünitenin tekrar
 * dersi (kilim madalyonu) ilk kez bitince öğrenci yola döndüğünde madalyon bir
 * kez "açılır" ve liste bir sonraki üniteye kayar. Gösterilen son ünite
 * settings tablosunda (`MEDALLION_SETTING_KEY`) saklanır; yeni tablo yok.
 *
 * Kural yalnızca bir adımlık ilerlemeyi kutlar:
 * - Anahtar hiç yoksa (ilk açılış ya da güncellemeden önce ilerlemiş öğrenci)
 *   bugünkü durum taban olarak yazılır, kutlama yok: eski üniteler topluca
 *   kutlanmasın.
 * - En son biten madalyon kayıtlı olandan tam bir ünite ilerideyse kutlanır.
 * - Birden fazla ünite birden bittiyse (seviye testi `completeLessonsThroughUnit`
 *   ile atlattı) kutlama yok, yalnızca kayıt ilerler.
 * - Geri gittiyse (ilerleme sıfırlandı) kayıt geri çekilir ki yeniden bitince
 *   kutlansın.
 */
export const MEDALLION_SETTING_KEY = 'path.medallionShown';

/** Hiç madalyon bitmemişken saklanan değer (anahtar yokluğundan ayrı). */
export const NO_MEDALLION = '';

export interface MedallionDecision {
  /** Şimdi açılacak madalyonun ünitesi; yoksa null. */
  celebrateUnitId: string | null;
  /** Ayara yazılacak yeni değer; değişiklik yoksa null (yazma gerekmez). */
  store: string | null;
}

function reviewDone(state: Pick<UnitState, 'lessons'>): boolean {
  return state.lessons.some((item) => item.lesson.kind === 'review' && item.isCompleted);
}

/** Tekrar dersi bitmiş en büyük sıralı ünite; hiç yoksa null. */
export function latestMedallionUnit(units: readonly Pick<UnitState, 'unit' | 'lessons'>[]): Pick<UnitState, 'unit'> | null {
  let latest: Pick<UnitState, 'unit'> | null = null;
  for (const state of units) {
    if (reviewDone(state) && (latest === null || state.unit.order > latest.unit.order)) latest = state;
  }
  return latest;
}

/**
 * Yola dönüşte ne yapılacağı. `stored`: ayardaki değer (anahtar yoksa null,
 * `NO_MEDALLION` ya da bir ünite kimliği).
 */
export function medallionDecision(units: readonly Pick<UnitState, 'unit' | 'lessons'>[], stored: string | null): MedallionDecision {
  const latest = latestMedallionUnit(units);
  const latestValue = latest ? latest.unit.id : NO_MEDALLION;
  if (stored === latestValue) return { celebrateUnitId: null, store: null };

  const storedOrder =
    stored === NO_MEDALLION ? 0 : stored === null ? null : (units.find((state) => state.unit.id === stored)?.unit.order ?? null);
  // Taban yok (anahtar yok ya da kayıtlı ünite artık yok): sessizce yaz.
  if (storedOrder === null || latest === null) return { celebrateUnitId: null, store: latestValue };

  // Kayıt ile en son madalyon arasındaki üniteler: hepsi madalyonlu mu, tek adım mı?
  const between = units.filter((state) => state.unit.order > storedOrder && state.unit.order <= latest.unit.order);
  const oneStep = between.length === 1;
  return { celebrateUnitId: oneStep ? latest.unit.id : null, store: latestValue };
}

/** Kutlanan üniteden sonra kaydırılacak ünitenin listedeki yeri; son üniteyse null. */
export function nextUnitIndexAfter(units: readonly Pick<UnitState, 'unit'>[], unitId: string): number | null {
  const index = units.findIndex((state) => state.unit.id === unitId);
  if (index < 0 || index + 1 >= units.length) return null;
  return index + 1;
}
