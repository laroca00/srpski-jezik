import { UNITS } from '@data/lessonData';
import { generateUnitExam } from '@services/unitExamService';
import { UNIT_EXAM_UNITS, bestExamScores, hasUnitExam, taughtRoutesThrough, unitExamPassed, unitExamStatus, unitExamStop, unitExamWordIds } from '@utils/unitExam';
import type { QuizQuestion } from '@/types/quiz';

/**
 * Ünite sonu sınavı (Ö6). Doğruluk tabloları müfredattan elle yazıldı (hangi konunun
 * dersi hangi ünitede); taughtRoutesThrough'tan türetilmedi.
 */

// Konu → dersinin bulunduğu ünite (sırası).
const ROUTE_UNIT: Record<string, number> = {
  Alphabet: 1,
  Conjugation: 2,
  Gender: 4,
  Accusative: 5,
  PastTense: 6,
  Adjective: 9,
  Locative: 11,
  Genitive: 12,
  Instrumental: 13,
  Dative: 17,
  Vocative: 28,
  Future: 29,
  Pronouns: 30,
  Numbers: 31,
  Negation: 32,
  Plural: 34,
  PluralCases: 35,
  AdjectivePlural: 36,
  CaseAgreement: 43,
  Comparison: 76,
};

// Soru tipi → konusu (kelime tabanlı dilbilgisi tipleri).
const TYPE_ROUTE: Record<string, string> = {
  conjugation: 'Conjugation',
  past_tense: 'PastTense',
  gender: 'Gender',
  adjective: 'Adjective',
  accusative: 'Accusative',
  locative: 'Locative',
  genitive: 'Genitive',
  instrumental: 'Instrumental',
  dative: 'Dative',
  vocative: 'Vocative',
};

const VOCABULARY_TYPES = new Set(['multiple_choice', 'translate_choice', 'true_false', 'fill_blank', 'typing']);

const unitOrder = (unitId: string) => Number(unitId.slice(1));

describe('öğretilmiş konular', () => {
  it('elle tablo: birkaç ünite', () => {
    expect([...taughtRoutesThrough('u1')].sort()).toEqual(['Alphabet']);
    expect([...taughtRoutesThrough('u3')].sort()).toEqual(['Alphabet', 'Conjugation']);
    expect([...taughtRoutesThrough('u5')].sort()).toEqual(['Accusative', 'Alphabet', 'Conjugation', 'Gender']);
    expect([...taughtRoutesThrough('u10')].sort()).toEqual(['Accusative', 'Adjective', 'Alphabet', 'Conjugation', 'Gender', 'PastTense']);
    expect(taughtRoutesThrough('u17').has('Dative')).toBe(true);
    expect(taughtRoutesThrough('u16').has('Dative')).toBe(false);
    expect(taughtRoutesThrough('u47').size).toBe(19);
  });

  it('her ünitede tablo ile aynı', () => {
    for (const unit of UNITS) {
      const expected = Object.keys(ROUTE_UNIT).filter((route) => ROUTE_UNIT[route] <= unit.order).sort();
      expect([unit.id, ...[...taughtRoutesThrough(unit.id)].sort()]).toEqual([unit.id, ...expected]);
    }
  });
});

describe('ünite sınavı, her ünite × iki dil × 6 üretim', () => {
  const exams: { unitId: string; questions: QuizQuestion[] }[] = [];
  for (const unit of UNIT_EXAM_UNITS) {
    for (const language of ['tr', 'en'] as const) {
      for (let i = 0; i < 3; i++) {
        exams.push({ unitId: unit.id, questions: generateUnitExam(unit.id, language).flatMap((group) => group.questions) });
      }
    }
  }

  it('tekrar dersi olan her ünitede 15 soru', () => {
    expect(UNIT_EXAM_UNITS.length).toBeGreaterThan(30);
    expect(exams.filter((exam) => exam.questions.length !== 15).map((exam) => `${exam.unitId}: ${exam.questions.length}`)).toEqual([]);
  });

  it('bugün 76 ünitenin hepsinde tekrar dersi var; tekrarsız ünitede sınav yok', () => {
    expect(UNIT_EXAM_UNITS.length).toBe(76);
    const [first] = UNITS;
    expect(hasUnitExam({ ...first, lessons: first.lessons.filter((lesson) => lesson.kind !== 'review') })).toBe(false);
    expect(generateUnitExam('u999', 'tr')).toEqual([]);
  });

  it('dilbilgisi yalnız o üniteye kadar öğretilmiş konudan', () => {
    const leaks: string[] = [];
    for (const exam of exams) {
      for (const question of exam.questions) {
        const route = TYPE_ROUTE[question.type];
        if (!route) {
          if (!VOCABULARY_TYPES.has(question.type)) leaks.push(`${exam.unitId}: ${question.type}`);
          continue;
        }
        if (ROUTE_UNIT[route] > unitOrder(exam.unitId)) leaks.push(`${exam.unitId}: ${question.type}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it('sorular ünitenin kelimelerinden, her kelime bir kez', () => {
    for (const exam of exams) {
      const unit = UNITS.find((item) => item.id === exam.unitId);
      const ids = new Set(unit ? unitExamWordIds(unit) : []);
      expect(exam.questions.every((question) => ids.has(question.word.id))).toBe(true);
      const asked = exam.questions.map((question) => question.word.id);
      expect(asked.length - new Set(asked).size).toBe(0);
    }
  });

  it('en çok 6 dilbilgisi, konu başına en çok 2; hâlin adı söylenmez', () => {
    for (const exam of exams) {
      const grammar = exam.questions.filter((question) => TYPE_ROUTE[question.type]);
      expect(grammar.length).toBeLessThanOrEqual(6);
      const perType = new Map<string, number>();
      grammar.forEach((question) => perType.set(question.type, (perType.get(question.type) ?? 0) + 1));
      expect(Math.max(0, ...perType.values())).toBeLessThanOrEqual(2);
      for (const question of grammar) {
        if (['accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative'].includes(question.type)) expect(question.hideCase).toBe(true);
      }
    }
    // Geç ünitelerde dilbilgisi gerçekten soruluyor.
    const late = exams.filter((exam) => unitOrder(exam.unitId) >= 10);
    expect(late.filter((exam) => exam.questions.some((question) => TYPE_ROUTE[question.type])).length / late.length).toBeGreaterThan(0.8);
  });

  it('kolaydan zora: tanıma önde, yazma sonda; şıklar temiz', () => {
    for (const exam of exams) {
      expect(['multiple_choice', 'translate_choice']).toContain(exam.questions[0].type);
      const typingIndex = exam.questions.findIndex((question) => question.type === 'typing');
      if (typingIndex >= 0) expect(typingIndex).toBe(exam.questions.length - 1);
      for (const question of exam.questions) {
        if (question.type === 'typing') continue;
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(question.options).size).toBe(question.options.length);
        expect(question.options).toContain(question.correctAnswer);
      }
    }
  });
});

describe('geçme', () => {
  it('%80 eşiği', () => {
    expect(unitExamPassed(12, 15)).toBe(true);
    expect(unitExamPassed(11, 15)).toBe(false);
    expect(unitExamPassed(0, 0)).toBe(false);
  });
});

describe('sınav kartı durumu', () => {
  // Elle tablo: [tekrar dersi bitti mi, en iyi puan, beklenen durum].
  const TABLE: [boolean, { correct: number; total: number } | null, string][] = [
    [false, null, 'locked'],
    [true, null, 'open'],
    [true, { correct: 15, total: 15 }, 'passed'],
    [true, { correct: 12, total: 15 }, 'passed'],
    [true, { correct: 11, total: 15 }, 'retry'],
    [true, { correct: 0, total: 15 }, 'retry'],
    // Puan varsa tekrar dersi bilgisi önemsiz (sıfırlanmış ilerleme, eski kayıt).
    [false, { correct: 13, total: 15 }, 'passed'],
    [false, { correct: 3, total: 15 }, 'retry'],
    // Boş sınav puan sayılmaz.
    [true, { correct: 0, total: 0 }, 'open'],
    [false, { correct: 0, total: 0 }, 'locked'],
  ];
  it.each(TABLE)('tekrar bitti=%s, en iyi=%j → %s', (reviewCompleted, best, expected) => {
    expect(unitExamStatus(reviewCompleted, best)).toBe(expected);
  });
});

describe('en iyi puanlar', () => {
  it('kimlik başına en yüksek oran; boş sınav atlanır', () => {
    const best = bestExamScores([
      { id: 'u5', correct: 9, total: 15 },
      { id: 'u5', correct: 14, total: 15 },
      { id: 'u5', correct: 12, total: 15 },
      { id: 'u7', correct: 0, total: 0 },
      { id: 'u7', correct: 4, total: 15 },
      { id: 'u9', correct: 0, total: 0 },
    ]);
    expect(best.get('u5')).toEqual({ correct: 14, total: 15 });
    expect(best.get('u7')).toEqual({ correct: 4, total: 15 });
    expect(best.has('u9')).toBe(false);
    expect(best.size).toBe(2);
  });

  it('oran eşitse çok sorulu sonuç; oran sayıdan önce gelir', () => {
    expect(bestExamScores([{ id: 'u1', correct: 4, total: 5 }, { id: 'u1', correct: 12, total: 15 }]).get('u1')).toEqual({ correct: 12, total: 15 });
    expect(bestExamScores([{ id: 'u1', correct: 12, total: 15 }, { id: 'u1', correct: 4, total: 5 }]).get('u1')).toEqual({ correct: 12, total: 15 });
    expect(bestExamScores([{ id: 'u1', correct: 5, total: 5 }, { id: 'u1', correct: 14, total: 15 }]).get('u1')).toEqual({ correct: 5, total: 5 });
  });
});

describe('ders yolundaki sınav durağı', () => {
  const u5 = UNITS.find((unit) => unit.id === 'u5');
  const u33 = UNITS.find((unit) => unit.id === 'u33');
  if (!u5 || !u33) throw new Error('ünite yok');
  // u5'in tekrar dersi bitmiş mi: yalnızca o dersin durumu değişir.
  const stateOf = (unit: typeof u5, reviewDone: boolean) => ({
    unit,
    lessons: unit.lessons.map((lesson) => ({ lesson, isCompleted: lesson.kind === 'review' ? reviewDone : true, isLocked: false, level: 1 })),
    completedCount: 0,
    totalCount: unit.lessons.length,
    ratio: 0,
    isLocked: false,
  });

  // Elle: (tekrar bitti mi, en iyi sonuç) → durak.
  it.each([
    ['tekrar bitmedi, sınav yok: kilitli', false, null, { state: 'locked', bestPercent: null }],
    ['tekrar bitti, girilmedi: açık', true, null, { state: 'open', bestPercent: null }],
    ['12/15 = %80: geçti', true, { correct: 12, total: 15 }, { state: 'done', bestPercent: 80 }],
    ['11/15 = %73: açık, puan görünür', true, { correct: 11, total: 15 }, { state: 'open', bestPercent: 73 }],
    ['15/15: geçti', true, { correct: 15, total: 15 }, { state: 'done', bestPercent: 100 }],
    ['13/15 = %86,7: yuvarlanır %87', true, { correct: 13, total: 15 }, { state: 'done', bestPercent: 87 }],
    ['0/15: açık, %0', true, { correct: 0, total: 15 }, { state: 'open', bestPercent: 0 }],
    ['boş sınav sayılmaz', true, { correct: 0, total: 0 }, { state: 'open', bestPercent: null }],
  ] as const)('%s', (_label, reviewDone, best, expected) => {
    expect(unitExamStop(stateOf(u5, reviewDone), best)).toEqual(expected);
  });

  it('tekrar dersi olmayan ünitede durak yok; u33 rol yapma ünitesinde var (tekrar dersi u33_l1)', () => {
    const noReview = { ...u5, lessons: u5.lessons.filter((lesson) => lesson.kind !== 'review') };
    expect(unitExamStop(stateOf(noReview, true), null)).toBeNull();
    expect(unitExamStop(stateOf(u33, true), null)).toEqual({ state: 'open', bestPercent: null });
  });
});
