import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useThemedStyles } from '@context/ThemeContext';
import { joinTokens } from '@utils/sentenceOrder';
import type { Colors } from '@design/colors';
import type { ExerciseInputProps } from './ChoiceExercise';
import type { QuizQuestion } from '@/types/quiz';
import type { Messages } from '@/i18n';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';

// Kutucuk yer değiştirirken lineer kayma değil yay hissi (Tasarım Prensibi 3).
const tileLayout = LinearTransition.springify()
  .stiffness(springConfig.stiffness ?? 300)
  .damping(springConfig.damping ?? 25);

function instructionFor(t: Messages, type: QuizQuestion['type']): string {
  switch (type) {
    case 'sentence_order':
      return t.exercise.sentenceOrder;
    case 'translate_bank':
      return t.exercise.translateBank;
    case 'reverse_bank':
      return t.exercise.reverseBank;
    case 'listen_order':
      return t.exercise.listenOrder;
    default:
      return t.exercise.buildSentence;
  }
}

/**
 * Kelime bankası: cümle kurma, iki yönlü çeviri ve dinle-diz. Kutucuklar
 * İNDİSLE takip edilir, metinle değil — aynı kelime cümlede iki kez geçebilir.
 * Duolingo'daki gibi bütün kutucukları kullanmak gerekmez (çeviri
 * bankalarında fazla kelimeler var); en az bir kutucuk yerleşince Kontrol Et
 * açılır.
 */
export function TileExercise({ question, onChange, locked }: ExerciseInputProps) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const tiles = question.options;
  const [placed, setPlaced] = useState<number[]>([]);
  // Ters bankada kutucuklar arayüz dilinde: Kiril'e çevrilmemeli.
  const translationTiles = question.type === 'reverse_bank';

  const update = (next: number[]) => {
    setPlaced(next);
    onChange(next.length > 0 ? joinTokens(next.map((index) => tiles[index])) : null);
  };

  const renderTile = (label: string) =>
    translationTiles ? (
      <Text style={styles.tileText}>{label}</Text>
    ) : (
      <SerbianText style={styles.tileText} inline>
        {label}
      </SerbianText>
    );

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
      <Text style={styles.instruction}>{instructionFor(t, question.type)}</Text>
      <SentencePrompt question={question} />

      <View style={styles.answerArea}>
        {placed.map((index) => (
          <Animated.View key={`placed-${index}`} entering={FadeIn.duration(150)} layout={tileLayout}>
            <Pressable
              style={[styles.tile, styles.tilePlaced]}
              onPress={() => update(placed.filter((item) => item !== index))}
              disabled={locked}
              accessibilityRole="button"
              accessibilityLabel={t.exercise.removeTile(tiles[index])}
            >
              {renderTile(tiles[index])}
            </Pressable>
          </Animated.View>
        ))}
      </View>

      <View style={styles.bank}>
        {tiles.map((tile, index) => {
          const used = placed.includes(index);
          return (
            <Animated.View key={`bank-${index}`} layout={tileLayout}>
              <Pressable
                style={[styles.tile, used && styles.tileGhost]}
                onPress={() => update([...placed, index])}
                disabled={used || locked}
                accessibilityRole="button"
                accessibilityState={{ disabled: used || locked }}
                accessibilityLabel={t.exercise.addTile(tile)}
              >
                <View style={used ? styles.hidden : undefined}>
                  {renderTile(tile)}
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function SentencePrompt({ question }: { question: QuizQuestion }) {
  const styles = useThemedStyles(createStyles);
  const { example } = useWordText();
  const { word } = question;
  if (question.type === 'listen_order') {
    return (
      <View style={styles.audio}>
        <AudioButton
          // Cümle sesi: kayıtlı dosya kelime içindir, cümle her zaman TTS ile okunur.
          wordId={`${word.id}_sentence`}
          text={word.exampleSerbianFull}
          size={80}
          autoPlay
          showReplay
        />
      </View>
    );
  }
  if (question.type === 'reverse_bank') {
    return <SerbianText style={styles.sentence}>{word.exampleSerbianFull}</SerbianText>;
  }
  return <Text style={styles.sentence}>{example(word)}</Text>;
}

function createStyles(colors: Colors) {
  return {
    container: { flexGrow: 1, justifyContent: 'center' as const, padding: spacing.lg, gap: spacing.lg },
    instruction: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    sentence: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.heading2,
      lineHeight: 26,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    audio: { alignItems: 'center' as const },
    answerArea: {
      minHeight: 112,
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      alignContent: 'flex-start' as const,
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      borderBottomWidth: 2,
      borderBottomColor: colors.border.default,
    },
    bank: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: spacing.sm },
    tile: {
      minHeight: minTouchSize,
      paddingHorizontal: spacing.md,
      justifyContent: 'center' as const,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
    },
    tilePlaced: { backgroundColor: colors.background.feature, borderColor: colors.background.feature },
    tileGhost: { backgroundColor: colors.background.secondary, borderColor: colors.background.secondary },
    hidden: { opacity: 0 },
    tileText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
  };
}
