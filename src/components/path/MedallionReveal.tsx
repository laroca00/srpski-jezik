import { useEffect, type ReactNode } from 'react';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/** Kutlamanın toplam süresi (kuyruk: 600 ms). */
export const MEDALLION_REVEAL_MS = 600;
const GROW_MS = 420;
const SETTLE_MS = MEDALLION_REVEAL_MS - GROW_MS;

interface MedallionRevealProps {
  /** true olduğu anda bir kez oynar. */
  play: boolean;
  /** Oynama bitince (hareketi azalt açıksa hemen) çağrılır. */
  onDone?: () => void;
  size: number;
  children: ReactNode;
}

/**
 * Tekrar dersinin kilim madalyonu ilk kez bitince bir kez "açılır": küçükten
 * bir tur dönerek biraz büyür, sonra yerine oturur (ölçek + dönme, 600 ms).
 * "Hareketi azalt" açıksa hiç oynamaz, `onDone` hemen gelir ki akış
 * (bir sonraki üniteye kayma) yine yürüsün.
 */
export function MedallionReveal({ play, onDone, size, children }: MedallionRevealProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const turn = useSharedValue(0);

  useEffect(() => {
    if (!play) return;
    if (reduceMotion) {
      onDone?.();
      return;
    }
    const finish = (finished?: boolean) => {
      'worklet';
      if (finished && onDone) runOnJS(onDone)();
    };
    scale.value = 0.4;
    turn.value = -1;
    turn.value = withTiming(0, { duration: GROW_MS, easing: Easing.out(Easing.cubic) });
    scale.value = withSequence(
      withTiming(1.18, { duration: GROW_MS, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: SETTLE_MS, easing: Easing.inOut(Easing.quad) }, finish),
    );
    // onDone değişince yeniden oynamasın: yalnız play'in açılması tetikler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value * 360}deg` }, { scale: scale.value }],
  }));

  return <Animated.View style={[{ width: size, height: size }, animatedStyle]}>{children}</Animated.View>;
}
