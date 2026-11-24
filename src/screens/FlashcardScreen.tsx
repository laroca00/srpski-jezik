import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { LessonsStackScreenProps } from '@navigation/types';
import { FlashcardCard } from '@components/flashcard/FlashcardCard';
import { ProgressBar } from '@components/flashcard/ProgressBar';
import { CategoryTabs } from '@components/flashcard/CategoryTabs';
import { ConfettiBurst } from '@components/ConfettiBurst';
import { CATEGORIES, getCategoryById } from '@data/categoriesData';
import { useVocabulary } from '@hooks/useVocabulary';
import { useLessons } from '@hooks/useLessons';
import { useProgress } from '@hooks/useProgress';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { buttonBase } from '@design/components';
import { useDesignTokens, useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { VocabularyCategory } from '@/types/vocabulary';
import { getLessonById } from '@data/lessonData';
import { useLocale, useT } from '@context/LocaleContext';
import { categoryNameOf, localized } from '@utils/localize';

export function FlashcardScreen({ route, navigation }: LessonsStackScreenProps<'Flashcard'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { lessonId, wordIds: lessonWordIds, flow = false } = route.params;
  // Deste modu: ders ya da verilen kelime listesi (kelime defteri). Ders tamamlama ayrıca lessonId ister.
  const isLessonMode = lessonId !== undefined || lessonWordIds !== undefined;
  const [activeCategoryId, setActiveCategoryId] = useState(route.params.categoryId);
  const [currentIndex, setCurrentIndex] = useState(0);
  // Konfetinin gösterilip bittiği deste; gösterim durumu bundan türetilir.
  const [confettiDoneFor, setConfettiDoneFor] = useState<string | null>(null);

  const category: VocabularyCategory = getCategoryById(activeCategoryId) ?? CATEGORIES[0];
  const { language } = useLocale();
  // Başlık rota parametresinden değil kimlikten okunur: dil değişirse bayat kalmasın.
  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const deckTitle = lesson ? localized(lesson, 'title', language) : isLessonMode ? route.params.categoryName : categoryNameOf(category, language);

  // Kelime içeriği bundled A1 verisinden, ilerleme durumu ayrı bir
  // tablodan (user_progress) — böylece kart kalıcı olarak "kalınmış"
  // kalır: uygulama kapatılıp açılsa bile hangi kelimelerin bilindiği kaybolmaz.
  const { items: words, isLoading: wordsLoading } = useVocabulary(
    isLessonMode ? { wordIds: lessonWordIds } : { categoryId: activeCategoryId },
  );
  const wordIds = useMemo(() => words.map((word) => word.id), [words]);
  const { progressMap, isLoading: progressLoading, markWord, resetProgress } = useProgress(wordIds);
  const { markCompleted } = useLessons();

  const isLoading = wordsLoading || progressLoading;

  // Henüz 'known'/'learning' olarak işaretlenmemiş kelimeler — swipe-down (skip)
  // bu listeden çıkarmaz, sadece currentIndex'i ilerletir; kelime destede kalır.
  const remainingWords = useMemo(() => {
    if (isLoading) return [];
    return words.filter((word) => {
      const status = progressMap[word.id];
      return status !== 'known' && status !== 'learning';
    });
  }, [words, progressMap, isLoading]);

  const totalWords = words.length;
  const processedCount = totalWords - remainingWords.length;
  const isComplete = !isLoading && totalWords > 0 && remainingWords.length === 0;
  const isEmptyCategory = !isLoading && totalWords === 0;

  const currentWord = remainingWords.length > 0 ? remainingWords[currentIndex % remainingWords.length] : null;

  const markCurrent = useCallback(
    (status: 'known' | 'learning') => {
      if (!currentWord) return;
      // remainingWords bir sonraki render'da yeniden hesaplanır; işaretlenen kelime
      // dizi dışına çıktığı için currentIndex aynı kalsa bile otomatik olarak
      // "sıradaki kelimeyi" göstermiş olur — ayrıca ilerletmeye gerek yok.
      markWord(currentWord.id, status);
    },
    [currentWord, markWord],
  );

  const handleSwipeRight = useCallback(() => markCurrent('known'), [markCurrent]);
  const handleSwipeLeft = useCallback(() => markCurrent('learning'), [markCurrent]);

  const handleSwipeDown = useCallback(() => {
    if (remainingWords.length === 0) return;
    setCurrentIndex((index) => (index + 1) % remainingWords.length);
  }, [remainingWords.length]);

  const handleSelectCategory = useCallback((categoryId: string) => {
    // Kategori değişince ekran içi konum sıfırlanır (kalıcı "known/learning"
    // durumu değil, yalnızca "şu an hangi kelime" oturum ilerlemesi).
    setActiveCategoryId(categoryId);
    setCurrentIndex(0);
  }, []);

  const handleRestart = useCallback(async () => {
    await resetProgress();
    setCurrentIndex(0);
    setConfettiDoneFor(null);
  }, [resetProgress]);

  // Ders modunda deste bitince ders tamamlanmış sayılır. Kelime dersinde
  // ölçülen bir doğruluk yok — kartların tamamı işaretlendiyse ders bitmiştir.
  useEffect(() => {
    // Ders akışında tamamlama alıştırma oturumunun sonunda; kartları bitirmek yetmez.
    if (!isLessonMode || !lessonId || !isComplete || flow) return;
    markCompleted(lessonId).catch((error) => console.warn('Ders tamamlanamadı:', error));
  }, [isLessonMode, lessonId, isComplete, markCompleted, flow]);

  // Kategori %100 "biliyorum" ile bitirildiyse kısa bir konfeti patlaması göster.
  const deckKey = lessonId ?? activeCategoryId;
  const statuses = Object.values(progressMap);
  const allKnown = statuses.length > 0 && statuses.every((status) => status === 'known');
  const showConfetti = isComplete && allKnown && confettiDoneFor !== deckKey;

  useEffect(() => {
    if (!showConfetti) return;
    const timer = setTimeout(() => setConfettiDoneFor(deckKey), 2200);
    return () => clearTimeout(timer);
  }, [showConfetti, deckKey]);

  // Ders modunda route'taki categoryId bir ÜNİTE kimliği; gerçek kategori
  // kelimenin kendisinden okunur, yoksa her kart yanlış rozet gösterirdi.
  const cardCategory =
    (isLessonMode && currentWord ? getCategoryById(currentWord.category) : undefined) ?? category;

  const knownCount = Object.values(progressMap).filter((status) => status === 'known').length;
  const learningCount = Object.values(progressMap).filter((status) => status === 'learning').length;

  return (
    <SafeAreaView style={[styles.container, { paddingBottom: tabBarHeight }]} edges={[]}>
      <ProgressBar current={processedCount} total={totalWords} />
      {/* Ders modunda kategori değiştirmek dersin kapsamını bozar — sekmeler gizlenir. */}
      {!isLessonMode && (
        <CategoryTabs categories={CATEGORIES} activeCategoryId={activeCategoryId} onSelectCategory={handleSelectCategory} />
      )}

      <View style={styles.deckArea}>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.brand.primary} />
        ) : isComplete ? (
          <CompletionPanel
            title={deckTitle}
            accentColor={categoryTone(colors, category.id)}
            isLessonMode={isLessonMode}
            knownCount={knownCount}
            learningCount={learningCount}
            onRestart={handleRestart}
            onContinue={
              flow && lessonId ? () => navigation.replace('LessonQuiz', { lessonId, mode: 'lesson' }) : undefined
            }
          />
        ) : isEmptyCategory ? (
          <EmptyDeckState />
        ) : currentWord ? (
          <FlashcardCard
            key={currentWord.id}
            word={currentWord}
            category={cardCategory}
            onSwipeRight={handleSwipeRight}
            onSwipeLeft={handleSwipeLeft}
            onSwipeDown={handleSwipeDown}
          />
        ) : null}
      </View>

      {showConfetti && <ConfettiBurst />}
    </SafeAreaView>
  );
}

/** `totalWords === 0` — pratikte bundled veriyle asla oluşmaz, ama veri
 * tamamlanmadan/kategori verisi bozulursa boş bir ekran yerine bunu görür. */
function EmptyDeckState() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Ionicons name="file-tray-outline" size={28} color={colors.text.secondary} />
      </View>
      <Text style={styles.emptyTitle}>{t.flashcardScreen.emptyTitle}</Text>
      <Text style={styles.emptyBody}>{t.flashcardScreen.emptyBody}</Text>
    </View>
  );
}

interface CompletionPanelProps {
  /** Ders modunda dersin adı, serbest çalışmada kategori adı. */
  title: string;
  accentColor: string;
  isLessonMode: boolean;
  knownCount: number;
  learningCount: number;
  onRestart: () => void;
  /** Ders akışında: alıştırma oturumuna geç. Verilirse tekrar butonu yerine birincil eylem budur. */
  onContinue?: () => void;
}

function CompletionPanel({ title, accentColor, isLessonMode, knownCount, learningCount, onRestart, onContinue }: CompletionPanelProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const copy = t.flashcardScreen;
  return (
    <View style={styles.completionWrapper}>
      <View style={styles.completionHero}>
        <View style={[styles.completionIconWrap, { backgroundColor: accentColor }]}>
          <Ionicons name="checkmark" size={28} color={colors.text.onAccent} />
        </View>
        <Text style={[textStyles.heading1, styles.completionTitle]}>{onContinue ? t.lessonFlow.cardsDone : copy.completed(title)}</Text>
        {onContinue && <Text style={styles.completionBody}>{t.lessonFlow.cardsDoneBody}</Text>}
        <View style={styles.completionStatsRow}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatValue}>{knownCount}</Text>
            <Text style={styles.completionStatLabel}>{copy.know}</Text>
          </View>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatValue}>{learningCount}</Text>
            <Text style={styles.completionStatLabel}>{copy.learning}</Text>
          </View>
        </View>
      </View>
      {onContinue ? (
        <Pressable style={[buttonBase, buttonVariants.filled, styles.restartButton]} onPress={onContinue} accessibilityRole="button">
          <Text style={styles.restartButtonText}>{t.lessonFlow.toPractice}</Text>
        </Pressable>
      ) : (
        <Pressable style={[buttonBase, buttonVariants.filled, styles.restartButton]} onPress={onRestart}>
          <Text style={styles.restartButtonText}>{isLessonMode ? copy.restartLesson : copy.restartCategory}</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    deckArea: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: spacing.md, marginBottom: spacing.sm },
    emptyState: {
      alignItems: 'center' as const,
      paddingHorizontal: spacing.xl,
    },
    emptyIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
      marginBottom: spacing.md,
    },
    emptyTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    emptyBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.xs,
    },
    completionWrapper: { alignSelf: 'stretch' as const, paddingHorizontal: spacing.xl },
    completionHero: {
      alignItems: 'center' as const,
      backgroundColor: colors.background.feature,
      borderRadius: radius.xl,
      padding: spacing.xl,
    },
    completionIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    completionBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.sm,
    },
    completionTitle: {
      color: colors.text.primary,
      textAlign: 'center' as const,
      marginTop: spacing.md,
    },
    completionStatsRow: {
      flexDirection: 'row' as const,
      gap: spacing.xl,
      marginTop: spacing.lg,
    },
    completionStat: { alignItems: 'center' as const },
    completionStatValue: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.heading1,
      color: colors.text.primary,
    },
    completionStatLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },
    restartButton: {
      marginTop: spacing.lg,
    },
    restartButtonText: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.onAccent,
    },
  };
}
