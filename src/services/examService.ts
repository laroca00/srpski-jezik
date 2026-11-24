import type { QuizQuestion, QuizQuestionGroup } from '@/types/quiz';
import type { GrammarRoute } from '@/types/lesson';
import type { AppLanguage } from '@/types/profile';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { shuffle } from '@utils/randomizers';
import { buildQuizOptions, generateGrammarQuiz, generateQuizGroups } from './quizService';

/**
 * A1 deneme sınavı: "A1'e hazır mıyım?" sorusunun cevabı. 30 soru: 12 kelime/çeviri
 * (orta seviye karışık quizden) + 18 dilbilgisi (16 konunun testinden, her konudan en az
 * bir; ilk ikisinden iki). Can harcamaz; geçme eşiği %70. Quiz geçmişine kendi kimliğiyle
 * yazılır, Quiz sekmesinde son sonuç görünür.
 */
export const EXAM_QUIZ_ID = 'a1_exam';
export const EXAM_PASS_ACCURACY = 70;
export const EXAM_VOCABULARY_QUESTIONS = 12;
export const EXAM_GRAMMAR_QUESTIONS = 18;

export const EXAM_ROUTES: readonly GrammarRoute[] = [
  'Conjugation',
  'PastTense',
  'Future',
  'Gender',
  'Adjective',
  'Accusative',
  'Locative',
  'Genitive',
  'Instrumental',
  'Dative',
  'Vocative',
  'Pronouns',
  'Numbers',
  'Negation',
  'Plural',
  'CaseAgreement',
];

/** Sınavda hâlin adı söylenmez: karışık quizdeki gibi hâli edattan/fiilden çıkarmak ölçülür. */
const CASE_TYPES = new Set(['accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative']);

const NON_EXAM_TYPES = new Set(['word_match', 'speak', 'typing', 'dictation', 'sentence_order', 'translate_bank', 'reverse_bank', 'listen_order']);

function grammarQuestions(language: AppLanguage): QuizQuestion[] {
  const routes = shuffle([...EXAM_ROUTES]);
  const extra = EXAM_GRAMMAR_QUESTIONS - routes.length;
  return routes.flatMap((route, index) =>
    generateGrammarQuiz(route, { language })
      .flatMap((group) => group.questions)
      .slice(0, index < extra ? 2 : 1)
      .map((question) => (CASE_TYPES.has(question.type) ? { ...question, hideCase: true } : question)),
  );
}

function vocabularyQuestions(language: AppLanguage, audioEnabled: boolean, takenWordIds: Set<string>): QuizQuestion[] {
  const options = { ...buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language, level: 3, audioEnabled, speakingEnabled: false }), includeWordMatch: false };
  const picked: QuizQuestion[] = [];
  // Karışık quiz 12 soru verir, bir kısmı dilbilgisi; yeterince kelime sorusu çıkana kadar tekrar.
  for (let attempt = 0; attempt < 10 && picked.length < EXAM_VOCABULARY_QUESTIONS; attempt++) {
    for (const question of generateQuizGroups(INITIAL_VOCABULARY, options).flatMap((group) => group.questions)) {
      if (picked.length >= EXAM_VOCABULARY_QUESTIONS) break;
      if (NON_EXAM_TYPES.has(question.type) || takenWordIds.has(question.word.id)) continue;
      if (question.options.length < 2) continue;
      picked.push(question);
      takenWordIds.add(question.word.id);
    }
  }
  return picked;
}

export function generateExam(language: AppLanguage, audioEnabled: boolean): QuizQuestionGroup[] {
  const grammar = grammarQuestions(language);
  const vocabulary = vocabularyQuestions(language, audioEnabled, new Set(grammar.map((question) => question.word.id)));
  return shuffle([...grammar, ...vocabulary]).map((question) => ({ type: question.type, questions: [question] }));
}

export function examPassed(accuracy: number): boolean {
  return accuracy >= EXAM_PASS_ACCURACY;
}
