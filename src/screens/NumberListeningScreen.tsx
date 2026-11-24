import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { QuizStackScreenProps } from '@navigation/types';
import { Button } from '@components/common/Button';
import { AudioButton } from '@components/flashcard/AudioButton';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { answerFeedback } from '@services/haptics';
import { recordGame } from '@services/gameStatsService';
import { useGamificationContext } from '@context/GamificationContext';
import { NUMBER_ROUNDS, drawNumbers, isNumberAnswerCorrect } from '@utils/numberListening';
import { numeralWord } from '@utils/numbers';
import type { Colors } from '@design/colors';

type Result = 'correct' | 'wrong' | null;

/**
 * Sayı dinleme: ses bir sayı söyler, öğrenci rakamla yazar. 10 tur, süre yok, can
 * harcamaz. Sesi AudioButton çalar: ikinci dokunuş yavaş (utils/replayRate), cihaz
 * sesi seçimi (utils/voicePick) aynen geçerli. Kurallar utils/numberListening.
 */
export function NumberListeningScreen({ navigation }: QuizStackScreenProps<'NumberListening'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useLocale();
  const copy = t.numberListening;

  const [numbers, setNumbers] = useState(() => drawNumbers());
  const [round, setRound] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Result>(null);
  const [score, setScore] = useState(0);

  const done = round >= NUMBER_ROUNDS;
  const { completeActivity } = useGamificationContext();

  // Oyun bittiği anda bir kez: sayaç (başarım yolu "Oyun"), günün etkinliği, başarım kontrolü.
  useEffect(() => {
    if (!done) return;
    recordGame(score, NUMBER_ROUNDS)
      .then(() => completeActivity())
      .catch((error) => console.warn('[game] sonuç kaydedilemedi:', error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  const current = numbers[Math.min(round, NUMBER_ROUNDS - 1)];
  const spoken = numeralWord(current, 'm');

  const check = () => {
    const correct = isNumberAnswerCorrect(input, current);
    answerFeedback(correct);
    setResult(correct ? 'correct' : 'wrong');
    if (correct) setScore((value) => value + 1);
  };

  const next = () => {
    setRound((value) => value + 1);
    setInput('');
    setResult(null);
  };

  const restart = () => {
    setNumbers(drawNumbers());
    setRound(0);
    setScore(0);
    setInput('');
    setResult(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel={copy.close}>
          <Ionicons name="close" size={26} color={colors.text.secondary} />
        </Pressable>
        <Text style={styles.counter}>{done ? copy.title : copy.round(round + 1, NUMBER_ROUNDS)}</Text>
      </View>

      {done ? (
        <View style={styles.body}>
          <Text style={styles.big}>{copy.score(score, NUMBER_ROUNDS)}</Text>
          <Text style={styles.hint}>{score >= 8 ? copy.great : copy.keepGoing}</Text>
          <Button label={copy.again} onPress={restart} />
          <Button label={copy.close} variant="outlined" onPress={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.prompt}>{copy.prompt}</Text>
          <View style={styles.audio}>
            <AudioButton key={round} wordId={`number_${current}`} text={spoken} size={96} autoPlay showReplay />
          </View>
          <TextInput
            // Her tur yeniden kurulur: autoFocus yalnızca ilk kuruluşta çalışır, "Kontrol et"
            // dokunuşu klavyeyi kapatınca öğrenci her turda kutuya ayrıca dokunmak zorunda kalıyordu.
            key={round}
            value={input}
            onChangeText={setInput}
            editable={result === null}
            keyboardType="number-pad"
            maxLength={3}
            autoFocus
            placeholder={copy.placeholder}
            placeholderTextColor={colors.text.placeholder}
            onSubmitEditing={() => (result === null ? input && check() : next())}
            style={[styles.input, result === 'correct' && styles.inputCorrect, result === 'wrong' && styles.inputWrong]}
            accessibilityLabel={copy.placeholder}
          />
          {result ? (
            <View style={styles.feedback} accessibilityLiveRegion="polite">
              <Text style={[styles.feedbackTitle, { color: result === 'correct' ? colors.feedback.success : colors.feedback.error }]}>
                {result === 'correct' ? copy.correct : copy.wrong(current)}
              </Text>
              <SerbianText style={styles.word}>{spoken}</SerbianText>
            </View>
          ) : null}
          <Button label={result ? copy.next : copy.check} disabled={result === null && input.length === 0} onPress={result ? next : check} />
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
    body: { flexGrow: 1, flexShrink: 1, gap: spacing.lg, paddingTop: spacing.xl },
    prompt: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    audio: { alignItems: 'center' as const, paddingVertical: spacing.md },
    input: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.display,
      textAlign: 'center' as const,
      color: colors.text.primary,
      borderWidth: 2,
      borderColor: colors.border.default,
      borderRadius: radius.lg,
      paddingVertical: spacing.md,
      backgroundColor: colors.background.surface,
    },
    inputCorrect: { borderColor: colors.feedback.success },
    inputWrong: { borderColor: colors.feedback.error },
    feedback: { alignItems: 'center' as const, gap: spacing.xs },
    feedbackTitle: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
    word: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    big: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
  };
}
