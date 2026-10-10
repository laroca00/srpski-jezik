import { Pressable, Text, View } from 'react-native';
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

/** "İLERLEMEN" özeti: seviye hâkimiyeti + dört beceri + seviye/XP. Dokununca İlerleme ekranı. */
export function ProgressSummaryCard({ onPress }: { onPress: () => void }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const dashboard = useProgressDashboard();
  const { totalXp, level } = useGamificationContext();
  const t = useT();

  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t.progress.eyebrow}</Text>
        {dashboard && (
          <Text style={styles.level}>
            A1 · {t.format.percent(Math.round(dashboard.levelProgress * 100))}
          </Text>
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
        <Text style={styles.footerText}>
          {t.stats.level(level?.level ?? 1)} · {totalXp} XP
        </Text>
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
      borderColor: colors.border.subtle,
      padding: spacing.md,
      gap: spacing.md,
    },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    eyebrow: { fontFamily: fontFamily.bold, fontSize: fontSize.micro, letterSpacing: 1.6, color: colors.brand.primary },
    level: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.text.primary },
    skills: { gap: spacing.sm },
    footer: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    footerText: { flexGrow: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
