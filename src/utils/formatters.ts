import type { Messages } from '@/i18n';

/**
 * Dile bağlı biçimlendiriciler sözlüğü parametre olarak alır (saf kalsınlar,
 * React dışından da çağrılabilsinler); dile özgü parçalar `t.format` içinde.
 */

/** 125 -> "2dk 5sn" / "2m 5s" */
export function formatDuration(t: Messages, totalSeconds: number): string {
  return t.format.duration(Math.floor(totalSeconds / 60), totalSeconds % 60);
}

/** "Bugün", "Dün", "X gün önce"; gelecekteki tarihte tam tarih. */
export function formatRelativeDate(t: Messages, date: Date, now: Date = new Date()): string {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / (24 * 60 * 60 * 1000));

  if (diffDays >= 0) return t.format.relativeDay(diffDays);
  return date.toLocaleDateString(t.format.dateLocale);
}

/** Türkçede işaret önde (%80), İngilizcede sonda (80%). */
export function formatPercentage(t: Messages, value: number): string {
  return t.format.percent(Math.round(value));
}

export function formatXp(value: number): string {
  return `${value} XP`;
}
