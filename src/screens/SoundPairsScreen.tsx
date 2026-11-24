import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { QuizStackScreenProps } from '@navigation/types';
import { Button } from '@components/common/Button';
import { LedgePressable } from '@components/common/LedgePressable';
import { AudioButton } from '@components/flashcard/AudioButton';
import { ScriptText } from '@components/common/ScriptText';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { answerFeedback } from '@services/haptics';
import { recordGame } from '@services/gameStatsService';
import { useGamificationContext } from '@context/GamificationContext';
import { SOUND_ROUNDS, drawSoundRounds } from '@utils/soundPairs';
import { meaningOf } from '@utils/localize';
import type { Colors } from '@design/colors';

/**
 * "Č mi, Ć mi?": kelimeyi dinle, gizlenen harfi seç (č/ć, dž/đ). 10 tur, süre yok,
 * can harcamaz. Kurallar utils/soundPairs; ses AudioButton'dan (ikinci dokunuş yavaş).
 * Harf düğmeleri Latin: soru yazımla ilgili, öğrencinin yazı tercihi Kiril olsa da
 * Latin'deki iki harfi ayırması gerekiyor.
 */
export function SoundPairsScreen({ navigation }: QuizStackScreenProps<'SoundPairs'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.soundPairs;

  const [rounds, setRounds] = useState(() => drawSoundRounds(INITIAL_VOCABULARY));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const done = index >= rounds.length;
  const { completeActivity } = useGamificationContext();

  // Oyun bittiği anda bir kez: sayaç (başarım yolu "Oyun"), günün etkinliği, başarım kontrolü.
  useEffect(() => {
    if (!done) return;
    recordGame(score, rounds.length)
      .then(() => completeActivity())
      .catch((error) => console.warn('[game] sonuç kaydedilemedi:', error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  const round = rounds[Math.min(index, rounds.length - 1)];

  const pick = (letter: string) => {
    if (picked) return;
    const correct = letter === round.answer;
    answerFeedback(correct);
    setPicked(letter);
    if (correct) setScore((value) => value + 1);
  };

  const next = () => {
    setIndex((value) => value + 1);
    setPicked(null);
  };

  const restart = () => {
    setRounds(drawSoundRounds(INITIAL_VOCABULARY));
    setIndex(0);
    setScore(0);
    setPicked(null);
  };

  const faceFor = (letter: string) => {
    if (!picked) return colors.background.surface;
    if (letter === round.answer) return colors.feedback.success;
    return letter === picked ? colors.feedback.error : colors.background.surface;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel={copy.close}>
          <Ionicons name="close" size={26} color={colors.text.secondary} />
        </Pressable>
        <Text style={styles.counter}>{done ? copy.title : `${index + 1} / ${SOUND_ROUNDS}`}</Text>
      </View>

      {done ? (
        <View style={styles.body}>
          <Text style={styles.big}>{copy.score(score, rounds.length)}</Text>
          <Text style={styles.hint}>{copy.tip}</Text>
          <Button label={copy.again} onPress={restart} />
          <Button label={copy.close} variant="outlined" onPress={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.prompt}>{copy.prompt}</Text>
          <View style={styles.audio}>
            <AudioButton key={round.word.id} wordId={round.word.id} audioUrl={round.word.audio_url} text={round.word.serbian} size={88} autoPlay showReplay />
          </View>
          <Text style={styles.masked} accessibilityLabel={copy.maskedA11y(round.masked)}>
            {picked ? round.word.serbian : round.masked}
          </Text>
          {picked ? <ScriptText style={styles.meaning}>{meaningOf(round.word, language)}</ScriptText> : null}
          <View style={styles.options}>
            {round.options.map((letter) => (
              <LedgePressable
                key={letter}
                onPress={() => pick(letter)}
                disabled={picked !== null}
                faceColor={faceFor(letter)}
                ledgeColor={ledgeOf(faceFor(letter))}
                borderColor={picked ? undefined : colors.border.default}
                borderRadius={radius.lg}
                style={styles.option}
                containerStyle={styles.optionWrap}
                accessibilityRole="button"
                accessibilityLabel={letter}
              >
                <Text style={[styles.letter, picked && (letter === round.answer || letter === picked) && styles.letterOnAccent]}>{letter}</Text>
              </LedgePressable>
            ))}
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
    body: { flexGrow: 1, flexShrink: 1, gap: spacing.lg, paddingTop: spacing.xl },
    prompt: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    audio: { alignItems: 'center' as const },
    masked: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary, textAlign: 'center' as const },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary, textAlign: 'center' as const },
    options: { flexDirection: 'row' as const, gap: spacing.md },
    optionWrap: { flexGrow: 1, flexBasis: 0 },
    option: { minHeight: 96, alignItems: 'center' as const, justifyContent: 'center' as const },
    letter: { fontFamily: fontFamily.display, fontSize: 48, lineHeight: 56, color: colors.text.primary },
    letterOnAccent: { color: colors.text.onAccent },
    big: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
  };
}
