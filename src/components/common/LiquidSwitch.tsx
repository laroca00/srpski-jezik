import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useThemeColors, useThemedStyles, useTheme } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { easing } from '@design/animations';
import type { Colors } from '@design/colors';

/** Kanal 52 × 32, top yarıçapı 10 (web'deki liquid toggle ölçüleri). */
const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const KNOB = 20;
const KNOB_TOP = (TRACK_HEIGHT - KNOB) / 2;
/** Topların merkezleri: kapalıda 16, açıkta 36; her biri 12 px kayarak öbürüne akar. */
const OFF_CENTER = 16;
const ON_CENTER = 36;
const TRAVEL = 12;
const DROP = 5;
/** Dokunma alanı en az 44 × 44 olsun diye kanalın dışına taşan pay. */
const HIT_SLOP = { top: 6, bottom: 6, left: 4, right: 4 };
const DURATION = 500;

interface LiquidSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

/**
 * Uygulamanın anahtarı (sahibin isteği, 2 Aralık: web'deki "liquid toggle").
 * Web sürümü SVG goo filtresiyle iki topu birbirine eritiyor; RN'de o filtre
 * yok, aynı his iki top + aralarındaki köprüyle kuruluyor: kapalı top küçülüp
 * sağa akarken açık top soldan büyüyerek gelir, ikisi ortada ince bir boyunla
 * bağlı kalır. Açılınca topun üstünden küçük bir damla kopar.
 *
 * Kontrollü bileşen: değer dışarıdan gelir, hareket değeri izler (satıra basmak
 * da anahtarı oynatır). "Hareketi azalt" açıksa geçiş anlıktır.
 */
export function LiquidSwitch({ value, onValueChange, accessibilityLabel, disabled = false }: LiquidSwitchProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(value ? 1 : 0);
  const drop = useSharedValue(0);

  // Kanal kapalıyken nötr, açıkken marka yeşili; top iki temada da kanalın üstünde seçilir.
  const offColor = colors.border.strong;
  const onColor = colors.brand.primary;
  const knobColor = scheme === 'dark' ? colors.text.primary : colors.background.surface;

  useEffect(() => {
    const config = { duration: reduceMotion ? 0 : DURATION, easing: easing.standard };
    progress.value = withTiming(value ? 1 : 0, config);
    if (value && !reduceMotion) {
      drop.value = 0;
      drop.value = withTiming(1, { duration: 700, easing: easing.standard });
    } else {
      drop.value = 0;
    }
  }, [value, reduceMotion, progress, drop]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [offColor, onColor]),
  }));

  // Kapalı top: 16'dan 28'e kayar, 1'den 0'a küçülür.
  const offKnobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: OFF_CENTER - KNOB / 2 + TRAVEL * progress.value }, { scale: 1 - progress.value }],
  }));

  // Açık top: 24'ten 36'ya kayar, 0'dan 1'e büyür.
  const onKnobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ON_CENTER - TRAVEL - KNOB / 2 + TRAVEL * progress.value }, { scale: progress.value }],
  }));

  // İki top arasındaki boyun: yalnızca geçişin ortasında görünür, iki topun küçük olanından ince.
  const bridgeStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const left = OFF_CENTER + TRAVEL * p;
    const right = ON_CENTER - TRAVEL + TRAVEL * p;
    const thickness = KNOB * Math.min(p, 1 - p) * 1.2;
    return {
      left: Math.min(left, right),
      width: Math.abs(right - left),
      height: thickness,
      top: TRACK_HEIGHT / 2 - thickness / 2,
      opacity: thickness > 0.5 ? 1 : 0,
    };
  });

  // Damla: açık topun tepesinden kopup yukarı süzülür ve kaybolur.
  const dropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(drop.value, [0, 0.15, 1], [0, 1, 0]),
    transform: [{ translateY: interpolate(drop.value, [0, 1], [KNOB_TOP, -DROP * 1.5]) }, { scale: interpolate(drop.value, [0, 1], [1, 0.4]) }],
  }));

  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        tapFeedback();
        onValueChange(!value);
      }}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={disabled ? styles.disabled : undefined}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.bridge, { backgroundColor: knobColor }, bridgeStyle]} />
        <Animated.View style={[styles.knob, { backgroundColor: knobColor }, offKnobStyle]} />
        <Animated.View style={[styles.knob, { backgroundColor: knobColor }, onKnobStyle]} />
        <View pointerEvents="none" style={styles.dropLayer}>
          <Animated.View style={[styles.drop, { backgroundColor: knobColor }, dropStyle]} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

function createStyles(_colors: Colors) {
  return {
    track: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
    },
    knob: {
      position: 'absolute' as const,
      top: KNOB_TOP,
      left: 0,
      width: KNOB,
      height: KNOB,
      borderRadius: KNOB / 2,
    },
    bridge: {
      position: 'absolute' as const,
      borderRadius: KNOB / 2,
    },
    dropLayer: {
      position: 'absolute' as const,
      left: ON_CENTER - DROP / 2,
      top: 0,
    },
    drop: {
      width: DROP,
      height: DROP,
      borderRadius: DROP / 2,
    },
    disabled: { opacity: 0.4 },
  };
}
