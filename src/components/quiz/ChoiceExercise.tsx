import { ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScriptText } from '@components/common/ScriptText';
import { QuizOptionButton, type QuizOptionState } from './QuizOptionButton';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { toCyrillic } from '@utils/transliterate';
import type { Colors } from '@design/colors';
import type { QuizQuestion } from '@/types/quiz';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { DialogueBubble } from '@components/reading/DialogueBubble';
import { StoryPassage } from '@components/reading/StoryPassage';

export interface ExerciseInputProps {
  question: QuizQuestion;
  answer: string | null;
  onChange: (answer: string | null) => void;
  /** Kontrol edildikten sonra true — girdi kilitlenir, doğru/yanlış renkleri görünür. */
  locked: boolean;
}

/**
 * Şıklı sorular: çoktan seçmeli, dinle-seç, boşluk doldurma, Kiril okuma,
 * çekim, geçmiş zaman, akuzatif, cinsiyet, diyalogda sıradaki cevap, hikâye
 * anlama sorusu. Hepsi "soru kökü + şıklar";
 * farkları yalnızca soru kökünde. Seçim hemen cevap SAYILMAZ — Kontrol Et'e
 * basılana kadar değiştirilebilir (eski akışta ilk dokunuş kesin cevaptı).
 */
export function ChoiceExercise({ question, answer, onChange, locked }: ExerciseInputProps) {
  const styles = useThemedStyles(createStyles);
  const isCorrect = answer === question.correctAnswer;

  const optionState = (option: string): QuizOptionState => {
    if (!locked) return option === answer ? 'selected' : 'default';
    if (option === answer) return isCorrect ? 'selected-correct' : 'selected-incorrect';
    if (!isCorrect && option === question.correctAnswer) return 'reveal-correct';
    return 'disabled';
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
      <ChoicePrompt question={question} answer={answer} locked={locked} />
      <View style={styles.options}>
        {question.options.map((option) => (
          <QuizOptionButton key={option} label={option} state={optionState(option)} onPress={() => onChange(option)} />
        ))}
      </View>
    </ScrollView>
  );
}

function ChoicePrompt({ question, answer, locked }: { question: QuizQuestion; answer: string | null; locked: boolean }) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const { meaning, example } = useWordText();
  const copy = t.exercise;
  const { word } = question;

  switch (question.type) {
    case 'pronunciation':
      // Yazılı kelime GÖSTERİLMEZ: eskiden gösteriliyordu ve soru okuma sorusuna
      // dönüşüyordu — dinlemeden de cevaplanabiliyordu.
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.pronunciation}</ScriptText>
          <AudioButton wordId={word.id} audioUrl={word.audio_url} text={word.serbian} size={80} autoPlay showReplay />
        </View>
      );
    case 'error_spot':
      // Kelime gösterilmez: hangi cümlenin sorulduğunu ele verirdi.
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{question.scriptSpot ? copy.errorSpotScript : copy.errorSpot}</ScriptText>
        </View>
      );
    case 'transform':
      return <TransformPrompt question={question} answer={answer} />;
    case 'fill_blank': {
      const [before, after] = (question.contextSentence ?? '').split('___');
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.fillBlank}</ScriptText>
          <View style={styles.sentenceCard}>
            <ScriptText style={styles.sentence}>
              {before}
              <ScriptText style={styles.blank}>{answer ?? '____'}</ScriptText>
              {after}
            </ScriptText>
            <ScriptText style={styles.translation}>{example(word)}</ScriptText>
          </View>
        </View>
      );
    }
    case 'letter_to_latin':
    case 'letter_to_cyrillic':
      // Harf düz metin gösterilir, <SerbianText> DEĞİL: Kiril tercihli kullanıcıda
      // Latin harf Kiril'e çevrilir ve soru anlamsızlaşırdı.
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>
            {question.type === 'letter_to_latin' ? t.alphabetQuiz.toLatin : t.alphabetQuiz.toCyrillic}
          </ScriptText>
          <ScriptText style={styles.bigWord}>{question.contextSentence}</ScriptText>
        </View>
      );
    case 'script_write':
      // Latin yazım düz metin (ScriptText): Kiril tercihli kullanıcıda SerbianText cevabı gösterirdi.
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.scriptWrite}</ScriptText>
          <ScriptText style={styles.bigWord}>{word.serbian}</ScriptText>
          <ScriptText style={styles.subtle}>{meaning(word)}</ScriptText>
        </View>
      );
    case 'script_match':
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.scriptMatch}</ScriptText>
          <ScriptText style={styles.bigWord} accessibilityLabel={copy.cyrillicA11y(toCyrillic(word.serbian))}>
            {toCyrillic(word.serbian)}
          </ScriptText>
        </View>
      );
    case 'conjugation':
    case 'past_tense':
    case 'accusative':
    case 'locative':
    case 'genitive':
    case 'instrumental':
    case 'dative':
    case 'vocative':
    case 'future':
    case 'pronoun':
    case 'count':
    case 'negation':
    case 'plural':
    case 'comparison':
    case 'adjective':
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>
            {question.hideCase
              ? VERB_TYPES.has(question.type)
                ? copy.verbBlind
                : question.type === 'comparison'
                  ? copy.comparisonBlind
                : question.type === 'adjective'
                  ? copy.adjectiveBlind
                  : question.type === 'pronoun'
                    ? copy.pronounBlind
                    : copy.caseBlind
              : question.type === 'past_tense'
              ? copy.pastTense
              : question.type === 'accusative'
                ? copy.accusative
                : question.type === 'locative'
                  ? copy.locative
                : question.type === 'genitive'
                  ? copy.genitive
                : question.type === 'instrumental'
                  ? copy.instrumental
                : question.type === 'dative'
                  ? copy.dative
                : question.type === 'vocative'
                  ? copy.vocative
                : question.type === 'future'
                  ? copy.future
                : question.type === 'pronoun'
                  ? copy.pronoun
                : question.type === 'count'
                  ? copy.count
                : question.type === 'negation'
                  ? copy.negation
                : question.type === 'comparison'
                  ? copy.comparison
                : question.type === 'plural'
                  ? copy.plural
                : question.type === 'adjective'
                  ? copy.adjective
                  : copy.conjugation}
          </ScriptText>
          <View style={styles.pill}>
            <SerbianText style={styles.pillWord} inline>
              {word.serbian}
            </SerbianText>
            <ScriptText style={styles.pillTr}>{meaning(word)}</ScriptText>
          </View>
          <SerbianText style={styles.bigWord} inline>
            {(question.contextSentence ?? '').replace('___', answer ?? '___')}
          </SerbianText>
        </View>
      );
    case 'translate_choice':
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.translateChoice}</ScriptText>
          <ScriptText style={styles.bigWord}>{meaning(word)}</ScriptText>
        </View>
      );
    case 'true_false':
      return <TrueFalsePrompt question={question} />;
    case 'dialogue_reply':
      return <DialogueReplyPrompt question={question} answer={answer} />;
    case 'reading_comprehension':
      return (
        <View style={styles.readingPrompt}>
          <StoryPassage
            sentences={(question.passage ?? []).map((line) => line.text)}
            // Kanıt cümlesi ancak cevaptan SONRA vurgulanır; önce vurgulansa cevabı gösterirdi.
            highlight={locked ? question.passageHighlight : undefined}
            compact
          />
          <ScriptText style={styles.instruction}>{question.contextSentence}</ScriptText>
        </View>
      );
    case 'listening_comprehension':
      // Metin GÖSTERİLMEZ: soru dinlemeden okunarak cevaplanamasın. Hikâye
      // baştan sona yeniden çalınabilir; kanıt cümlesi cevaptan sonra açıklamada.
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.subtle}>{copy.listeningComprehension}</ScriptText>
          <AudioButton wordId={`${word.id}_story`} text={question.listeningText ?? word.serbian} size={64} showReplay />
          <ScriptText style={styles.instruction}>{question.contextSentence}</ScriptText>
        </View>
      );
    case 'gender':
      // Cinsiyet sınavında (Ö4) cinsiyet zamirli cümlede sorulur: "Gde je hleb? ___ je ovde."
      if (question.contextSentence) {
        return (
          <View style={styles.prompt}>
            <ScriptText style={styles.instruction}>{copy.genderPronoun}</ScriptText>
            <View style={styles.pill}>
              <SerbianText style={styles.pillWord} inline>
                {word.serbian}
              </SerbianText>
              <ScriptText style={styles.pillTr}>{meaning(word)}</ScriptText>
            </View>
            <SerbianText style={styles.bigWord} inline>
              {question.contextSentence.replace('___', answer ?? '___')}
            </SerbianText>
          </View>
        );
      }
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.gender}</ScriptText>
          <SerbianText style={styles.bigWord}>{word.serbian}</SerbianText>
          <ScriptText style={styles.subtle}>{meaning(word)}</ScriptText>
        </View>
      );
    default:
      return (
        <View style={styles.prompt}>
          <ScriptText style={styles.instruction}>{copy.meaning}</ScriptText>
          <SerbianText style={styles.bigWord}>{word.serbian}</SerbianText>
        </View>
      );
  }
}

/**
 * Fiil soruları: konu sınavında talimat konuyu söylemezken "fiilin hangi biçimi?" der
 * (isim değil). Olumsuz ve soru biçimi de fiilin biçimi (nisam, ne znam, Govorite li).
 */
const VERB_TYPES = new Set<QuizQuestion['type']>(['conjugation', 'past_tense', 'future', 'negation']);

/**
 * Dönüştürme (Ö3): kaynak cümle küçük kartta, altında ok, hedef cümle boşluğuyla.
 * Seçilen şık hedef cümledeki boşluğa yazılır.
 */
function TransformPrompt({ question, answer }: { question: QuizQuestion; answer: string | null }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  const { meaning } = useWordText();
  const { word } = question;
  const from = question.transformFrom ?? '';
  return (
    <View style={styles.prompt}>
      <ScriptText style={styles.instruction}>{t.exercise.transform[question.transformTo ?? 'person']}</ScriptText>
      <View style={styles.pill}>
        <SerbianText style={styles.pillWord} inline>
          {word.serbian}
        </SerbianText>
        <ScriptText style={styles.pillTr}>{meaning(word)}</ScriptText>
      </View>
      <View style={styles.sentenceCard} accessible accessibilityLabel={t.exercise.transformFromA11y(from)}>
        <SerbianText style={styles.sentence}>{from}</SerbianText>
      </View>
      <Ionicons name="arrow-down" size={24} color={colors.text.secondary} importantForAccessibility="no" accessibilityElementsHidden />
      <SerbianText style={styles.bigWord}>{(question.contextSentence ?? '').replace('___', answer ?? '___')}</SerbianText>
    </View>
  );
}

/**
 * Boşluklu kuraldan türetilen önerme ("mi govorim") fiil/isim ipucuyla
 * gösterilir; kelimeye iliştirilen iddia ("Kafa = kahve") kelimenin altında.
 */
function TrueFalsePrompt({ question }: { question: QuizQuestion }) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const { meaning } = useWordText();
  const { word } = question;

  return (
    <View style={styles.prompt}>
      <ScriptText style={styles.instruction}>{t.exercise.trueFalse}</ScriptText>
      {question.contextSentence ? (
        <>
          <View style={styles.pill}>
            <SerbianText style={styles.pillWord} inline>
              {word.serbian}
            </SerbianText>
            <ScriptText style={styles.pillTr}>{meaning(word)}</ScriptText>
          </View>
          <SerbianText style={styles.bigWord}>{question.contextSentence}</SerbianText>
        </>
      ) : (
        <View style={styles.sentenceCard}>
          <SerbianText style={styles.bigWord}>{word.serbian}</SerbianText>
          <ScriptText style={styles.claim}>{`= ${question.claim ?? ''}`}</ScriptText>
        </View>
      )}
    </View>
  );
}

/**
 * Diyalogun son replikleri + öğrencinin boş balonu. Seçilen şık boş balona
 * yazılır: Kontrol Et'ten önce cevabı sohbetin içinde okuyabilsin.
 */
function DialogueReplyPrompt({ question, answer }: { question: QuizQuestion; answer: string | null }) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  return (
    <View style={styles.readingPrompt}>
      <ScriptText style={styles.instruction}>{t.exercise.dialogueReply}</ScriptText>
      <View style={styles.dialogue}>
        {(question.passage ?? []).map((line, index) => (
          <DialogueBubble key={index} text={line.text} speaker={line.speaker ?? ''} isYou={line.isYou ?? false} />
        ))}
        <View style={styles.replySlotRow}>
          <View style={[styles.replySlot, answer !== null && styles.replySlotFilled]}>
            {answer !== null ? (
              <SerbianText style={styles.replyText}>{answer}</SerbianText>
            ) : (
              <ScriptText style={styles.replyPlaceholder}>{t.exercise.yourTurn}</ScriptText>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flexGrow: 1, justifyContent: 'center' as const, padding: spacing.lg, gap: spacing.xl },
    readingPrompt: { alignSelf: 'stretch' as const, gap: spacing.md },
    dialogue: { gap: spacing.sm },
    replySlotRow: { flexDirection: 'row' as const, justifyContent: 'flex-end' as const },
    replySlot: {
      maxWidth: '86%' as const,
      minHeight: minTouchSize,
      justifyContent: 'center' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.xl,
      borderTopRightRadius: radius.sm,
      borderWidth: 1.5,
      borderStyle: 'dashed' as const,
      borderColor: colors.border.strong,
    },
    replySlotFilled: { borderStyle: 'solid' as const, borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    replyText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    replyPlaceholder: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.placeholder },
    prompt: { alignItems: 'center' as const, gap: spacing.sm },
    instruction: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    bigWord: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: 48,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    claim: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.brand.primary,
      textAlign: 'center' as const,
    },
    subtle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    sentenceCard: {
      alignSelf: 'stretch' as const,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    sentence: {
      fontFamily: fontFamily.semiBold,
      fontSize: 22,
      lineHeight: 30,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    blank: { color: colors.brand.primary, textDecorationLine: 'underline' as const },
    translation: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    pill: {
      alignItems: 'center' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    pillWord: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    pillTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    options: { gap: spacing.sm },
  };
}
