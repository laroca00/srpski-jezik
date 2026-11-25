import { Pressable, Text, View } from 'react-native';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { Ionicons } from '@expo/vector-icons';
import { SkillBar } from '@components/progress/SkillBar';
import { buildSkillRows } from '@components/progress/skillRows';
import { useProgressDashboard } from '@hooks/useProgressDashboard';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

/** Ana Sayfa'da istediğin dört beceri; okuma yalnızca İlerleme ekranında (kart kısa kalsın). */
const HOME_SKILLS = new Set(['vocabulary', 'grammar', 'listening', 'speaking']);

/** "İlerlemen" özeti: seviye hâkimiyeti + dört beceri + seviye/XP. Dokununca İlerleme ekranı. */
export function ProgressSummaryCard({ onPress }: { onPress: () => void }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const dashboard = useProgressDashboard();
  const { totalXp, level } = useGamificationContext();
  const t = useT();

  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <CardMark icon="chart-donut" />
      <View style={styles.header}>
        <CardTitle icon="chart-donut">
          <Text style={styles.title}>{t.progress.eyebrow}</Text>
        </CardTitle>
        {dashboard && (
          <View style={styles.levelBlock}>
            <Text style={styles.levelName}>A1</Text>
            <Text style={styles.level}>{t.format.percent(Math.round(dashboard.levelProgress * 100))}</Text>
          </View>
        )}
      </View>
      {dashboard && (
        <View style={styles.skills}>
          {buildSkillRows(dashboard, t, colors)
            .filter((row) => HOME_SKILLS.has(row.skill))
            .map((row) => (
              <SkillBar key={row.skill} label={row.label} value={row.value} ratio={row.ratio} color={row.color} compact />
            ))}
        </View>
      )}
      <View style={styles.footer}>
        <Ionicons name="ribbon" size={14} color={colors.brand.secondary} />
        <Text style={styles.footerText}>{t.stats.level(level?.level ?? 1)}</Text>
        <Text style={styles.footerXp}>{totalXp} XP</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.text.placeholder} />
      </View>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      backgroundColor: colors.background.surface,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border.default,
      padding: spacing.lg,
      gap: spacing.md,
      overflow: 'hidden' as const,
    },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    levelBlock: { flexDirection: 'row' as const, alignItems: 'baseline' as const, gap: spacing.sm },
    levelName: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    level: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary, fontVariant: ['tabular-nums' as const] },
    skills: { gap: spacing.sm },
    footer: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    footerText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    footerXp: { flexGrow: 1, fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
  };
}
