import { useEffect } from 'react';
import Svg, { Circle } from 'react-native-svg';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { spinnerLayout } from '@design/components';
import { useDesignTokens } from '@context/ThemeContext';

interface LoadingSpinnerProps {
  size?: number;
}

/**
 * design/components.ts'teki spinnerConfig'in gerçek implementasyonu —
 * react-native-svg ile düz renkli bir yay çiziyor ve tüm SVG'yi
 * Reanimated'la sürekli döndürüyoruz.
 */
export function LoadingSpinner({ size = spinnerLayout.size }: LoadingSpinnerProps) {
  const { spinnerConfig } = useDesignTokens();
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: spinnerLayout.rotationDurationMs, easing: Easing.linear }), -1, false);
  }, [rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const radius = (size - spinnerLayout.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <Animated.View style={[{ width: size, height: size }, animatedStyle]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={spinnerConfig.color}
          strokeWidth={spinnerLayout.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.7} ${circumference}`}
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
