import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View, type FlatList } from 'react-native';
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { UnitPath } from '@components/path/UnitPath';
import { ToolsSheet } from '@components/path/ToolsSheet';
import { useCollapseOnScroll } from '@context/TabBarScrollContext';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useLessons } from '@hooks/useLessons';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { UnitState } from '@/types/lesson';

/** Kilitli durağın balonu bu kadar açık kalır. */
const HINT_MS = 2400;

/**
 * Dersler kökü: kilim yolu (2 Aralık, sahibin isteği; eski iki seviyeli liste
 * yerine). Bütün üniteler tek sanal listede, her biri şerit + zikzak duraklar.
 * Açılışta sıradaki dersin ünitesine kaydırılır. Araçlar (sözlük, serbest
 * çalışma, defter, kültür) sağ üstteki menüde; ünite sayfası şeritteki kitapta.
 */
export function UnitsScreen({ navigation }: LessonsStackScreenProps<'Units'>) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units, nextLesson, completedCount, totalCount, isLoading } = useLessons();
  const { t } = useLocale();
  const copy = t.units;
  const [toolsOpen, setToolsOpen] = useState(false);
  const [hintLessonId, setHintLessonId] = useState<string | null>(null);
  const listRef = useRef<FlatList<UnitState>>(null);
  const scrolledOnce = useRef(false);
  const onY = useCollapseOnScroll();
  const onScroll = useAnimatedScrollHandler({ onScroll: (event) => onY(event.contentOffset.y) });

  const nextLessonId = nextLesson?.lesson.id;
  const nextUnitIndex = nextLesson ? units.findIndex((state) => state.lessons.some((item) => item.lesson.id === nextLessonId)) : -1;

  // İlk yüklemede bir kez sıradaki üniteye in; sonra kullanıcının kaydırmasına dokunma.
  useEffect(() => {
    if (isLoading || scrolledOnce.current || nextUnitIndex <= 0) return;
    scrolledOnce.current = true;
    const id = setTimeout(() => listRef.current?.scrollToIndex({ index: nextUnitIndex, animated: false, viewOffset: spacing.md }), 0);
    return () => clearTimeout(id);
  }, [isLoading, nextUnitIndex]);

  useEffect(() => {
    if (!hintLessonId) return;
    const id = setTimeout(() => setHintLessonId(null), HINT_MS);
    return () => clearTimeout(id);
  }, [hintLessonId]);

  const openLesson = useCallback((lessonId: string) => navigation.navigate('LessonDetail', { lessonId }), [navigation]);
  const openUnit = useCallback((unitId: string) => navigation.navigate('Unit', { unitId }), [navigation]);
  const showLockedHint = useCallback((lessonId: string) => setHintLessonId(lessonId), []);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={['top']}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={textStyles.heading1}>{copy.title}</Text>
          <Text style={styles.subtitle}>{copy.completed(completedCount, totalCount)}</Text>
        </View>
        <Pressable
          onPress={() => {
            tapFeedback();
            setToolsOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={copy.toolsA11y}
          style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
        >
          <Ionicons name="grid-outline" size={22} color={colors.text.primary} />
        </Pressable>
      </View>

      <Animated.FlatList
        ref={listRef}
        data={units}
        keyExtractor={(state) => state.unit.id}
        renderItem={({ item }) => (
          <UnitPath
            unitState={item}
            nextLessonId={nextLessonId}
            hintLessonId={hintLessonId}
            onOpenLesson={openLesson}
            onLockedPress={showLockedHint}
            onOpenUnit={openUnit}
          />
        )}
        extraData={hintLessonId}
        onScroll={onScroll}
        scrollEventThrottle={16}
        initialNumToRender={Math.max(4, nextUnitIndex + 2)}
        windowSize={7}
        onScrollToIndexFailed={({ index, averageItemLength }) =>
          listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: false })
        }
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      />

      <ToolsSheet visible={toolsOpen} onClose={() => setToolsOpen(false)} onOpen={(route) => navigation.navigate(route)} />
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
    },
    headerText: { flexShrink: 1, flexGrow: 1 },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: spacing.xs },
    menu: {
      width: minTouchSize,
      height: minTouchSize,
      borderRadius: radius.md,
      backgroundColor: colors.background.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    pressed: { opacity: 0.7 },
    content: { paddingHorizontal: spacing.lg },
  };
}
