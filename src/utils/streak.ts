/**
 * Günlük seri + seri koruma (streak freeze) kuralı — saf, veritabanına dokunmaz.
 *
 * Seri UYGULAMAYI AÇMAKLA değil, o gün bir oturum bitirip XP kazanmakla uzar.
 * Eski sürüm açılışta ilerletiyordu: uygulamayı açıp kapatan kullanıcı hiç
 * çalışmadan seriyi koruyordu.
 *
 * İki adım:
 * - `settleStreak` (açılışta ve her aktivitede): bugünden ÖNCE kaçırılan
 *   günleri kapatır. Koruma yetiyorsa o günler "donmuş" sayılır ve seri
 *   yaşar; yetmiyorsa seri 0'a düşer ve korumalara dokunulmaz (kısmi harcama
 *   hiçbir şey kurtarmaz). Bugün henüz çalışılmadıysa seri kırılmış SAYILMAZ —
 *   gün bitmedi, yalnızca "risk altında".
 * - `advanceStreak` (oturum bitince): önce settle, sonra bugünü seriye ekler.
 *   Donmuş günler seriyi UZATMAZ, yalnızca kırılmasını önler.
 *
 * Serinin her 7. gününde bir koruma kazanılır, en fazla MAX_STREAK_FREEZES.
 *
 * Tarihler "YYYY-MM-DD" biçiminde ve YEREL saate göredir. Eski sürüm
 * `toISOString()` (UTC) kullanıyordu: Türkiye'de (UTC+3) gece 00:00-03:00
 * arası açılışlar bir önceki güne yazılıyordu.
 */
export const MAX_STREAK_FREEZES = 2;
export const FREEZE_EARN_INTERVAL_DAYS = 7;

export interface StreakState {
  /** Seriyi taşıyan son gün — korumayla kapatılan gün de sayılır. */
  lastActiveDate: string | null;
  current: number;
  longest: number;
  freezes: number;
}

export interface StreakAdvance {
  state: StreakState;
  /** Bu adımda korumayla kapatılan günler (eskiden yeniye). */
  frozenDates: string[];
  freezeEarned: boolean;
  /** Seri kırıldı (önceden en az 2 günlük bir seri vardı). */
  streakLost: boolean;
  /** Bu adımda bugün seriye eklendi — kutlama bunu bekler. */
  extendedToday: boolean;
}

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Anahtarlar UTC gece yarısı olarak yorumlanır; DST kayması farkı bozamaz. */
export function daysBetweenKeys(fromKey: string, toKey: string): number {
  return Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / MS_PER_DAY);
}

export function addDaysToKey(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

function unchanged(state: StreakState): StreakAdvance {
  return { state, frozenDates: [], freezeEarned: false, streakLost: false, extendedToday: false };
}

/** Bugünden önce kaçırılan günleri korumayla kapatır ya da seriyi 0'a düşürür. */
export function settleStreak(state: StreakState, today: string): StreakAdvance {
  if (!state.lastActiveDate || state.current === 0) return unchanged(state);
  const gap = daysBetweenKeys(state.lastActiveDate, today);
  // gap <= 0: saat geri alınmış; gap 1: dün aktifti, bugün henüz risk altında.
  if (gap <= 1) return unchanged(state);

  const missed = gap - 1;
  if (missed <= state.freezes) {
    const lastActive = state.lastActiveDate;
    return {
      state: { ...state, lastActiveDate: addDaysToKey(today, -1), freezes: state.freezes - missed },
      frozenDates: Array.from({ length: missed }, (_, i) => addDaysToKey(lastActive, i + 1)),
      freezeEarned: false,
      streakLost: false,
      extendedToday: false,
    };
  }
  return { ...unchanged({ ...state, current: 0 }), streakLost: state.current >= 2 };
}

/** Bugün bir oturum bitti: kaçırılan günleri kapat, sonra bugünü seriye ekle. */
export function advanceStreak(state: StreakState, today: string): StreakAdvance {
  if (state.lastActiveDate === today) return unchanged(state);
  if (state.lastActiveDate && daysBetweenKeys(state.lastActiveDate, today) <= 0) return unchanged(state);

  const settled = settleStreak(state, today);
  const base = settled.state;
  const continues = base.current > 0 && base.lastActiveDate === addDaysToKey(today, -1);
  const current = continues ? base.current + 1 : 1;

  let freezes = base.freezes;
  const freezeEarned = current % FREEZE_EARN_INTERVAL_DAYS === 0 && freezes < MAX_STREAK_FREEZES;
  if (freezeEarned) freezes += 1;

  return {
    state: { lastActiveDate: today, current, longest: Math.max(base.longest, current), freezes },
    frozenDates: settled.frozenDates,
    freezeEarned,
    streakLost: settled.streakLost,
    extendedToday: true,
  };
}

export type StreakDayState = 'active' | 'frozen' | 'missed' | 'today' | 'future';

export interface StreakWeekDay {
  key: string;
  /** 0 = pazartesi … 6 = pazar. */
  weekdayIndex: number;
  state: StreakDayState;
}

/**
 * İçinde bulunulan takvim haftası, pazartesiden pazara. Bugün henüz
 * çalışılmadıysa 'today' (bekliyor), çalışıldıysa kayıttan 'active' gelir.
 */
export function buildStreakWeek(today: string, activity: Record<string, 'active' | 'frozen'>): StreakWeekDay[] {
  const weekday = new Date(Date.parse(`${today}T00:00:00Z`)).getUTCDay();
  const monday = addDaysToKey(today, -((weekday + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const key = addDaysToKey(monday, index);
    const offset = daysBetweenKeys(today, key);
    const state: StreakDayState = activity[key] ?? (offset === 0 ? 'today' : offset > 0 ? 'future' : 'missed');
    return { key, weekdayIndex: index, state };
  });
}

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 180, 365] as const;

/** Sıradaki kilometre taşı; listedekilerin hepsi geçildiyse bir sonraki 100'ün katı. */
export function nextStreakMilestone(current: number): number {
  return STREAK_MILESTONES.find((milestone) => milestone > current) ?? (Math.floor(current / 100) + 1) * 100;
}
