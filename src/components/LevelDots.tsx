import { View } from 'react-native';
import { spacing, radius } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import type { Colors } from '@design/colors';

/** 5 noktalı ders seviyesi göstergesi — ulaşılan seviyeye kadar dolu (Duolingo'daki taç). */
export function LevelDots({ level, size = 10 }: { level: number; size?: number }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.dots} accessibilityLabel={`Seviye ${level} / ${MAX_LESSON_LEVEL}`}>
      {Array.from({ length: MAX_LESSON_LEVEL }, (_, index) => (
        <View
          key={index}
          style={[styles.dot, { width: size, height: size }, index < level && styles.dotFilled]}
        />
      ))}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    dots: { flexDirection: 'row' as const, gap: spacing.xs },
    dot: { borderRadius: radius.full, backgroundColor: colors.border.default },
    dotFilled: { backgroundColor: colors.brand.primary },
  };
}
