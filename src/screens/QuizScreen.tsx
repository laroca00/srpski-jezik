import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { QuizStackScreenProps } from '@navigation/types';
import { ExerciseSession } from '@components/quiz/ExerciseSession';
import { OutOfHeartsPanel } from '@components/quiz/OutOfHeartsPanel';
import { useVocabulary } from '@hooks/useVocabulary';
import { useSessionPrerequisites } from '@hooks/useSessionPrerequisites';
import { usePremium } from '@context/PremiumContext';
import type { SessionResult } from '@hooks/useExerciseSession';
import { buildQuizOptions } from '@services/quizService';
import {
  MISTAKES_QUIZ_ID,
  PRACTICE_QUIZ_ID,
  PRESENT_QUIZ_CATEGORY,
  PRESENT_QUIZ_ID,
  getMistakeWordIds,
  getPracticeWordIds,
} from '@services/practiceService';
import { useGamificationContext } from '@context/GamificationContext';
import { PRACTICE_HEART_REWARD } from '@utils/hearts';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

/**
 * Kategori quizi — ya da categoryId PRACTICE_QUIZ_ID ise kişisel pratik,
 * MISTAKES_QUIZ_ID ise hata pratiği (karıştırılan kelimeler; can ödülü yok),
 * PRESENT_QUIZ_ID ise fiillerle prezent quizi (kategori quizi gibi can harcar).
 *
 * Kategori quizi can harcar. Pratik can harcamaz, bitirilince can kazandırır;
 * kelimeleri aralıklı tekrardan gelir (hafızası en zayıf olanlar), şıklar ise
 * tüm kelime listesinden seçilir (birkaç kelimeyle 4 şıklı soru kurulamaz).
 */
export function QuizScreen({ route, navigation }: QuizStackScreenProps<'Quiz'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { language } = useLocale();
  const { categoryId } = route.params;
  const isHeartPractice = categoryId === PRACTICE_QUIZ_ID;
  // İkisi de kişisel kelime listesiyle kurulur ve can harcamaz.
  const isPractice = isHeartPractice || categoryId === MISTAKES_QUIZ_ID;
  const { addHearts } = useGamificationContext();
  const { isPremium } = usePremium();
  const { gate, scriptPreference, audioEnabled } = useSessionPrerequisites(!isPractice && !isPremium);
  const [outOfHearts, setOutOfHearts] = useState(false);

  // Pratik kelimeleri bir kez seçilir; oturum sırasında kayıtlar değişse de
  // soru listesi yeniden kurulmamalı.
  const [practiceIds, setPracticeIds] = useState<string[] | null>(isPractice ? null : []);
  useEffect(() => {
    if (!isPractice) return;
    let cancelled = false;
    (isHeartPractice ? getPracticeWordIds() : getMistakeWordIds())
      .then((ids) => {
        if (!cancelled) setPracticeIds(ids);
      })
      .catch((error) => console.warn('Pratik kelimeleri seçilemedi:', error));
    return () => {
      cancelled = true;
    };
  }, [isHeartPractice, isPractice]);

  const isPresent = categoryId === PRESENT_QUIZ_ID;
  const { items: categoryWords, isLoading: isCategoryLoading } = useVocabulary({
    categoryId: isPractice ? undefined : isPresent ? PRESENT_QUIZ_CATEGORY : categoryId,
  });
  const { items: practiceWords, isLoading: isPracticeLoading } = useVocabulary({
    wordIds: isPractice ? (practiceIds ?? []) : undefined,
  });

  // wordIds boşken useVocabulary TÜM kelimeleri döner ve yeni id'lerle sorgu
  // bir render gecikmeli başlar — quiz yanlış kelimelerle kurulmasın diye
  // yüklenen liste seçilen id'lerle birebir eşleşmeli.
  const practiceReady =
    practiceIds !== null &&
    practiceIds.length > 0 &&
    !isPracticeLoading &&
    practiceWords.length === practiceIds.length &&
    practiceWords.every((word, index) => word.id === practiceIds[index]);
  const words = isPractice ? practiceWords : categoryWords;
  const wordsReady = isPractice ? practiceReady && !isCategoryLoading : !isCategoryLoading;

  const handleFinish = useCallback(
    ({ summary, outcome }: SessionResult) => {
      if (outcome === 'out_of_hearts') {
        setOutOfHearts(true);
        return;
      }
      if (isHeartPractice) {
        addHearts(PRACTICE_HEART_REWARD).catch((error) => console.warn('Can eklenemedi:', error));
      }
      navigation.replace('QuizResult', { summary });
    },
    [addHearts, isHeartPractice, navigation],
  );

  const goPractice = useCallback(() => {
    navigation.replace('Quiz', { categoryId: PRACTICE_QUIZ_ID });
  }, [navigation]);
  const handleExit = useCallback(() => navigation.goBack(), [navigation]);
  // Reklamla can kazanılınca aynı quiz baştan (kapı ve can yeniden değerlendirilir).
  const restart = useCallback(() => navigation.replace(route.name, route.params), [navigation, route.name, route.params]);

  if ((gate === 'blocked' && !isPremium) || outOfHearts) {
    return <OutOfHeartsPanel duringSession={outOfHearts} onPractice={goPractice} onExit={handleExit} onHeartEarned={restart} />;
  }

  if (gate === 'loading' || !wordsReady) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <ExerciseSession
      categoryId={categoryId}
      words={words}
      options={buildQuizOptions(words, scriptPreference, {
        language,
        audioEnabled,
        distractorPool: isPractice ? categoryWords : undefined,
        presentQuiz: isPresent,
      })}
      heartsMode={isPractice || isPremium ? 'none' : 'global'}
      onFinish={handleFinish}
      onExit={handleExit}
    />
  );
}

function createStyles(colors: Colors) {
  return {
    loadingContainer: {
      flex: 1,
      backgroundColor: colors.background.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
  };
}
