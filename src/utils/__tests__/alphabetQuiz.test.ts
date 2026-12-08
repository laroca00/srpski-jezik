import { ALPHABET_LETTERS } from '@data/alphabetData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { GENDER_EXCEPTION_IDS } from '@data/nounData';
import { LETTER_OPTION_COUNT, buildLetterQuestionSpec, letterAsWord } from '@utils/alphabetQuiz';
import { GRAMMAR_QUIZ_LENGTH, generateGrammarQuiz, outcomeFromAnswer } from '@services/quizService';
import type { GrammarRoute } from '@/types/lesson';

const letter = (latin: string) => {
  const found = ALPHABET_LETTERS.find((item) => item.latin === latin);
  if (!found) throw new Error(latin);
  return found;
};

describe('alfabe harf soruları', () => {
  it('her harf için iki yönde de doğru cevap şıklarda ve şıklar tekrarsız', () => {
    for (const item of ALPHABET_LETTERS) {
      for (const direction of ['to_latin', 'to_cyrillic'] as const) {
        const spec = buildLetterQuestionSpec(item, direction, ALPHABET_LETTERS);
        expect(spec.options).toContain(spec.correctAnswer);
        expect(spec.options).toHaveLength(LETTER_OPTION_COUNT);
        expect(new Set(spec.options).size).toBe(LETTER_OPTION_COUNT);
      }
    }
  });

  it('tuzak harfte benzediği harf mutlaka şıklarda (В sorusunda B, B sorusunda В)', () => {
    for (let i = 0; i < 20; i++) {
      expect(buildLetterQuestionSpec(letter('V'), 'to_latin', ALPHABET_LETTERS).options).toContain('B');
      expect(buildLetterQuestionSpec(letter('R'), 'to_latin', ALPHABET_LETTERS).options).toContain('P');
      expect(buildLetterQuestionSpec(letter('B'), 'to_cyrillic', ALPHABET_LETTERS).options).toContain('В');
    }
  });

  it('soru harfi büyük ve küçük hâliyle gösterir', () => {
    expect(buildLetterQuestionSpec(letter('Ž'), 'to_latin', ALPHABET_LETTERS).prompt).toBe('Ж ж');
    expect(buildLetterQuestionSpec(letter('Dž'), 'to_cyrillic', ALPHABET_LETTERS).prompt).toBe('Dž dž');
  });

  it('harf kaydı kelime listesinde yok — istatistiğe ve günlük hedefe yazılmaz', () => {
    const ids = new Set(INITIAL_VOCABULARY.map((word) => word.id));
    expect(ALPHABET_LETTERS.some((item) => ids.has(letterAsWord(item).id))).toBe(false);
  });
});

describe('dilbilgisi konu testi', () => {
  const ROUTES: GrammarRoute[] = ['Alphabet', 'Conjugation', 'Gender', 'PastTense', 'Accusative', 'Adjective', 'Locative', 'Genitive', 'Instrumental', 'Dative', 'Vocative', 'Future', 'Pronouns', 'Numbers', 'Negation', 'Plural', 'PluralCases', 'AdjectivePlural', 'CaseAgreement', 'Comparison'];
  const EXPECTED_TYPES: Record<GrammarRoute, string[]> = {
    Alphabet: ['letter_to_latin', 'letter_to_cyrillic', 'script_match'],
    Conjugation: ['conjugation', 'true_false'],
    Gender: ['gender', 'true_false'],
    PastTense: ['past_tense', 'true_false'],
    Accusative: ['accusative', 'true_false'],
    Adjective: ['adjective', 'true_false'],
    // Lokativden itibaren önceki hâllerden de soru gelir (bkz. caseMixing.test.ts).
    Locative: ['locative', 'accusative', 'true_false'],
    Genitive: ['genitive', 'accusative', 'locative', 'true_false'],
    Instrumental: ['instrumental', 'accusative', 'locative', 'genitive', 'true_false'],
    Dative: ['dative', 'accusative', 'locative', 'genitive', 'instrumental', 'true_false'],
    Vocative: ['vocative', 'true_false'],
    Future: ['future', 'true_false'],
    Pronouns: ['pronoun', 'true_false'],
    Numbers: ['count', 'true_false'],
    Negation: ['negation', 'true_false'],
    Plural: ['plural', 'true_false'],
    PluralCases: ['plural', 'true_false'],
    AdjectivePlural: ['adjective', 'true_false'],
    CaseAgreement: ['adjective', 'true_false'],
    Comparison: ['comparison', 'true_false'],
  };

  it.each(['Conjugation', 'Gender', 'PastTense', 'Accusative', 'Adjective', 'Locative', 'Genitive', 'Instrumental', 'Dative', 'Vocative', 'Future', 'Pronouns', 'Numbers', 'Negation', 'Plural'] as GrammarRoute[])(
    '%s: şıklı sorunun yanında doğru/yanlış önermeleri de var',
    (route) => {
      const questions = generateGrammarQuiz(route, { language: 'tr' }).flatMap((group) => group.questions);
      expect(questions.filter((question) => question.type === 'true_false')).toHaveLength(4);
    },
  );

  it.each(ROUTES)('%s: 12 soru, yalnızca konunun soru tipi, doğru cevap şıklarda', (route) => {
    for (let run = 0; run < 15; run++) {
      const questions = generateGrammarQuiz(route, { language: 'tr' }).flatMap((group) => group.questions);
      expect(questions).toHaveLength(GRAMMAR_QUIZ_LENGTH);
      expect(questions.every((question) => EXPECTED_TYPES[route].includes(question.type))).toBe(true);
      expect(questions.every((question) => question.options.includes(question.correctAnswer))).toBe(true);
      expect(questions.every((question) => outcomeFromAnswer(question, question.correctAnswer) === 'correct')).toBe(true);
    }
  });

  it('alfabe testi iki yönü de ve kelime okumayı sorar', () => {
    const types = new Set(generateGrammarQuiz('Alphabet').map((group) => group.type));
    expect(types).toEqual(new Set(['letter_to_latin', 'letter_to_cyrillic', 'script_match']));
  });

  it('cinsiyet testinde istisna kelimeler de sorulur', () => {
    for (let run = 0; run < 15; run++) {
      const asked = generateGrammarQuiz('Gender').map((group) => group.questions[0].word.id);
      expect(asked.filter((id) => GENDER_EXCEPTION_IDS.includes(id)).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('harf sorusunun açıklaması İngilizce arayüzde İngilizcedir', () => {
    const question = generateGrammarQuiz('Alphabet', { language: 'en' })
      .flatMap((group) => group.questions)
      .find((item) => item.type === 'letter_to_latin');
    expect(question?.explanation).toMatch(/sounds like/);
  });
});
