import { Pressable, Text } from 'react-native';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

/** Ayarlar'daki yan yana seçenek düğmesi (tema, hız, hedef, dil). Satır kabı `flexDirection: 'row'` olmalı. */
export function SegmentOption({ label, isActive, onPress }: { label: string; isActive: boolean; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, isActive && styles.optionActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
    >
      <Text style={[styles.text, isActive && styles.textActive]}>{label}</Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return {
    option: {
      flex: 1,
      minHeight: minTouchSize,
      justifyContent: 'center' as const,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.border.default,
      alignItems: 'center' as const,
    },
    optionActive: {
      borderColor: colors.brand.primary,
      backgroundColor: `${colors.brand.primary}14`,
    },
    text: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    textActive: { color: colors.brand.primary },
  };
}
