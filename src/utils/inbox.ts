import { formatReminderTime, planReminders } from '@utils/reminder';
import type { Messages } from '@/i18n';

/**
 * Ana Sayfa'daki zilin açtığı bildirim kutusu (25 Kasım, sahibin isteği: zil
 * doğrudan bir ayara gitmesin, uygulamadaki her şeyin bildirimi bir kutuya
 * düşsün, bugünün hatırlatıcıları da orada görünsün).
 *
 * Yeni tablo yok: kutu her açılışta mevcut veriden kurulur. Hatırlatıcı satırı
 * bildirimi kuran `planReminders` ile aynı metni taşır; başarımlar
 * `unlocked_achievement` tablosundaki açılma tarihinden gelir. Okunmamış
 * sayısı için yalnızca "kutu en son ne zaman açıldı" saklanır (inboxService).
 */
export type InboxKind = 'reminder' | 'achievement' | 'review' | 'streak' | 'goal' | 'weekly';

/** Satıra basınca gidilecek yer; ekran bunu rotaya çevirir. */
export type InboxTarget = 'lesson' | 'review' | 'streak' | 'stats' | 'weekly' | 'reminderSettings';

export interface InboxItem {
  id: string;
  kind: InboxKind;
  /** Bildirimin zamanı: sıralama ve okunmamış hesabı buna göre. */
  date: Date;
  title: string;
  body: string;
  /** Yalnızca hatırlatıcıda: saati gelmedi mi, geçti mi. */
  status?: 'upcoming' | 'sent';
  target?: InboxTarget;
}

export interface InboxInput {
  t: Messages;
  now: Date;
  reminder: { enabled: boolean; hour: number; minute: number };
  goal: number;
  studiedToday: number;
  streak: number;
  dueCount: number;
  /** Açılmış başarımlar (başlık zaten arayüz dilinde). */
  achievements: { id: string; title: string; description: string; unlockedAt: Date }[];
}

/** Bu kadar günden eski başarımlar kutuda gösterilmez (İstatistik'te zaten var). */
export const INBOX_ACHIEVEMENT_DAYS = 14;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** "07:05": hatırlatıcı ayarındaki biçimle aynı (Hermes'te ICU eksik, yerel saat biçimi yok). */
export function clockTime(date: Date): string {
  return formatReminderTime(date.getHours(), date.getMinutes());
}

export function buildInbox({ t, now, reminder, goal, studiedToday, streak, dueCount, achievements }: InboxInput): InboxItem[] {
  const copy = t.inbox;
  const today = startOfDay(now);
  const items: InboxItem[] = [];

  if (reminder.enabled) {
    // Gün başından planlanır: saati geçmiş bugünkü hatırlatıcı da (gönderildi) görünsün.
    const todays = planReminders({ t, now: today, hour: reminder.hour, minute: reminder.minute, goal, studiedToday, streak }).find(
      (planned) => startOfDay(planned.date).getTime() === today.getTime(),
    );
    if (todays) {
      const sent = todays.date.getTime() <= now.getTime();
      items.push({
        id: `reminder-${today.getTime()}`,
        kind: 'reminder',
        date: todays.date,
        title: todays.title,
        body: sent ? copy.reminderSent(clockTime(todays.date)) : copy.reminderUpcoming(clockTime(todays.date)),
        status: sent ? 'sent' : 'upcoming',
        target: 'lesson',
      });
    }
  }

  // Hedef tamam ve "seri bekliyor" zaten birbirini dışlar (biri studiedToday >= goal, öteki 0); else okunurluk için.
  if (studiedToday >= goal && goal > 0) {
    items.push({ id: `goal-${today.getTime()}`, kind: 'goal', date: today, title: copy.goalDoneTitle, body: copy.goalDoneBody(goal), target: 'stats' });
  } else if (streak > 0 && studiedToday === 0) {
    items.push({
      id: `streak-${today.getTime()}`,
      kind: 'streak',
      date: today,
      title: copy.streakRiskTitle(streak),
      body: copy.streakRiskBody,
      target: 'streak',
    });
  }

  if (dueCount > 0) {
    items.push({ id: `review-${today.getTime()}`, kind: 'review', date: today, title: copy.reviewTitle(dueCount), body: copy.reviewBody, target: 'review' });
  }

  // Pazar ve pazartesi haftalık özet "hazır" (Ana Sayfa'daki satırla aynı kural).
  if (now.getDay() === 0 || now.getDay() === 1) {
    items.push({ id: `weekly-${today.getTime()}`, kind: 'weekly', date: today, title: copy.weeklyTitle, body: copy.weeklyBody, target: 'weekly' });
  }

  const oldest = new Date(today.getFullYear(), today.getMonth(), today.getDate() - INBOX_ACHIEVEMENT_DAYS);
  for (const achievement of achievements) {
    if (achievement.unlockedAt.getTime() < oldest.getTime() || achievement.unlockedAt.getTime() > now.getTime()) continue;
    items.push({
      id: `achievement-${achievement.id}`,
      kind: 'achievement',
      date: achievement.unlockedAt,
      title: copy.achievementTitle(achievement.title),
      body: achievement.description,
      target: 'stats',
    });
  }

  // Yeniden eskiye. Saati gelmemiş hatırlatıcı zamanı en ileride olduğu için kendiliğinden en üstte.
  return items.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Okunmamış: kutu en son açıldıktan sonra zamanı gelmiş olanlar. Saati gelmemiş hatırlatıcı (zamanı ileride) sayılmaz. */
export function countUnread(items: InboxItem[], lastSeen: Date | null, now: Date): number {
  return items.filter((item) => {
    if (item.date.getTime() > now.getTime()) return false;
    return lastSeen === null || item.date.getTime() > lastSeen.getTime();
  }).length;
}

/** Bugün / daha önce ayrımı (kutudaki iki grup). */
export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}
