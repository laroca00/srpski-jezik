import { getSetting, saveSetting } from './settingsService';
import { toLocalDateKey } from '@utils/streak';
import { usageForDay, type DailyUsage } from '@utils/premium';

// Ücretsiz planın günlük sayaçları. Gün değişince `usageForDay` sıfırdan
// başlatır; ayrı bir gece yarısı işi gerekmez.
const KEY_DAY = 'usage.day';
const KEY_LESSONS = 'usage.lessons';
const KEY_SPEAKING = 'usage.speaking';

export async function getDailyUsage(now: Date = new Date()): Promise<DailyUsage> {
  const [day, lessons, speaking] = await Promise.all([getSetting(KEY_DAY), getSetting(KEY_LESSONS), getSetting(KEY_SPEAKING)]);
  const stored = day ? { day, lessons: Number(lessons ?? '0'), speaking: Number(speaking ?? '0') } : null;
  return usageForDay(stored, toLocalDateKey(now));
}

async function write(usage: DailyUsage): Promise<DailyUsage> {
  await saveSetting(KEY_DAY, usage.day);
  await saveSetting(KEY_LESSONS, String(usage.lessons));
  await saveSetting(KEY_SPEAKING, String(usage.speaking));
  return usage;
}

/** Bitirilen ders oturumu (kelime dersi, seviye, tekrar, konu testi, ünite sınavı). */
export async function recordLessonUsage(now: Date = new Date()): Promise<DailyUsage> {
  const usage = await getDailyUsage(now);
  return write({ ...usage, lessons: usage.lessons + 1 });
}

export async function recordSpeakingUsage(count: number, now: Date = new Date()): Promise<DailyUsage> {
  const usage = await getDailyUsage(now);
  return count > 0 ? write({ ...usage, speaking: usage.speaking + count }) : usage;
}
