import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { StoryPassage } from '@components/reading/StoryPassage';
import { Button } from '@components/common/Button';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useAudioSettings } from '@context/AudioContext';
import { useLocale } from '@context/LocaleContext';
import { getListeningStory } from '@data/listeningData';
import { ALL_LESSONS } from '@data/lessonData';
import { tapFeedback } from '@services/haptics';
import { localized } from '@utils/localize';
import { LISTENING_GAP_MS, listeningLessons, listeningRate, listeningSourceId, nextSentence } from '@utils/listening';
import type { Colors } from '@design/colors';

/**
 * Dinleyerek anlama: hikâye metni GİZLİ, cümleler TTS ile sırayla çalınır
 * (aralarında kısa sessizlik). "Bu cümleyi tekrarla", "Yavaş" ve istenirse
 * metni açma var. Sorular sesten sonra ayrı oturumda (LessonQuiz,
 * mode 'listening'); cevaplar dinleme becerisine yazılır, ders tamamlanmaz.
 *
 * Ses yalnızca TTS: hikâye cümlelerinin kayıtlı dosyası yok. Sıradaki cümleye
 * geçiş `onDone` ile; ekrandan çıkınca ya da durdurunca `Speech.stop()`
 * sıradaki cümleyi iptal eder (`runRef` kuşağı bayat geri çağrıları yok sayar).
 */
export function ListeningStoryScreen({ route, navigation }: LessonsStackScreenProps<'ListeningStory'>) {
  const { storyId } = route.params;
  // storyId bir hikâye ya da (29 Kasım) anlama sorusu yazılmış bir diyalog kimliği.
  const story = getListeningStory(storyId);
  const lesson = ALL_LESSONS.find((item) => listeningLessons([item]).length > 0 && listeningSourceId(item) === storyId);
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { playbackRate, registerActivePlayer, ttsOptions } = useAudioSettings();
  const { t, language } = useLocale();
  const copy = t.listening;

  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [heardAll, setHeardAll] = useState(false);
  const [slow, setSlow] = useState(false);
  // Zincirlenen sıradaki cümle eski render'ın kapanışından çalınır; hız ref'ten okunur ki "Yavaş" çalarken de etkili olsun.
  const slowRef = useRef(false);
  const [showText, setShowText] = useState(false);
  // Her başlatma yeni bir kuşak: durdurulmuş çalmanın geç gelen onDone'u yok sayılır.
  const runRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    runRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    Speech.stop();
    setPlaying(false);
  }, []);

  useEffect(() => stop, [stop]);

  if (!story) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.missing}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const count = story.sentences.length;

  const speak = (index: number, continuous: boolean) => {
    stop();
    registerActivePlayer(null);
    const run = runRef.current;
    setCurrent(index);
    setPlaying(true);
    const finish = () => {
      if (runRef.current !== run) return;
      const next = continuous ? nextSentence(index, count) : null;
      if (next === null) {
        setPlaying(false);
        if (continuous || index === count - 1) setHeardAll(true);
        return;
      }
      timerRef.current = setTimeout(() => {
        if (runRef.current === run) speak(next, true);
      }, LISTENING_GAP_MS);
    };
    Speech.speak(story.sentences[index].serbian, {
      ...ttsOptions,
      rate: listeningRate(playbackRate, slowRef.current),
      onDone: finish,
      onStopped: () => {
        if (runRef.current === run) setPlaying(false);
      },
      onError: () => {
        if (runRef.current === run) setPlaying(false);
      },
    });
  };

  const togglePlay = () => {
    tapFeedback();
    if (playing) {
      stop();
      return;
    }
    // Sona gelinmişse baştan; yoksa kalınan cümleden.
    speak(heardAll && current === count - 1 ? 0 : current, true);
  };

  const repeatSentence = () => {
    tapFeedback();
    speak(current, false);
  };

  const startQuestions = () => {
    stop();
    if (lesson) navigation.navigate('LessonQuiz', { lessonId: lesson.id, mode: 'listening' });
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Ionicons name="headset-outline" size={20} color={colors.text.onAccent} />
          </View>
          <View style={styles.headerText}>
            <Text style={textStyles.heading1}>{localized(story, 'title', language)}</Text>
            <Text style={styles.meta}>{t.reading.storyMeta(count, story.questions.length)}</Text>
          </View>
        </View>

        <Text style={styles.hint}>{copy.hint}</Text>

        <View style={styles.player}>
          <Text style={styles.progress} accessibilityLiveRegion="polite">
            {copy.sentenceOf(current + 1, count)}
          </Text>
          <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {story.sentences.map((_, index) => (
              <View
                key={index}
                style={[styles.dot, index < current && styles.dotDone, index === current && styles.dotCurrent]}
              />
            ))}
          </View>

          <LedgePressable
            onPress={togglePlay}
            faceColor={colors.brand.primary}
            ledgeColor={colors.brand.primaryLedge}
            borderRadius={radius.full}
            style={styles.playButton}
            accessibilityRole="button"
            accessibilityLabel={playing ? copy.pause : heardAll && current === count - 1 ? copy.playAgain : copy.play}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={36} color={colors.text.onAccent} />
          </LedgePressable>

          <View style={styles.controls}>
            <Pressable
              style={styles.control}
              onPress={repeatSentence}
              accessibilityRole="button"
              accessibilityLabel={copy.repeat}
            >
              <Ionicons name="refresh" size={18} color={colors.text.secondary} />
              <Text style={styles.controlText}>{copy.repeat}</Text>
            </Pressable>
            <Pressable
              style={[styles.control, slow && styles.controlActive]}
              onPress={() => {
                tapFeedback();
                slowRef.current = !slow;
                setSlow(!slow);
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: slow }}
              accessibilityLabel={copy.slow}
            >
              <Ionicons name="speedometer-outline" size={18} color={slow ? colors.brand.primary : colors.text.secondary} />
              <Text style={[styles.controlText, slow && styles.controlTextActive]}>{copy.slow}</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={styles.textToggle}
          onPress={() => setShowText((value) => !value)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showText }}
        >
          <Text style={styles.textToggleText}>{showText ? copy.hideText : copy.showText}</Text>
          <Ionicons name={showText ? 'chevron-up' : 'chevron-down'} size={16} color={colors.text.secondary} />
        </Pressable>
        {showText && (
          <Animated.View entering={FadeIn.duration(200)}>
            <StoryPassage
              sentences={story.sentences.map((item) => item.serbian)}
              selected={current}
              onPressSentence={(index) => speak(index, false)}
            />
          </Animated.View>
        )}

        <View style={{ height: tabBarHeight + 120 }} />
      </ScrollView>

      {lesson && (
        <View style={[styles.footer, { paddingBottom: tabBarHeight + spacing.md }]}>
          {!heardAll ? <Text style={styles.footerHint}>{copy.listenFirst}</Text> : null}
          <Button
            label={t.reading.answerQuestions(story.questions.length)}
            variant={heardAll ? 'filled' : 'outlined'}
            onPress={startQuestions}
          />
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
      backgroundColor: colors.accent.slateBlue,
    },
    headerText: { flexShrink: 1, gap: 2 },
    meta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.secondary },

    player: {
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
    },
    progress: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    dots: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: spacing.xs },
    dot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.border.strong },
    dotDone: { backgroundColor: colors.brand.primary },
    dotCurrent: { backgroundColor: colors.accent.slateBlue, width: 16 },
    playButton: {
      width: 80,
      height: 80,
      borderRadius: radius.full,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    controls: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: spacing.sm },
    control: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border.default,
    },
    controlActive: { borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    controlText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
    controlTextActive: { color: colors.brand.primary },

    textToggle: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
      alignSelf: 'flex-start' as const,
    },
    textToggleText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },

    footer: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      backgroundColor: colors.background.primary,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
    },
    footerHint: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, textAlign: 'center' as const },
  };
}
