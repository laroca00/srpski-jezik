import { TabScrollView } from '@components/layout/TabScrollView';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { QuizStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { LedgePressable } from '@components/common/LedgePressable';
import { KilimBand } from '@components/KilimBand';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { PRACTICE_QUIZ_ID, PRESENT_QUIZ_ID } from '@services/practiceService';
import { EXAM_QUIZ_ID } from '@services/examService';
import { useLocale } from '@context/LocaleContext';
import { categoryNameOf } from '@utils/localize';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { useNow } from '@hooks/useNow';
import { PRACTICE_HEART_REWARD, formatRefillCountdown, heartsStatus } from '@utils/hearts';
import { CATEGORIES } from '@data/categoriesData';
import { getQuizHistoryByCategory } from '@services/quizService';
import { formatPercentage, formatRelativeDate } from '@utils/formatters';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { QuizHistoryEntry } from '@/types/quiz';

export function QuizHomeScreen({ navigation }: QuizStackScreenProps<'QuizHome'>) {
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const { hearts, nextHeartAt, refreshHearts } = useGamificationContext();
  const { isPremium } = usePremium();
  const now = useNow();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const [lastEntries, setLastEntries] = useState<Record<string, QuizHistoryEntry>>({});
  const { t, language } = useLocale();
  const copy = t.quizHome;

  useEffect(() => {
    refreshHearts().catch((error) => console.warn('Can okunamadı:', error));
  }, [refreshHearts]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      [...CATEGORIES.map((category) => category.id), PRESENT_QUIZ_ID, EXAM_QUIZ_ID].map(async (id) => {
        const results = await getQuizHistoryByCategory(id);
        return [id, results.length > 0 ? results[0] : null] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      const map: Record<string, QuizHistoryEntry> = {};
      entries.forEach(([id, entry]) => {
        if (entry) map[id] = entry;
      });
      setLastEntries(map);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const heartsState = heartsStatus(hearts, nextHeartAt, now, isPremium);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TabScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={textStyles.heading1}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        <View style={styles.heartsRow} accessibilityLabel={isPremium ? t.premium.unlimited : t.hearts.count(hearts)}>
          <Ionicons name="heart" size={18} color={colors.feedback.error} />
          <Text style={styles.heartsCount}>{isPremium ? '∞' : hearts}</Text>
          <Text style={styles.heartsMeta}>
            {heartsState.kind === 'unlimited'
              ? t.premium.unlimited
              : heartsState.kind === 'full'
                ? t.hearts.full
                : t.hearts.nextIn(formatRefillCountdown(t, heartsState.remainingMs))}
          </Text>
        </View>

        <LedgePressable
          onPress={() => navigation.navigate('Quiz', { categoryId: PRACTICE_QUIZ_ID })}
          faceColor={colors.brand.primary}
          ledgeColor={colors.brand.primaryLedge}
          borderRadius={radius.xl}
          depth={6}
          containerStyle={styles.practiceWrap}
          style={styles.practiceFace}
          accessibilityRole="button"
          accessibilityLabel={copy.practiceA11y(PRACTICE_HEART_REWARD)}
        >
          <View style={styles.practiceBody}>
            <Text style={styles.practiceLabel}>{copy.practiceLabel(PRACTICE_HEART_REWARD)}</Text>
            <Text style={styles.practiceTitle}>{copy.practiceTitle}</Text>
            <Text style={styles.practiceDescription}>{copy.practiceDescription}</Text>
          </View>
          <KilimBand height={21} tones={[colors.text.onAccent, colors.brand.secondary, colors.accent.clay]} />
        </LedgePressable>

        <ListGroup style={styles.group}>
          <ListRow
            title={t.quizNames.exam}
            meta={
              t.quizHome.examMeta +
              (lastEntries[EXAM_QUIZ_ID]
                ? copy.lastResult(
                    formatPercentage(t, lastEntries[EXAM_QUIZ_ID].accuracy),
                    formatRelativeDate(t, lastEntries[EXAM_QUIZ_ID].timeStarted),
                  )
                : '')
            }
            icon="school-outline"
            badgeColor={colors.accent.slateBlue}
            onPress={() => navigation.navigate('Quiz', { categoryId: EXAM_QUIZ_ID })}
          />
        </ListGroup>

        {/* Oyunlar: can harcamayan kısa alıştırmalar; bitince başarım yolu "Oyun"a sayılır. */}
        <Text style={styles.sectionLabel}>{copy.gamesLabel}</Text>
        <ListGroup style={styles.categoryGroup}>
          <ListRow
            title={t.quizNames.timedMatch}
            meta={copy.timedMatchMeta}
            icon="flash"
            badgeColor={colors.brand.secondary}
            onPress={() => navigation.navigate('TimedMatch')}
          />
          <ListRow
            title={t.soundPairs.title}
            meta={t.soundPairs.meta}
            icon="ear-outline"
            badgeColor={colors.accent.clay}
            onPress={() => navigation.navigate('SoundPairs')}
          />
          <ListRow
            title={t.cyrillicBuilder.title}
            meta={t.cyrillicBuilder.meta}
            icon="text-outline"
            badgeColor={colors.accent.wine}
            onPress={() => navigation.navigate('CyrillicBuilder')}
          />
          <ListRow
            title={t.spellGame.title}
            meta={t.spellGame.meta}
            icon="create-outline"
            badgeColor={colors.brand.primary}
            onPress={() => navigation.navigate('CyrillicBuilder', { script: 'latin' })}
          />
          <ListRow
            title={t.numberListening.title}
            meta={t.numberListening.meta}
            icon="ear-outline"
            badgeColor={colors.accent.slateBlue}
            onPress={() => navigation.navigate('NumberListening')}
          />
        </ListGroup>

        <Text style={styles.sectionLabel}>{copy.grammarLabel}</Text>
        <ListGroup style={styles.categoryGroup}>
          <ListRow
            title={t.quizNames.present}
            meta={
              copy.presentMeta +
              (lastEntries[PRESENT_QUIZ_ID]
                ? copy.lastResult(
                    formatPercentage(t, lastEntries[PRESENT_QUIZ_ID].accuracy),
                    formatRelativeDate(t, lastEntries[PRESENT_QUIZ_ID].timeStarted),
                  )
                : '')
            }
            icon="swap-horizontal-outline"
            badgeColor={colors.brand.primary}
            onPress={() => navigation.navigate('Quiz', { categoryId: PRESENT_QUIZ_ID })}
          />
        </ListGroup>

        <Text style={styles.sectionLabel}>{copy.categoriesLabel}</Text>
        <ListGroup style={styles.categoryGroup}>
          {CATEGORIES.map((category) => {
            const lastEntry = lastEntries[category.id];
            return (
              <ListRow
                key={category.id}
                title={categoryNameOf(category, language)}
                meta={
                  copy.wordCount(category.wordCount) +
                  (lastEntry
                    ? copy.lastResult(formatPercentage(t, lastEntry.accuracy), formatRelativeDate(t, lastEntry.timeStarted))
                    : '')
                }
                icon={category.icon as keyof typeof Ionicons.glyphMap}
                badgeColor={categoryTone(colors, category.id)}
                onPress={() => navigation.navigate('Quiz', { categoryId: category.id })}
              />
            );
          })}
        </ListGroup>

        <View style={styles.noteRow}>
          <Text style={styles.note}>{copy.curriculumNote}</Text>
        </View>
      </TabScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
    },
    group: { marginTop: spacing.lg },
    categoryGroup: { marginTop: spacing.sm },
    heartsRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs, marginTop: spacing.md },
    heartsCount: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.feedback.error },
    heartsMeta: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginLeft: spacing.xs },
    sectionLabel: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xl,
    },
    practiceWrap: { marginTop: spacing.lg },
    practiceFace: { overflow: 'hidden' as const },
    practiceBody: { padding: spacing.lg, gap: spacing.xs },
    practiceLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent, opacity: 0.85 },
    practiceTitle: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: 34, color: colors.text.onAccent },
    practiceDescription: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 21, color: colors.text.onAccent, opacity: 0.9 },
    noteRow: { marginTop: spacing.lg },
    note: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
      lineHeight: 17,
    },
  };
}
