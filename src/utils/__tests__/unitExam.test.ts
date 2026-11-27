import { UNITS } from '@data/lessonData';
import { generateUnitExam } from '@services/unitExamService';
import { UNIT_EXAM_UNITS, hasUnitExam, taughtRoutesThrough, unitExamPassed, unitExamWordIds } from '@utils/unitExam';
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
  const exams: Array<{ unitId: string; questions: QuizQuestion[] }> = [];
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

  it('bugün 47 ünitenin hepsinde tekrar dersi var; tekrarsız ünitede sınav yok', () => {
    expect(UNIT_EXAM_UNITS.length).toBe(47);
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
