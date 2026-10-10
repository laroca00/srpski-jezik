import { View, type ViewProps } from 'react-native';
import { useDesignTokens } from '@context/ThemeContext';

interface CardProps extends ViewProps {
  /** Yarı saydam + kenarlıklı glassmorphic varyant (arka planında gradient/görsel olan yerlerde kullanılır). */
  glass?: boolean;
}

export function Card({ glass = false, style, children, ...rest }: CardProps) {
  const { cardBase, cardGlass } = useDesignTokens();
  return (
    <View style={[glass ? cardGlass : cardBase, style]} {...rest}>
      {children}
    </View>
  );
}
