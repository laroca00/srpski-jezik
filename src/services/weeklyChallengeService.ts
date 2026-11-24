import { getAllQuizHistory } from './quizService';
import { getDailyActivity } from './gamificationService';
import { toLocalDateKey } from '@utils/streak';
import { weekStart, type WeekStats } from '@utils/weeklyChallenge';

/** Bu haftanın (pazartesiden bugüne) ölçüleri: haftalık meydan okuma için. */
export async function getWeekStats(now: Date): Promise<WeekStats> {
  const monday = weekStart(now);
  const [history, activity] = await Promise.all([getAllQuizHistory(), getDailyActivity(toLocalDateKey(monday), toLocalDateKey(now))]);
  const thisWeek = history.filter((entry) => entry.timeStarted >= monday);
  return {
    days: Object.values(activity).filter((status) => status === 'active').length,
    quizzes: thisWeek.length,
    perfect: thisWeek.filter((entry) => entry.isPerfect).length,
    xp: thisWeek.reduce((sum, entry) => sum + entry.xpEarned, 0),
    correct: thisWeek.reduce((sum, entry) => sum + entry.questionsCorrect, 0),
  };
}
