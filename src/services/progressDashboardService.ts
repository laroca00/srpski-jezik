import { getDatabase } from './databaseService';
import { getConfusionPairs, getSkillCounters, getSpokenWordCount } from './learningSignalsService';
import { getMistakeBook } from './mistakeBookService';
import { getAllExamAttempts } from './topicExamService';
import { topicMastery, type TopicMastery } from '@utils/mastery';
import { getReviewForecast } from './progressService';
import { getWeeklySummary } from './weeklySummaryService';
import { ALL_LESSONS, UNITS } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  levelProgress,
  pickWeeklyFeedback,
  ratio,
  skillScore,
  type ScoredSkill,
  type Skill,
  type SkillSnapshot,
  type WeeklyFeedback,
} from '@utils/skills';
import { levelCoverage, type LevelCoverage } from '@utils/cefr';
import type { ReviewForecast } from '@utils/memory';
import type { ConfusionPair } from '@utils/confusions';
import { rankCaseConfusions, type CaseConfusion } from '@utils/caseConfusions';

/** Bu kutudan itibaren kelime "öğrenildi" sayılır (en az iki kez tekrarda bilinmiş: 1 → 2 → 3). */
export const LEARNED_CONFIDENCE = 3;
/** Beceri "zayıf" önerisi için gereken en az cevap. */
const MIN_ANSWERS_FOR_ADVICE = 10;

export interface ProgressDashboard {
  learnedWords: number;
  totalWords: number;
  skills: SkillSnapshot;
  /** Puanlanan becerilerde verilen cevap sayısı — "henüz veri yok" göstermek için. */
  answered: Record<ScoredSkill, number>;
  spokenSentences: number;
  /**
   * A1 hâkimiyet oranı, 0-1. Kelime ve müfredat payı yalnızca A1 kelime ve
   * derslerinden: A2 içeriği eklendikçe A1 oranı düşmesin.
   */
  levelProgress: number;
  /** Sonraki seviyenin (A2) kelime ve ders sayımı; totalLessons 0 ise içerik yok. */
  nextLevel: LevelCoverage;
  feedback: WeeklyFeedback[];
  forecast: ReviewForecast;
  confusions: ConfusionPair[];
  /** Hata defterindeki hâl sorularından yönlü hâl karışıklıkları (lokativ yerine yalın…). */
  caseConfusions: CaseConfusion[];
  /** Hata defterindeki soru sayısı. */
  mistakeBookCount: number;
  /** Girilen konu sınavlarının ustalık satırları (Ö7), müfredat sırasıyla. */
  topicMastery: TopicMastery[];
}

export async function getProgressDashboard(now: Date = new Date()): Promise<ProgressDashboard> {
  const db = await getDatabase();
  const [learnedRows, lessonRows, counters, spoken, weekly, forecast, confusions, mistakeBook, examAttempts] = await Promise.all([
    db.getAllAsync<{ word_id: string }>(
      "SELECT word_id FROM user_progress WHERE status = 'known' OR confidence_level >= ?",
      LEARNED_CONFIDENCE,
    ),
    db.getAllAsync<{ lesson_id: string }>('SELECT lesson_id FROM lesson_progress'),
    getSkillCounters(),
    getSpokenWordCount(),
    getWeeklySummary(now),
    getReviewForecast(now),
    getConfusionPairs(10),
    // Defter en fazla MISTAKE_BOOK_LIMIT satır; sayı ve hâl karışıklıkları tek okumadan.
    getMistakeBook(),
    getAllExamAttempts(),
  ]);

  const totalWords = INITIAL_VOCABULARY.length;
  const learnedWords = learnedRows.length;
  const learnedIds = learnedRows.map((row) => row.word_id);
  const lessonIds = lessonRows.map((row) => row.lesson_id);
  const a1 = levelCoverage('A1', INITIAL_VOCABULARY, UNITS, learnedIds, lessonIds);
  const skills: SkillSnapshot = {
    vocabulary: ratio(learnedWords, totalWords),
    grammar: skillScore(counters.grammar),
    listening: skillScore(counters.listening),
    reading: skillScore(counters.reading),
    // Her kelimenin bir örnek cümlesi var; konuşma kapsamı bunlar üzerinden.
    speaking: ratio(spoken, totalWords),
    curriculum: ratio(lessonRows.length, ALL_LESSONS.length),
  };

  const advisable = (['grammar', 'listening', 'reading'] as const)
    .filter((skill) => counters[skill].answered >= MIN_ANSWERS_FOR_ADVICE)
    .map((skill) => ({ skill: skill as Skill, score: skills[skill] }));
  const weakestSkill = advisable.sort((a, b) => a.score - b.score)[0] ?? null;

  return {
    learnedWords,
    totalWords,
    skills,
    answered: { grammar: counters.grammar.answered, listening: counters.listening.answered, reading: counters.reading.answered },
    spokenSentences: spoken,
    levelProgress: levelProgress({ ...skills, vocabulary: ratio(a1.learnedWords, a1.totalWords), curriculum: ratio(a1.completedLessons, a1.totalLessons) }),
    nextLevel: levelCoverage('A2', INITIAL_VOCABULARY, UNITS, learnedIds, lessonIds),
    feedback: pickWeeklyFeedback({
      newWordsThisWeek: weekly.newWords,
      activeDaysThisWeek: weekly.activeDays,
      weakestSkill,
    }),
    forecast,
    confusions,
    caseConfusions: rankCaseConfusions(mistakeBook, 3),
    mistakeBookCount: mistakeBook.length,
    topicMastery: topicMastery(examAttempts),
  };
}
