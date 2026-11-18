import { Text, View } from 'react-native';
import { LedgePressable } from '@components/common/LedgePressable';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface OnboardingChoiceProps {
  title: string;
  description?: string;
  isActive: boolean;
  onPress: () => void;
  /** radio: gruptan tek seçim; checkbox: bağımsız aç/kapa. */
  kind?: 'radio' | 'checkbox';
}

/**
 * Onboarding adımlarındaki seçim satırı — tüm adımlar aynı görsel dili kullansın diye tek yerde.
 * Basılabilir olduğu için eşikli; seçim kenarlık + eşik rengiyle, yüz opak kalır.
 */
export function OnboardingChoice({ title, description, isActive, onPress, kind = 'radio' }: OnboardingChoiceProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const icon =
    kind === 'radio'
      ? isActive
        ? 'checkmark-circle'
        : 'ellipse-outline'
      : isActive
        ? 'checkbox'
        : 'square-outline';

  return (
    <LedgePressable
      faceColor={colors.background.surface}
      borderColor={isActive ? colors.brand.primary : colors.border.default}
      ledgeColor={isActive ? colors.brand.primary : colors.border.ledge}
      borderRadius={radius.lg}
      style={styles.choice}
      onPress={onPress}
      accessibilityRole={kind}
      accessibilityState={kind === 'radio' ? { selected: isActive } : { checked: isActive }}
      accessibilityLabel={description ? `${title}. ${description}` : title}
    >
      <View style={styles.textBlock}>
        <Text style={[styles.title, isActive && styles.titleActive]}>{title}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      <Ionicons name={icon} size={22} color={isActive ? colors.brand.primary : colors.border.strong} />
    </LedgePressable>
  );
}

function createStyles(colors: Colors) {
  return {
    choice: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      minHeight: minTouchSize,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    textBlock: { flexShrink: 1, flexGrow: 1 },
    title: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    titleActive: { color: colors.brand.primary },
    description: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },
  };
}
