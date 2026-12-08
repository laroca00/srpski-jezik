import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AudioButton } from '@components/flashcard/AudioButton';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { ExerciseInputProps } from './ChoiceExercise';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';

/** Çoğu klavyede olmayan harfler — tek dokunuşla eklenir. */
const SPECIAL_LETTERS = ['š', 'č', 'ć', 'ž', 'đ'] as const;

interface TypeExerciseProps extends ExerciseInputProps {
  /** Klavyedeki "Bitti" — Kontrol Et ile aynı iş. */
  onSubmit: () => void;
  /** Kontrol sonrası kenarlık rengi için. */
  correct: boolean | null;
}

/**
 * Yazma (karşılığını gör, Sırpçasını yaz) ve dikte (dinle, yaz). Puanlama
 * utils/answerMatch.ts'te; işaret eksikliği ve uzun kelimede tek harf hatası
 * kabul edilir.
 */
export function TypeExercise({ question, answer, onChange, locked, onSubmit, correct }: TypeExerciseProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const inputRef = useRef<TextInput>(null);
  const t = useT();
  const { combinedMeaning, meaning } = useWordText();
  const value = answer ?? '';

  useEffect(() => {
    if (locked) inputRef.current?.blur();
  }, [locked]);

  const insertLetter = (letter: string) => {
    if (locked) return;
    onChange(value + letter);
    inputRef.current?.focus();
  };

  const isDictation = question.type === 'dictation';
  // Konu sınavında fiil sorusu da yazdırılır (Ö3): talimat ismi değil fiili söyler.
  const isVerb = question.type === 'conjugation' || question.type === 'past_tense' || question.type === 'future' || question.type === 'negation';
  const isCase = question.typed === true && !isVerb;
  // Hâl yazma da çekim yazmayla aynı düzende: kelime pill'i + boşluklu cümle.
  const isConjugation = question.type === 'conjugation_typing' || question.typed === true;
  const instruction = isDictation
    ? t.exercise.dictation
    : isCase && question.type === 'pronoun'
      ? // Zamir sınavında (Ö5) sıra kalıbı iki kısa zamir yazdırır: "ti ga".
        question.correctAnswer.includes(' ')
        ? t.exercise.pronounOrderTyping
        : t.exercise.pronounTyping
      : isCase
      ? // Öbek cevapta (sıfat + isim, Ö2) sıfat da çekilir: "ismin" demek yanıltırdı.
        question.correctAnswer.includes(' ')
        ? t.exercise.phraseTyping
        : // Çoğul sınavında (Ö4) "Vidim ___." kalıbına tekil "sto" da uyardı: yönerge çoğulu söyler.
          question.type === 'plural'
          ? t.exercise.pluralTyping
          : question.type === 'comparison'
            ? t.exercise.comparisonTyping
          : question.type === 'adjective'
            ? t.exercise.adjectiveTyping
            : question.type === 'gender'
              ? t.exercise.genderTyping
              : t.exercise.caseTyping
      : question.type === 'negation'
        ? t.exercise.negationTyping
        : isConjugation
        ? t.exercise.conjugationTyping
        : t.exercise.typing;

  return (
    // Klavye ekranın alt yarısını kaplar; içerik ortalanırsa giriş alanı
    // klavyenin altında kalıyordu. Üstten akıyor.
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" bounces={false}>
      <Text style={styles.instruction}>{instruction}</Text>
      {isConjugation ? (
        <View style={styles.conjugationPrompt}>
          <View style={styles.pill}>
            <SerbianText style={styles.pillWord} inline>
              {question.word.serbian}
            </SerbianText>
            <Text style={styles.pillMeaning}>{meaning(question.word)}</Text>
          </View>
          <SerbianText style={styles.prompt} inline>
            {question.contextSentence ?? ''}
          </SerbianText>
        </View>
      ) : isDictation ? (
        <View style={styles.audio}>
          <AudioButton
            wordId={question.word.id}
            audioUrl={question.word.audio_url}
            text={question.word.serbian}
            size={80}
            autoPlay
            showReplay
          />
        </View>
      ) : (
        <Text style={styles.prompt}>{combinedMeaning(question.word)}</Text>
      )}

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.length > 0 ? text : null)}
        onSubmitEditing={onSubmit}
        editable={!locked}
        autoFocus={!isDictation}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="done"
        placeholder={t.exercise.typePlaceholder}
        placeholderTextColor={colors.text.placeholder}
        style={[styles.input, correct === true && styles.inputCorrect, correct === false && styles.inputIncorrect]}
        accessibilityLabel={
          isDictation
            ? t.exercise.dictationA11y
            : isConjugation
              ? isCase && question.type === 'pronoun'
                ? t.exercise.pronounTypingA11y(question.word.serbian, question.contextSentence ?? '')
                : isCase
                ? t.exercise.caseTypingA11y(question.word.serbian, question.contextSentence ?? '')
                : t.exercise.conjugationTypingA11y(question.word.serbian, question.contextSentence ?? '')
              : t.exercise.typingA11y(meaning(question.word))
        }
      />

      {!locked && (
        <View style={styles.letterRow}>
          {SPECIAL_LETTERS.map((letter) => (
            <Pressable
              key={letter}
              style={({ pressed }) => [styles.letterKey, pressed && styles.letterKeyPressed]}
              onPress={() => insertLetter(letter)}
              accessibilityRole="button"
              accessibilityLabel={t.exercise.insertLetter(letter)}
            >
              <Text style={styles.letterText}>{letter}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.lg },
    instruction: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    prompt: { fontFamily: fontFamily.bold, fontSize: 30, color: colors.text.primary, textAlign: 'center' as const },
    audio: { alignItems: 'center' as const },
    conjugationPrompt: { alignItems: 'center' as const, gap: spacing.md },
    pill: {
      alignItems: 'center' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    pillWord: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    pillMeaning: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    input: {
      minHeight: 56,
      borderRadius: radius.xl,
      borderWidth: 2,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
      paddingHorizontal: spacing.md,
      fontFamily: fontFamily.semiBold,
      fontSize: 22,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    inputCorrect: { borderColor: colors.feedback.success },
    inputIncorrect: { borderColor: colors.feedback.error },
    letterRow: { flexDirection: 'row' as const, justifyContent: 'center' as const, gap: spacing.sm },
    letterKey: {
      minWidth: minTouchSize,
      height: minTouchSize,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
    },
    letterKeyPressed: { backgroundColor: colors.background.feature },
    letterText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
  };
}
