import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { springConfig, timingConfig } from '@design/animations';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { QuizQuestion } from '@/types/quiz';
import { shuffle } from '@utils/randomizers';
import { useT } from '@context/LocaleContext';

interface QuestionWordMatchProps {
  /** Aynı bloktan 4 soru — sürükle-bırak hepsini aynı anda gösterir. */
  questions: QuizQuestion[];
  onAnswer: (question: QuizQuestion, selectedAnswer: string) => void;
  onAdvance: () => void;
}

interface DropZoneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ROW_HEIGHT = 60;
const ROW_GAP = spacing.sm;
const COMPLETE_DELAY_MS = 900;

export function QuestionWordMatch({ questions, onAnswer, onAdvance }: QuestionWordMatchProps) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const leftWords = useMemo(() => shuffle(questions.map((q) => q.word.serbian)), [questions]);
  const rightTranslations = useMemo(() => shuffle(questions[0]?.options ?? []), [questions]);

  const [matchedWords, setMatchedWords] = useState<Record<string, boolean>>({});
  const dropZones = useRef<Record<string, DropZoneRect>>({});

  const matchedCount = Object.keys(matchedWords).length;

  useEffect(() => {
    if (questions.length > 0 && matchedCount === questions.length) {
      const timer = setTimeout(onAdvance, COMPLETE_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [matchedCount, questions.length, onAdvance]);

  const handleCorrectMatch = (question: QuizQuestion, translation: string) => {
    setMatchedWords((prev) => ({ ...prev, [question.word.serbian]: true }));
    onAnswer(question, translation);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>{t.exercise.match}</Text>
      <Text style={styles.subInstruction}>
        {t.exercise.matched(matchedCount, questions.length)}
      </Text>

      <View style={[styles.board, { height: questions.length * ROW_HEIGHT + (questions.length - 1) * ROW_GAP }]}>
        {leftWords.map((word, index) => {
          const question = questions.find((q) => q.word.serbian === word);
          if (!question) return null;
          return (
            <DraggableWord
              key={word}
              label={word}
              top={index * (ROW_HEIGHT + ROW_GAP)}
              isMatched={Boolean(matchedWords[word])}
              question={question}
              dropZones={dropZones}
              onCorrectMatch={handleCorrectMatch}
            />
          );
        })}

        {rightTranslations.map((translation, index) => {
          const isMatched = questions.some((q) => q.correctAnswer === translation && matchedWords[q.word.serbian]);
          return (
            <DropZoneItem
              key={translation}
              label={translation}
              top={index * (ROW_HEIGHT + ROW_GAP)}
              isMatched={isMatched}
              onMeasured={(rect) => {
                dropZones.current[translation] = rect;
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

interface DraggableWordProps {
  label: string;
  top: number;
  isMatched: boolean;
  question: QuizQuestion;
  dropZones: React.MutableRefObject<Record<string, DropZoneRect>>;
  onCorrectMatch: (question: QuizQuestion, translation: string) => void;
}

function DraggableWord({ label, top, isMatched, question, dropZones, onCorrectMatch }: DraggableWordProps) {
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const isDragging = useSharedValue(0);

  const handleDropAttempt = (absoluteX: number, absoluteY: number) => {
    const hit = Object.entries(dropZones.current).find(
      ([, rect]) =>
        absoluteX >= rect.x && absoluteX <= rect.x + rect.width && absoluteY >= rect.y && absoluteY <= rect.y + rect.height,
    );

    if (hit && hit[0] === question.correctAnswer) {
      translateX.value = withSpring(0, springConfig);
      translateY.value = withSpring(0, springConfig);
      onCorrectMatch(question, hit[0]);
      return;
    }

    if (hit) {
      translateX.value = withSequence(
        withTiming(-10, { duration: 55 }),
        withTiming(10, { duration: 55 }),
        withTiming(-8, { duration: 55 }),
        withTiming(8, { duration: 55 }),
        withTiming(0, { duration: 55 }),
      );
      translateY.value = withSpring(0, springConfig);
      return;
    }

    translateX.value = withSpring(0, springConfig);
    translateY.value = withSpring(0, springConfig);
  };

  const pan = Gesture.Pan()
    .enabled(!isMatched)
    .onStart(() => {
      scale.value = withTiming(1.06, timingConfig.interaction);
      isDragging.value = 1;
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      scale.value = withTiming(1, timingConfig.interaction);
      isDragging.value = 0;
      runOnJS(handleDropAttempt)(event.absoluteX, event.absoluteY);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    top,
    zIndex: isDragging.value ? 10 : 1,
    // Android'de sürüklenen kutucuğun öbürlerinin üstünde kalması için; dururken gölge yok.
    elevation: isDragging.value ? 10 : 0,
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.chip, styles.leftChip, shadows.soft, isMatched && styles.chipMatched, animatedStyle]}>
        <Text style={[styles.chipText, isMatched && styles.chipTextMatched]}>{label}</Text>
        {isMatched && <Ionicons name="checkmark-circle" size={16} color={colors.feedback.success} />}
      </Animated.View>
    </GestureDetector>
  );
}

interface DropZoneItemProps {
  label: string;
  top: number;
  isMatched: boolean;
  onMeasured: (rect: DropZoneRect) => void;
}

function DropZoneItem({ label, top, isMatched, onMeasured }: DropZoneItemProps) {
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const ref = useRef<View>(null);

  const measure = () => {
    // Bir sonraki frame'de ölç — layout tam otursun diye.
    requestAnimationFrame(() => {
      ref.current?.measureInWindow((x, y, width, height) => {
        onMeasured({ x, y, width, height });
      });
    });
  };

  return (
    <View
      ref={ref}
      onLayout={measure}
      style={[styles.chip, styles.rightChip, shadows.soft, { top }, isMatched && styles.chipMatched]}
    >
      <Text style={[styles.chipText, isMatched && styles.chipTextMatched]}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, padding: spacing.lg, justifyContent: 'center' as const },
    instruction: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    subInstruction: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.xs,
      marginBottom: spacing.lg,
    },
    board: { position: 'relative' as const },
    chip: {
      position: 'absolute' as const,
      height: ROW_HEIGHT,
      width: '46%' as const,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.border.default,
      backgroundColor: colors.background.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      flexDirection: 'row' as const,
      gap: 6,
      paddingHorizontal: spacing.sm,
    },
    leftChip: { left: 0 },
    rightChip: { right: 0 },
    chipMatched: {
      borderColor: colors.feedback.success,
      backgroundColor: `${colors.feedback.success}1A`,
    },
    chipText: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    chipTextMatched: {
      color: colors.feedback.success,
    },
  };
}
