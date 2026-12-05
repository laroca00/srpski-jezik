import { UNITS } from '@data/lessonData';
import { medallionCelebration } from '@utils/lessonPath';
import type { UnitState } from '@/types/lesson';

/**
 * Madalyon kutlaması (Aralık B3). Ünite durumu elle kurulur: ilk N ünitenin
 * tekrar dersi bitmiş, gerisi bitmemiş.
 */
function unitsWithReviewsDone(doneIds: readonly string[]): UnitState[] {
  return UNITS.slice(0, 6).map((unit) => ({
    unit,
    lessons: unit.lessons.map((lesson) => ({ lesson, isCompleted: doneIds.includes(unit.id), isLocked: false, level: 0 })),
    completedCount: 0,
    totalCount: unit.lessons.length,
    ratio: 0,
    isLocked: false,
  }));
}

describe('madalyon kutlaması', () => {
  // Elle: (tekrarı bitmiş üniteler, saklanan) → karar.
  it.each([
    ['anahtar yok, hiçbir ünite bitmemiş: kutlama yok, "" yazılır', [], null, { celebrate: null, store: '' }],
    ['anahtar yok, eski kullanıcı u1-u3 bitirmiş: kutlama yok, u3 yazılır', ['u1', 'u2', 'u3'], null, { celebrate: null, store: 'u3' }],
    ['yeni kullanıcı u1 tekrarını bitirdi', ['u1'], '', { celebrate: 'u1', store: 'u1' }],
    ['u1 kutlanmış, değişiklik yok: yazma da yok', ['u1'], 'u1', { celebrate: null, store: null }],
    ['u1 kutlanmış, u2 bitti', ['u1', 'u2'], 'u1', { celebrate: 'u2', store: 'u2' }],
    ['u3 kutlanmış, u2 yeniden yapıldı: kutlama yok', ['u1', 'u2', 'u3'], 'u3', { celebrate: null, store: null }],
    ['seviye testi u1-u4 açtı, u1 kutlanmıştı: yalnız en ileri (u4) kutlanır', ['u1', 'u2', 'u3', 'u4'], 'u1', { celebrate: 'u4', store: 'u4' }],
    ['hiçbir ünite bitmemiş, "" saklı: kutlama yok', [], '', { celebrate: null, store: null }],
  ] as const)('%s', (_label, done, stored, expected) => {
    expect(medallionCelebration(unitsWithReviewsDone(done), stored)).toEqual(expected);
  });

  it('yalnızca tekrar dersi sayılır: kelime dersleri bitmiş ama tekrar bitmemiş ünite kutlanmaz', () => {
    const units = unitsWithReviewsDone([]).map((state) =>
      state.unit.id === 'u2'
        ? { ...state, lessons: state.lessons.map((item) => ({ ...item, isCompleted: item.lesson.kind !== 'review' })) }
        : state,
    );
    expect(medallionCelebration(units, '')).toEqual({ celebrate: null, store: null });
  });
});
