import { getDatabase } from './databaseService';
import { getConfusionPairs, getSkillCounters, getSpokenWordCount } from './learningSignalsService';
import { getMistakeBookCount } from './mistakeBookService';
import { getReviewForecast } from './progressService';
import { getWeeklySummary } from './weeklySummaryService';
import { ALL_LESSONS } from '@data/lessonData';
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
import type { ReviewForecast } from '@utils/memory';
import type { ConfusionPair } from '@utils/confusions';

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
  /** Şu anki CEFR seviyesinin (içerik yalnızca A1) hâkimiyet oranı, 0-1. */
  levelProgress: number;
  feedback: WeeklyFeedback[];
  forecast: ReviewForecast;
  confusions: ConfusionPair[];
  /** Hata defterindeki soru sayısı. */
  mistakeBookCount: number;
}

export async function getProgressDashboard(now: Date = new Date()): Promise<ProgressDashboard> {
  const db = await getDatabase();
  const [learnedRow, lessonRow, counters, spoken, weekly, forecast, confusions, mistakeBookCount] = await Promise.all([
    db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM user_progress WHERE status = 'known' OR confidence_level >= ?",
      LEARNED_CONFIDENCE,
    ),
    db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM lesson_progress'),
    getSkillCounters(),
    getSpokenWordCount(),
    getWeeklySummary(now),
    getReviewForecast(now),
    getConfusionPairs(10),
    getMistakeBookCount(),
  ]);

  const totalWords = INITIAL_VOCABULARY.length;
  const learnedWords = learnedRow?.count ?? 0;
  const skills: SkillSnapshot = {
    vocabulary: ratio(learnedWords, totalWords),
    grammar: skillScore(counters.grammar),
    listening: skillScore(counters.listening),
    reading: skillScore(counters.reading),
    // Her kelimenin bir örnek cümlesi var; konuşma kapsamı bunlar üzerinden.
    speaking: ratio(spoken, totalWords),
    curriculum: ratio(lessonRow?.count ?? 0, ALL_LESSONS.length),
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
    levelProgress: levelProgress(skills),
    feedback: pickWeeklyFeedback({
      newWordsThisWeek: weekly.newWords,
      activeDaysThisWeek: weekly.activeDays,
      weakestSkill,
    }),
    forecast,
    confusions,
    mistakeBookCount,
  };
}
