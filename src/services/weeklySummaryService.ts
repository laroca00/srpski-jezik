import { getDatabase, toMillis } from './databaseService';
import { getDailyActivity, type DayStatus } from './gamificationService';
import { getWeakWordIds } from './wordStatsService';
import { addDaysToKey, toLocalDateKey } from '@utils/streak';

export interface WeekDay {
  key: string;
  /** 0 = Pazar … 6 = Cumartesi (Date.getDay ile aynı). */
  weekday: number;
  status: DayStatus | 'inactive';
}

export interface WeeklySummary {
  /** Son 7 gün, eskiden yeniye; son eleman bugün. */
  days: WeekDay[];
  activeDays: number;
  frozenDays: number;
  quizzes: number;
  xp: number;
  /** Önceki 7 günün XP'si — "geçen haftaya göre" karşılaştırması için. */
  previousXp: number;
  /** Tüm quizlerin soru bazında ağırlıklı doğruluğu (0-100); quiz yoksa null. */
  accuracy: number | null;
  wordsStudied: number;
  newWords: number;
  lessonsCompleted: number;
  weakWordIds: string[];
}

function startOfLocalDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * "Hafta" takvim haftası değil, bugün dâhil son 7 gündür: pazartesi açan
 * kullanıcı boş bir özet görmesin, özet her gün anlamlı olsun.
 */
export async function getWeeklySummary(now: Date = new Date()): Promise<WeeklySummary> {
  const todayKey = toLocalDateKey(now);
  const firstKey = addDaysToKey(todayKey, -6);
  const since = toMillis(startOfLocalDay(firstKey));
  const previousSince = toMillis(startOfLocalDay(addDaysToKey(firstKey, -7)));

  const db = await getDatabase();
  const [activity, quizRow, previousRow, studiedRow, newRow, lessonRow, weakWordIds] = await Promise.all([
    getDailyActivity(firstKey, todayKey),
    db.getFirstAsync<{ quizzes: number; xp: number | null; correct: number | null; total: number | null }>(
      `SELECT COUNT(*) AS quizzes, SUM(xp_earned) AS xp, SUM(questions_correct) AS correct, SUM(questions_total) AS total
         FROM quiz_history WHERE time_started >= ?`,
      since,
    ),
    db.getFirstAsync<{ xp: number | null }>(
      'SELECT SUM(xp_earned) AS xp FROM quiz_history WHERE time_started >= ? AND time_started < ?',
      previousSince,
      since,
    ),
    db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM user_progress WHERE last_reviewed_at >= ?', since),
    db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM user_progress WHERE date_created >= ?', since),
    db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM lesson_progress WHERE completed_at >= ?', since),
    getWeakWordIds(3),
  ]);

  const days: WeekDay[] = Array.from({ length: 7 }, (_, index) => {
    const key = addDaysToKey(firstKey, index);
    return { key, weekday: startOfLocalDay(key).getDay(), status: activity[key] ?? 'inactive' };
  });

  const total = quizRow?.total ?? 0;
  return {
    days,
    activeDays: days.filter((day) => day.status === 'active').length,
    frozenDays: days.filter((day) => day.status === 'frozen').length,
    quizzes: quizRow?.quizzes ?? 0,
    xp: quizRow?.xp ?? 0,
    previousXp: previousRow?.xp ?? 0,
    accuracy: total > 0 ? Math.round(((quizRow?.correct ?? 0) / total) * 100) : null,
    wordsStudied: studiedRow?.count ?? 0,
    newWords: newRow?.count ?? 0,
    lessonsCompleted: lessonRow?.count ?? 0,
    weakWordIds,
  };
}
