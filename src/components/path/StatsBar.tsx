import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

/** U+1F1F7 U+1F1F8: bölgesel gösterge harfleri R + S. */
const SERBIAN_FLAG = '🇷🇸';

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
        {/* Gerçek Sırbistan bayrağı (arma dâhil): sistemin bayrak emojisi; elle çizilen armalı bayrak bu boyutta seçilmez. */}
        <Text style={styles.flag} allowFontScaling={false}>
          {SERBIAN_FLAG}
        </Text>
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
    course: { minWidth: minTouchSize, minHeight: minTouchSize, alignItems: 'flex-start' as const, justifyContent: 'center' as const },
    flag: { fontSize: 30, lineHeight: 36 },
    pressed: { opacity: 0.7 },
    stats: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.lg },
    stat: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    value: { fontFamily: fontFamily.bold, fontSize: fontSize.body, fontVariant: ['tabular-nums' as const] },
  };
}
