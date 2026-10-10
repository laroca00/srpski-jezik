import { useEffect, useState } from 'react';
import { Text, type TextStyle } from 'react-native';
import { runOnJS, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
  style?: TextStyle | TextStyle[];
  prefix?: string;
  suffix?: string;
}

/** Sayaç değeri değiştiğinde yumuşakça (varsayılan 0.5sn) sayarak geçiş yapar — XP, skor gibi göstergeler için. */
export function AnimatedCounter({ value, durationMs = 500, style, prefix = '', suffix = '' }: AnimatedCounterProps) {
  const progress = useSharedValue(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    progress.value = withTiming(value, { duration: durationMs });
  }, [value, durationMs, progress]);

  useAnimatedReaction(
    () => Math.round(progress.value),
    (current, previous) => {
      if (current !== previous) {
        runOnJS(setDisplay)(current);
      }
    },
  );

  return (
    <Text style={style}>
      {prefix}
      {display}
      {suffix}
    </Text>
  );
}
