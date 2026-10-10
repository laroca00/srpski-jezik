import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { runOnJS, useAnimatedProps, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';

interface ProgressBarProps {
  /** İşlenmiş (known + learning) kelime sayısı */
  current: number;
  total: number;
}

const RING_SIZE = 44;
const STROKE_WIDTH = 5;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressBar({ current, total }: ProgressBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const progress = useSharedValue(total > 0 ? current / total : 0);
  const [displayCurrent, setDisplayCurrent] = useState(current);

  useEffect(() => {
    progress.value = withTiming(total > 0 ? current / total : 0, { duration: 500 });
  }, [current, total, progress]);

  useAnimatedReaction(
    () => Math.round(progress.value * total),
    (value, previous) => {
      if (value !== previous) {
        runOnJS(setDisplayCurrent)(value);
      }
    },
    [total],
  );

  const animatedRingProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t.flashcardScreen.progress(displayCurrent, total)}</Text>
      <View style={styles.ringWrapper}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke={colors.background.secondary}
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          <AnimatedCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke={colors.brand.primary}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedRingProps}
            // SVG çemberi saat 3 yönünden başlar; -90deg ile üstten (saat 12) başlatılır.
            rotation={-90}
            originX={RING_SIZE / 2}
            originY={RING_SIZE / 2}
          />
        </Svg>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    label: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    ringWrapper: {
      width: RING_SIZE,
      height: RING_SIZE,
    },
  };
}
