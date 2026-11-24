import { activeDayCount, buildHeatmap, heatmapRange } from '@utils/heatmap';

// 24 Kasım 2026 salı.
const TUESDAY = new Date(2026, 10, 24, 21, 0);

describe('buildHeatmap', () => {
  it('haftalar sütun, pazartesiden başlar, son sütun bugünün haftası', () => {
    const columns = buildHeatmap(TUESDAY, {}, 12);
    expect(columns).toHaveLength(12);
    expect(columns.every((column) => column.length === 7)).toBe(true);
    expect(columns[11][0].key).toBe('2026-11-23');
    expect(columns[11][1].key).toBe('2026-11-24');
    expect(columns[0][0].key).toBe('2026-09-07');
  });

  it('bugünden sonrası future, öncesi durumunu alır', () => {
    const columns = buildHeatmap(TUESDAY, { '2026-11-24': 'active', '2026-11-23': 'frozen' }, 2);
    expect(columns[1].map((cell) => cell.state)).toEqual(['frozen', 'active', 'future', 'future', 'future', 'future', 'future']);
    expect(columns[0].every((cell) => cell.state === 'none')).toBe(true);
  });

  it('ay ve yıl geçişinde gün atlamaz', () => {
    const columns = buildHeatmap(new Date(2027, 0, 3), {}, 2);
    expect(columns.flat().map((c) => c.key).slice(0, 8)).toEqual([
      '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28',
    ]);
  });

  it('aralık ilk hücreden bugüne, aktif gün sayısı', () => {
    expect(heatmapRange(TUESDAY, 12)).toEqual({ from: '2026-09-07', to: '2026-11-24' });
    expect(activeDayCount(buildHeatmap(TUESDAY, { '2026-11-20': 'active', '2026-11-21': 'frozen', '2026-11-24': 'active' }, 4))).toBe(2);
  });
});
