import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View, type FlatList, type ViewToken } from 'react-native';
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { UnitPath } from '@components/path/UnitPath';
import { UnitBanner } from '@components/path/UnitBanner';
import { StatsBar } from '@components/path/StatsBar';
import { ToolsSheet } from '@components/path/ToolsSheet';
import { useCollapseOnScroll } from '@context/TabBarScrollContext';
import { useGamificationContext } from '@context/GamificationContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useLessons } from '@hooks/useLessons';
import { identityTone } from '@design/identity';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { localized } from '@utils/localize';
import type { UnitState } from '@/types/lesson';

/** Kilitli durağın balonu bu kadar açık kalır. */
const HINT_MS = 2400;
const VIEWABILITY = { itemVisiblePercentThreshold: 20 };

/**
 * Dersler kökü (2 Aralık, sahibin referansıyla birebir düzen): üstte durum
 * çubuğu (kurs rozeti = araçlar, seri, XP, can) ve görünen ünitenin sabit
 * şeridi; altında bütün ünitelerin durakları tek sanal listede, üniteler
 * arasında başlıklı ayraç. Açılışta sıradaki dersin ünitesine iner.
 */
export function UnitsScreen({ navigation }: LessonsStackScreenProps<'Units'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units, nextLesson, isLoading } = useLessons();
  const { streak, totalXp, hearts } = useGamificationContext();
  const { t, language } = useLocale();
  const copy = t.units;
  const [toolsOpen, setToolsOpen] = useState(false);
  const [hintLessonId, setHintLessonId] = useState<string | null>(null);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const listRef = useRef<FlatList<UnitState>>(null);
  const scrolledOnce = useRef(false);
  const onY = useCollapseOnScroll();
  const onScroll = useAnimatedScrollHandler({ onScroll: (event) => onY(event.contentOffset.y) });

  const nextLessonId = nextLesson?.lesson.id;
  const nextUnitIndex = nextLesson ? units.findIndex((state) => state.lessons.some((item) => item.lesson.id === nextLessonId)) : -1;

  // İlk yüklemede bir kez sıradaki üniteye in; ilk ünitedeyse en üstte kal.
  useEffect(() => {
    if (isLoading || scrolledOnce.current) return;
    scrolledOnce.current = true;
    if (nextUnitIndex <= 0) return;
    const id = setTimeout(() => listRef.current?.scrollToIndex({ index: nextUnitIndex, animated: false }), 0);
    return () => clearTimeout(id);
  }, [isLoading, nextUnitIndex]);

  useEffect(() => {
    if (!hintLessonId) return;
    const id = setTimeout(() => setHintLessonId(null), HINT_MS);
    return () => clearTimeout(id);
  }, [hintLessonId]);

  // Sabit şerit, listede en üstte görünen üniteyi gösterir.
  // Kimliği sabit (bağımlılık yok): FlatList bu prop'un değişmesine izin vermiyor.
  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((item) => item.index !== null);
    if (first?.index !== undefined && first.index !== null) setVisibleIndex(first.index);
  }, []);

  const openLesson = useCallback((lessonId: string) => navigation.navigate('LessonDetail', { lessonId }), [navigation]);
  const showLockedHint = useCallback((lessonId: string) => setHintLessonId(lessonId), []);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={['top']}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  const shown = units[Math.min(visibleIndex, units.length - 1)];
  const shownTitle = shown ? localized(shown.unit, 'title', language) : '';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.top}>
        <StatsBar
          streak={streak}
          xp={totalXp}
          hearts={hearts}
          courseLabel={copy.courseA11y}
          statsLabel={copy.statsA11y}
          onOpenCourse={() => setToolsOpen(true)}
        />
        {shown && (
          <View style={styles.banner}>
            <UnitBanner
              label={copy.pathBannerLabel(shown.unit.level === 'A2' ? 2 : 1, shown.unit.order)}
              title={shownTitle}
              tone={identityTone(colors, shown.unit.order - 1)}
              guideLabel={copy.pathGuideA11y(shownTitle)}
              onOpenGuide={() => navigation.navigate('Unit', { unitId: shown.unit.id })}
            />
          </View>
        )}
      </View>

      <Animated.FlatList
        ref={listRef}
        data={units}
        keyExtractor={(state) => state.unit.id}
        renderItem={({ item, index }) => (
          <UnitPath
            unitState={item}
            isFirst={index === 0}
            nextLessonId={nextLessonId}
            hintLessonId={hintLessonId}
            onOpenLesson={openLesson}
            onLockedPress={showLockedHint}
          />
        )}
        extraData={hintLessonId}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY}
        initialNumToRender={Math.max(3, nextUnitIndex + 2)}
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
    top: { paddingHorizontal: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.sm, backgroundColor: colors.background.primary },
    banner: { marginTop: spacing.sm },
    content: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  };
}
