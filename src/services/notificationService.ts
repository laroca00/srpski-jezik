import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getSetting, saveSetting } from './settingsService';
import { getDailyGoal } from './goalService';
import { getStudiedTodayCount } from './progressService';
import { getCurrentStreak } from './gamificationService';
import { DEFAULT_REMINDER_TIME, planReminders } from '@utils/reminder';
import { wordOfDay } from '@utils/wordOfDay';
import { toLocalDateKey } from '@utils/streak';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getProfile } from './profileService';
import { getMessages } from '@/i18n';

const KEY_ENABLED = 'reminder.enabled';
const KEY_HOUR = 'reminder.hour';
const KEY_MINUTE = 'reminder.minute';
const CHANNEL_ID = 'daily-reminder';

export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

let initialized = false;

/**
 * Uygulama açıkken gelen bildirim de gösterilsin (varsayılan: sessizce yutulur)
 * ve Android 8+ için kanal kurulsun. Android 13+'ta izin penceresi ancak bir
 * kanal varken çıkıyor, bu yüzden izin istemeden ÖNCE çağrılmalı.
 */
export async function initNotifications(): Promise<void> {
  if (initialized) return;
  initialized = true;
  const t = getMessages((await getProfile()).language);
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t.reminder.channelName,
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  const [enabled, hour, minute] = await Promise.all([getSetting(KEY_ENABLED), getSetting(KEY_HOUR), getSetting(KEY_MINUTE)]);
  return {
    enabled: enabled === '1',
    hour: hour !== undefined && hour !== null ? Number(hour) : DEFAULT_REMINDER_TIME.hour,
    minute: minute !== undefined && minute !== null ? Number(minute) : DEFAULT_REMINDER_TIME.minute,
  };
}

/** İzin verildiyse true. Daha önce reddedildiyse sistem tekrar sormaz; false döner. */
export async function requestReminderPermission(): Promise<boolean> {
  await initNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function saveReminderSettings(settings: ReminderSettings): Promise<void> {
  await saveSetting(KEY_ENABLED, settings.enabled ? '1' : '0');
  await saveSetting(KEY_HOUR, String(settings.hour));
  await saveSetting(KEY_MINUTE, String(settings.minute));
  await rescheduleReminders();
}

let rescheduleChain: Promise<void> = Promise.resolve();

/**
 * Planı baştan kurar: önce bu uygulamanın zamanlanmış bütün bildirimleri
 * silinir, sonra güncel ilerlemeye göre yenileri kurulur. Açılışta, ilerleme
 * değiştiğinde ve ayar değiştiğinde çağrılır (bkz. utils/reminder.ts).
 *
 * Çağrılar SIRAYA alınır: flashcard'da her kaydırma bir tazeleme tetikliyor;
 * iki "sil + kur" iç içe geçerse ikisinin de kurdukları kalır ve aynı
 * hatırlatma iki kez çalar.
 */
export function rescheduleReminders(now: Date = new Date()): Promise<void> {
  const run = rescheduleChain.then(() => doReschedule(now));
  rescheduleChain = run.catch(() => undefined);
  return run;
}

async function doReschedule(now: Date): Promise<void> {
  await initNotifications();
  await Notifications.cancelAllScheduledNotificationsAsync();

  const settings = await getReminderSettings();
  if (!settings.enabled) return;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;

  const [goal, studiedToday, streak, profile] = await Promise.all([
    getDailyGoal(),
    getStudiedTodayCount(now),
    getCurrentStreak(),
    getProfile(),
  ]);
  const t = getMessages(profile.language);
  const plan = planReminders({
    t,
    now,
    hour: settings.hour,
    minute: settings.minute,
    goal,
    studiedToday,
    streak,
    wordFor: (date) => wordOfDay(INITIAL_VOCABULARY, toLocalDateKey(date))?.serbian ?? null,
  });

  for (const reminder of plan) {
    await Notifications.scheduleNotificationAsync({
      content: { title: reminder.title, body: reminder.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date, channelId: CHANNEL_ID },
    });
  }
}
