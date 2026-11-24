import { buildQuizOptions, generateGrammarQuiz, generateQuizGroups, GRAMMAR_QUIZ_EARLIER_CASES, outcomeFromAnswer } from '@services/quizService';
import { levelProfile } from '@utils/difficulty';
import { describeFeedback } from '@utils/exerciseFeedback';
import { getMessages } from '@/i18n';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { QuizQuestion } from '@/types/quiz';

const CASE_TYPES = ['accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative'];
const flat = (groups: { questions: QuizQuestion[] }[]) => groups.flatMap((group) => group.questions);

describe('hâl modülü testinde önceki hâller', () => {
  const ORDER = ['Accusative', 'Locative', 'Genitive', 'Instrumental', 'Dative'] as const;

  it('akuzatif testi yalnızca akuzatif sorar ve hâlin adını söyler', () => {
    for (let i = 0; i < 10; i++) {
      const questions = flat(generateGrammarQuiz('Accusative'));
      expect(questions.some((q) => q.hideCase)).toBe(false);
      expect(questions.filter((q) => CASE_TYPES.includes(q.type)).every((q) => q.type === 'accusative')).toBe(true);
    }
  });

  it.each(ORDER.slice(1).map((route, i) => [route, ORDER.slice(0, i + 1)] as const))(
    '%s testinde önceki hâllerden soru var ve hiçbir hâl sorusu adını söylemiyor',
    (route, earlier) => {
      const own = route.toLowerCase();
      const earlierTypes: string[] = earlier.map((r) => r.toLowerCase());
      let earlierSeen = 0;
      for (let i = 0; i < 15; i++) {
        const questions = flat(generateGrammarQuiz(route));
        expect(questions.length).toBe(12);
        const cases = questions.filter((q) => CASE_TYPES.includes(q.type));
        expect(cases.every((q) => q.hideCase)).toBe(true);
        expect(cases.every((q) => q.type === own || earlierTypes.includes(q.type))).toBe(true);
        expect(new Set(questions.map((q) => q.word.id)).size).toBe(questions.length);
        earlierSeen += cases.filter((q) => q.type !== own).length;
      }
      // Doğru/yanlışa dönenler dışında her testte birkaç tane; 15 testte en az birkaç kez.
      expect(earlierSeen).toBeGreaterThanOrEqual(GRAMMAR_QUIZ_EARLIER_CASES);
    },
  );
});

describe('karışık quizde hâl soruları', () => {
  it('hâlin adını söylemez', () => {
    const family = INITIAL_VOCABULARY.filter((w) => w.category === 'family' || w.category === 'places');
    let asked = 0;
    for (let i = 0; i < 20; i++) {
      const cases = flat(
        generateQuizGroups(family, {
          includeAccusative: true,
          includeLocative: true,
          includeGenitive: true,
          includeInstrumental: true,
          includeDative: true,
        }),
      ).filter((q) => CASE_TYPES.includes(q.type));
      expect(cases.every((q) => q.hideCase)).toBe(true);
      asked += cases.length;
    }
    expect(asked).toBeGreaterThan(0);
  });
});

describe('üretim seviyesinde hâl yazdırılır', () => {
  const words = INITIAL_VOCABULARY.filter((w) => w.category === 'family' || w.category === 'places');
  const typedCases = () =>
    Array.from({ length: 20 }, () =>
      flat(generateQuizGroups(words, buildQuizOptions(words, 'latin', { language: 'tr', level: 4, audioEnabled: false }))),
    )
      .flat()
      .filter((q) => CASE_TYPES.includes(q.type));

  it('seviye 4-5 yazdırır, 1-3 yazdırmaz', () => {
    expect([1, 2, 3, 4, 5].map((level) => levelProfile(level, true).typeGrammar)).toEqual([false, false, false, true, true]);
  });

  it('seviye 4 quizinde tek kelimelik hâl cevapları şıksız ve yazılır', () => {
    const cases = typedCases();
    expect(cases.length).toBeGreaterThan(0);
    for (const q of cases) {
      expect(q.hideCase).toBe(true);
      if (q.correctAnswer.includes(' ')) continue;
      expect(q.typed).toBe(true);
      expect(q.options).toEqual([]);
    }
  });

  it('yazılan biçim işaret eksikliğini kabul eder, başka hâli reddeder ve yanlışta kuralı gösterir', () => {
    const q = typedCases().find((item) => item.typed && /[čćšžđ]/.test(item.correctAnswer)) ?? typedCases().find((item) => item.typed)!;
    const plain = q.correctAnswer.replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'dj');
    expect(outcomeFromAnswer(q, q.correctAnswer)).toBe('correct');
    expect(outcomeFromAnswer(q, plain)).toBe('correct');
    expect(outcomeFromAnswer(q, q.word.serbian.toLowerCase() === q.correctAnswer ? 'xxxxx' : q.word.serbian)).toBe('incorrect');
    const wrong = describeFeedback(getMessages('tr'), q, 'xxxxx');
    expect(wrong.correct).toBe(false);
    expect(wrong.note).toBe(q.explanation);
  });
});
