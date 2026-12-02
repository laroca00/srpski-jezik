import Animated, { useAnimatedScrollHandler, type AnimatedScrollViewProps } from 'react-native-reanimated';
import { useCollapseOnScroll } from '@context/TabBarScrollContext';

/**
 * Sekme ekranlarının kaydırma kabı: ScrollView ile aynı, üstüne sekme
 * çubuğunu aşağı kaydırınca küçültüp yukarı kaydırınca büyütür.
 */
export function TabScrollView(props: AnimatedScrollViewProps) {
  const onY = useCollapseOnScroll();
  const onScroll = useAnimatedScrollHandler({ onScroll: (event) => onY(event.contentOffset.y) });
  return <Animated.ScrollView scrollEventThrottle={16} {...props} onScroll={onScroll} />;
}
