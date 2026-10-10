import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { QuizStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import {
  TIMED_MATCH_BOARD_SIZE,
  TIMED_MATCH_DURATION_MS,
  TIMED_MATCH_XP_PER_PAIR,
  getTimedMatchBest,
  getTimedMatchPool,
  recordTimedMatch,
} from '@services/timedMatchService';
import { drawBoard, type MatchBoard } from '@utils/timedMatch';
import { meaningOf } from '@utils/localize';
import { useLocale } from '@context/LocaleContext';
import type { Colors } from '@design/colors';
import type { VocabularyItem } from '@/types/vocabulary';

type Phase = 'intro' | 'playing' | 'done';
const WRONG_FLASH_MS = 350;

/**
 * Hızlı Eşleştirme: 60 saniyede olabildiğince çok çift. Dokun-dokun (sürükleme
 * değil) — hız turunda sürüklemek yavaş. Can harcamaz; yanlış eşleşmenin
 * bedeli zaman.
 */
export function TimedMatchScreen({ navigation }: QuizStackScreenProps<'TimedMatch'>) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { refresh, completeActivity } = useGamificationContext();
  const { t, language } = useLocale();
  const copy = t.timedMatch;

  const [pool, setPool] = useState<VocabularyItem[] | null>(null);
  const [best, setBest] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [board, setBoard] = useState<MatchBoard | null>(null);
  const usedIds = useRef<Set<string>>(new Set());
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [pairs, setPairs] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isRecord, setIsRecord] = useState(false);
  const [trackWidth, setTrackWidth] = useState(0);
  const timeLeft = useSharedValue(1);

  useEffect(() => {
    Promise.all([getTimedMatchPool(language), getTimedMatchBest()])
      .then(([words, bestScore]) => {
        setPool(words);
        setBest(bestScore);
      })
      .catch((error) => console.warn('Hızlı eşleştirme hazırlanamadı:', error));
  }, [language]);

  const nextBoard = useCallback(() => {
    if (!pool) return;
    const result = drawBoard(pool, usedIds.current, TIMED_MATCH_BOARD_SIZE, language);
    usedIds.current = result.usedIds;
    setBoard(result.board);
    setMatched(new Set());
    setSelectedLeft(null);
  }, [pool, language]);

  const start = () => {
    setPairs(0);
    setMistakes(0);
    setIsRecord(false);
    usedIds.current = new Set();
    nextBoard();
    setPhase('playing');
    timeLeft.value = 1;
    // Zaman çubuğu bilinçli olarak LİNEER: bu bir saat, fiziksel bir nesne değil.
    timeLeft.value = withTiming(0, { duration: TIMED_MATCH_DURATION_MS, easing: Easing.linear });
  };

  // Süre dolunca bitir. JS zamanlayıcısı karar verir, animasyon yalnızca gösterir.
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setTimeout(() => setPhase('done'), TIMED_MATCH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'done') return;
    cancelAnimation(timeLeft);
    recordTimedMatch(pairs, mistakes)
      .then((record) => {
        setIsRecord(record);
        if (record) setBest(pairs);
        return pairs > 0 ? completeActivity() : refresh();
      })
      .catch((error) => console.warn('Sonuç kaydedilemedi:', error));
    // Yalnızca tur bittiği anda bir kez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Tahta bitince yenisi.
  useEffect(() => {
    if (phase === 'playing' && board && matched.size === board.words.length) nextBoard();
  }, [matched, board, phase, nextBoard]);

  const pickRight = (word: VocabularyItem) => {
    if (!selectedLeft || matched.has(word.id)) return;
    if (selectedLeft === word.id) {
      setMatched((current) => new Set(current).add(word.id));
      setPairs((count) => count + 1);
      setSelectedLeft(null);
      return;
    }
    setMistakes((count) => count + 1);
    setWrongPair([selectedLeft, word.id]);
    setSelectedLeft(null);
    setTimeout(() => setWrongPair(null), WRONG_FLASH_MS);
  };

  const barStyle = useAnimatedStyle(() => ({ width: trackWidth * timeLeft.value }));

  if (!pool) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  if (phase !== 'playing') {
    const done = phase === 'done';
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={[styles.center, styles.flex]}>
          <Ionicons name={done ? (isRecord ? 'trophy' : 'flash') : 'flash'} size={64} color={colors.brand.secondary} />
          <Text style={styles.title}>{done ? (isRecord ? copy.newRecord : copy.timeUp) : t.quizNames.timedMatch}</Text>
          <Text style={styles.subtitle}>
            {done
              ? copy.result(pairs, pairs * TIMED_MATCH_XP_PER_PAIR)
              : copy.intro}
          </Text>
          <Text style={styles.best}>{copy.best(best)}</Text>
        </View>
        <Pressable style={[buttonBase, buttonVariants.filled, styles.button]} onPress={start} accessibilityRole="button">
          <Text style={styles.buttonText}>{done ? copy.playAgain : t.common.start}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => navigation.goBack()} accessibilityRole="button">
          <Text style={styles.secondaryText}>{copy.exit}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const tileState = (id: string, side: 'left' | 'right') => {
    if (matched.has(id)) return styles.tileMatched;
    if (wrongPair && wrongPair[side === 'left' ? 0 : 1] === id) return styles.tileWrong;
    if (side === 'left' && selectedLeft === id) return styles.tileSelected;
    return null;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => setPhase('done')} hitSlop={8} accessibilityRole="button" accessibilityLabel={copy.endRound}>
          <Ionicons name="close" size={24} color={colors.text.secondary} />
        </Pressable>
        <View style={styles.track} onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}>
          <Animated.View style={[styles.timeFill, barStyle]} />
        </View>
        <Text style={styles.score} accessibilityLabel={copy.pairs(pairs)}>
          {pairs}
        </Text>
      </View>

      <View style={styles.board}>
        <View style={styles.column}>
          {board?.left.map((word) => (
            <Pressable
              key={word.id}
              style={[styles.tile, tileState(word.id, 'left')]}
              disabled={matched.has(word.id)}
              onPress={() => setSelectedLeft(word.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedLeft === word.id, disabled: matched.has(word.id) }}
            >
              <SerbianText style={styles.tileText} inline numberOfLines={1}>
                {word.serbian}
              </SerbianText>
            </Pressable>
          ))}
        </View>
        <View style={styles.column}>
          {board?.right.map((word) => (
            <Pressable
              key={word.id}
              style={[styles.tile, tileState(word.id, 'right')]}
              disabled={matched.has(word.id)}
              onPress={() => pickRight(word)}
              accessibilityRole="button"
            >
              <Text style={styles.tileText} numberOfLines={1}>
                {meaningOf(word, language)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary, padding: spacing.lg },
    flex: { flex: 1 },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const, gap: spacing.md },
    title: { fontFamily: fontFamily.serifBold, fontSize: fontSize.heading1, color: colors.text.primary, textAlign: 'center' as const },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: 22,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    best: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.secondary },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    secondary: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    secondaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },

    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    track: { flex: 1, height: 14, borderRadius: radius.full, backgroundColor: colors.background.secondary, overflow: 'hidden' as const },
    timeFill: { height: '100%' as const, borderRadius: radius.full, backgroundColor: colors.brand.secondary },
    score: { minWidth: 32, textAlign: 'right' as const, fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },

    board: { flex: 1, flexDirection: 'row' as const, gap: spacing.md, alignItems: 'center' as const },
    column: { flex: 1, gap: spacing.sm },
    tile: {
      minHeight: 56,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tileSelected: { borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    tileWrong: { borderColor: colors.feedback.error },
    tileMatched: { opacity: 0.25, borderColor: colors.feedback.success },
    tileText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
  };
}
