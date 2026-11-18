import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow, SectionHeader } from '@components/common/ListGroup';
import { ContinueCard } from '@components/home/ContinueCard';
import { identityTone } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLessons } from '@hooks/useLessons';
import type { LessonState, UnitState } from '@/types/lesson';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import { formatPercentage } from '@utils/formatters';
import { localized } from '@utils/localize';
import { useLocale } from '@context/LocaleContext';
import { getDialogueById } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';
import { INITIAL_VOCABULARY } from '@data/initialData';

const KIND_ICON: Record<LessonState['lesson']['kind'], keyof typeof Ionicons.glyphMap> = {
  vocabulary: 'layers-outline',
  grammar: 'book-outline',
  review: 'refresh-outline',
  dialogue: 'chatbubbles-outline',
  story: 'reader-outline',
};

export function UnitsScreen({ navigation }: LessonsStackScreenProps<'Units'>) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units, nextLesson, completedCount, totalCount, isLoading } = useLessons();
  const { t } = useLocale();
  const copy = t.units;
  const nextUnit = nextLesson ? units.find((state) => state.lessons.includes(nextLesson)) : undefined;

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={['top']}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={textStyles.heading1}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.completed(completedCount, totalCount)}</Text>

        {nextLesson && nextUnit && (
          <View style={styles.continueWrap}>
            <ContinueCard
              unitState={nextUnit}
              lessonState={nextLesson}
              onPress={() => navigation.navigate('LessonDetail', { lessonId: nextLesson.lesson.id })}
            />
          </View>
        )}

        <ListGroup style={styles.tools}>
          <ListRow
            icon="book-outline"
            title={copy.dictionaryTitle}
            meta={copy.dictionarySubtitle(INITIAL_VOCABULARY.length)}
            onPress={() => navigation.navigate('Dictionary')}
          />
          <ListRow
            icon="search-outline"
            title={copy.browseTitle}
            meta={copy.browseSubtitle}
            onPress={() => navigation.navigate('Browse')}
          />
        </ListGroup>

        {units.map((unitState) => (
          <UnitBlock
            key={unitState.unit.id}
            unitState={unitState}
            onOpenLesson={(lessonId) => navigation.navigate('LessonDetail', { lessonId })}
            onSkipTest={(lessonId) => navigation.navigate('LessonQuiz', { lessonId, mode: 'test' })}
          />
        ))}

        <View style={{ height: tabBarHeight + spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------

function UnitBlock({
  unitState,
  onOpenLesson,
  onSkipTest,
}: {
  unitState: UnitState;
  onOpenLesson: (lessonId: string) => void;
  onSkipTest: (reviewLessonId: string) => void;
}) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { unit, lessons, completedCount, totalCount, ratio, isLocked } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const { t, language } = useLocale();
  const unitTitle = localized(unit, 'title', language);
  // Her ünite bir tekrar dersiyle biter (müfredat testi bunu sabitler); sınav o dersin kelimeleriyle yapılır.
  const reviewLesson = unit.lessons[unit.lessons.length - 1];

  return (
    <View style={styles.unit}>
      <SectionHeader
        icon={(isLocked ? 'lock-closed' : unit.icon) as keyof typeof Ionicons.glyphMap}
        iconColor={isLocked ? colors.border.strong : tone}
        title={`${unit.order}. ${unitTitle}`}
        subtitle={localized(unit, 'subtitle', language)}
        trailingLabel={`${completedCount}/${totalCount}`}
        progress={ratio}
        progressColor={tone}
      />

      {isLocked && reviewLesson?.kind === 'review' && (
        <Pressable
          style={styles.skipTest}
          onPress={() => onSkipTest(reviewLesson.id)}
          accessibilityRole="button"
          accessibilityLabel={t.units.skipTestA11y(unitTitle)}
        >
          <Ionicons name="play-skip-forward" size={16} color={colors.brand.primary} />
          <Text style={styles.skipTestText}>{t.units.skipTest}</Text>
        </Pressable>
      )}

      <ListGroup style={styles.lessonGroup}>
        {lessons.map((lessonState) => (
          <LessonRow
            key={lessonState.lesson.id}
            lessonState={lessonState}
            unitColor={tone}
            onPress={() => onOpenLesson(lessonState.lesson.id)}
          />
        ))}
      </ListGroup>
    </View>
  );
}

// ---------------------------------------------------------------------------

function LessonRow({
  lessonState,
  unitColor,
  onPress,
}: {
  lessonState: LessonState;
  unitColor: string;
  onPress: () => void;
}) {
  const { lesson, isCompleted, isLocked, bestAccuracy, level } = lessonState;
  const { t, language } = useLocale();
  const copy = t.units;
  const title = localized(lesson, 'title', language);

  const meta =
    (lesson.kind === 'grammar'
      ? copy.grammar
      : lesson.kind === 'review'
        ? copy.reviewWords(lesson.wordIds.length)
        : lesson.kind === 'dialogue'
          ? copy.dialogueMeta(getDialogueById(lesson.dialogueId ?? '')?.lines.length ?? 0)
          : lesson.kind === 'story'
            ? copy.storyMeta(getStoryById(lesson.storyId ?? '')?.sentences.length ?? 0)
            : copy.words(lesson.wordIds.length)) +
    (isCompleted && bestAccuracy !== undefined && lesson.kind === 'review' ? ` · ${formatPercentage(t, bestAccuracy)}` : '') +
    (isCompleted && lesson.kind === 'vocabulary' ? copy.levelMeta(level, MAX_LESSON_LEVEL) : '');

  return (
    <ListRow
      title={title}
      meta={meta}
      icon={isCompleted ? 'checkmark' : isLocked ? 'lock-closed' : KIND_ICON[lesson.kind]}
      markerFill={isCompleted ? unitColor : undefined}
      disabled={isLocked}
      onPress={onPress}
      accessibilityLabel={`${title}${isCompleted ? copy.completedA11y : isLocked ? copy.lockedA11y : ''}`}
    />
  );
}

// ---------------------------------------------------------------------------

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    skipTest: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: 44,
      marginTop: spacing.xs,
    },
    skipTestText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
    content: { padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
    },

    continueWrap: { marginTop: spacing.lg },
    tools: { marginTop: spacing.md },

    unit: { marginTop: spacing.xl },
    lessonGroup: { marginTop: spacing.sm },
  };
}
