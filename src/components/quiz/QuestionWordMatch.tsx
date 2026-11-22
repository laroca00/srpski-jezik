import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View, type AccessibilityActionEvent } from 'react-native';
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
import { answerFeedback, tapFeedback } from '@services/haptics';
import { isCorrectMatch, resolveMatchTap, selectionAfterAttempt, type MatchTap } from '@utils/wordMatch';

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

/** Soldaki kutunun dışarıdan tetiklenen eşleştirme denemesi (dokunarak eşleştirme). */
interface MatchWordHandle {
  attempt: (translation: string) => boolean;
}

export function QuestionWordMatch({ questions, onAnswer, onAdvance }: QuestionWordMatchProps) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const leftWords = useMemo(() => shuffle(questions.map((q) => q.word.serbian)), [questions]);
  const rightTranslations = useMemo(() => shuffle(questions[0]?.options ?? []), [questions]);

  const [matchedWords, setMatchedWords] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const dropZones = useRef<Record<string, DropZoneRect>>({});
  const wordRefs = useRef<Record<string, MatchWordHandle | null>>({});

  const matchedCount = Object.keys(matchedWords).length;
  const matchedTranslations = new Set(
    questions.filter((q) => matchedWords[q.word.serbian]).map((q) => q.correctAnswer),
  );

  /** Dokun-seç-dokun-eşle: karar `resolveMatchTap`'te, deneme sürüklemedekiyle aynı yoldan. */
  const handleTap = (tap: MatchTap) => {
    const result = resolveMatchTap(
      { selected, matchedWords: new Set(Object.keys(matchedWords)), matchedTranslations },
      tap,
    );
    if (result.kind === 'select') {
      tapFeedback();
      setSelected(result.word);
    } else if (result.kind === 'deselect') {
      setSelected(null);
    } else if (result.kind === 'attempt') {
      const correct = wordRefs.current[result.word]?.attempt(result.translation) ?? false;
      setSelected(selectionAfterAttempt(result.word, correct));
    }
  };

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
              ref={(handle) => {
                wordRefs.current[word] = handle;
              }}
              label={word}
              isSelected={selected === word}
              onTap={() => handleTap({ side: 'left', word })}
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
              onTap={() => handleTap({ side: 'right', translation })}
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
  isSelected: boolean;
  onTap: () => void;
  question: QuizQuestion;
  dropZones: React.MutableRefObject<Record<string, DropZoneRect>>;
  onCorrectMatch: (question: QuizQuestion, translation: string) => void;
}

const DraggableWord = forwardRef<MatchWordHandle, DraggableWordProps>(function DraggableWord(
  { label, top, isMatched, isSelected, onTap, question, dropZones, onCorrectMatch },
  ref,
) {
  const colors = useThemeColors();
  const t = useT();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const isDragging = useSharedValue(0);

  /**
   * Bırakma ya da dokunma: anlam kutusu verildiyse eşleştirme denemesi
   * (doğruysa eşleşir, yanlışsa kutu sallanır), verilmediyse yerine döner.
   */
  const attempt = (translation: string | undefined): boolean => {
    if (translation !== undefined && isCorrectMatch(question.correctAnswer, translation)) {
      translateX.set(withSpring(0, springConfig));
      translateY.set(withSpring(0, springConfig));
      answerFeedback(true);
      onCorrectMatch(question, translation);
      return true;
    }

    if (translation !== undefined) {
      answerFeedback(false);
      translateX.set(
        withSequence(
          withTiming(-10, { duration: 55 }),
          withTiming(10, { duration: 55 }),
          withTiming(-8, { duration: 55 }),
          withTiming(8, { duration: 55 }),
          withTiming(0, { duration: 55 }),
        ),
      );
      translateY.set(withSpring(0, springConfig));
      return false;
    }

    translateX.set(withSpring(0, springConfig));
    translateY.set(withSpring(0, springConfig));
    return false;
  };

  useImperativeHandle(ref, () => ({ attempt }));

  const handleDropAttempt = (absoluteX: number, absoluteY: number) => {
    const hit = Object.entries(dropZones.current).find(
      ([, rect]) =>
        absoluteX >= rect.x && absoluteX <= rect.x + rect.width && absoluteY >= rect.y && absoluteY <= rect.y + rect.height,
    );
    attempt(hit?.[0]);
  };

  const pan = Gesture.Pan()
    .enabled(!isMatched)
    .onStart(() => {
      scale.set(withTiming(1.06, timingConfig.interaction));
      isDragging.set(1);
    })
    .onUpdate((event) => {
      translateX.set(event.translationX);
      translateY.set(event.translationY);
    })
    .onEnd((event) => {
      scale.set(withTiming(1, timingConfig.interaction));
      isDragging.set(0);
      runOnJS(handleDropAttempt)(event.absoluteX, event.absoluteY);
    });

  // Kısa dokunuş seçer; parmak kayarsa sürükleme kazanır.
  const tap = Gesture.Tap()
    .enabled(!isMatched)
    .onEnd((_event, success) => {
      if (success) runOnJS(onTap)();
    });

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'activate' && !isMatched) onTap();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    top,
    zIndex: isDragging.value ? 10 : 1,
    // Android'de sürüklenen kutucuğun öbürlerinin üstünde kalması için; dururken gölge yok.
    elevation: isDragging.value ? 10 : 0,
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={isMatched ? t.exercise.matchedA11y(label) : label}
        accessibilityHint={isMatched ? undefined : t.exercise.matchWordHint}
        accessibilityState={{ selected: isSelected, disabled: isMatched }}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={handleAccessibilityAction}
        style={[
          styles.chip,
          styles.leftChip,
          shadows.soft,
          isSelected && styles.chipSelected,
          isMatched && styles.chipMatched,
          animatedStyle,
        ]}
      >
        <Text style={[styles.chipText, isSelected && styles.chipTextSelected, isMatched && styles.chipTextMatched]}>{label}</Text>
        {isMatched && <Ionicons name="checkmark-circle" size={16} color={colors.feedback.success} />}
      </Animated.View>
    </GestureDetector>
  );
});

interface DropZoneItemProps {
  label: string;
  top: number;
  isMatched: boolean;
  onTap: () => void;
  onMeasured: (rect: DropZoneRect) => void;
}

function DropZoneItem({ label, top, isMatched, onTap, onMeasured }: DropZoneItemProps) {
  const { shadows } = useDesignTokens();
  const t = useT();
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
    <Pressable
      ref={ref}
      onLayout={measure}
      onPress={onTap}
      disabled={isMatched}
      accessibilityRole="button"
      accessibilityLabel={isMatched ? t.exercise.matchedA11y(label) : label}
      accessibilityHint={isMatched ? undefined : t.exercise.matchTranslationHint}
      accessibilityState={{ disabled: isMatched }}
      style={[styles.chip, styles.rightChip, shadows.soft, { top }, isMatched && styles.chipMatched]}
    >
      <Text style={[styles.chipText, isMatched && styles.chipTextMatched]}>{label}</Text>
    </Pressable>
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
    chipSelected: {
      borderWidth: 2,
      borderColor: colors.brand.primary,
      backgroundColor: colors.background.feature,
    },
    chipTextSelected: {
      fontFamily: fontFamily.semiBold,
      color: colors.brand.primary,
    },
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
