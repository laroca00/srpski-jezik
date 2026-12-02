import { getSetting, saveSetting } from './settingsService';
import { getAllQuizHistory, KEY_ARCHIVED_XP } from './quizService';
import { calculateLevel, type LevelInfo } from '@utils/xpCalculator';
import { advanceStreak, settleStreak, toLocalDateKey, type StreakAdvance, type StreakState } from '@utils/streak';
import { getDatabase, runInTransaction } from './databaseService';
import { getRoleplayXp } from './roleplayService';

const KEY_LAST_ACTIVE_DATE = 'gamification.lastActiveDate';
const KEY_CURRENT_STREAK = 'gamification.currentStreak';
const KEY_LONGEST_STREAK = 'gamification.longestStreak';
const KEY_STREAK_FREEZES = 'gamification.streakFreezes';

async function readStreakState(): Promise<StreakState> {
  const [lastActiveDate, current, longest, freezes] = await Promise.all([
    getSetting(KEY_LAST_ACTIVE_DATE),
    getSetting(KEY_CURRENT_STREAK),
    getSetting(KEY_LONGEST_STREAK),
    getSetting(KEY_STREAK_FREEZES),
  ]);
  return {
    lastActiveDate: lastActiveDate ?? null,
    current: Number(current ?? '0'),
    longest: Number(longest ?? '0'),
    freezes: Number(freezes ?? '0'),
  };
}

async function applyStreakAdvance(advance: StreakAdvance, previous: StreakState, today: string): Promise<void> {
  if (advance.state === previous) return;
  await runInTransaction(async (db) => {
    for (const day of advance.frozenDates) {
      await db.runAsync("INSERT OR REPLACE INTO daily_activity (day, status) VALUES (?, 'frozen')", day);
    }
    if (advance.extendedToday) {
      await db.runAsync("INSERT OR REPLACE INTO daily_activity (day, status) VALUES (?, 'active')", today);
    }
  });
  if (advance.state.lastActiveDate) await saveSetting(KEY_LAST_ACTIVE_DATE, advance.state.lastActiveDate);
  await saveSetting(KEY_CURRENT_STREAK, String(advance.state.current));
  await saveSetting(KEY_LONGEST_STREAK, String(advance.state.longest));
  await saveSetting(KEY_STREAK_FREEZES, String(advance.state.freezes));
}

/**
 * Açılışta (RootNavigator startup task'i) çağrılır: bugünden önce kaçırılan
 * günleri korumayla kapatır ya da seriyi sıfırlar. Bugünü aktif SAYMAZ —
 * seri uygulamayı açmakla değil, oturum bitirmekle uzar (bkz. utils/streak.ts).
 */
export async function settleDailyStreak(now: Date = new Date()): Promise<StreakAdvance> {
  const today = toLocalDateKey(now);
  const previous = await readStreakState();
  const advance = settleStreak(previous, today);
  await applyStreakAdvance(advance, previous, today);
  return advance;
}

/**
 * XP kazandıran her oturum bitince çağrılır (quiz, ders, pratik, hızlı tur).
 * Seri kuralı `utils/streak.ts`'te saf olarak yaşar; burası yalnızca okur,
 * uygular ve yazar. Bugün ve korumayla kapatılan günler daily_activity'ye
 * işlenir (seri ekranı ve haftalık özet şeridi oradan okur).
 */
export async function recordDailyActivity(now: Date = new Date()): Promise<StreakAdvance> {
  const today = toLocalDateKey(now);
  const previous = await readStreakState();
  const advance = advanceStreak(previous, today);
  await applyStreakAdvance(advance, previous, today);
  return advance;
}

export async function getStreakState(): Promise<StreakState> {
  return readStreakState();
}

export async function getStreakFreezes(): Promise<number> {
  return Number((await getSetting(KEY_STREAK_FREEZES)) ?? '0');
}

export type DayStatus = 'active' | 'frozen';

/** [fromKey, toKey] aralığındaki günlerin durumu; kayıt yoksa o gün pasiftir. */
export async function getDailyActivity(fromKey: string, toKey: string): Promise<Record<string, DayStatus>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ day: string; status: DayStatus }>(
    'SELECT day, status FROM daily_activity WHERE day >= ? AND day <= ?',
    fromKey,
    toKey,
  );
  return Object.fromEntries(rows.map((row) => [row.day, row.status]));
}

/** Toplam çalışılan gün (daily_activity 'active'): kademeli başarımlar için. */
export async function getActiveDayCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) AS count FROM daily_activity WHERE status = 'active'");
  return row?.count ?? 0;
}

export async function getCurrentStreak(): Promise<number> {
  return Number((await getSetting(KEY_CURRENT_STREAK)) ?? '0');
}

export async function getLongestStreak(): Promise<number> {
  return Number((await getSetting(KEY_LONGEST_STREAK)) ?? '0');
}

/**
 * Toplam XP = quiz geçmişindeki xpEarned toplamı + temizlenmiş eski kayıtların
 * arşivi. 90 günden eski kayıtlar silinirken XP'leri arşive eklenir
 * (`quizService.cleanOldQuizHistory`); eskiden eklenmiyordu ve toplam XP
 * (dolayısıyla seviye) zamanla GERİYE düşüyordu. Rol yapma sahnelerinin XP'si
 * (roleplay_history, 30 Kasım) da eklenir; o tablo temizlenmez.
 */
export async function getTotalXp(): Promise<number> {
  const [history, archived, roleplay] = await Promise.all([getAllQuizHistory(), getSetting(KEY_ARCHIVED_XP), getRoleplayXp()]);
  return Number(archived ?? '0') + history.reduce((sum, entry) => sum + entry.xpEarned, 0) + roleplay;
}

/** Bugün (yerel gün başından beri) kazanılan XP; günlük hedef bundan. Rol yapma dâhil. */
export async function getTodayXp(now: Date = new Date()): Promise<number> {
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(xp_earned) AS total FROM quiz_history WHERE time_started + time_taken * 1000 >= ?',
    startOfDay,
  );
  return (row?.total ?? 0) + (await getRoleplayXp(startOfDay));
}

export async function getLevelInfo(): Promise<LevelInfo> {
  const totalXp = await getTotalXp();
  return calculateLevel(totalXp);
}
