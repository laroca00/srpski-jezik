import { getServerState, recordLessonOnServer, recordSpeakingOnServer, type ServerView } from './serverService';
import type { DailyUsage } from '@utils/premium';

// Ücretsiz planın günlük sayaçları sunucuda; "gün" sunucu saati + cihazın
// saat dilimi (bkz. serverService). Gün değişince sunucu yeni satırla başlar.

export interface UsageView extends DailyUsage {
  online: boolean;
}

function toUsage(view: ServerView): UsageView {
  return { day: view.day, lessons: view.lessons, speaking: view.speaking, online: view.online };
}

export async function getDailyUsage(): Promise<UsageView> {
  return toUsage(await getServerState());
}

/** Bitirilen ders oturumu (kelime dersi, seviye, tekrar, konu testi, ünite sınavı). */
export async function recordLessonUsage(): Promise<UsageView> {
  return toUsage(await recordLessonOnServer());
}

export async function recordSpeakingUsage(count: number): Promise<UsageView> {
  return toUsage(await recordSpeakingOnServer(count));
}
