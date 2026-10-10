import { Text, View } from 'react-native';
import { badgeBase } from '@design/components';
import { fontFamily, fontSize } from '@design/typography';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface BadgeProps {
  label: string;
  /** Zemin rengi — verilmezse marka rengi kullanılır. */
  color?: string;
}

export function Badge({ label, color }: BadgeProps) {
  const colors = useThemeColors();
  const { badgeTextColor } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[badgeBase, { backgroundColor: color ?? colors.brand.primary }]}>
      <Text style={[styles.text, { color: badgeTextColor }]}>{label}</Text>
    </View>
  );
}

function createStyles(_colors: Colors) {
  return {
    text: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
    },
  };
}
