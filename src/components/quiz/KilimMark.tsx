import { useEffect, useMemo } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { KILIM_MARK_CELLS, kilimMarkCells, type KilimMarkState } from '@utils/kilimMark';

interface KilimMarkProps {
  state: KilimMarkState;
  color: string;
  size?: number;
}

/**
 * Cevap panelinin durum işareti (bkz. utils/kilimMark). Bir kez oynar:
 * doğruda küçükten yerine oturur, yanlışta kısa bir yana sallanma. Hareketi
 * azalt açıksa hiç oynamaz. Anlamı panelin başlığı taşır; işaret ekran
 * okuyucudan gizlidir.
 */
export function KilimMark({ state, color, size = 28 }: KilimMarkProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(reduceMotion || state === 'wrong' ? 1 : 0.6);
  const shift = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    if (state === 'correct') {
      scale.value = withSpring(1, { stiffness: 420, damping: 18 });
    } else {
      shift.value = withSequence(
        withTiming(-4, { duration: 60 }),
        withTiming(4, { duration: 90 }),
        withTiming(-2, { duration: 80 }),
        withTiming(0, { duration: 70 }),
      );
    }
  }, [state, reduceMotion, scale, shift]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shift.value }, { scale: scale.value }],
  }));

  const path = useMemo(() => {
    const cell = size / KILIM_MARK_CELLS;
    return kilimMarkCells(state)
      .map(([row, col]) => `M${col * cell} ${row * cell}h${cell + 0.5}v${cell + 0.5}h${-(cell + 0.5)}z`)
      .join('');
  }, [state, size]);

  return (
    <Animated.View
      style={[{ width: size, height: size }, animatedStyle]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size}>
        <Path d={path} fill={color} />
      </Svg>
    </Animated.View>
  );
}
