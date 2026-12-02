import { buildQuizOptions, fillBlankDistractorPool, generateQuizGroups } from '@services/quizService';
import { generateUnitExam } from '@services/unitExamService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import type { QuizQuestion } from '@/types/quiz';

/**
 * 29 Kasım (`degree` partisi): zarf boşluğuna başka bir zarf da oturur. Elle yazılmış
 * örnekler: her satırdaki iki zarf aynı cümlede ikisi de doğru, demek ki biri öbürünün
 * çeldiricisi olamaz.
 */
const BOTH_FIT: [string, string, string][] = [
  ['Danas je ___ hladno.', 'Prilično', 'Izuzetno'],
  ['Danas je ___ hladno.', 'Strašno', 'Relativno'],
  ['___ idem kod zubara.', 'Redovno', 'Ponekad'],
  ['Treba ___ da vežbaš.', 'Češće', 'Redovno'],
  ['___ idem u školu.', 'Sutra', 'Danas'],
];

const byName = (serbian: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.serbian === serbian);
  if (!word) throw new Error(`yok: ${serbian}`);
  return word;
};

const adverbIds = new Set(INITIAL_VOCABULARY.filter((word) => word.tags.includes('adverb')).map((word) => word.id));
const adverbBlanks = (questions: QuizQuestion[]) =>
  questions.filter((question) => question.type === 'fill_blank' && adverbIds.has(question.word.id));
const adverbOptions = (question: QuizQuestion) =>
  question.options.filter((option) => option !== question.correctAnswer && INITIAL_VOCABULARY.some((word) => word.serbian === option && adverbIds.has(word.id)));

describe('boşluk doldurmada zarf çeldiricisi', () => {
  it('elle yazılmış çiftlerde iki zarf da zarf olarak etiketli ve biri öbürünün havuzuna girmez', () => {
    for (const [, answer, other] of BOTH_FIT) {
      const pool = fillBlankDistractorPool(byName(answer), [byName(other), byName('Kuća'), byName('Ideja')]);
      expect({ answer, pool: pool.map((word) => word.serbian) }).toEqual({ answer, pool: ['Kuća', 'Ideja'] });
    }
  });

  it('cevap zarf değilse havuz değişmez (öbekler hariç)', () => {
    const pool = [byName('Prilično'), byName('Ideja'), byName('Ceo dan')];
    expect(fillBlankDistractorPool(byName('Kuća'), pool).map((word) => word.serbian)).toEqual(['Prilično', 'Ideja']);
  });

  it('karışık quizde zarf + isim havuzunda: zarf boşluğunun şıklarında başka zarf yok (200 üretim)', () => {
    const words = [...INITIAL_VOCABULARY.filter((word) => word.category === 'degree'), ...INITIAL_VOCABULARY.filter((word) => word.category === 'abstract')];
    const found: QuizQuestion[] = [];
    for (let i = 0; i < 200; i++) {
      const questions = generateQuizGroups(words, buildQuizOptions(words, 'both', { language: 'en', level: 3 })).flatMap((group) => group.questions);
      found.push(...adverbBlanks(questions));
    }
    expect(found.length).toBeGreaterThan(0);
    expect(found.filter((question) => adverbOptions(question).length > 0).map((question) => `${question.contextSentence}: ${question.options.join(' / ')}`)).toEqual([]);
  });

  it('ünite sınavlarında da (her ünite × 3 üretim)', () => {
    const broken: string[] = [];
    for (const unit of UNITS) {
      for (let i = 0; i < 3; i++) {
        for (const question of adverbBlanks(generateUnitExam(unit.id, 'tr').flatMap((group) => group.questions))) {
          if (adverbOptions(question).length > 0) broken.push(`${unit.id} ${question.contextSentence}: ${question.options.join(' / ')}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
