import { Text } from 'react-native';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

export type QuizOptionState = 'default' | 'selected' | 'selected-correct' | 'selected-incorrect' | 'reveal-correct' | 'disabled';

interface QuizOptionButtonProps {
  label: string;
  state: QuizOptionState;
  onPress: () => void;
}

/**
 * Durumu yüzün rengiyle değil kenarlık + eşik rengiyle anlatılır: yüz her
 * zaman opak yüzeydir, çünkü yarı saydam bir yüzün ardından koyu eşik
 * görünürdü (eski gölgeli butonda Android'de aynı kusur vardı).
 */
function getStatePalette(colors: Colors): Record<QuizOptionState, { border: string; ledge: string; text: string; depth: number }> {
  return {
    default: { border: colors.border.default, ledge: colors.border.ledge, text: colors.text.primary, depth: 4 },
    // Kontrol öncesi seçim: marka rengi, doğru/yanlış rengi DEĞİL — henüz karar verilmedi.
    selected: { border: colors.brand.primary, ledge: colors.brand.primary, text: colors.brand.primary, depth: 4 },
    'selected-correct': { border: colors.feedback.success, ledge: colors.feedback.success, text: colors.feedback.success, depth: 4 },
    'selected-incorrect': { border: colors.feedback.error, ledge: colors.feedback.error, text: colors.feedback.error, depth: 4 },
    'reveal-correct': { border: colors.feedback.success, ledge: colors.feedback.success, text: colors.feedback.success, depth: 4 },
    // Kontrolden sonra elenen şıklar düzleşir: eşiği olmayana basılmaz.
    disabled: { border: colors.border.default, ledge: colors.border.default, text: colors.text.secondary, depth: 0 },
  };
}

/** Şıklı soruların ortak seçenek butonu: eşikli yüzey, basınca çöker. */
export function QuizOptionButton({ label, state, onPress }: QuizOptionButtonProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const palette = getStatePalette(colors)[state];
  const isInteractive = state === 'default' || state === 'selected';

  return (
    <LedgePressable
      disabled={!isInteractive}
      onPress={onPress}
      faceColor={colors.background.surface}
      ledgeColor={palette.ledge}
      borderColor={palette.border}
      depth={palette.depth}
      style={styles.option}
      accessibilityRole="button"
      accessibilityState={{ selected: state === 'selected' || state.startsWith('selected-'), disabled: !isInteractive }}
    >
      <Text style={[styles.optionText, { color: palette.text }]}>{label}</Text>
    </LedgePressable>
  );
}

function createStyles(_colors: Colors) {
  return {
    option: {
      minHeight: minTouchSize + spacing.sm,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      justifyContent: 'center' as const,
    },
    optionText: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      textAlign: 'center' as const,
    },
  };
}
