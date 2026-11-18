import { useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, ScrollView, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { VocabularyCategory } from '@/types/vocabulary';
import { useLocale } from '@context/LocaleContext';
import { categoryNameOf } from '@utils/localize';

interface CategoryTabsProps {
  categories: VocabularyCategory[];
  activeCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

interface TabLayout {
  x: number;
  width: number;
}

const TAB_HEIGHT = 36;

export function CategoryTabs({ categories, activeCategoryId, onSelectCategory }: CategoryTabsProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { language } = useLocale();
  const layouts = useRef<Record<string, TabLayout>>({});
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const [isMeasured, setIsMeasured] = useState(false);

  const activeCategory = categories.find((category) => category.id === activeCategoryId);

  const handleTabLayout = (categoryId: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    layouts.current[categoryId] = { x, width };
    if (categoryId === activeCategoryId && !isMeasured) {
      indicatorX.value = x;
      indicatorWidth.value = width;
      setIsMeasured(true);
    }
  };

  const handleSelect = (categoryId: string) => {
    const layout = layouts.current[categoryId];
    if (layout) {
      indicatorX.value = withSpring(layout.x, springConfig);
      indicatorWidth.value = withSpring(layout.width, springConfig);
    }
    onSelectCategory(categoryId);
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
    opacity: isMeasured ? 1 : 0,
    backgroundColor: activeCategory?.color ?? colors.brand.primary,
  }));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.track}
      contentContainerStyle={styles.container}
    >
      <Animated.View pointerEvents="none" style={[styles.indicator, indicatorStyle]} />
      {categories.map((category) => {
        const isActive = category.id === activeCategoryId;
        return (
          <Pressable
            key={category.id}
            onLayout={handleTabLayout(category.id)}
            onPress={() => handleSelect(category.id)}
            style={styles.tab}
            hitSlop={4}
          >
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{categoryNameOf(category, language)}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    // Yatay ScrollView dikey kapta varsayılan olarak boştaki bütün yüksekliği kaplar
    // (radius.full ile dev bir daireye dönüşüyordu); şerit yalnızca içeriği kadar.
    track: {
      flexGrow: 0,
      flexShrink: 0,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.full,
      marginHorizontal: spacing.lg,
    },
    container: {
      alignItems: 'center' as const,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xs,
    },
    indicator: {
      position: 'absolute' as const,
      height: TAB_HEIGHT,
      borderRadius: radius.full,
    },
    tab: {
      height: TAB_HEIGHT,
      paddingHorizontal: spacing.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tabText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
    },
    tabTextActive: {
      color: colors.text.onAccent,
    },
  };
}
