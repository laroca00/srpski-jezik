import { ScrollView, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { toCyrillic } from '@utils/transliterate';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { QuizAnswerRecord } from '@/types/quiz';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';

/** Hem Quiz stack'inde (ReviewAnswers) hem Dersler stack'inde (ReviewLessonAnswers) kullanılır. */
interface ReviewAnswersScreenProps {
  route: { params: { answers: QuizAnswerRecord[] } };
}

export function ReviewAnswersScreen({ route }: ReviewAnswersScreenProps) {
  const colors = useThemeColors();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const { answers } = route.params;
  const t = useT();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScriptText style={textStyles.heading1}>{t.reviewAnswers.title}</ScriptText>
      <ScriptText style={styles.subtitle}>
        {t.reviewAnswers.summary(answers.filter((a) => a.outcome === 'correct').length, answers.length)}
      </ScriptText>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {answers.map((answer) => (
          <View key={answer.questionId} style={styles.row}>
            <Ionicons
              name={
                answer.outcome === 'correct' ? 'checkmark-circle' : answer.outcome === 'incorrect' ? 'close-circle' : 'remove-circle'
              }
              size={20}
              color={
                answer.outcome === 'correct'
                  ? colors.feedback.success
                  : answer.outcome === 'incorrect'
                    ? colors.feedback.error
                    : colors.text.secondary
              }
            />
            <View style={styles.textBlock}>
              {answer.type === 'script_match' ? (
                // Soru kökü Kiril'di; Latin yazımını göstermek satırı anlamsızlaştırır.
                <ScriptText style={styles.serbian}>{toCyrillic(answer.serbian)}</ScriptText>
              ) : answer.type === 'script_write' ? (
                // Soru kökü Latin'di; SerbianText Kiril tercihinde cevabı (Kiril yazımı) gösterirdi.
                <ScriptText style={styles.serbian}>{answer.serbian}</ScriptText>
              ) : (
                <SerbianText style={styles.serbian}>{answer.serbian}</SerbianText>
              )}
              {answer.prompt && <ScriptText style={styles.prompt}>{answer.prompt}</ScriptText>}
              {answer.outcome === 'incorrect' && answer.selectedAnswer ? (
                <ScriptText style={styles.detail}>
                  {t.reviewAnswers.yourAnswer}
                  <ScriptText style={styles.wrong}>{answer.selectedAnswer}</ScriptText>
                  {t.reviewAnswers.correctAnswer}
                  <ScriptText style={styles.correct}>{answer.correctAnswer}</ScriptText>
                </ScriptText>
              ) : (
                <ScriptText style={styles.detail}>{answer.correctAnswer}</ScriptText>
              )}
            </View>
            {answer.xpAwarded > 0 && <ScriptText style={styles.xp}>+{answer.xpAwarded} XP</ScriptText>}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary, padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    list: { gap: spacing.sm, paddingBottom: spacing.xl },
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.md,
      padding: spacing.sm,
    },
    textBlock: { flex: 1 },
    serbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    prompt: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },
    detail: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    wrong: { color: colors.feedback.error, fontFamily: fontFamily.medium },
    correct: { color: colors.feedback.success, fontFamily: fontFamily.medium },
    xp: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.primary },
  };
}
