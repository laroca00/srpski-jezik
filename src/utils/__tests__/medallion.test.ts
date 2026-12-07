import { UNITS } from '@data/lessonData';
import { MEDALLION_SETTING_KEY, NO_MEDALLION, latestMedallionUnit, medallionDecision, nextUnitIndexAfter } from '@utils/medallion';
import type { UnitState } from '@/types/lesson';

/**
 * Madalyon kutlaması (Aralık kuyruğu B3). Tablo elle: "öğrenci kaç ünitenin
 * tekrar dersini bitirdi, ayarda ne yazıyor" → "ne açılmalı, ne yazılmalı".
 * Beklenen değerler kuralın kendisinden değil, kuyruktaki tariften yazıldı.
 */

// Gerçek müfredatın ilk beş ünitesi; her birinde tekrar dersi var.
const FIRST = UNITS.slice(0, 5);

/** İlk `reviewsDone` ünitenin bütün dersleri bitmiş, sonrakiler bitmemiş. */
function progress(reviewsDone: number): Pick<UnitState, 'unit' | 'lessons'>[] {
  return FIRST.map((unit, index) => ({
    unit,
    lessons: unit.lessons.map((lesson) => ({ lesson, isCompleted: index < reviewsDone, isLocked: false, level: index < reviewsDone ? 1 : 0 })),
  }));
}

describe('madalyon kutlaması: kural tablosu', () => {
  it('müfredat varsayımı: ilk beş ünitenin her birinde tekrar dersi var ve sıraları 1-5', () => {
    expect(FIRST.map((unit) => unit.order)).toEqual([1, 2, 3, 4, 5]);
    for (const unit of FIRST) expect(unit.lessons.some((lesson) => lesson.kind === 'review')).toBe(true);
  });

  const id = (order: number) => FIRST[order - 1].id;

  // (biten madalyon sayısı, ayardaki değer) → (açılacak ünite, yazılacak değer)
  const TABLE: [string, number, () => string | null, () => string | null, () => string | null][] = [
    ['ilk açılış, hiç ders yok: taban yazılır', 0, () => null, () => null, () => NO_MEDALLION],
    ['güncellemeden önce üç ünite bitmiş: kutlama yok, taban', 3, () => null, () => null, () => id(3)],
    ['güncellemeden önce tek ünite bitmiş: yine kutlama yok, taban', 1, () => null, () => null, () => id(1)],
    ['yeni öğrenci ilk madalyonu bitirdi', 1, () => NO_MEDALLION, () => id(1), () => id(1)],
    ['ikinci ünite bitti', 2, () => id(1), () => id(2), () => id(2)],
    ['dördüncü ünite bitti', 4, () => id(3), () => id(4), () => id(4)],
    ['değişiklik yok: hiçbir şey yazılmaz', 2, () => id(2), () => null, () => null],
    ['hiç ders yok ve taban yazılmış', 0, () => NO_MEDALLION, () => null, () => null],
    ['seviye testi üç üniteyi atlattı: kutlama yok', 3, () => NO_MEDALLION, () => null, () => id(3)],
    ['seviye testi iki üniteyi atlattı: kutlama yok', 4, () => id(2), () => null, () => id(4)],
    ['ilerleme sıfırlandı: kayıt geri çekilir', 0, () => id(3), () => null, () => NO_MEDALLION],
    ['ilerleme geri gitti: kayıt geri çekilir, kutlama yok', 1, () => id(4), () => null, () => id(1)],
    ['kayıtlı ünite artık yok: taban', 2, () => 'u_silinmis', () => null, () => id(2)],
  ];

  it.each(TABLE)('%s', (_name, done, stored, celebrate, store) => {
    expect(medallionDecision(progress(done), stored())).toEqual({ celebrateUnitId: celebrate(), store: store() });
  });

  it('kutlanan madalyon bir kez açılır: yazılan değerle ikinci dönüşte kutlama yok', () => {
    const units = progress(2);
    const first = medallionDecision(units, FIRST[0].id);
    expect(first.celebrateUnitId).toBe(FIRST[1].id);
    expect(medallionDecision(units, first.store)).toEqual({ celebrateUnitId: null, store: null });
  });

  it('madalyonu yalnızca tekrar dersi açar; ünitenin öbür dersleri yetmez', () => {
    const units = progress(1).map((state, index) =>
      index === 1 ? { ...state, lessons: state.lessons.map((item) => ({ ...item, isCompleted: item.lesson.kind !== 'review' })) } : state,
    );
    expect(medallionDecision(units, FIRST[0].id)).toEqual({ celebrateUnitId: null, store: null });
    expect(latestMedallionUnit(units)?.unit.id).toBe(FIRST[0].id);
  });

  it('ayar anahtarı sabit (değişirse herkes yeniden taban alır)', () => {
    expect(MEDALLION_SETTING_KEY).toBe('path.medallionShown');
  });
});

describe('kutlamadan sonra kaydırılacak ünite', () => {
  const units = progress(0);
  it.each([
    [0, 1],
    [3, 4],
  ])('%i. sıradaki üniteden sonra %i', (from, expected) => {
    expect(nextUnitIndexAfter(units, FIRST[from].id)).toBe(expected);
  });
  it('son ünitede ve bilinmeyen ünitede kaydırma yok', () => {
    expect(nextUnitIndexAfter(units, FIRST[4].id)).toBeNull();
    expect(nextUnitIndexAfter(units, 'u_yok')).toBeNull();
  });
});
