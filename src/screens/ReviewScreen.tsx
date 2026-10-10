import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { FlashcardCard } from '@components/flashcard/FlashcardCard';
import { CATEGORIES, getCategoryById } from '@data/categoriesData';
import { useReviewQueue } from '@hooks/useReviewQueue';
import { updateProgress, type ProgressStatus } from '@services/progressService';
import { useGamificationContext } from '@context/GamificationContext';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';

/**
 * Aralıklı tekrar oturumu. Kuyruk CANLIDIR: bir kelime işaretlendiğinde
 * `lastReviewedAt` bugüne çekildiği için kendiliğinden "vadesi gelmiş"
 * olmaktan çıkar ve listeden düşer — bu yüzden ayrı bir indeks tutmaya
 * gerek yok, her zaman kuyruğun başındaki kelime gösterilir.
 */
export function ReviewScreen({ navigation }: HomeStackScreenProps<'Review'>) {
  const t = useT();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { words, isLoading } = useReviewQueue();
  const { checkAchievements } = useGamificationContext();

  const [reviewedCount, setReviewedCount] = useState(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  const queue = words.filter((word) => !skippedIds.includes(word.id));
  const currentWord = queue[0] ?? null;
  const remainingLabel = t.review.remaining(queue.length);
  const reviewedLabel = t.review.reviewed(reviewedCount);

  const mark = useCallback(
    (status: ProgressStatus) => {
      if (!currentWord) return;
      setReviewedCount((count) => count + 1);
      updateProgress(currentWord.id, status)
        // dataVersion'ı artırır: kuyruk yeniden hesaplanır, işaretlenen kelime düşer.
        .then(() => checkAchievements())
        .catch((error) => console.warn('[ReviewScreen] İlerleme kaydedilemedi:', error));
    },
    [currentWord, checkAchievements],
  );

  const handleSkip = useCallback(() => {
    if (!currentWord) return;
    setSkippedIds((ids) => [...ids, currentWord.id]);
  }, [currentWord]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerCount}>{remainingLabel}</Text>
        {reviewedCount > 0 && <Text style={styles.headerReviewed}>{reviewedLabel}</Text>}
      </View>

      <View style={styles.deckArea}>
        {currentWord ? (
          <FlashcardCard
            key={currentWord.id}
            word={currentWord}
            category={getCategoryById(currentWord.category) ?? CATEGORIES[0]}
            onSwipeRight={() => mark('known')}
            onSwipeLeft={() => mark('learning')}
            onSwipeDown={handleSkip}
          />
        ) : reviewedCount > 0 ? (
          <SessionCompletePanel reviewedCount={reviewedCount} onDone={() => navigation.goBack()} />
        ) : (
          <NothingDuePanel onDone={() => navigation.goBack()} />
        )}
      </View>
    </SafeAreaView>
  );
}

function SessionCompletePanel({ reviewedCount, onDone }: { reviewedCount: number; onDone: () => void }) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const t = useT();

  return (
    <View style={styles.panelWrapper}>
      <View style={styles.panel}>
        <View style={styles.panelIcon}>
          <Ionicons name="checkmark" size={28} color={colors.text.onAccent} />
        </View>
        <Text style={[textStyles.heading1, styles.panelTitle]}>{t.review.doneTitle}</Text>
        <Text style={styles.panelBody}>{t.review.doneBody(reviewedCount)}</Text>
      </View>
      <Pressable style={[buttonBase, buttonVariants.filled, styles.panelButton]} onPress={onDone}>
        <Text style={styles.panelButtonText}>{t.review.finish}</Text>
      </Pressable>
    </View>
  );
}

function NothingDuePanel({ onDone }: { onDone: () => void }) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const t = useT();

  return (
    <View style={styles.panelWrapper}>
      <View style={styles.emptyIconWrap}>
        <Ionicons name="time-outline" size={28} color={colors.text.secondary} />
      </View>
      <Text style={styles.emptyTitle}>{t.review.emptyTitle}</Text>
      <Text style={styles.emptyBody}>{t.review.emptyBody}</Text>
      <Pressable style={[buttonBase, buttonVariants.outlined, styles.panelButton]} onPress={onDone}>
        <Text style={styles.emptyButtonText}>{t.review.back}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    centered: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    headerCount: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    headerReviewed: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    deckArea: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const },

    panelWrapper: { alignSelf: 'stretch' as const, alignItems: 'center' as const, paddingHorizontal: spacing.xl },
    panel: {
      alignSelf: 'stretch' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.background.feature,
      borderRadius: radius.xl,
      padding: spacing.xl,
    },
    panelIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.primary,
    },
    panelTitle: { color: colors.text.primary, textAlign: 'center' as const, marginTop: spacing.md },
    panelBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.sm,
    },
    panelButton: { alignSelf: 'stretch' as const, marginTop: spacing.lg },
    panelButtonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },

    emptyIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
      marginBottom: spacing.md,
    },
    emptyTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    emptyBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.xs,
    },
    emptyButtonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
