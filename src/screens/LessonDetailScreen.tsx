import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { identityGlyph, identityTone } from '@design/identity';
import { Button } from '@components/common/Button';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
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
import { getRoleplaySceneById } from '@data/roleplayData';
import { roleplayReplyRange } from '@utils/roleplay';
import { getLessonIntro } from '@data/lessonIntroData';

export function LessonDetailScreen({ route, navigation }: LessonsStackScreenProps<'LessonDetail'>) {
  const { lessonId } = route.params;
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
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
  const tone = identityTone(colors, (unit?.order ?? 1) - 1);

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
  const scene = lesson.roleplayId ? getRoleplaySceneById(lesson.roleplayId) : undefined;
  const intro = isVocabulary ? getLessonIntro(lesson.id) : undefined;
  const translationOf = (item: { turkish: string; english: string }) => (language === 'en' ? item.english : item.turkish);
  // Rol yapma da okuma gibi serbest: can ve günlük ders hakkı harcamaz.
  const isReading = dialogue !== undefined || story !== undefined || scene !== undefined;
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
    if (scene) {
      navigation.navigate('Roleplay', { sceneId: scene.id, lessonId: lesson.id });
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
    if (scene) return isCompleted ? copy.playAgain : copy.openRoleplay;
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
        <View style={[styles.hero, { backgroundColor: tone }]}>
          <Text style={styles.heroGlyph} accessibilityElementsHidden importantForAccessibility="no">
            {identityGlyph(unit.order - 1)}
          </Text>
          <View style={styles.heroTop}>
            <Text style={styles.heroUnit} numberOfLines={1}>
              {t.home.unitLine(unit.order, localized(unit, 'title', language))}
            </Text>
            <View style={styles.heartsPill} accessibilityLabel={isPremium ? t.premium.unlimited : t.hearts.count(hearts)}>
              <Ionicons name="heart" size={14} color={colors.text.onAccent} />
              <Text style={styles.heartsText}>{isPremium ? '∞' : hearts}</Text>
            </View>
          </View>
          <Text style={styles.title}>{localized(lesson, 'title', language)}</Text>
          <Text style={styles.description}>{localized(lesson, 'description', language)}</Text>
          {isCompleted && (
            <View style={styles.completedPill}>
              <Ionicons name="checkmark-circle" size={16} color={colors.text.onAccent} />
              <Text style={styles.completedText}>{copy.completed}</Text>
            </View>
          )}
        </View>

        {intro && (
          <View style={styles.wordSection}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              {copy.introTitle}
            </Text>
            <Text style={styles.introText}>{localized(intro, 'intro', language)}</Text>
            <Text style={[styles.sectionTitle, styles.subTitle]} accessibilityRole="header">
              {copy.examplesTitle}
            </Text>
            <View style={styles.wordList}>
              {intro.examples.map((example) => (
                <View key={example.serbian} style={styles.exampleRow} accessible accessibilityLabel={`${example.serbian}. ${translationOf(example)}`}>
                  <SerbianText style={styles.wordSerbian}>{example.serbian}</SerbianText>
                  <Text style={styles.wordTurkish}>{translationOf(example)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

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
            <Ionicons
              name={dialogue ? 'chatbubbles-outline' : scene ? 'people-outline' : 'reader-outline'}
              size={16}
              color={colors.brand.secondary}
            />
            <Text style={styles.noteText}>
              {dialogue
                ? copy.dialogueNote(replyCount)
                : scene
                  ? copy.roleplayNote(roleplayReplyRange(scene).min, roleplayReplyRange(scene).max)
                  : copy.storyNote(story?.questions.length ?? 0)}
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
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>
                {lesson.kind === 'review' ? copy.reviewWords : isReading ? copy.textWords : copy.lessonWords}
              </Text>
              <Text style={styles.sectionCount}>{lesson.wordIds.length}</Text>
            </View>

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

        {intro && (
          <View style={styles.wordSection}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              {copy.dialogueTitle}
            </Text>
            <Text style={[styles.noteText, styles.hint]}>{copy.dialogueHint}</Text>
            <View style={styles.wordList}>
              {intro.dialogue.map((line, index) => {
                const speaker = localized(line, 'speaker', language);
                return (
                  <View
                    key={`${index}-${line.serbian}`}
                    style={styles.exampleRow}
                    accessible
                    accessibilityLabel={`${speaker}: ${line.serbian}. ${translationOf(line)}`}
                  >
                    <Text style={styles.speaker}>{speaker}</Text>
                    <SerbianText style={styles.wordSerbian}>{line.serbian}</SerbianText>
                    <Text style={styles.wordTurkish}>{translationOf(line)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: tabBarHeight + 150 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: tabBarHeight + spacing.md }]}>
        <Button label={startLabel()} icon={levelLocked ? 'diamond' : undefined} onPress={start} />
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

    hero: { borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs, overflow: 'hidden' as const },
    heroGlyph: {
      position: 'absolute' as const,
      right: -spacing.md,
      bottom: -spacing.xl - spacing.md,
      fontFamily: fontFamily.display,
      fontSize: 200,
      lineHeight: 220,
      color: colors.text.onAccent,
      opacity: 0.14,
    },
    heroTop: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    heroUnit: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent, opacity: 0.85 },
    completedPill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs, marginTop: spacing.sm },
    completedText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent },
    heartsPill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
    heartsText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.text.onAccent },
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
      fontFamily: fontFamily.display,
      fontSize: fontSize.heading1,
      lineHeight: 34,
      color: colors.text.onAccent,
      marginTop: spacing.sm,
      maxWidth: '85%' as const,
    },
    description: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: 21,
      color: colors.text.onAccent,
      opacity: 0.9,
      maxWidth: '85%' as const,
    },

    noteCard: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.background.secondary,
    },
    noteText: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, lineHeight: 17 },

    wordSection: { marginTop: spacing.xl },
    sectionRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'baseline' as const },
    sectionTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    sectionCount: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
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
    introText: { marginTop: spacing.sm, fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.primary },
    subTitle: { marginTop: spacing.lg },
    hint: { marginTop: spacing.xs },
    exampleRow: { minHeight: minTouchSize, justifyContent: 'center' as const, gap: 2, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
    speaker: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.secondary },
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
      borderTopColor: colors.border.default,
      gap: spacing.xs,
    },
  };
}
