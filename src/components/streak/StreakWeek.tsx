import { Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';
import type { StreakWeekDay } from '@utils/streak';

interface StreakWeekProps {
  days: StreakWeekDay[];
  /** Kutlamada bugünün işareti yaylanarak belirsin. */
  animateToday?: boolean;
  size?: 'md' | 'lg';
}

/**
 * Pazartesiden pazara hafta şeridi: çalışılan gün dolu pirinç daire + tik,
 * korumayla kapatılan gün kar tanesi, bugün (henüz çalışılmadıysa) boş halka.
 * Renk seri rengi (brand.secondary) — marka yeşili "doğru cevap" anlamında
 * kullanıldığı için seriye karıştırılmaz.
 */
export function StreakWeek({ days, animateToday = false, size = 'md' }: StreakWeekProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const dot = size === 'lg' ? 38 : 30;
  const todayKey = days.find((day) => day.state === 'today')?.key;

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const isActive = day.state === 'active';
        const isFrozen = day.state === 'frozen';
        const circle = [
          styles.dot,
          { width: dot, height: dot, borderRadius: dot / 2 },
          isActive && styles.dotActive,
          isFrozen && styles.dotFrozen,
          day.state === 'today' && styles.dotToday,
          day.state === 'future' && styles.dotFuture,
        ];
        const icon = isActive ? (
          <Ionicons name="checkmark" size={dot * 0.5} color={colors.text.onAccent} />
        ) : isFrozen ? (
          <Ionicons name="snow" size={dot * 0.45} color={colors.text.onAccent} />
        ) : null;
        // Bugün tamamlandıysa kutlamada bugünün tiki sonradan "basılır".
        const popIn = animateToday && isActive && day.key === (todayKey ?? lastActiveKey(days));
        const label = t.streak.weekdaysShort[day.weekdayIndex];
        return (
          <View key={day.key} style={styles.column} accessible accessibilityLabel={`${label}: ${t.streak.dayA11y[day.state]}`}>
            <Text style={[styles.label, day.state === 'today' && styles.labelToday]}>{label}</Text>
            {popIn ? (
              <Animated.View entering={ZoomIn.delay(450).springify().damping(9)} style={circle}>
                {icon}
              </Animated.View>
            ) : (
              <View style={circle}>{icon}</View>
            )}
          </View>
        );
      })}
    </View>
  );
}

/** Kutlama anında bugün 'active' olur; şeritteki son aktif gün bugündür. */
function lastActiveKey(days: StreakWeekDay[]): string | undefined {
  return [...days].reverse().find((day) => day.state === 'active')?.key;
}

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, justifyContent: 'space-between' as const },
    column: { alignItems: 'center' as const, gap: spacing.xs, minWidth: 36 },
    label: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    labelToday: { fontFamily: fontFamily.bold, color: colors.brand.secondary },
    dot: {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      // Kaçırılan gün: dolu ama sönük — kartın zeminiyle karışmasın diye kenarlık tonu.
      backgroundColor: colors.border.default,
      borderRadius: radius.full,
    },
    dotActive: { backgroundColor: colors.brand.secondary },
    dotFrozen: { backgroundColor: colors.accent.slateBlue },
    dotToday: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.brand.secondary, borderStyle: 'dashed' as const },
    dotFuture: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border.default },
  };
}
