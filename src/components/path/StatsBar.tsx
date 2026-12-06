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
  /** Gösterilen can; sınırsızsa '∞'. */
  hearts: number | '∞';
  courseLabel: string;
  menuLabel: string;
  streakLabel: string;
  xpLabel: string;
  heartsLabel: string;
  onOpenMenu: () => void;
  onOpenStreak: () => void;
  onOpenXp: () => void;
  onOpenHearts: () => void;
}

/**
 * Yolun üstündeki durum çubuğu: solda araçlar menüsünü açan ikon, sağda seri,
 * XP ve can (her sayı kendi renginde ikonuyla) ve en sağda kursun dili olarak
 * Sırbistan bayrağı (yalnızca gösterge, basılmaz). 7 Aralık: üç sayı da
 * basılabilir (seri ekranı, İlerleme paneli, can alt sayfası); her biri en az
 * 44×44, görünüm aynı kaldı.
 */
export function StatsBar({
  streak,
  xp,
  hearts,
  courseLabel,
  menuLabel,
  streakLabel,
  xpLabel,
  heartsLabel,
  onOpenMenu,
  onOpenStreak,
  onOpenXp,
  onOpenHearts,
}: StatsBarProps) {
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
        <View style={styles.stats}>
          <Stat icon="flame" color={colors.brand.secondary} value={streak} label={streakLabel} onPress={onOpenStreak} />
          <Stat icon="flash" color={colors.accent.slateBlue} value={xp} label={xpLabel} onPress={onOpenXp} />
          <Stat icon="heart" color={colors.feedback.error} value={hearts} label={heartsLabel} onPress={onOpenHearts} />
        </View>
        {/* Gerçek Sırbistan bayrağı (arma dâhil): sistemin bayrak emojisi; elle çizilen armalı bayrak bu boyutta seçilmez. */}
        <Text style={styles.flag} allowFontScaling={false} accessibilityLabel={courseLabel}>
          {SERBIAN_FLAG}
        </Text>
      </View>
    </View>
  );
}

interface StatProps {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  value: number | string;
  label: string;
  onPress: () => void;
}

function Stat({ icon, color, value, label, onPress }: StatProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.stat, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.value, { color }]}>{value}</Text>
    </Pressable>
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
    // Basılabilir sayılar 44×44'ten küçük olmasın; aradaki boşluk dokunma alanına katıldı (görünür aralık aynı kaldı).
    stats: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    stat: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.xs,
      minWidth: minTouchSize,
      minHeight: minTouchSize,
      paddingHorizontal: spacing.xs,
      borderRadius: radius.md,
    },
    value: { fontFamily: fontFamily.bold, fontSize: fontSize.body, fontVariant: ['tabular-nums' as const] },
  };
}
