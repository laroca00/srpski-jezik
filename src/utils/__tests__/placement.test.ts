import { UNITS } from '@data/lessonData';
import {
  bandQuestionSources,
  placementProgress,
  placementStartUnitId,
  placementUnitId,
  PLACEMENT_BANDS,
  PLACEMENT_QUESTIONS_PER_BAND,
} from '@utils/placement';

const T = true;
const F = false;
const TEN_BANDS = Array.from({ length: 10 }, () => 2);

describe('seviye testi — ilerleme', () => {
  // Elle hesaplandı: on kuşak × 2 soru; ikinci yanlışta durur, ikinci yanlışın kuşağı geçilmez.
  const table: [string, boolean[], { done: boolean; nextBand: number | null; passedBands: number; wrong: number; answered: number }][] = [
    ['hiç cevap yok', [], { done: false, nextBand: 0, passedBands: 0, wrong: 0, answered: 0 }],
    ['ilk kuşağın yarısı', [T], { done: false, nextBand: 0, passedBands: 0, wrong: 0, answered: 1 }],
    ['ilk kuşak bitti', [T, T], { done: false, nextBand: 1, passedBands: 1, wrong: 0, answered: 2 }],
    ['tek yanlış durdurmaz', [F], { done: false, nextBand: 0, passedBands: 0, wrong: 1, answered: 1 }],
    ['iki yanlışla hemen biter', [F, F], { done: true, nextBand: null, passedBands: 0, wrong: 2, answered: 2 }],
    ['ilk kuşakta bir yanlış, kuşak yine geçilir', [F, T], { done: false, nextBand: 1, passedBands: 1, wrong: 1, answered: 2 }],
    ['üçüncü kuşakta ikinci yanlış', [T, T, F, T, T, F], { done: true, nextBand: null, passedBands: 2, wrong: 2, answered: 6 }],
    ['ikinci yanlış üçüncü kuşağın ilk sorusu', [T, T, T, F, F], { done: true, nextBand: null, passedBands: 2, wrong: 2, answered: 5 }],
    ['durduktan sonraki cevaplar sayılmaz', [F, F, T, T, T, T], { done: true, nextBand: null, passedBands: 0, wrong: 2, answered: 2 }],
    ['yirmi doğru', Array.from({ length: 20 }, () => T), { done: true, nextBand: null, passedBands: 10, wrong: 0, answered: 20 }],
    ['son soruda tek yanlış', [...Array.from({ length: 19 }, () => T), F], { done: true, nextBand: null, passedBands: 10, wrong: 1, answered: 20 }],
    ['son soruda ikinci yanlış', [F, ...Array.from({ length: 18 }, () => T), F], { done: true, nextBand: null, passedBands: 9, wrong: 2, answered: 20 }],
    ['fazla cevap kesilir', Array.from({ length: 25 }, () => T), { done: true, nextBand: null, passedBands: 10, wrong: 0, answered: 20 }],
  ];
  it.each(table)('%s', (_label, answers, expected) => {
    expect(placementProgress(answers, TEN_BANDS)).toEqual(expected);
  });

  it('kuşak boyları farklı olabilir', () => {
    expect(placementProgress([T, T, T], [3, 1])).toMatchObject({ done: false, nextBand: 1, passedBands: 1 });
    expect(placementProgress([T, T], [3, 1])).toMatchObject({ done: false, nextBand: 0, passedBands: 0 });
    expect(placementProgress([T, T, T, T], [3, 1])).toMatchObject({ done: true, passedBands: 2 });
  });
});

describe('seviye testi — yerleştirme ünitesi', () => {
  it.each([
    [0, null],
    [1, 'u3'],
    [2, 'u6'],
    [3, 'u9'],
    [4, 'u11'],
    [5, 'u13'],
    [6, 'u17'],
    [7, 'u21'],
    [8, 'u27'],
    [9, 'u30'],
    [10, 'u32'],
    [11, 'u32'],
  ])('%i kuşak → %s', (passed, unitId) => {
    expect(placementUnitId(passed)).toBe(unitId);
  });
});

describe('seviye testi — kuşaklar müfredatla uyumlu', () => {
  it('kuşaklar u1-u32 arasını boşluksuz ve sırayla kaplar; rol yapma, çoğul ve u37-u65 üniteleri dışarıda', () => {
    const covered = PLACEMENT_BANDS.flatMap((band) => band.unitIds);
    const expected = UNITS.map((unit) => unit.id).filter((id) => !['u33', 'u34', 'u35', 'u36', 'u37', 'u38', 'u39', 'u40', 'u41', 'u42', 'u43', 'u44', 'u45', 'u46', 'u47', 'u48', 'u49', 'u50', 'u51', 'u52', 'u53', 'u54', 'u55', 'u56', 'u57', 'u58', 'u59', 'u60', 'u61', 'u62', 'u63', 'u64', 'u65'].includes(id));
    expect(covered).toEqual(expected);
  });

  it('her kuşağın dilbilgisi listesi, o kuşaktaki dilbilgisi dersleriyle aynı', () => {
    for (const band of PLACEMENT_BANDS) {
      const routes = UNITS.filter((unit) => band.unitIds.includes(unit.id))
        .flatMap((unit) => unit.lessons)
        .flatMap((lesson) => (lesson.grammarRoute ? [lesson.grammarRoute] : []));
      expect(band.grammar).toEqual(routes);
    }
  });

  it('her kuşaktan iki soru çıkar, toplam 20', () => {
    let total = 0;
    for (const band of PLACEMENT_BANDS) {
      const hasVocabulary = UNITS.filter((unit) => band.unitIds.includes(unit.id)).some((unit) =>
        unit.lessons.some((lesson) => lesson.kind === 'vocabulary' && lesson.wordIds.length > 0),
      );
      const sources = bandQuestionSources(band, hasVocabulary);
      expect(sources).toHaveLength(PLACEMENT_QUESTIONS_PER_BAND);
      total += sources.length;
    }
    expect(total).toBe(20);
  });

  it('kaynak seçimi', () => {
    expect(bandQuestionSources({ unitIds: ['x'], grammar: ['Dative'] }, true)).toEqual(['vocabulary', 'grammar']);
    expect(bandQuestionSources({ unitIds: ['x'], grammar: [] }, true)).toEqual(['vocabulary', 'vocabulary']);
    expect(bandQuestionSources({ unitIds: ['x'], grammar: ['Dative'] }, false)).toEqual(['grammar', 'grammar']);
    expect(bandQuestionSources({ unitIds: ['x'], grammar: [] }, false)).toEqual([]);
  });
});

describe('seviye testi — sonuç ekranındaki başlangıç ünitesi', () => {
  const ids = UNITS.map((unit) => unit.id);

  it('yerleştirme yoksa ilk üniteden başlanır', () => {
    expect(placementStartUnitId(null, ids)).toBe('u1');
  });

  it('yerleştirilen ünitenin bir sonrası', () => {
    expect(placementStartUnitId('u3', ids)).toBe('u4');
    expect(placementStartUnitId('u11', ids)).toBe('u12');
    // Bütün test geçilince rol yapma ünitesi kalır.
    expect(placementStartUnitId('u32', ids)).toBe('u33');
  });

  it('son ünite ya da bilinmeyen ünite: başlangıç yok', () => {
    expect(placementStartUnitId('u65', ids)).toBeNull();
    expect(placementStartUnitId('u999', ids)).toBeNull();
    expect(placementStartUnitId(null, [])).toBeNull();
  });
});
