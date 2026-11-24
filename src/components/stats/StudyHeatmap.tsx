import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Card } from '@components/common/Card';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getDailyActivity, type DayStatus } from '@services/gamificationService';
import { activeDayCount, buildHeatmap, heatmapRange, type HeatCell } from '@utils/heatmap';
import type { Colors } from '@design/colors';

const WEEKS = 12;
const CELL = 16;
const GAP = 4;

/**
 * Son 12 haftanın çalışma takvimi (daily_activity): aktif gün yeşil, korumayla
 * kapatılan gün seri rengi. Gün bir kez, useState başlatıcısında okunur.
 */
export function StudyHeatmap() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useLocale();
  const [today] = useState(() => new Date());
  const [statuses, setStatuses] = useState<Record<string, DayStatus>>({});

  useEffect(() => {
    let active = true;
    const { from, to } = heatmapRange(today, WEEKS);
    getDailyActivity(from, to)
      .then((value) => {
        if (active) setStatuses(value);
      })
      .catch((error) => console.warn('[StudyHeatmap] okunamadı:', error));
    return () => {
      active = false;
    };
  }, [today]);

  const columns = buildHeatmap(today, statuses, WEEKS);
  const count = activeDayCount(columns);
  const fill = (cell: HeatCell) =>
    cell.state === 'active'
      ? colors.brand.primary
      : cell.state === 'frozen'
        ? colors.brand.secondary
        : cell.state === 'none'
          ? colors.border.default
          : 'transparent';

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{t.stats.heatmapTitle(count, WEEKS)}</Text>
      <View style={styles.grid} accessible accessibilityLabel={t.stats.heatmapTitle(count, WEEKS)}>
        {columns.map((column) => (
          <View key={column[0].key} style={styles.column}>
            {column.map((cell) => (
              <View key={cell.key} style={[styles.cell, { backgroundColor: fill(cell) }]} />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={[styles.dot, { backgroundColor: colors.brand.primary }]} />
        <Text style={styles.legendText}>{t.stats.heatmapActive}</Text>
        <View style={[styles.dot, { backgroundColor: colors.brand.secondary }]} />
        <Text style={styles.legendText}>{t.stats.heatmapFrozen}</Text>
      </View>
    </Card>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { gap: spacing.md },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    grid: { flexDirection: 'row' as const, gap: GAP, alignSelf: 'center' as const },
    column: { gap: GAP },
    cell: { width: CELL, height: CELL, borderRadius: 4 },
    legend: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    dot: { width: 10, height: 10, borderRadius: 3, marginLeft: spacing.sm },
    legendText: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
