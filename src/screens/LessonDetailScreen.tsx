import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { identityTone } from '@design/identity';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { getLessonById, getUnitById } from '@data/lessonData';
import { useLessons } from '@hooks/useLessons';
import { useVocabulary } from '@hooks/useVocabulary';
import { LevelDots } from '@components/LevelDots';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import { localized } from '@utils/localize';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { levelRequiresPremium } from '@utils/premium';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { GRAMMAR_QUIZ_LENGTH } from '@services/quizService';
import { getDialogueById } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';

export function LessonDetailScreen({ route, navigation }: LessonsStackScreenProps<'LessonDetail'>) {
  const { lessonId } = route.params;
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const tabBarHeight = useBottomTabBarHeight();

  const lesson = getLessonById(lessonId);
  const unit = lesson ? getUnitById(lesson.unitId) : undefined;
  const { units } = useLessons();
  const { hearts } = useGamificationContext();
  const { isPremium, hasFullAccess, canStartLesson, openPaywall } = usePremium();
  const { items: words, isLoading } = useVocabulary({ wordIds: lesson?.wordIds });
  const { t, language } = useLocale();
  const { combinedMeaning } = useWordText();
  const copy = t.lessonDetail;

  if (!lesson || !unit) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.missing}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const lessonState = units.flatMap((u) => u.lessons).find((state) => state.lesson.id === lessonId);
  const isCompleted = lessonState?.isCompleted ?? false;
  const level = lessonState?.level ?? 0;
  const isVocabulary = lesson.kind === 'vocabulary';
  const dialogue = lesson.dialogueId ? getDialogueById(lesson.dialogueId) : undefined;
  const story = lesson.storyId ? getStoryById(lesson.storyId) : undefined;
  const isReading = dialogue !== undefined || story !== undefined;
  const replyCount = dialogue?.lines.filter((line) => line.role === 'you' && line.replyDistractors?.length).length ?? 0;
  const nextLevel = Math.min(MAX_LESSON_LEVEL, level + 1);

  const levelLocked = isVocabulary && isCompleted && level < MAX_LESSON_LEVEL && levelRequiresPremium(nextLevel) && !hasFullAccess;

  const start = () => {
    if (levelLocked) {
      openPaywall('advanced');
      return;
    }
    // Kural ekranı ve okuma metni serbest (okumak ders hakkı harcamaz); limit alıştırmada uygulanır.
    if (!canStartLesson && lesson.kind !== 'grammar' && !isReading) {
      openPaywall('lessons');
      return;
    }
    if (lesson.kind === 'grammar' && lesson.grammarRoute) {
      // Dilbilgisi dersi: kural ekranı, sonunda "Konuyu test et". Ders açılınca
      // değil, konu testi bitince tamamlanır (bkz. GrammarTestButton).
      navigation.navigate(lesson.grammarRoute);
      return;
    }

    if (lesson.kind === 'review') {
      navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'review' });
      return;
    }

    // Okuma dersleri: önce metin, sonunda alıştırma (bkz. DialogueScreen / StoryScreen).
    if (dialogue) {
      navigation.navigate('Dialogue', { dialogueId: dialogue.id });
      return;
    }
    if (story) {
      navigation.navigate('Story', { storyId: story.id });
      return;
    }

    // Kelime dersi: seviye 1 = kartlarla tanışma + çok aşamalı alıştırma
    // (dinleme, çeviri, dilbilgisi, konuşma, mini quiz); ders ancak alıştırma
    // bitince tamamlanır. Sonraki seviyeler aynı kelimelerle quiz oturumudur.
    if (isCompleted) {
      navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'level', level: nextLevel });
      return;
    }
    openFlashcards(true);
  };

  const startLabel = (): string => {
    if (isReading) return isCompleted ? copy.readAgain : dialogue ? copy.openDialogue : copy.readStory;
    if (!isCompleted) return lesson.kind === 'review' ? copy.startQuiz : copy.startLesson;
    if (!isVocabulary) return copy.studyAgain;
    return level >= MAX_LESSON_LEVEL ? copy.mastery : t.levels.climbTo(nextLevel);
  };

  const openFlashcards = (flow = false) => {
    navigation.navigate('Flashcard', {
      categoryId: lesson.unitId,
      categoryName: localized(lesson, 'title', language),
      lessonId: lesson.id,
      wordIds: lesson.wordIds,
      flow,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.unitPill, { backgroundColor: identityTone(colors, unit.order - 1) }]}>
            <Text style={styles.unitPillText}>
              {unit.order}. {localized(unit, 'title', language)}
            </Text>
          </View>
          {isCompleted && (
            <View style={styles.completedPill}>
              <Ionicons name="checkmark-circle" size={14} color={colors.feedback.success} />
              <Text style={styles.completedText}>{copy.completed}</Text>
            </View>
          )}
          <View style={styles.headerSpacer} />
          <View style={styles.heartsPill} accessibilityLabel={isPremium ? t.premium.unlimited : t.hearts.count(hearts)}>
            <Ionicons name="heart" size={14} color={colors.feedback.error} />
            <Text style={styles.heartsText}>{isPremium ? '∞' : hearts}</Text>
          </View>
        </View>

        <Text style={styles.title}>{localized(lesson, 'title', language)}</Text>
        <Text style={styles.description}>{localized(lesson, 'description', language)}</Text>

        {lesson.kind === 'review' && (
          <View style={styles.noteCard}>
            <Ionicons name="information-circle-outline" size={16} color={colors.brand.secondary} />
            <Text style={styles.noteText}>{copy.reviewNote}</Text>
          </View>
        )}

        {isVocabulary && isCompleted && (
          <View style={styles.levelCard}>
            <View style={styles.levelTop}>
              <Text style={styles.levelTitle}>{t.levels.progress(level, MAX_LESSON_LEVEL)}</Text>
              <LevelDots level={level} />
            </View>
            <Text style={styles.noteText}>
              {level >= MAX_LESSON_LEVEL ? copy.masteredNote : copy.nextLevelNote(t.levels.names[nextLevel] ?? '')}
            </Text>
          </View>
        )}

        {isReading && (
          <View style={styles.noteCard}>
            <Ionicons name={dialogue ? 'chatbubbles-outline' : 'reader-outline'} size={16} color={colors.brand.secondary} />
            <Text style={styles.noteText}>
              {dialogue ? copy.dialogueNote(replyCount) : copy.storyNote(story?.questions.length ?? 0)}
            </Text>
          </View>
        )}

        {lesson.kind === 'grammar' && (
          <View style={styles.noteCard}>
            <Ionicons name="book-outline" size={16} color={colors.brand.secondary} />
            <Text style={styles.noteText}>{copy.grammarNote(GRAMMAR_QUIZ_LENGTH)}</Text>
          </View>
        )}

        {lesson.kind !== 'grammar' && (
          <View style={styles.wordSection}>
            <Text style={styles.sectionTitle}>
              {lesson.kind === 'review' ? copy.reviewWords : isReading ? copy.textWords : copy.lessonWords} · {lesson.wordIds.length}
            </Text>

            {isLoading ? (
              <ActivityIndicator color={colors.brand.primary} style={styles.loader} />
            ) : (
              <View style={styles.wordList}>
                {words.map((word) => (
                  <View key={word.id} style={styles.wordRow}>
                    <SerbianText style={styles.wordSerbian} inline>
                      {word.serbian}
                    </SerbianText>
                    <Text style={styles.wordTurkish} numberOfLines={1}>
                      {combinedMeaning(word)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={{ height: tabBarHeight + 150 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: tabBarHeight + spacing.md }]}>
        <Pressable style={[buttonBase, buttonVariants.filled, styles.startButton]} onPress={start}>
          {levelLocked && (
            <View style={styles.proTag}>
              <Ionicons name="diamond" size={11} color={colors.text.onAccent} />
              <Text style={styles.proTagText}>{t.premium.badge}</Text>
            </View>
          )}
          <Text style={styles.startText}>
            {startLabel()}
          </Text>
        </Pressable>
        {isVocabulary && isCompleted && (
          <Pressable style={styles.secondaryButton} onPress={() => openFlashcards()} accessibilityRole="button">
            <Text style={styles.secondaryText}>{copy.reviewCards}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    missing: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary },
    content: { padding: spacing.lg },

    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexWrap: 'wrap' as const },
    unitPill: { paddingHorizontal: spacing.sm + 2, paddingVertical: spacing.xs, borderRadius: radius.full },
    unitPillText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.onAccent },
    completedPill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
    completedText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.feedback.success },
    headerSpacer: { flexGrow: 1 },
    heartsPill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
    heartsText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.feedback.error },
    levelCard: {
      marginTop: spacing.lg,
      padding: spacing.md,
      gap: spacing.sm,
      borderRadius: radius.lg,
      backgroundColor: colors.background.feature,
    },
    levelTop: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    levelTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    secondaryButton: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    secondaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },

    title: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.heading1,
      color: colors.text.primary,
      marginTop: spacing.md,
    },
    description: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 20,
    },

    noteCard: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.background.secondary,
    },
    noteText: { flex: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, lineHeight: 17 },

    wordSection: { marginTop: spacing.xl },
    sectionTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    loader: { marginTop: spacing.lg },
    wordList: {
      marginTop: spacing.sm,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    wordRow: {
      minHeight: minTouchSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    wordSerbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    wordTurkish: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },

    footer: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      backgroundColor: colors.background.primary,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
    },
    startButton: {
      alignSelf: 'stretch' as const,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
    },
    proTag: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 3,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      backgroundColor: colors.brand.secondary,
    },
    proTagText: { fontFamily: fontFamily.bold, fontSize: 11, color: colors.text.onAccent },
    startText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
  };
}
