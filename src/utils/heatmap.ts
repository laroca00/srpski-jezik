/**
 * Çalışma takvimi: son N haftanın her günü bir hücre, haftalar sütun, günler pazartesiden
 * başlayan satır (Sırbistan ve Türkiye'de hafta pazartesi başlar). Son sütun bugünün
 * haftası; bugünden sonraki günler boş ("future"). Durum daily_activity'den gelir:
 * aktif, korumayla kapatılmış (frozen) ya da hiçbiri.
 */
export type HeatCell = { key: string; state: 'active' | 'frozen' | 'none' | 'future' };

/** YYYY-AA-GG, yerel gün (utils/streak.toLocalDateKey ile aynı biçim). */
function keyOf(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Pazartesi = 0 … pazar = 6. */
function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function buildHeatmap(today: Date, statuses: Record<string, 'active' | 'frozen'>, weeks: number): HeatCell[][] {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const firstMonday = new Date(base);
  firstMonday.setDate(base.getDate() - weekdayIndex(base) - (weeks - 1) * 7);

  const columns: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: HeatCell[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(firstMonday);
      day.setDate(firstMonday.getDate() + w * 7 + d);
      const key = keyOf(day);
      column.push({ key, state: day > base ? 'future' : (statuses[key] ?? 'none') });
    }
    columns.push(column);
  }
  return columns;
}

/** Takvimin ilk ve son günü: veritabanı sorgusunun aralığı. */
export function heatmapRange(today: Date, weeks: number): { from: string; to: string } {
  const columns = buildHeatmap(today, {}, weeks);
  return { from: columns[0][0].key, to: keyOf(today) };
}

export function activeDayCount(columns: HeatCell[][]): number {
  return columns.flat().filter((cell) => cell.state === 'active').length;
}
