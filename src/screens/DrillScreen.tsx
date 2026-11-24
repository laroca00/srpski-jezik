import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { LessonsStackScreenProps } from '@navigation/types';
import { Button } from '@components/common/Button';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { drillAudioId, drillItems } from '@data/drillSources';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useGamificationContext } from '@context/GamificationContext';
import { answerFeedback } from '@services/haptics';
import { recordGame } from '@services/gameStatsService';
import { buildDrill } from '@utils/drill';
import type { Colors } from '@design/colors';

/**
 * Başvuru ekranlarının hızlı testi: Sırpça ifadeyi dinle/oku, dört şıktan anlamını seç.
 * Can harcamaz; biten test mini oyun sayılır (başarım yolu "Oyun", günün etkinliği).
 */
export function DrillScreen({ navigation, route }: LessonsStackScreenProps<'Drill'>) {
  const { source } = route.params;
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.drill;
  const { completeActivity } = useGamificationContext();

  const [questions, setQuestions] = useState(() => buildDrill(drillItems(source, language)));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= questions.length;
  const question = questions[Math.min(index, questions.length - 1)];

  useEffect(() => {
    if (!done) return;
    recordGame(score, questions.length)
      .then(() => completeActivity())
      .catch((error) => console.warn('[Drill] sonuç kaydedilemedi:', error));
    // Test bittiği anda bir kez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const pickOption = (option: string) => {
    if (picked) return;
    const correct = option === question.item.answer;
    answerFeedback(correct);
    setPicked(option);
    if (correct) setScore((value) => value + 1);
  };

  const next = () => {
    setIndex((value) => value + 1);
    setPicked(null);
  };

  const restart = () => {
    setQuestions(buildDrill(drillItems(source, language)));
    setIndex(0);
    setScore(0);
    setPicked(null);
  };

  const faceFor = (option: string) => {
    if (!picked) return colors.background.surface;
    if (option === question.item.answer) return colors.feedback.success;
    return option === picked ? colors.feedback.error : colors.background.surface;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel={copy.close}>
          <Ionicons name="close" size={26} color={colors.text.secondary} />
        </Pressable>
        <Text style={styles.counter}>{done ? copy.title : `${index + 1} / ${questions.length}`}</Text>
      </View>

      {done ? (
        <View style={styles.body}>
          <Text style={styles.big}>{copy.score(score, questions.length)}</Text>
          <Button label={copy.again} onPress={restart} />
          <Button label={copy.close} variant="outlined" onPress={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.prompt}>{copy.prompt}</Text>
          <View style={styles.phrase}>
            <SerbianText style={styles.serbian}>{question.item.serbian}</SerbianText>
            <AudioButton key={question.item.id} wordId={drillAudioId(source, question.item.id)} text={question.item.serbian} size={48} autoPlay />
          </View>
          <View style={styles.options}>
            {question.options.map((option) => {
              const face = faceFor(option);
              const highlighted = picked !== null && (option === question.item.answer || option === picked);
              return (
                <LedgePressable
                  key={option}
                  onPress={() => pickOption(option)}
                  disabled={picked !== null}
                  faceColor={face}
                  ledgeColor={ledgeOf(face)}
                  borderColor={picked ? undefined : colors.border.default}
                  borderRadius={radius.md}
                  style={styles.option}
                  accessibilityRole="button"
                  accessibilityLabel={option}
                >
                  <ScriptText style={[styles.optionText, highlighted && styles.optionTextOnAccent]}>{option}</ScriptText>
                </LedgePressable>
              );
            })}
          </View>
          {picked ? <Button label={copy.next} onPress={next} /> : null}
        </View>
      )}
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary, paddingHorizontal: spacing.lg },
    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, minHeight: minTouchSize },
    close: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    counter: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    body: { flexGrow: 1, flexShrink: 1, gap: spacing.lg, paddingTop: spacing.lg },
    prompt: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    phrase: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    serbian: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.bold, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2, color: colors.text.primary },
    options: { gap: spacing.sm },
    option: { minHeight: 56, justifyContent: 'center' as const, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
    optionText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    optionTextOnAccent: { color: colors.text.onAccent },
    big: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary },
  };
}
