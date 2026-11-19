import { useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useThemeColors } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PIECE_COUNT = 24;

// Bilinçli olarak kısıtlı, mat bir palet — rastgele "parti" renkleri yerine
// uygulamanın kendi kategori/marka tonları (bkz. design/colors.ts, categoriesData.ts).
function getConfettiColors(colors: Colors): string[] {
  return [colors.brand.primary, colors.accent.clay, colors.accent.slateBlue, colors.accent.wine, colors.brand.secondary, colors.text.primary];
}

interface ConfettiPieceConfig {
  startX: number;
  driftX: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  spin: number;
}

function ConfettiPiece({ config }: { config: ConfettiPieceConfig }) {
  const translateY = useSharedValue(-40);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      config.delay,
      withTiming(SCREEN_HEIGHT * 0.55, { duration: config.duration, easing: Easing.out(Easing.quad) }),
    );
    translateX.value = withDelay(config.delay, withTiming(config.driftX, { duration: config.duration }));
    rotate.value = withDelay(config.delay, withTiming(config.spin, { duration: config.duration }));
    opacity.value = withDelay(config.delay + config.duration * 0.65, withTiming(0, { duration: config.duration * 0.35 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        { left: config.startX, width: config.size, height: config.size * 1.6, backgroundColor: config.color },
        style,
      ]}
    />
  );
}

/**
 * Basit tohumlu sözde rastgele üretici (mulberry32). Render saf kalsın diye
 * Math.random yerine: aynı tohum aynı patlamayı verir, React Compiler da
 * yeniden render'da parçaların yer değiştirmeyeceğinden emin olur.
 */
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CONFETTI_SEED = 0x5e4b1a;

/** Kategori %100 "biliyorum" ile tamamlandığında kısa süreliğine gösterilen konfeti patlaması. */
export function ConfettiBurst() {
  const colors = useThemeColors();
  const confettiColors = useMemo(() => getConfettiColors(colors), [colors]);

  const pieces = useMemo<ConfettiPieceConfig[]>(
    () => {
      const random = seededRandom(CONFETTI_SEED);
      return Array.from({ length: PIECE_COUNT }, (_, index) => {
        const startX = random() * SCREEN_WIDTH;
        return {
          startX,
          driftX: (random() - 0.5) * 140,
          size: 6 + random() * 6,
          color: confettiColors[index % confettiColors.length],
          duration: 1300 + random() * 900,
          delay: random() * 250,
          spin: 360 * (random() > 0.5 ? 1 : -1),
        };
      });
    },
    [confettiColors],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((config, index) => (
        <ConfettiPiece key={index} config={config} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
    borderRadius: 2,
  },
});
