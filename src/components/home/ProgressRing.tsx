import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useThemeColors } from '@context/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  /** 0-1 arası */
  ratio: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  durationMs?: number;
  /** Halkanın ortasına konacak içerik (ör. bir sayı/etiket). */
  children?: ReactNode;
}

/**
 * Genel amaçlı animasyonlu circular progress — flashcard/quiz ekranlarındaki
 * özel ring implementasyonlarından bağımsız, Ana Sayfa ve gelecekteki
 * kullanımlar için tek, yeniden kullanılabilir bileşen.
 */
export function ProgressRing({
  ratio,
  size = 64,
  strokeWidth = 8,
  color,
  trackColor,
  durationMs = 700,
  children,
}: ProgressRingProps) {
  const colors = useThemeColors();
  const resolvedColor = color ?? colors.brand.primary;
  const resolvedTrackColor = trackColor ?? colors.background.secondary;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(Math.max(0, Math.min(1, ratio)), { duration: durationMs });
  }, [ratio, durationMs, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={resolvedTrackColor} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={resolvedColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center' },
});
