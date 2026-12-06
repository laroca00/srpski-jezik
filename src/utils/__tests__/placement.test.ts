import { UNITS } from '@data/lessonData';
import {
  bandQuestionSources,
  placementProgress,
  placementStartUnitId,
  placementUnitId,
  PLACEMENT_BANDS,
  PLACEMENT_MAX_QUESTIONS,
  PLACEMENT_QUESTIONS_PER_BAND,
} from '@utils/placement';
import { tr } from '@/i18n/tr';
import { en } from '@/i18n/en';

const T = true;
const F = false;
const FOURTEEN_BANDS = Array.from({ length: 14 }, () => 2);

describe('seviye testi — ilerleme', () => {
  // Elle hesaplandı: on dört kuşak × 2 soru; ikinci yanlışta durur, ikinci yanlışın kuşağı geçilmez.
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
    ['yirmi doğru: eski sınır artık bitiş değil', Array.from({ length: 20 }, () => T), { done: false, nextBand: 10, passedBands: 10, wrong: 0, answered: 20 }],
    ['yirmi sekiz doğru', Array.from({ length: 28 }, () => T), { done: true, nextBand: null, passedBands: 14, wrong: 0, answered: 28 }],
    ['son soruda tek yanlış', [...Array.from({ length: 27 }, () => T), F], { done: true, nextBand: null, passedBands: 14, wrong: 1, answered: 28 }],
    ['son soruda ikinci yanlış', [F, ...Array.from({ length: 26 }, () => T), F], { done: true, nextBand: null, passedBands: 13, wrong: 2, answered: 28 }],
    ['on birinci kuşakta (çoğul) ikinci yanlış', [F, ...Array.from({ length: 19 }, () => T), T, F], { done: true, nextBand: null, passedBands: 10, wrong: 2, answered: 22 }],
    ['fazla cevap kesilir', Array.from({ length: 35 }, () => T), { done: true, nextBand: null, passedBands: 14, wrong: 0, answered: 28 }],
  ];
  it.each(table)('%s', (_label, answers, expected) => {
    expect(placementProgress(answers, FOURTEEN_BANDS)).toEqual(expected);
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
    [11, 'u34'],
    [12, 'u35'],
    [13, 'u36'],
    [14, 'u43'],
    [15, 'u43'],
  ])('%i kuşak → %s', (passed, unitId) => {
    expect(placementUnitId(passed)).toBe(unitId);
  });
});

describe('seviye testi — kuşaklar müfredatla uyumlu', () => {
  it('kuşaklar u1-u43 arasını boşluksuz ve sırayla kaplar; u44 ve sonrası dışarıda', () => {
    const covered = PLACEMENT_BANDS.flatMap((band) => band.unitIds);
    const expected = Array.from({ length: 43 }, (_, index) => `u${index + 1}`);
    expect(covered).toEqual(expected);
    // Müfredatta da aynı sırayla, art arda.
    const ids = UNITS.map((unit) => unit.id);
    expect(ids.slice(0, 43)).toEqual(expected);
  });

  it('kuşak listesi elle: son dört kuşak (7 Aralık)', () => {
    expect(PLACEMENT_BANDS.slice(10)).toEqual([
      { unitIds: ['u33', 'u34'], grammar: ['Plural'] },
      { unitIds: ['u35'], grammar: ['PluralCases'] },
      { unitIds: ['u36'], grammar: ['AdjectivePlural'] },
      { unitIds: ['u37', 'u38', 'u39', 'u40', 'u41', 'u42', 'u43'], grammar: ['CaseAgreement'] },
    ]);
  });

  it('her kuşağın dilbilgisi listesi, o kuşaktaki dilbilgisi dersleriyle aynı', () => {
    for (const band of PLACEMENT_BANDS) {
      const routes = UNITS.filter((unit) => band.unitIds.includes(unit.id))
        .flatMap((unit) => unit.lessons)
        .flatMap((lesson) => (lesson.grammarRoute ? [lesson.grammarRoute] : []));
      expect(band.grammar).toEqual(routes);
    }
  });

  it('her kuşaktan iki soru çıkar, toplam 28 ve ekrandaki sayı bununla aynı', () => {
    let total = 0;
    for (const band of PLACEMENT_BANDS) {
      const hasVocabulary = UNITS.filter((unit) => band.unitIds.includes(unit.id)).some((unit) =>
        unit.lessons.some((lesson) => lesson.kind === 'vocabulary' && lesson.wordIds.length > 0),
      );
      const sources = bandQuestionSources(band, hasVocabulary);
      expect(sources).toHaveLength(PLACEMENT_QUESTIONS_PER_BAND);
      total += sources.length;
    }
    expect(total).toBe(28);
    expect(PLACEMENT_MAX_QUESTIONS).toBe(28);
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
    expect(placementStartUnitId('u32', ids)).toBe('u33');
    // Bütün test geçilince u44 (Kuhinja ve sonrası) kalır.
    expect(placementStartUnitId('u43', ids)).toBe('u44');
  });

  it('son ünite ya da bilinmeyen ünite: başlangıç yok', () => {
    expect(placementStartUnitId('u65', ids)).toBeNull();
    expect(placementStartUnitId('u999', ids)).toBeNull();
    expect(placementStartUnitId(null, [])).toBeNull();
  });
});

describe('seviye testi — giriş metni', () => {
  it('soru sayısı iki dilde de sayıdan gelir, sabit 20 kalmaz', () => {
    expect(tr.placement.introBody(PLACEMENT_MAX_QUESTIONS)).toContain('En fazla 28 soru');
    expect(en.placement.introBody(PLACEMENT_MAX_QUESTIONS)).toContain('At most 28 questions');
    expect(tr.placement.introBody(PLACEMENT_MAX_QUESTIONS)).not.toContain('20');
  });
});
