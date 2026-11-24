import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { StoryPassage } from '@components/reading/StoryPassage';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { GlossChips } from '@components/reading/GlossChips';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { getStoryById } from '@data/storyData';
import { ALL_LESSONS } from '@data/lessonData';
import { localized } from '@utils/localize';
import { storySentenceId } from '@utils/reading';
import type { Colors } from '@design/colors';

/**
 * Hikâye dersinin okuma adımı: metin tek paragraf; bir cümleye dokununca
 * altındaki kartta sesi çalar ve çevirisi görünür. Çeviri bilinçli olarak
 * cümle cümle açılır — hepsini baştan göstermek okumayı çeviriyi okumaya
 * çevirirdi. "Tüm çeviri" yine de var: takılan öğrenci için çıkış yolu.
 */
export function StoryScreen({ route, navigation }: LessonsStackScreenProps<'Story'>) {
  const { storyId } = route.params;
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const { meaning, secondaryMeaning } = useWordText();
  const copy = t.reading;

  const story = getStoryById(storyId);
  const lesson = ALL_LESSONS.find((item) => item.storyId === storyId);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFull, setShowFull] = useState(false);

  if (!story) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.missing}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const sentence = selected !== null ? story.sentences[selected] : undefined;
  const second = sentence ? secondaryMeaning(sentence) : undefined;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Ionicons name={story.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.text.onAccent} />
          </View>
          <View style={styles.headerText}>
            <Text style={textStyles.heading1}>{localized(story, 'title', language)}</Text>
            <Text style={styles.meta}>{copy.storyMeta(story.sentences.length, story.questions.length)}</Text>
          </View>
        </View>

        <Text style={styles.hint}>{copy.storyHint}</Text>

        <StoryPassage
          sentences={story.sentences.map((item) => item.serbian)}
          selected={selected}
          onPressSentence={(index) => setSelected((current) => (current === index ? null : index))}
        />

        {sentence && selected !== null && (
          // key: cümle değişince kart yeniden mount olur, ses bir kez çalar.
          <Animated.View key={selected} entering={FadeIn.duration(200)} style={styles.sentenceCard}>
            <View style={styles.sentenceText}>
              <SerbianText style={styles.sentenceSerbian}>{sentence.serbian}</SerbianText>
              <Text style={styles.sentenceMeaning}>{meaning(sentence)}</Text>
              {second ? <Text style={styles.sentenceSecondary}>{second}</Text> : null}
            </View>
            <AudioButton wordId={storySentenceId(story.id, selected)} text={sentence.serbian} size={44} autoPlay />
          </Animated.View>
        )}
        {sentence && selected !== null ? (
          <GlossChips key={`gloss_${selected}`} sentence={sentence.serbian} onOpenWord={(wordId) => navigation.navigate('WordDetail', { wordId })} />
        ) : null}

        <Pressable
          style={styles.fullToggle}
          onPress={() => setShowFull((value) => !value)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showFull }}
        >
          <Text style={styles.fullToggleText}>{copy.fullTranslation}</Text>
          <Ionicons name={showFull ? 'chevron-up' : 'chevron-down'} size={16} color={colors.text.secondary} />
        </Pressable>
        {showFull && (
          <Animated.View entering={FadeIn.duration(200)}>
            <Text style={styles.fullTranslation}>{story.sentences.map((item) => meaning(item)).join(' ')}</Text>
          </Animated.View>
        )}

        <View style={{ height: tabBarHeight + 120 }} />
      </ScrollView>

      {lesson && (
        <View style={[styles.footer, { paddingBottom: tabBarHeight + spacing.md }]}>
          <Pressable
            style={[buttonBase, buttonVariants.filled, styles.primaryButton]}
            onPress={() => navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'reading' })}
            accessibilityRole="button"
          >
            <Text style={styles.primaryText}>{copy.answerQuestions(story.questions.length)}</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    missing: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary },
    content: { padding: spacing.lg, gap: spacing.md },

    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.secondary,
    },
    headerText: { flexShrink: 1, gap: 2 },
    meta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },

    sentenceCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.background.feature,
    },
    sentenceText: { flexShrink: 1, flexGrow: 1, gap: 2 },
    sentenceSerbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    sentenceMeaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.primary },
    sentenceSecondary: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },

    fullToggle: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
      alignSelf: 'flex-start' as const,
    },
    fullToggleText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    fullTranslation: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: 24,
      color: colors.text.secondary,
    },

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
    primaryButton: { alignSelf: 'stretch' as const, alignItems: 'center' as const, justifyContent: 'center' as const },
    primaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
  };
}
