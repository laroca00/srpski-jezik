import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface SkillBarProps {
  label: string;
  /** Sağda gösterilen değer ("%64", "42 kelime", "Henüz veri yok"). */
  value: string;
  /** 0-1. */
  ratio: number;
  color: string;
  hint?: string;
  compact?: boolean;
}

/** Beceri satırı: ad + değer + yaylanarak dolan çubuk + isteğe bağlı açıklama. */
export function SkillBar({ label, value, ratio, color, hint, compact = false }: SkillBarProps) {
  const styles = useThemedStyles(createStyles);
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withSpring(Math.max(0, Math.min(1, ratio)), springConfig);
  }, [fill, ratio]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={compact ? styles.compact : styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.header}>
        <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
        <Text style={[styles.value, compact && styles.valueCompact]}>{value}</Text>
      </View>
      <View style={[styles.track, compact && styles.trackCompact]}>
        <Animated.View style={[styles.fill, { backgroundColor: color }, fillStyle]} />
      </View>
      {hint && !compact && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: { gap: spacing.xs, paddingVertical: spacing.sm },
    compact: { gap: 4 },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'baseline' as const, gap: spacing.sm },
    label: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    labelCompact: { fontFamily: fontFamily.medium, fontSize: fontSize.caption },
    value: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary },
    valueCompact: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    track: { height: 8, borderRadius: radius.full, backgroundColor: colors.border.default, overflow: 'hidden' as const },
    trackCompact: { height: 5 },
    fill: { height: '100%' as const, borderRadius: radius.full },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
