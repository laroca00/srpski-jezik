import type { QuizQuestionGroup } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getUnitById } from '@data/lessonData';
import {
  UNIT_EXAM_GRAMMAR_MAX,
  UNIT_EXAM_GRAMMAR_PER_TYPE,
  UNIT_EXAM_LENGTH,
  hasUnitExam,
  taughtRoutesThrough,
  unitExamWordIds,
} from '@utils/unitExam';
import { unitExamQuestions } from './quizService';

/** Quiz geçmişinde ünite sınavının kimliği: `unit_exam:u5`. */
export const UNIT_EXAM_ID_PREFIX = 'unit_exam:';
export const unitExamQuizId = (unitId: string) => `${UNIT_EXAM_ID_PREFIX}${unitId}`;

/** Her açılışta yeni seçim. Tekrar dersi olmayan ünitede sınav yok (boş). */
export function generateUnitExam(unitId: string, language: AppLanguage): QuizQuestionGroup[] {
  const unit = getUnitById(unitId);
  if (!unit || !hasUnitExam(unit)) return [];
  const ids = new Set(unitExamWordIds(unit));
  const words = INITIAL_VOCABULARY.filter((word) => ids.has(word.id));
  return unitExamQuestions(words, taughtRoutesThrough(unitId), language, {
    length: UNIT_EXAM_LENGTH,
    grammarMax: UNIT_EXAM_GRAMMAR_MAX,
    perType: UNIT_EXAM_GRAMMAR_PER_TYPE,
  }).map((question) => ({ type: question.type, questions: [question] }));
}
