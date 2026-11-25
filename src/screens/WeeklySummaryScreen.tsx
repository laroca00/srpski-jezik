import { useEffect, useState } from 'react';
import { CardTitle } from '@components/common/CardIcon';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { HomeStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { getWeeklySummary, type WeekDay, type WeeklySummary } from '@services/weeklySummaryService';
import { useVocabulary } from '@hooks/useVocabulary';
import { useGamificationContext } from '@context/GamificationContext';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { formatPercentage } from '@utils/formatters';
import type { Messages } from '@/i18n';

function headline(t: Messages, summary: WeeklySummary): string {
  const covered = summary.activeDays + summary.frozenDays;
  if (summary.activeDays === 7) return t.weekly.headlinePerfect;
  if (covered >= 5) return t.weekly.headlineStrong;
  if (summary.activeDays >= 1) return t.weekly.headlineStart;
  return t.weekly.headlineQuiet;
}

function xpDelta(t: Messages, summary: WeeklySummary): string | undefined {
  if (summary.previousXp === 0) return summary.xp > 0 ? t.weekly.previousZero : undefined;
  const change = Math.round(((summary.xp - summary.previousXp) / summary.previousXp) * 100);
  return change === 0 ? t.weekly.sameAsLastWeek : t.weekly.changeFromLastWeek(change);
}

/** Son 7 günün özeti: aktif gün şeridi, sayılar ve en zayıf 3 kelime. */
export function WeeklySummaryScreen({ navigation }: HomeStackScreenProps<'WeeklySummary'>) {
  const colors = useThemeColors();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { dataVersion } = useGamificationContext();
  const [summary, setSummary] = useState<WeeklySummary | null>(null);
  const { items: vocabulary } = useVocabulary({ wordIds: summary?.weakWordIds });
  const t = useT();
  const copy = t.weekly;
  const { combinedMeaning } = useWordText();

  useEffect(() => {
    let cancelled = false;
    getWeeklySummary()
      .then((result) => {
        if (!cancelled) setSummary(result);
      })
      .catch((error) => console.warn('[WeeklySummary] Okunamadı:', error));
    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  if (!summary) {
    return (
      <SafeAreaView style={styles.loading} edges={[]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  // wordIds boşken hook tüm kelimeleri döner; listede yalnızca zayıflar kalsın.
  const weakWords = vocabulary.filter((word) => summary.weakWordIds.includes(word.id));

  const stats: { icon: keyof typeof Ionicons.glyphMap; value: string; label: string; note?: string }[] = [
    { icon: 'star', value: String(summary.xp), label: copy.xp, note: xpDelta(t, summary) },
    { icon: 'help-circle', value: String(summary.quizzes), label: copy.quizzes },
    { icon: 'analytics', value: summary.accuracy === null ? '—' : formatPercentage(t, summary.accuracy), label: copy.accuracy },
    { icon: 'albums', value: String(summary.wordsStudied), label: copy.wordsStudied, note: copy.newWords(summary.newWords) },
    { icon: 'school', value: String(summary.lessonsCompleted), label: copy.lessonsCompleted },
  ];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>{copy.eyebrow}</Text>
          <Text style={[textStyles.heading1, styles.heroTitle]}>{headline(t, summary)}</Text>
          <View style={styles.dayStrip}>
            {summary.days.map((day) => (
              <DayDot key={day.key} day={day} />
            ))}
          </View>
          <Text style={styles.heroFootnote}>
            {copy.activeDays(summary.activeDays)}
            {summary.frozenDays > 0 ? copy.frozenDays(summary.frozenDays) : ''}
          </Text>
        </View>

        <View style={styles.statGrid}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statTile}>
              <Ionicons name={stat.icon} size={18} color={colors.brand.primary} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              {stat.note && <Text style={styles.statNote}>{stat.note}</Text>}
            </View>
          ))}
        </View>

        <CardTitle icon="alert-circle-outline">
          <Text style={styles.sectionTitle}>{copy.weakTitle}</Text>
        </CardTitle>
        {summary.weakWordIds.length === 0 ? (
          <Text style={styles.emptyText}>{copy.weakEmpty}</Text>
        ) : (
          <ListGroup>
            {weakWords.map((word) => (
              <ListRow
                key={word.id}
                title={combinedMeaning(word)}
                trailing={
                  <SerbianText style={styles.weakSerbian} inline>
                    {word.serbian}
                  </SerbianText>
                }
                showChevron={false}
              />
            ))}
          </ListGroup>
        )}

        <Pressable
          style={styles.cta}
          onPress={() => navigation.navigate('QuizTab', { screen: 'QuizHome' })}
          accessibilityRole="button"
        >
          <Text style={styles.ctaText}>{copy.goToQuiz}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.brand.primary} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function DayDot({ day }: { day: WeekDay }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const label = t.weekly.weekdaysShort[day.weekday];
  const accessibilityLabel = `${label}: ${day.status === 'active' ? t.weekly.dayActive : day.status === 'frozen' ? t.weekly.dayFrozen : t.weekly.dayInactive}`;

  return (
    <View style={styles.dayColumn} accessible accessibilityLabel={accessibilityLabel}>
      <View
        style={[
          styles.dayDot,
          day.status === 'active' && styles.dayDotActive,
          day.status === 'frozen' && styles.dayDotFrozen,
        ]}
      >
        {day.status === 'active' && <Ionicons name="checkmark" size={16} color={colors.text.onAccent} />}
        {day.status === 'frozen' && <Ionicons name="snow" size={14} color={colors.brand.primary} />}
      </View>
      <Text style={styles.dayLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    loading: {
      flex: 1,
      backgroundColor: colors.background.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    content: { padding: spacing.lg, gap: spacing.lg },

    hero: { backgroundColor: colors.background.feature, borderRadius: radius.xl, padding: spacing.lg },
    heroEyebrow: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      color: colors.brand.primary,
    },
    heroTitle: { color: colors.text.primary, marginTop: spacing.xs },
    heroFootnote: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.sm,
    },

    dayStrip: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, marginTop: spacing.lg },
    dayColumn: { alignItems: 'center' as const, gap: spacing.xs },
    dayDot: {
      width: 34,
      height: 34,
      borderRadius: radius.full,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 2,
      borderColor: colors.border.default,
    },
    dayDotActive: { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
    dayDotFrozen: { borderColor: colors.brand.primary, borderStyle: 'dashed' as const },
    dayLabel: { fontFamily: fontFamily.medium, fontSize: 10, color: colors.text.secondary },

    statGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    statTile: {
      flexGrow: 1,
      flexBasis: '30%' as const,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.md,
      alignItems: 'center' as const,
      gap: 2,
    },
    statValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    statLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    statNote: { fontFamily: fontFamily.medium, fontSize: 10, color: colors.text.placeholder, textAlign: 'center' as const },

    sectionTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    emptyText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      lineHeight: 20,
    },
    weakSerbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },

    cta: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
      paddingVertical: spacing.sm,
    },
    ctaText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
