import type { Messages } from '@/i18n';

/**
 * Günlük hatırlatma planı — saf, bildirim API'sine dokunmaz.
 *
 * Hatırlatmalar "her gün 20:00" gibi tek bir tekrarlayan bildirim olarak
 * kurulmaz: bugünün mesajı kişiye özel ("Bugün 5 kelime kaldı", "6 günlük
 * serin bozulmasın") ve hedef tamamlandıysa hiç gönderilmemeli. Tekrarlayan
 * bildirimin içeriği sabittir ve hedef bitse de çalar. Bunun yerine önümüzdeki
 * günler için tek seferlik bildirimler planlanır ve uygulama her açıldığında /
 * ilerleme değiştiğinde plan baştan kurulur. Kullanıcı birkaç gün uygulamayı
 * açmasa bile genel hatırlatmalar REMINDER_DAYS_AHEAD gün boyunca gelmeye devam eder.
 */
export const REMINDER_DAYS_AHEAD = 7;

/** Ayarlar ekranındaki saat seçenekleri — serbest saat seçici yerine dar bir set (bkz. günlük hedef). */
export const REMINDER_TIME_OPTIONS = [
  { hour: 9, minute: 0 },
  { hour: 13, minute: 0 },
  { hour: 18, minute: 0 },
  { hour: 20, minute: 0 },
  { hour: 22, minute: 0 },
] as const;

export const DEFAULT_REMINDER_TIME = { hour: 20, minute: 0 } as const;

export interface ReminderPlanInput {
  /** Bildirim metninin dili — zamanlama anındaki profil dili. */
  t: Messages;
  now: Date;
  hour: number;
  minute: number;
  goal: number;
  studiedToday: number;
  streak: number;
  /**
   * O günün kelimesi (Ana Sayfa'daki "Günün kelimesi" ile aynı, bkz. utils/wordOfDay).
   * Verilirse ileriki günlerin genel mesajı yerine merak uyandıran soru gelir.
   */
  wordFor?: (date: Date) => string | null;
}

export interface PlannedReminder {
  date: Date;
  title: string;
  body: string;
}

export function formatReminderTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function todayMessage(t: Messages, goal: number, studiedToday: number, streak: number): Pick<PlannedReminder, 'title' | 'body'> {
  const copy = t.reminder;
  const wordsLeft = copy.wordsLeft(goal - studiedToday);
  if (streak >= 2) {
    return { title: copy.streakTitle(streak), body: copy.streakBody(wordsLeft) };
  }
  if (studiedToday > 0) {
    return { title: copy.almostTitle, body: copy.almostBody(wordsLeft) };
  }
  return { title: copy.defaultTitle, body: copy.defaultBody(wordsLeft) };
}

/**
 * İleriki günler için mesaj seriye bakmaz: o gün geldiğinde seri çoktan
 * değişmiş olabilir (bugün girmezse kırılır) ve yanlış sayı söylemek hiç
 * söylememekten kötü.
 */
function futureMessage(t: Messages, goal: number, word: string | null): Pick<PlannedReminder, 'title' | 'body'> {
  if (word) return { title: t.reminder.wordTitle(word), body: t.reminder.wordBody(goal) };
  return { title: t.reminder.defaultTitle, body: t.reminder.futureBody(goal) };
}

export function planReminders({ t, now, hour, minute, goal, studiedToday, streak, wordFor }: ReminderPlanInput): PlannedReminder[] {
  const plan: PlannedReminder[] = [];
  const todayAt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute);

  if (todayAt.getTime() > now.getTime() && studiedToday < goal) {
    plan.push({ date: todayAt, ...todayMessage(t, goal, studiedToday, streak) });
  }

  for (let offset = 1; offset <= REMINDER_DAYS_AHEAD; offset++) {
    // Tarih bileşenleriyle kurulur (ms eklemeyle değil) — DST geçişinde saat kaymasın.
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute);
    plan.push({ date, ...futureMessage(t, goal, wordFor ? wordFor(date) : null) });
  }
  return plan;
}
