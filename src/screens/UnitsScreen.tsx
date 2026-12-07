import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { AccessibilityInfo, ActivityIndicator, View, type FlatList, type ViewToken } from 'react-native';
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { UnitPath } from '@components/path/UnitPath';
import { UnitBanner } from '@components/path/UnitBanner';
import { StatsBar } from '@components/path/StatsBar';
import { ToolsSheet } from '@components/path/ToolsSheet';
import { HeartsSheet } from '@components/path/HeartsSheet';
import { usePremium } from '@context/PremiumContext';
import { PRACTICE_QUIZ_ID } from '@services/practiceService';
import { getUnitExamBests } from '@services/unitExamService';
import { getSetting, saveSetting } from '@services/settingsService';
import { celebrationFeedback } from '@services/haptics';
import { MEDALLION_SETTING_KEY, medallionDecision, nextUnitIndexAfter } from '@utils/medallion';
import type { ExamScore } from '@utils/unitExam';
import { useCollapseOnScroll } from '@context/TabBarScrollContext';
import { useGamificationContext } from '@context/GamificationContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useLessons } from '@hooks/useLessons';
import { identityTone } from '@design/identity';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { localized, toUpper } from '@utils/localize';
import type { UnitState } from '@/types/lesson';

/** Kilitli durağın balonu bu kadar açık kalır. */
const HINT_MS = 2400;
/** Madalyon açıldıktan sonra bir sonraki üniteye kaymadan önceki kısa duraklama. */
const AFTER_MEDALLION_MS = 400;
/** Şerit, ekranın büyük kısmını kaplayan üniteyi göstersin: yarısı görünmeyen ünite sayılmaz. */
const VIEWABILITY = { itemVisiblePercentThreshold: 55 };

/**
 * Dersler kökü (2 Aralık, sahibin referansıyla birebir düzen): üstte durum
 * çubuğu (kurs rozeti = araçlar, seri, XP, can) ve görünen ünitenin sabit
 * şeridi; altında bütün ünitelerin durakları tek sanal listede, üniteler
 * arasında başlıklı ayraç. Yol ALTTAN başlar (ters liste: 1. ünite dipte),
 * öğrenci yukarı kaydırarak ilerler; açılışta sıradaki dersin ünitesine gider.
 */
export function UnitsScreen({ navigation }: LessonsStackScreenProps<'Units'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units, nextLesson, isLoading } = useLessons();
  const { streak, totalXp, hearts, nextHeartAt, refreshHearts } = useGamificationContext();
  const { isPremium } = usePremium();
  const { t, language } = useLocale();
  const copy = t.units;
  const [toolsOpen, setToolsOpen] = useState(false);
  const [heartsOpen, setHeartsOpen] = useState(false);
  const [examBests, setExamBests] = useState<Map<string, ExamScore>>(new Map());
  const [hintLessonId, setHintLessonId] = useState<string | null>(null);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [celebrateUnitId, setCelebrateUnitId] = useState<string | null>(null);
  const isFocused = useIsFocused();
  const deciding = useRef(false);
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

  // Sabit şerit, ekranın üstünde görünen üniteyi gösterir: ters listede bu, görünenlerin en büyük sırası.
  // Kimliği sabit (bağımlılık yok): FlatList bu prop'un değişmesine izin vermiyor.
  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const indexes = viewableItems.map((item) => item.index).filter((index): index is number => index !== null);
    if (indexes.length > 0) setVisibleIndex(Math.max(...indexes));
  }, []);

  // Sınav durağının yüzdesi: sınavdan dönünce tazelensin.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getUnitExamBests()
        .then((bests) => {
          if (!cancelled) setExamBests(bests);
        })
        .catch((error) => console.warn('Ünite sınavı puanları okunamadı:', error));
      return () => {
        cancelled = true;
      };
    }, []),
  );

  // Madalyon kutlaması: yola her dönüşte (ekran odakta, ilerleme okunmuşken) bir kez karar.
  // Ders ekranı üstteyken ilerleme tazelenirse beklenir; kutlama ekran görünürken oynasın.
  useEffect(() => {
    if (!isFocused || isLoading || deciding.current) return;
    deciding.current = true;
    // İptal bayrağı yok: ayar yazıldıktan sonra kutlama atlanırsa bir daha hiç gösterilmez.
    getSetting(MEDALLION_SETTING_KEY)
      .then(async (stored) => {
        const decision = medallionDecision(units, stored);
        if (decision.store !== null) await saveSetting(MEDALLION_SETTING_KEY, decision.store);
        if (!decision.celebrateUnitId) return;
        const unit = units.find((state) => state.unit.id === decision.celebrateUnitId)?.unit;
        setCelebrateUnitId(decision.celebrateUnitId);
        celebrationFeedback();
        if (unit) AccessibilityInfo.announceForAccessibility(copy.pathMedallionA11y(unit.order, localized(unit, 'title', language)));
      })
      .catch((error) => console.warn('Madalyon durumu okunamadı:', error))
      .finally(() => {
        deciding.current = false;
      });
  }, [isFocused, isLoading, units, copy, language]);

  // Madalyon açıldı: kısa bir duraklamadan sonra liste (ve şerit) bir sonraki üniteye kayar.
  const onMedallionCelebrated = useCallback(
    (unitId: string) => {
      setTimeout(() => {
        setCelebrateUnitId(null);
        const index = nextUnitIndexAfter(units, unitId);
        if (index !== null) listRef.current?.scrollToIndex({ index, animated: true });
      }, AFTER_MEDALLION_MS);
    },
    [units],
  );

  const openExam = useCallback((unitId: string) => navigation.navigate('UnitExam', { unitId }), [navigation]);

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
          hearts={isPremium ? '∞' : hearts}
          courseLabel={copy.courseA11y}
          menuLabel={copy.toolsA11y}
          streakLabel={copy.streakA11y(streak)}
          xpLabel={copy.xpA11y(totalXp)}
          heartsLabel={isPremium ? copy.heartsUnlimitedA11y : copy.heartsA11y(hearts)}
          onOpenMenu={() => setToolsOpen(true)}
          onOpenStreak={() => navigation.navigate('HomeTab', { screen: 'Streak', initial: false })}
          onOpenXp={() => navigation.navigate('HomeTab', { screen: 'Progress', initial: false })}
          onOpenHearts={() => {
            // Geri sayım doğru başlasın: dolmuş can varsa sayfa açılmadan uygulanır.
            refreshHearts().catch((error) => console.warn('Can okunamadı:', error));
            setHeartsOpen(true);
          }}
        />
        {shown && (
          <View style={styles.banner}>
            <UnitBanner
              label={toUpper(copy.pathBannerLabel(shown.unit.level === 'A2' ? 2 : 1, shown.unit.order), language)}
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
            examBest={examBests.get(item.unit.id) ?? null}
            onOpenExam={openExam}
            celebrateMedallion={celebrateUnitId === item.unit.id}
            onMedallionCelebrated={onMedallionCelebrated}
          />
        )}
        inverted
        extraData={[hintLessonId, examBests, celebrateUnitId]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY}
        initialNumToRender={Math.max(3, nextUnitIndex + 2)}
        windowSize={7}
        onScrollToIndexFailed={({ index, averageItemLength }) =>
          listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: false })
        }
        // Ters listede dolgular yer değiştirir: paddingTop ekranın dibinde (sekme çubuğunun altı).
        contentContainerStyle={[styles.content, { paddingTop: tabBarHeight + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      />

      <ToolsSheet visible={toolsOpen} onClose={() => setToolsOpen(false)} onOpen={(route) => navigation.navigate(route)} />
      <HeartsSheet
        visible={heartsOpen}
        hearts={hearts}
        nextHeartAt={nextHeartAt}
        unlimited={isPremium}
        onClose={() => setHeartsOpen(false)}
        onPractice={() => navigation.navigate('QuizTab', { screen: 'Quiz', params: { categoryId: PRACTICE_QUIZ_ID }, initial: false })}
      />
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.path.background },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    top: { paddingHorizontal: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.sm, backgroundColor: colors.path.background },
    banner: { marginTop: spacing.sm },
    content: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  };
}
