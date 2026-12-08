import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { Label } from '@components/common/Label';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ChoiceExercise } from './ChoiceExercise';
import { TypeExercise } from './TypeExercise';
import { TileExercise } from './TileExercise';
import { QuestionWordMatch } from './QuestionWordMatch';
import { SpeakExercise } from './SpeakExercise';
import type { LessonStage, QuizQuestionGroup } from '@/types/quiz';
import { CheckFooter } from './CheckFooter';
import { useExerciseSession, type HeartsMode, type SessionResult } from '@hooks/useExerciseSession';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { AUDIO_TYPES } from '@utils/difficulty';
import { isSerbianAnswer } from '@utils/exerciseFeedback';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';
import type { VocabularyItem } from '@/types/vocabulary';
import type { QuizGenerationOptions } from '@services/quizService';

const CHOICE_TYPES = new Set([
  'multiple_choice',
  'error_spot',
  'transform',
  'pronunciation',
  'fill_blank',
  'script_match',
  'script_write',
  'conjugation',
  'past_tense',
  'accusative',
  'locative',
  'genitive',
  'instrumental',
  'dative',
  'vocative',
  'future',
  'pronoun',
  'count',
  'negation',
  'plural',
  'comparison',
  'adjective',
  'gender',
  'true_false',
  'translate_choice',
  'letter_to_latin',
  'letter_to_cyrillic',
  'dialogue_reply',
  'reading_comprehension',
  'listening_comprehension',
]);
const TYPE_TYPES = new Set(['typing', 'dictation', 'conjugation_typing']);

interface ExerciseSessionProps {
  categoryId: string;
  words: VocabularyItem[];
  options: QuizGenerationOptions;
  /** Hazır soru grupları (hata defteri quizi). */
  groups?: QuizQuestionGroup[];
  heartsMode: HeartsMode;
  localHearts?: number;
  /** Konu sınavı: geri bildirimsiz, tekrarsız (bkz. useExerciseSession). */
  exam?: boolean;
  onFinish: (result: SessionResult) => void;
  onExit: () => void;
}

/**
 * Duolingo tarzı alıştırma oturumu: üstte kapat + ilerleme + can, ortada soru,
 * altta Kontrol Et / geri bildirim paneli. Soru bileşenleri yalnızca cevap
 * GİRER; kontrol, ilerleme, can ve kayıt burada (bkz. useExerciseSession).
 * Kategori quizi, ders seviyesi, ünite sınavı ve pratik hepsi bunu kullanır.
 */
export function ExerciseSession({ categoryId, words, options, groups, heartsMode, localHearts, exam, onFinish, onExit }: ExerciseSessionProps) {
  const styles = useThemedStyles(createStyles);
  const session = useExerciseSession({ categoryId, words, options, groups, heartsMode, localHearts, exam, onFinish });
  const { item, question, answer, setAnswer, feedback } = session;

  if (!item || !question) {
    return <SafeAreaView style={styles.container} />;
  }

  const locked = feedback !== null;
  const isMatch = item.group.type === 'word_match';
  const isTyping = TYPE_TYPES.has(question.type) || question.typed === true;
  const inputProps = { question, answer, onChange: setAnswer, locked };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SessionHeader progress={session.progress} hearts={session.hearts} combo={exam ? 0 : session.combo} onExit={onExit} />

        {item.group.stage && <StageBanner stage={item.group.stage} tip={item.isRetry ? undefined : question.tip} />}

        <View style={styles.flex} key={question.id}>
          {question.type === 'speak' ? (
            <SpeakExercise {...inputProps} />
          ) : isMatch ? (
            <QuestionWordMatch questions={item.group.questions} onAnswer={() => undefined} onAdvance={session.completeMatch} />
          ) : isTyping ? (
            <TypeExercise {...inputProps} onSubmit={session.check} correct={feedback ? feedback.correct : null} />
          ) : CHOICE_TYPES.has(question.type) ? (
            <ChoiceExercise {...inputProps} />
          ) : (
            <TileExercise {...inputProps} />
          )}
        </View>

        {!isMatch && (
          <CheckFooter
            canCheck={answer !== null && answer.trim().length > 0}
            feedback={feedback}
            solutionIsSerbian={isSerbianAnswer(question.type, question.contextSentence)}
            onCheck={session.check}
            onContinue={session.next}
            onDisableAudio={AUDIO_TYPES.has(question.type) ? session.disableAudio : undefined}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SessionHeader({
  progress,
  hearts,
  combo,
  onExit,
}: {
  progress: number;
  hearts: number | null;
  combo: number;
  onExit: () => void;
}) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [trackWidth, setTrackWidth] = useState(0);
  const t = useT();
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withSpring(progress, springConfig);
  }, [progress, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: trackWidth * fill.value }));

  return (
    <View style={styles.header}>
      <Pressable onPress={onExit} hitSlop={8} style={styles.exit} accessibilityRole="button" accessibilityLabel={t.exercise.exit}>
        <Ionicons name="close" size={24} color={colors.text.secondary} />
      </Pressable>

      <View
        style={styles.track}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      >
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>

      {combo >= 3 && (
        <View style={styles.combo} accessibilityLabel={t.exercise.combo(combo)}>
          <Ionicons name="flame" size={14} color={colors.brand.secondary} />
          <ScriptText style={styles.comboText}>{combo}</ScriptText>
        </View>
      )}

      <View style={styles.hearts} accessibilityLabel={hearts === null ? t.exercise.unlimitedHearts : t.hearts.count(hearts)}>
        <Ionicons name="heart" size={20} color={colors.feedback.error} />
        <ScriptText style={styles.heartsText}>{hearts === null ? '∞' : hearts}</ScriptText>
      </View>
    </View>
  );
}

/** Ders akışında hangi aşamada olunduğu; dilbilgisi aşamasının ilk sorusunda kural kartı da. */
function StageBanner({ stage, tip }: { stage: LessonStage; tip?: string }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  return (
    <View style={styles.stageBanner}>
      <Label style={styles.stageLabel}>{t.lessonFlow.stages[stage]}</Label>
      {tip && (
        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={16} color={colors.brand.secondary} />
          <ScriptText style={styles.tipText}>
            <ScriptText style={styles.tipLabel}>{`${t.lessonFlow.tipLabel}: `}</ScriptText>
            {tip}
          </ScriptText>
        </View>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    stageBanner: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm },
    stageLabel: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      color: colors.brand.primary,
    },
    tipCard: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.background.feature,
    },
    // flex:1 değil: metin kabın yüksekliğine göre büyüsün (flex:1 = flexBasis:0, dikey kapta yüksekliği sıfırlar).
    tipText: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.primary },
    tipLabel: { fontFamily: fontFamily.semiBold, color: colors.text.primary },
    flex: { flex: 1 },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
    },
    exit: { width: minTouchSize, height: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    track: {
      flex: 1,
      height: 14,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    fill: { height: '100%' as const, borderRadius: radius.full, backgroundColor: colors.brand.primary },
    combo: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 2 },
    comboText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.brand.secondary },
    hearts: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4, minWidth: 40 },
    heartsText: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.feedback.error },
  };
}
