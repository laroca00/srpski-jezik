import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Button } from '@components/common/Button';
import { ListGroup, SectionHeader } from '@components/common/ListGroup';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { LockedFeature } from '@components/premium/LockedFeature';
import { getMistakeBook, MISTAKE_BOOK_QUIZ_ID } from '@services/mistakeBookService';
import { groupMistakes, MISTAKE_QUIZ_SIZE, type MistakeEntry, type MistakeTopic } from '@utils/mistakeBook';
import { toCyrillic } from '@utils/transliterate';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { usePremium } from '@context/PremiumContext';
import { useGamificationContext } from '@context/GamificationContext';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';

type IconName = keyof typeof Ionicons.glyphMap;

/** Konu başlığının ikonu ve rengi: kelime yeşil, dilbilgisi çivit, okuma mürdüm, alfabe kil (Ćilim ailesi). */
function topicLook(topic: MistakeTopic, colors: Colors): { icon: IconName; color: string } {
  if (topic === 'alphabet') return { icon: 'text-outline', color: colors.accent.clay };
  if (topic === 'vocabulary') return { icon: 'chatbubble-ellipses-outline', color: colors.brand.primary };
  if (topic === 'sentences') return { icon: 'reorder-four-outline', color: colors.brand.primary };
  if (topic === 'reading') return { icon: 'book-outline', color: colors.accent.wine };
  return { icon: 'school-outline', color: colors.accent.slateBlue };
}

/** Okuma sorularının "kelimesi" bir hikâye cümlesi; başlık olarak soru kökü yeter. */
const PROMPT_ONLY: ReadonlySet<string> = new Set(['reading_comprehension', 'listening_comprehension', 'dialogue_reply']);

/**
 * Hata defteri: yanlış cevaplanan sorular, konuya göre gruplu — soru, verilen
 * cevap, doğrusu ve gerekçe. Defter herkese açık; "bunlardan quiz" Pro
 * (Hatalarını çalış ile aynı kural, bkz. learning.md).
 */
export function MistakeBookScreen({ navigation }: HomeStackScreenProps<'MistakeBook'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { hasFullAccess } = usePremium();
  const { dataVersion } = useGamificationContext();
  const t = useT();
  const [entries, setEntries] = useState<MistakeEntry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMistakeBook()
      .then((result) => {
        if (!cancelled) setEntries(result);
      })
      .catch((error) => {
        console.warn('Hata defteri okunamadı:', error);
        if (!cancelled) setEntries([]);
      });
    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  const groups = useMemo(() => groupMistakes(entries ?? []), [entries]);

  if (entries === null) {
    return (
      <ScreenContainer edges={[]} style={styles.center}>
        <ActivityIndicator color={colors.brand.primary} />
      </ScreenContainer>
    );
  }

  const startQuiz = () =>
    navigation.navigate('QuizTab', { screen: 'Quiz', params: { categoryId: MISTAKE_BOOK_QUIZ_ID }, initial: false });

  return (
    <ScreenContainer edges={[]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
      >
        <Text style={styles.intro}>{t.mistakeBook.intro}</Text>

        {entries.length === 0 ? (
          <Text style={styles.empty}>{t.mistakeBook.empty}</Text>
        ) : hasFullAccess ? (
          <Button label={t.mistakeBook.quiz(Math.min(entries.length, MISTAKE_QUIZ_SIZE))} icon="refresh" onPress={startQuiz} />
        ) : (
          <LockedFeature title={t.mistakeBook.lockedTitle} body={t.mistakeBook.lockedBody} reason="mistakes" />
        )}

        {groups.map((group) => {
          const look = topicLook(group.topic, colors);
          return (
            <View key={group.topic} style={styles.section}>
              <SectionHeader
                icon={look.icon}
                iconColor={look.color}
                title={t.mistakeBook.topics[group.topic]}
                trailingLabel={t.mistakeBook.questions(group.entries.length)}
              />
              <ListGroup>
                {group.entries.map((entry) => (
                  <MistakeRow key={entry.key} entry={entry} t={t} styles={styles} />
                ))}
              </ListGroup>
            </View>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

function MistakeRow({ entry, t, styles }: { entry: MistakeEntry; t: Messages; styles: ReturnType<typeof createStyles> }) {
  const { question, selectedAnswer } = entry;
  const prompt = question.contextSentence ?? (question.claim ? `${question.word.serbian} = ${question.claim}` : undefined);
  const showWord = !PROMPT_ONLY.has(question.type);
  const answerText = selectedAnswer ? `${t.mistakeBook.yourAnswer}${selectedAnswer}` : t.mistakeBook.skipped;
  const label = [
    showWord ? question.word.serbian : undefined,
    prompt,
    answerText,
    `${t.mistakeBook.correctAnswer}${question.correctAnswer}`,
    question.explanation,
    t.mistakeBook.times(entry.wrongCount),
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      {showWord &&
        (question.type === 'script_match' ? (
          // Soru kökü Kiril'di; Latin yazımını göstermek satırı anlamsızlaştırır (bkz. ReviewAnswersScreen).
          <ScriptText style={styles.word}>{toCyrillic(question.word.serbian)}</ScriptText>
        ) : question.type === 'script_write' ? (
          <ScriptText style={styles.word}>{question.word.serbian}</ScriptText>
        ) : (
          <SerbianText style={styles.word}>{question.word.serbian}</SerbianText>
        ))}
      {prompt ? <ScriptText style={showWord ? styles.prompt : styles.word}>{prompt}</ScriptText> : null}
      <ScriptText style={styles.detail}>
        {selectedAnswer ? (
          <>
            {t.mistakeBook.yourAnswer}
            <ScriptText style={styles.wrong}>{selectedAnswer}</ScriptText>
          </>
        ) : (
          <ScriptText style={styles.wrong}>{t.mistakeBook.skipped}</ScriptText>
        )}
      </ScriptText>
      <ScriptText style={styles.detail}>
        {t.mistakeBook.correctAnswer}
        <ScriptText style={styles.correct}>{question.correctAnswer}</ScriptText>
      </ScriptText>
      {question.explanation ? <ScriptText style={styles.explanation}>{question.explanation}</ScriptText> : null}
      <Text style={styles.meta}>{t.mistakeBook.times(entry.wrongCount)}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    center: { justifyContent: 'center' as const, alignItems: 'center' as const },
    content: { gap: spacing.lg, paddingTop: spacing.sm },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: 22, color: colors.text.secondary },
    empty: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    section: { gap: spacing.sm },
    row: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: 2, minHeight: 44 },
    word: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    prompt: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    detail: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    wrong: { color: colors.feedback.error, fontFamily: fontFamily.medium },
    correct: { color: colors.feedback.success, fontFamily: fontFamily.medium },
    explanation: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 18, color: colors.text.primary, marginTop: spacing.xs },
    meta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder, marginTop: spacing.xs },
  };
}
