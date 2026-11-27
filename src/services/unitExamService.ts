import type { QuizAnswerRecord, QuizQuestionGroup } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getUnitById } from '@data/lessonData';
import {
  UNIT_EXAM_GRAMMAR_MAX,
  UNIT_EXAM_GRAMMAR_PER_TYPE,
  UNIT_EXAM_LENGTH,
  bestExamScores,
  hasUnitExam,
  taughtRoutesThrough,
  unitExamWordIds,
  type ExamScore,
} from '@utils/unitExam';
import { getDatabase } from './databaseService';
import { unitExamQuestions } from './quizService';
import { getExamStats, saveExamResult, type ExamResult, type ExamStats } from './topicExamService';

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

/** Sonuç konu sınavı tablosunda `unit_exam:<id>` anahtarıyla (şema değişmedi). */
export const saveUnitExamResult = (unitId: string, records: readonly QuizAnswerRecord[]): Promise<ExamResult> => saveExamResult(unitExamQuizId(unitId), records);

export const getUnitExamStats = (unitId: string): Promise<ExamStats> => getExamStats(unitExamQuizId(unitId));

/** Dersler listesindeki ünite satırları için: ünite kimliği → en iyi puan (tek sorgu). */
export async function getUnitExamBests(): Promise<Map<string, ExamScore>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ route: string; correct: number; total: number }>(
    'SELECT route, correct, total FROM topic_exam_result WHERE route LIKE ?',
    `${UNIT_EXAM_ID_PREFIX}%`,
  );
  return bestExamScores(rows.map((row) => ({ id: row.route.slice(UNIT_EXAM_ID_PREFIX.length), correct: row.correct, total: row.total })));
}
