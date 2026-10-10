import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { QuizStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { PRACTICE_QUIZ_ID, PRESENT_QUIZ_ID } from '@services/practiceService';
import { useLocale } from '@context/LocaleContext';
import { categoryNameOf } from '@utils/localize';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { useNow } from '@hooks/useNow';
import { MAX_HEARTS, PRACTICE_HEART_REWARD, formatRefillCountdown } from '@utils/hearts';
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
      [...CATEGORIES.map((category) => category.id), PRESENT_QUIZ_ID].map(async (id) => {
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={textStyles.heading1}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        <View style={styles.heartsRow} accessibilityLabel={isPremium ? t.premium.unlimited : t.hearts.count(hearts)}>
          <Ionicons name="heart" size={18} color={colors.feedback.error} />
          <Text style={styles.heartsCount}>{isPremium ? '∞' : hearts}</Text>
          <Text style={styles.heartsMeta}>
            {isPremium
              ? t.premium.unlimited
              : hearts >= MAX_HEARTS || nextHeartAt === null
                ? t.hearts.full
                : t.hearts.nextIn(formatRefillCountdown(t, nextHeartAt - now))}
          </Text>
        </View>

        <Pressable
          style={styles.practiceCard}
          onPress={() => navigation.navigate('Quiz', { categoryId: PRACTICE_QUIZ_ID })}
          accessibilityRole="button"
          accessibilityLabel={copy.practiceA11y(PRACTICE_HEART_REWARD)}
        >
          <View style={styles.practiceTextBlock}>
            <Text style={styles.practiceLabel}>{copy.practiceLabel(PRACTICE_HEART_REWARD)}</Text>
            <Text style={styles.practiceTitle}>{copy.practiceTitle}</Text>
            <Text style={styles.practiceDescription}>{copy.practiceDescription}</Text>
          </View>
          <Ionicons name="play-circle" size={36} color={colors.brand.primary} />
        </Pressable>

        <ListGroup style={styles.group}>
          <ListRow
            title={t.quizNames.timedMatch}
            meta={copy.timedMatchMeta}
            icon="flash"
            badgeColor={colors.brand.secondary}
            onPress={() => navigation.navigate('TimedMatch')}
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
                badgeColor={category.color}
                onPress={() => navigation.navigate('Quiz', { categoryId: category.id })}
              />
            );
          })}
        </ListGroup>

        <View style={styles.noteRow}>
          <Text style={styles.note}>{copy.curriculumNote}</Text>
        </View>
      </ScrollView>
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
    practiceCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.feature,
    },
    practiceTextBlock: { flexShrink: 1, flexGrow: 1, gap: 2 },
    practiceLabel: {
      fontFamily: fontFamily.medium,
      fontSize: 10,
      letterSpacing: 0.8,
      color: colors.brand.primary,
    },
    practiceTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    practiceDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      lineHeight: 16,
    },
    noteRow: { marginTop: spacing.lg },
    note: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
      lineHeight: 17,
    },
  };
}
