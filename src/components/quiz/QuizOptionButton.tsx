import { Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { timingConfig } from '@design/animations';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

export type QuizOptionState = 'default' | 'selected' | 'selected-correct' | 'selected-incorrect' | 'reveal-correct' | 'disabled';

interface QuizOptionButtonProps {
  label: string;
  state: QuizOptionState;
  onPress: () => void;
}

function getStatePalette(colors: Colors): Record<QuizOptionState, { bg: string; border: string; text: string }> {
  return {
    default: { bg: colors.background.surface, border: colors.border.default, text: colors.text.primary },
    // Kontrol öncesi seçim: marka rengi, doğru/yanlış rengi DEĞİL — henüz karar verilmedi.
    selected: { bg: colors.background.feature, border: colors.brand.primary, text: colors.brand.primary },
    'selected-correct': { bg: `${colors.feedback.success}1F`, border: colors.feedback.success, text: colors.feedback.success },
    'selected-incorrect': { bg: `${colors.feedback.error}1F`, border: colors.feedback.error, text: colors.feedback.error },
    'reveal-correct': { bg: `${colors.feedback.success}14`, border: colors.feedback.success, text: colors.feedback.success },
    disabled: { bg: colors.background.secondary, border: colors.border.default, text: colors.text.secondary },
  };
}

/** Şıklı soruların ortak seçenek butonu — durum bazlı renk kodlaması + press'te 0.95 scale. */
export function QuizOptionButton({ label, state, onPress }: QuizOptionButtonProps) {
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const scale = useSharedValue(1);
  const statePalette = getStatePalette(colors)[state];
  const isInteractive = state === 'default' || state === 'selected';

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        disabled={!isInteractive}
        onPressIn={() => {
          if (isInteractive) scale.value = withTiming(0.95, timingConfig.interaction);
        }}
        onPressOut={() => {
          scale.value = withTiming(1, timingConfig.interaction);
        }}
        onPress={onPress}
        // Gölge yalnızca opak zeminde: öteki durumların zemini yarı saydam
        // (doğru/yanlış tonu; koyu temada seçim de), Android'de gölgenin
        // dikdörtgen gövdesi butonun içinden görünüyordu.
        style={[
          styles.option,
          state === 'default' && shadows.soft,
          { backgroundColor: statePalette.bg, borderColor: statePalette.border },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: state === 'selected' || state.startsWith('selected-'), disabled: !isInteractive }}
      >
        <Text style={[styles.optionText, { color: statePalette.text }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

function createStyles(_colors: Colors) {
  return {
    option: {
      minHeight: minTouchSize,
      borderRadius: radius.md,
      borderWidth: 1.5,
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
