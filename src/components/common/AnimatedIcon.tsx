import { useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type IoniconName = keyof typeof Ionicons.glyphMap;

/**
 * Bir kerelik ikon hareketleri — yalnızca seyrek anlar için (sonuç, seri,
 * başarım). Sık görülen yerlerde (liste satırı, sekme) kullanılmaz; sürekli
 * dönen/nefes alan döngü yoktur (animate-expo: "delight budget" seyrek anlarda).
 *
 * - `pop`: 0.6'dan yay ile yerine oturur (tamamlanma, kupa, onay).
 * - `flicker`: alev gibi iki kısa sarsıntı + hafif büyüme (seri canlandı).
 * - `wiggle`: zil gibi sağa sola iki salınım (hatırlatma, dikkat).
 * - `rise`: aşağıdan kalkıp yerine oturur (yeni seviye, ödül).
 */
export type IconMotion = 'pop' | 'flicker' | 'wiggle' | 'rise';

interface AnimatedIconProps {
  name: IoniconName;
  size: number;
  color: string;
  motion: IconMotion;
  /** Değiştiğinde hareket yeniden oynar (ör. seri bugün tamamlandı). Verilmezse yalnızca ilk görünümde. */
  playKey?: string | number | boolean;
  /** Ekranın diğer öğeleriyle çakışmasın diye gecikme (ms). */
  delay?: number;
}

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const POP_SPRING = { duration: 450, dampingRatio: 0.55 };

export function AnimatedIcon({ name, size, color, motion, playKey, delay = 0 }: AnimatedIconProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);
  const lift = useSharedValue(0);

  useEffect(() => {
    // Hareketi azalt: ikon olduğu yerde durur, anlamı zaten ikonun kendisinde.
    if (reduceMotion) return;
    if (motion === 'pop') {
      scale.set(0.6);
      scale.set(withDelay(delay, withSpring(1, POP_SPRING)));
    } else if (motion === 'flicker') {
      scale.set(withDelay(delay, withSequence(withTiming(1.15, { duration: 140, easing: EASE_OUT }), withSpring(1, POP_SPRING))));
      rotate.set(
        withDelay(
          delay,
          withSequence(
            withTiming(-6, { duration: 70 }),
            withTiming(5, { duration: 90 }),
            withTiming(-3, { duration: 90 }),
            withTiming(0, { duration: 120, easing: EASE_OUT }),
          ),
        ),
      );
    } else if (motion === 'wiggle') {
      rotate.set(
        withDelay(
          delay,
          withSequence(
            withTiming(-14, { duration: 90 }),
            withTiming(12, { duration: 110 }),
            withTiming(-8, { duration: 110 }),
            withTiming(0, { duration: 160, easing: EASE_OUT }),
          ),
        ),
      );
    } else {
      lift.set(size * 0.35);
      scale.set(0.85);
      lift.set(withDelay(delay, withTiming(0, { duration: 380, easing: EASE_OUT })));
      scale.set(withDelay(delay, withSpring(1, POP_SPRING)));
    }
    // playKey yeniden oynatmak için; diğerleri sabit.
  }, [playKey, reduceMotion, motion, delay, size, scale, rotate, lift]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.get() }, { rotate: `${rotate.get()}deg` }, { scale: scale.get() }],
  }));

  return (
    <Animated.View style={style} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Ionicons name={name} size={size} color={color} />
    </Animated.View>
  );
}
