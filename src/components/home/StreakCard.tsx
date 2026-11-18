import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedIcon } from '@components/common/AnimatedIcon';
import { StreakWeek } from '@components/streak/StreakWeek';
import { useStreakWeek } from '@hooks/useStreakWeek';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

/**
 * Ana Sayfa'daki seri kartı: sayı + durum + hafta şeridi. Seri risk altındaysa
 * (dün çalışıldı, bugün henüz değil) alev sönük değil ama metin uyarır —
 * kaybetme korkusu değil, hatırlatma tonu.
 */
export function StreakCard({ onPress }: { onPress: () => void }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { streak, streakDoneToday, streakFreezes } = useGamificationContext();
  const week = useStreakWeek();
  const t = useT();
  const copy = t.streak;

  const status = streakDoneToday
    ? { title: copy.doneToday, body: copy.doneTodayBody }
    : streak > 0
      ? { title: copy.atRisk, body: copy.atRiskBody }
      : { title: copy.startToday, body: copy.startTodayBody };

  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${copy.banner(streak)}. ${status.title}`}>
      <View style={styles.top}>
        <View style={[styles.flame, !streakDoneToday && styles.flameIdle]}>
          <AnimatedIcon name="flame" size={26} color={streakDoneToday ? colors.text.onAccent : colors.brand.secondary} motion="flicker" playKey={streakDoneToday} />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.count}>{copy.banner(streak)}</Text>
          <Text style={[styles.status, !streakDoneToday && streak > 0 && styles.statusRisk]}>{status.title}</Text>
        </View>
        {streakFreezes > 0 && (
          <View style={styles.freezePill}>
            <Ionicons name="snow" size={12} color={colors.accent.slateBlue} />
            <Text style={styles.freezeText}>{streakFreezes}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={18} color={colors.text.placeholder} />
      </View>
      <StreakWeek days={week} />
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
      padding: spacing.md,
      gap: spacing.md,
    },
    top: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    flame: {
      width: 48,
      height: 48,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.secondary,
    },
    flameIdle: { backgroundColor: colors.background.secondary },
    textBlock: { flexShrink: 1, flexGrow: 1 },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    status: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    statusRisk: { fontFamily: fontFamily.semiBold, color: colors.brand.secondary },
    freezePill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 3,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    freezeText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.accent.slateBlue },
  };
}
