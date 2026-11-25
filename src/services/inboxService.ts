import { getSetting, saveSetting } from './settingsService';
import { getReminderSettings } from './notificationService';
import { getDailyGoal } from './goalService';
import { getDueWordIds, getStudiedTodayCount } from './progressService';
import { getCurrentStreak } from './gamificationService';
import { getUnlockedAchievements } from './achievementService';
import { getProfile } from './profileService';
import { getMessages } from '@/i18n';
import { localized } from '@utils/localize';
import { buildInbox, countUnread, type InboxItem } from '@utils/inbox';

/** Kutunun en son açıldığı an (epoch ms); okunmamış sayısı buna göre. */
const KEY_LAST_SEEN = 'inbox.lastSeen';

export interface InboxSnapshot {
  items: InboxItem[];
  unread: number;
  reminderEnabled: boolean;
}

/**
 * Bildirim kutusunu mevcut veriden kurar (kural utils/inbox.ts'te). Kalıcı
 * yeni veri yok; yalnızca "en son ne zaman açıldı" ayarlarda.
 */
export async function getInbox(now: Date = new Date()): Promise<InboxSnapshot> {
  const [profile, reminder, goal, studiedToday, streak, dueIds, unlocked, lastSeenRaw] = await Promise.all([
    getProfile(),
    getReminderSettings(),
    getDailyGoal(),
    getStudiedTodayCount(now),
    getCurrentStreak(),
    getDueWordIds(now),
    getUnlockedAchievements(),
    getSetting(KEY_LAST_SEEN),
  ]);
  const items = buildInbox({
    t: getMessages(profile.language),
    now,
    reminder,
    goal,
    studiedToday,
    streak,
    dueCount: dueIds.length,
    achievements: unlocked.map(({ achievement, unlockedAt }) => ({
      id: achievement.id,
      title: localized(achievement, 'title', profile.language),
      description: localized(achievement, 'description', profile.language),
      unlockedAt,
    })),
  });
  const lastSeenMs = lastSeenRaw !== null ? Number(lastSeenRaw) : NaN;
  const lastSeen = Number.isFinite(lastSeenMs) ? new Date(lastSeenMs) : null;
  return { items, unread: countUnread(items, lastSeen, now), reminderEnabled: reminder.enabled };
}

export async function markInboxSeen(now: Date = new Date()): Promise<void> {
  await saveSetting(KEY_LAST_SEEN, String(now.getTime()));
}
