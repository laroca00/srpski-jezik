import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ExerciseSession } from '@components/quiz/ExerciseSession';
import { OutOfHeartsPanel } from '@components/quiz/OutOfHeartsPanel';
import { useVocabulary } from '@hooks/useVocabulary';
import { useLessons } from '@hooks/useLessons';
import { useSessionPrerequisites } from '@hooks/useSessionPrerequisites';
import type { SessionResult } from '@hooks/useExerciseSession';
import { getLessonById } from '@data/lessonData';
import { buildQuizOptions } from '@services/quizService';
import { completeLessonsThroughUnit, raiseLessonLevel } from '@services/lessonService';
import { PRACTICE_QUIZ_ID } from '@services/practiceService';
import { DEFAULT_QUIZ_LEVEL } from '@utils/difficulty';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { LessonLimitPanel } from '@components/premium/LessonLimitPanel';
import { OfflinePanel } from '@components/premium/OfflinePanel';
import type { Colors } from '@design/colors';

/** Ünite sınavının kendi canı — kalıcı canlara dokunmaz (Duolingo'daki "atlama testi"). */
export const UNIT_TEST_HEARTS = 3;

/**
 * Ders oturumları:
 * - grammar: dilbilgisi dersinin konu testi (kural ekranından sonra); bitince ders tamamlanır.
 * - lesson: kelime dersinin ilk oturumu (kartlardan sonra çok aşamalı akış); bitince ders tamamlanır.
 * - review: ünite tekrarı, ders canlarıyla; bitince ders tamamlanır.
 * - level:  kelime dersinin 2-5. seviyesi; bitince seviye yükselir.
 * - test:   kilitli üniteyi atlama sınavı; kendi 3 canı, bitince o üniteye
 *           kadar her şey tamamlanır.
 * - reading: diyalog / hikâye dersinin alıştırması (okuma ekranından sonra); bitince ders tamamlanır.
 * - listening: hikâyenin dinleyerek anlama soruları (Serbest çalışmadan); dersi
 *   TAMAMLAMAZ — sırası gelmemiş bir hikâye dersini tamamlamak kilit sırasını bozardı.
 *
 * "Bitti" artık doğruluk eşiği değil: oturum ancak her soru doğru bilinince
 * biter (yanlışlar sona tekrar gelir), yani bitirmek zaten geçmek demek. Eski
 * %60 eşiği bu yüzden kalktı.
 */
export function LessonQuizScreen({ route, navigation }: LessonsStackScreenProps<'LessonQuiz'>) {
  const { lessonId, mode = 'review', level } = route.params;
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { language } = useLocale();

  const lesson = getLessonById(lessonId);
  const isTest = mode === 'test';
  const { items: words, isLoading } = useVocabulary({ wordIds: lesson?.wordIds });
  const { markCompleted } = useLessons();
  const { refresh } = useGamificationContext();
  const { isPremium, hasFullAccess, isLoading: isPlanLoading, canStartLesson, canSpeak, recordLesson, recordSpeaking, refreshUsage } = usePremium();
  // Pro'da can yok: kalıcı canlar ne harcanır ne kapı olur.
  const { gate, scriptPreference, audioEnabled } = useSessionPrerequisites(!isTest && !isPremium, !isPremium);
  const [outOfHearts, setOutOfHearts] = useState(false);
  // Günlük ders hakkı yalnızca oturum BAŞINDA değerlendirilir: bu oturumun
  // kendisi bitince sayaç artar ve kapı ortada kapanıp oturumu silmemeli.
  const [lessonGate, setLessonGate] = useState<'loading' | 'open' | 'limited'>('loading');
  // Sayaç sunucudan taze okunmadan kapı açılmaz (açık kalan uygulamada gün değişmiş olabilir).
  const [usageChecked, setUsageChecked] = useState(hasFullAccess);
  useEffect(() => {
    if (hasFullAccess) return;
    let cancelled = false;
    refreshUsage()
      .catch((error) => console.warn('Günlük sayaç okunamadı:', error))
      .finally(() => {
        if (!cancelled) setUsageChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hasFullAccess, refreshUsage]);
  if (lessonGate === 'loading' && !isPlanLoading && usageChecked) {
    setLessonGate(canStartLesson ? 'open' : 'limited');
  }

  const handleFinish = useCallback(
    ({ summary, outcome }: SessionResult) => {
      const spoken = summary.answers.filter((answer) => answer.type === 'speak' && !answer.isRetry).length;
      recordSpeaking(spoken).catch((error) => console.warn('Konuşma sayacı yazılamadı:', error));
      if (outcome === 'out_of_hearts' && !isTest) {
        setOutOfHearts(true);
        return;
      }
      if (outcome === 'won') {
        recordLesson().catch((error) => console.warn('Ders sayacı yazılamadı:', error));
      }
      if (outcome === 'won' && lesson && mode !== 'listening') {
        const save =
          mode === 'level' && level
            ? raiseLessonLevel(lesson.id, level, summary.accuracy)
            : mode === 'test'
              ? completeLessonsThroughUnit(lesson.unitId)
              : markCompleted(lesson.id, summary.accuracy);
        save.then(() => refresh()).catch((error) => console.warn('Ders ilerlemesi kaydedilemedi:', error));
      }
      navigation.replace('LessonResult', { lessonId, summary, mode, level });
    },
    [isTest, lesson, lessonId, level, markCompleted, mode, navigation, recordLesson, recordSpeaking, refresh],
  );

  const goPractice = useCallback(() => {
    // Önce bu ekranı yığından çıkar: yoksa Dersler sekmesine dönen kullanıcı,
    // pratikle can kazanmış olsa da eski "Canların bitti" panelini görüyordu.
    navigation.goBack();
    // initial: false — Quiz yığınının kökü (QuizHome) altta kalsın; pratikten geri dönen Quiz ana ekranına düşer.
    navigation.navigate('QuizTab', {
      screen: 'Quiz',
      params: { categoryId: PRACTICE_QUIZ_ID },
      initial: false,
    });
  }, [navigation]);
  const handleExit = useCallback(() => navigation.goBack(), [navigation]);
  // Reklamla can kazanılınca aynı quiz baştan (kapı ve can yeniden değerlendirilir).
  const restart = useCallback(() => navigation.replace(route.name, route.params), [navigation, route.name, route.params]);

  if (gate === 'offline') {
    return <OfflinePanel onRetry={restart} onExit={handleExit} />;
  }

  if ((gate === 'blocked' && !isPremium) || outOfHearts) {
    return <OutOfHeartsPanel duringSession={outOfHearts} onPractice={goPractice} onExit={handleExit} onHeartEarned={restart} />;
  }

  // Panelden Pro alınırsa kapı kendiliğinden açılır.
  if (lessonGate === 'limited' && !hasFullAccess) {
    return <LessonLimitPanel onPractice={goPractice} onExit={handleExit} />;
  }

  if (!lesson || isLoading || gate === 'loading' || lessonGate === 'loading') {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <ExerciseSession
      categoryId={lesson.unitId}
      words={words}
      options={buildQuizOptions(words, scriptPreference, {
        language,
        level: mode === 'level' && level ? level : DEFAULT_QUIZ_LEVEL,
        audioEnabled,
        speakingEnabled: canSpeak,
        lessonFlow: mode === 'lesson',
        grammarQuiz: mode === 'grammar' ? lesson.grammarRoute : undefined,
        dialogueId: mode === 'reading' ? lesson.dialogueId : undefined,
        storyId: mode === 'reading' ? lesson.storyId : undefined,
        listeningStoryId: mode === 'listening' ? lesson.storyId : undefined,
      })}
      heartsMode={isTest ? 'local' : isPremium ? 'none' : 'global'}
      localHearts={UNIT_TEST_HEARTS}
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
