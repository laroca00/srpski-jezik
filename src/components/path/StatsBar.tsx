import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

/** U+1F1F7 U+1F1F8: bölgesel gösterge harfleri R + S. */
const SERBIAN_FLAG = '🇷🇸';

interface StatsBarProps {
  streak: number;
  xp: number;
  hearts: number;
  courseLabel: string;
  menuLabel: string;
  statsLabel: (streak: number, xp: number, hearts: number) => string;
  onOpenMenu: () => void;
}

/**
 * Yolun üstündeki durum çubuğu: solda araçlar menüsünü açan ikon, sağda seri,
 * XP ve can (her sayı kendi renginde ikonuyla) ve en sağda kursun dili olarak
 * Sırbistan bayrağı (yalnızca gösterge, basılmaz).
 */
export function StatsBar({ streak, xp, hearts, courseLabel, menuLabel, statsLabel, onOpenMenu }: StatsBarProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => {
          tapFeedback();
          onOpenMenu();
        }}
        accessibilityRole="button"
        accessibilityLabel={menuLabel}
        style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
      >
        <Ionicons name="grid-outline" size={22} color={colors.text.primary} />
      </Pressable>

      <View style={styles.right}>
        <View style={styles.stats} accessible accessibilityLabel={statsLabel(streak, xp, hearts)}>
          <Stat icon="flame" color={colors.brand.secondary} value={streak} />
          <Stat icon="flash" color={colors.accent.slateBlue} value={xp} />
          <Stat icon="heart" color={colors.feedback.error} value={hearts} />
        </View>
        {/* Gerçek Sırbistan bayrağı (arma dâhil): sistemin bayrak emojisi; elle çizilen armalı bayrak bu boyutta seçilmez. */}
        <Text style={styles.flag} allowFontScaling={false} accessibilityLabel={courseLabel}>
          {SERBIAN_FLAG}
        </Text>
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

function createStyles(colors: Colors) {
  return {
    bar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      minHeight: minTouchSize,
    },
    menu: {
      width: minTouchSize,
      height: minTouchSize,
      borderRadius: radius.md,
      backgroundColor: colors.background.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    right: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.lg },
    flag: { fontSize: 30, lineHeight: 36 },
    pressed: { opacity: 0.7 },
    stats: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.lg },
    stat: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    value: { fontFamily: fontFamily.bold, fontSize: fontSize.body, fontVariant: ['tabular-nums' as const] },
  };
}
