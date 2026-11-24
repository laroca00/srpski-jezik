import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { QuizStackScreenProps } from '@navigation/types';
import { Button } from '@components/common/Button';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useGamificationContext } from '@context/GamificationContext';
import { answerFeedback, tapFeedback } from '@services/haptics';
import { recordGame } from '@services/gameStatsService';
import { drawRounds } from '@utils/cyrillicBuilder';
import { meaningOf } from '@utils/localize';
import type { Colors } from '@design/colors';

type Result = 'correct' | 'wrong' | null;

/**
 * "Kiril'le yaz": Latin kelimeyi karışık Kiril taşlarıyla kur. Bütün harfler girilince
 * kendiliğinden denetlenir; yanlışta doğrusu gösterilir. 10 tur, can yok, mini oyun
 * sayılır. Kurallar utils/cyrillicBuilder.
 */
export function CyrillicBuilderScreen({ navigation, route }: QuizStackScreenProps<'CyrillicBuilder'>) {
  // Latin modunda ("Hecele") kelime gösterilmez: anlam ve sesten yazılır.
  const script = route.params?.script ?? 'cyrillic';
  const spelling = script === 'latin';
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = spelling ? { ...t.cyrillicBuilder, ...t.spellGame } : t.cyrillicBuilder;
  const { completeActivity } = useGamificationContext();

  const [rounds, setRounds] = useState(() => drawRounds(INITIAL_VOCABULARY, script));
  const [index, setIndex] = useState(0);
  /** Seçilen taşların konumları (aynı harf iki taşta olabilir). */
  const [used, setUsed] = useState<number[]>([]);
  const [result, setResult] = useState<Result>(null);
  const [score, setScore] = useState(0);
  const done = index >= rounds.length;
  const round = rounds[Math.min(index, rounds.length - 1)];
  const typed = used.map((i) => round.tiles[i]);

  useEffect(() => {
    if (!done) return;
    recordGame(score, rounds.length)
      .then(() => completeActivity())
      .catch((error) => console.warn('[CyrillicBuilder] sonuç kaydedilemedi:', error));
    // Oyun bittiği anda bir kez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const press = (tileIndex: number) => {
    if (result || used.includes(tileIndex)) return;
    tapFeedback();
    const next = [...used, tileIndex];
    setUsed(next);
    if (next.length === round.target.length) {
      const correct = next.map((i) => round.tiles[i]).join('') === round.target.join('');
      answerFeedback(correct);
      setResult(correct ? 'correct' : 'wrong');
      if (correct) setScore((value) => value + 1);
    }
  };

  const erase = () => {
    if (result) return;
    setUsed((value) => value.slice(0, -1));
  };

  const advance = () => {
    setIndex((value) => value + 1);
    setUsed([]);
    setResult(null);
  };

  const restart = () => {
    setRounds(drawRounds(INITIAL_VOCABULARY, script));
    setIndex(0);
    setScore(0);
    setUsed([]);
    setResult(null);
  };

  const slotColor = result === 'correct' ? colors.feedback.success : result === 'wrong' ? colors.feedback.error : colors.border.default;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel={copy.close}>
          <Ionicons name="close" size={26} color={colors.text.secondary} />
        </Pressable>
        <Text style={styles.counter}>{done ? copy.title : `${index + 1} / ${rounds.length}`}</Text>
      </View>

      {done ? (
        <View style={styles.body}>
          <Text style={styles.big}>{copy.score(score, rounds.length)}</Text>
          <Button label={copy.again} onPress={restart} />
          <Button label={copy.close} variant="outlined" onPress={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.prompt}>{copy.prompt}</Text>
          <View style={styles.wordLine}>
            <View style={styles.wordText}>
              {spelling ? (
                <ScriptText style={styles.latin}>{meaningOf(round.word, language)}</ScriptText>
              ) : (
                <>
                  <Text style={styles.latin}>{round.word.serbian}</Text>
                  <ScriptText style={styles.meaning}>{meaningOf(round.word, language)}</ScriptText>
                </>
              )}
            </View>
            <AudioButton key={round.word.id} wordId={round.word.id} audioUrl={round.word.audio_url} text={round.word.serbian} size={48} />
          </View>

          <View style={styles.slots} accessible accessibilityLabel={copy.typedA11y(typed.join(''))}>
            {round.target.map((_, i) => (
              <View key={i} style={[styles.slot, { borderColor: slotColor }]}>
                <ScriptText style={styles.slotText}>{typed[i] ?? ''}</ScriptText>
              </View>
            ))}
          </View>
          {result === 'wrong' ? <ScriptText style={styles.solution}>{copy.solution(round.target.join(''))}</ScriptText> : null}

          <View style={styles.tiles}>
            {round.tiles.map((letter, i) => (
              <LedgePressable
                key={i}
                onPress={() => press(i)}
                disabled={used.includes(i) || result !== null}
                borderColor={colors.border.default}
                borderRadius={radius.md}
                style={[styles.tile, used.includes(i) && styles.tileUsed]}
                accessibilityRole="button"
                accessibilityLabel={letter}
              >
                <ScriptText style={styles.tileText}>{letter}</ScriptText>
              </LedgePressable>
            ))}
          </View>

          {result ? (
            <Button label={copy.next} onPress={advance} />
          ) : (
            <Button label={copy.erase} variant="outlined" icon="backspace-outline" disabled={used.length === 0} onPress={erase} />
          )}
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
    wordLine: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    wordText: { flexShrink: 1, flexGrow: 1 },
    latin: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.secondary },
    slots: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm, justifyContent: 'center' as const },
    slot: { width: 44, height: 52, borderBottomWidth: 3, alignItems: 'center' as const, justifyContent: 'center' as const },
    // Kiril: ScriptText aynı ağırlıkta Inter'e geçirir (Sofia Sans д'yi g gibi çiziyor).
    slotText: { fontFamily: fontFamily.semiBold, fontSize: 28, color: colors.text.primary },
    solution: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.feedback.error, textAlign: 'center' as const },
    tiles: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm, justifyContent: 'center' as const },
    tile: { width: 52, height: 52, alignItems: 'center' as const, justifyContent: 'center' as const },
    tileUsed: { opacity: 0.25 },
    tileText: { fontFamily: fontFamily.semiBold, fontSize: 24, color: colors.text.primary },
    big: { fontFamily: fontFamily.display, fontSize: fontSize.display, lineHeight: lineHeight.display, color: colors.text.primary },
  };
}
