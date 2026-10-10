import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { springConfig, timingConfig } from '@design/animations';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CARD_WIDTH = SCREEN_WIDTH * 0.95;
export const CARD_HEIGHT = SCREEN_HEIGHT * 0.7;

const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.28;
const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.16;
const VELOCITY_THRESHOLD = 800;

interface UseFlashcardGesturesParams {
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  onSwipeDown: () => void;
}

/**
 * Kartın swipe (kaydırma) davranışını yönetir. Tap-to-flip kasıtlı olarak
 * burada değil — FlashcardCard içinde düz RN `Pressable` ile yapılır, çünkü
 * Pan gesture'ı saran bir View içine iç içe Pressable koymak (klasik
 * "Tinder card" deseni) hem swipe'ı hem de nested buton tıklamalarını
 * (AudioButton) çakışma olmadan çalıştırır.
 */
export function useFlashcardGestures({ onSwipeRight, onSwipeLeft, onSwipeDown }: UseFlashcardGesturesParams) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const resetPosition = (animated = true) => {
    'worklet';
    if (animated) {
      translateX.value = withSpring(0, springConfig);
      translateY.value = withSpring(0, springConfig);
    } else {
      translateX.value = 0;
      translateY.value = 0;
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const { translationX, translationY, velocityX, velocityY } = event;
      const isHorizontal = Math.abs(translationX) > Math.abs(translationY);

      // Callback formu bilinçli tercih: state güncellemesi (ve dolayısıyla
      // FlashcardScreen'in kartı unmount edip yenisini render etmesi) ancak
      // çıkış animasyonu GERÇEKTEN bittiğinde tetiklenir — aksi halde kart
      // ekran dışına kaymayı bitirmeden aniden kaybolur.
      if (isHorizontal && (translationX > SWIPE_THRESHOLD_X || velocityX > VELOCITY_THRESHOLD)) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, timingConfig.transition, (finished) => {
          if (finished) runOnJS(onSwipeRight)();
        });
        return;
      }
      if (isHorizontal && (translationX < -SWIPE_THRESHOLD_X || velocityX < -VELOCITY_THRESHOLD)) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, timingConfig.transition, (finished) => {
          if (finished) runOnJS(onSwipeLeft)();
        });
        return;
      }
      if (!isHorizontal && (translationY > SWIPE_THRESHOLD_Y || velocityY > VELOCITY_THRESHOLD)) {
        translateY.value = withTiming(SCREEN_HEIGHT, timingConfig.transition, (finished) => {
          if (finished) runOnJS(onSwipeDown)();
        });
        return;
      }
      resetPosition();
    });

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotateZ = interpolate(translateX.value, [-SCREEN_WIDTH, 0, SCREEN_WIDTH], [-12, 0, 12], Extrapolation.CLAMP);
    const opacity = interpolate(
      translateX.value,
      [-SCREEN_WIDTH * 0.9, 0, SCREEN_WIDTH * 0.9],
      [0, 1, 0],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotateZ}deg` },
      ],
    };
  });

  const knowOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD_X], [0, 1], Extrapolation.CLAMP),
  }));

  const learningOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD_X, 0], [1, 0], Extrapolation.CLAMP),
  }));

  return {
    gesture: panGesture,
    cardAnimatedStyle,
    knowOverlayStyle,
    learningOverlayStyle,
    translateX,
    translateY,
    resetPosition,
  };
}
