import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

interface StatsBarProps {
  streak: number;
  xp: number;
  hearts: number;
  courseLabel: string;
  statsLabel: (streak: number, xp: number, hearts: number) => string;
  onOpenCourse: () => void;
}

/**
 * Yolun üstündeki durum çubuğu (referanstaki gibi): solda kurs rozeti (araçlar
 * menüsünü açar), sağda seri, XP ve can; her sayı kendi renginde ikonuyla.
 */
export function StatsBar({ streak, xp, hearts, courseLabel, statsLabel, onOpenCourse }: StatsBarProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => {
          tapFeedback();
          onOpenCourse();
        }}
        accessibilityRole="button"
        accessibilityLabel={courseLabel}
        hitSlop={8}
        style={({ pressed }) => [styles.course, pressed && styles.pressed]}
      >
        {/* Sırbistan bayrağının üç şeridi (kırmızı, mavi, beyaz); tema token'larından. */}
        <View style={[styles.stripe, { backgroundColor: colors.accent.clay }]} />
        <View style={[styles.stripe, { backgroundColor: colors.accent.slateBlue }]} />
        <View style={[styles.stripe, { backgroundColor: colors.text.primary }]} />
      </Pressable>

      <View style={styles.stats} accessible accessibilityLabel={statsLabel(streak, xp, hearts)}>
        <Stat icon="flame" color={colors.brand.secondary} value={streak} />
        <Stat icon="flash" color={colors.accent.slateBlue} value={xp} />
        <Stat icon="heart" color={colors.feedback.error} value={hearts} />
      </View>
    </View>
  );
}

function Stat({ icon, color, value }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: number }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  );
}

function createStyles(_colors: Colors) {
  return {
    bar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      minHeight: minTouchSize,
    },
    course: { width: 34, height: 24, borderRadius: radius.sm, overflow: 'hidden' as const },
    stripe: { flexGrow: 1 },
    pressed: { opacity: 0.7 },
    stats: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.lg },
    stat: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    value: { fontFamily: fontFamily.bold, fontSize: fontSize.body, fontVariant: ['tabular-nums' as const] },
  };
}
