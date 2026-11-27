import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { TOPIC_EXAM_SKILL_ORDER, examBreakdown, examPercent } from '@utils/topicExam';
import type { QuizAnswerRecord } from '@/types/quiz';
import type { Colors } from '@design/colors';

interface ExamResultViewProps {
  title: string;
  answers: readonly QuizAnswerRecord[];
  passed: (correct: number, total: number) => boolean;
  /** Geçemeyince puanın altında öneri (ünite sınavı: "tekrar dersini yap"). */
  failedHint?: string;
  /** Geçemeyince ilk düğme (ünite sınavı: tekrar dersine git). */
  failedAction?: { label: string; onPress: () => void };
  onRetake: () => void;
  onDone: () => void;
}

/**
 * Sınav sonu (konu sınavı Ö1, ünite sınavı Ö6): puan ve geçme durumu (tek öne
 * çıkan blok), varsa beceri dökümü, sonra her yanlış doğrusu ve kuralıyla.
 * Sınav sırasında hiçbir şey gösterilmediği için öğreten kısım burası.
 */
export function ExamResultView({ title, answers: allAnswers, passed: isPassed, failedHint, failedAction, onRetake, onDone }: ExamResultViewProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const copy = useT().topicExam;
  const tabBarHeight = useBottomTabBarHeight();
  const answers = allAnswers.filter((record) => !record.isRetry);
  const correct = answers.filter((record) => record.outcome === 'correct').length;
  const total = answers.length;
  const passed = isPassed(correct, total);
  const breakdown = examBreakdown(answers);
  const skills = TOPIC_EXAM_SKILL_ORDER.filter((skill) => breakdown[skill]);
  const wrong = answers.filter((record) => record.outcome !== 'correct');
  const hint = !passed ? failedHint : undefined;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.xl }]}>
        <View style={styles.hero} accessible accessibilityLabel={`${title}. ${copy.score(correct, total)}. ${passed ? copy.passed : copy.failed}${hint ? `. ${hint}` : ''}`}>
          <ScriptText style={styles.heroLabel}>{title}</ScriptText>
          <ScriptText style={styles.heroScore}>%{examPercent(correct, total)}</ScriptText>
          <ScriptText style={styles.heroText}>{copy.score(correct, total)}</ScriptText>
          <View style={styles.verdict}>
            <Ionicons name={passed ? 'checkmark-circle' : 'refresh-circle'} size={20} color={colors.text.onAccent} />
            <ScriptText style={styles.heroText}>{passed ? copy.passed : copy.failed}</ScriptText>
          </View>
          {hint && <ScriptText style={styles.heroText}>{hint}</ScriptText>}
        </View>

        {skills.length > 0 && (
          <>
            <ScriptText style={styles.sectionTitle}>{copy.skills}</ScriptText>
            <View style={styles.group}>
              {skills.map((skill, index) => {
                const score = breakdown[skill]!;
                return (
                  <View key={skill} style={[styles.row, index > 0 && styles.divider]}>
                    <ScriptText style={styles.rowTitle}>{copy.skill[skill]}</ScriptText>
                    <ScriptText style={styles.rowValue}>
                      {score.correct}/{score.total}
                    </ScriptText>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <ScriptText style={styles.sectionTitle}>{copy.review}</ScriptText>
        {wrong.length === 0 ? (
          <ScriptText style={styles.empty}>{copy.reviewEmpty}</ScriptText>
        ) : (
          <View style={styles.group}>
            {wrong.map((record, index) => (
              <View key={record.questionId} style={[styles.mistake, index > 0 && styles.divider]}>
                {record.prompt && <ScriptText style={styles.prompt}>{record.prompt}</ScriptText>}
                <ScriptText style={styles.given}>
                  {copy.yourAnswer}: {record.selectedAnswer || copy.noAnswer}
                </ScriptText>
                <ScriptText style={styles.right}>
                  {copy.rightAnswer}: {record.correctAnswer}
                </ScriptText>
                {record.explanation && <ScriptText style={styles.why}>{record.explanation}</ScriptText>}
              </View>
            ))}
          </View>
        )}

        <View style={styles.actions}>
          {!passed && failedAction && <Button label={failedAction.label} onPress={failedAction.onPress} />}
          <Button label={copy.retake} variant={!passed && failedAction ? 'outlined' : undefined} onPress={onRetake} />
          <Button label={copy.done} variant="outlined" onPress={onDone} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.md },
    hero: { backgroundColor: colors.brand.primary, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs },
    heroLabel: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.onAccent },
    heroScore: { fontFamily: fontFamily.display, fontSize: fontSize.heading1 * 1.6, lineHeight: lineHeight.heading1 * 1.6, color: colors.text.onAccent },
    heroText: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.onAccent },
    verdict: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs, marginTop: spacing.xs },
    sectionTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.secondary, marginTop: spacing.md },
    group: { backgroundColor: colors.background.surface, borderRadius: radius.lg, overflow: 'hidden' as const },
    row: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, padding: spacing.md, minHeight: 44 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border.default },
    rowTitle: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.primary, flexShrink: 1 },
    rowValue: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    mistake: { padding: spacing.md, gap: spacing.xs },
    prompt: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    given: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.feedback.error },
    right: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.feedback.success },
    why: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.secondary },
    empty: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary },
    actions: { gap: spacing.sm, marginTop: spacing.lg },
  };
}
