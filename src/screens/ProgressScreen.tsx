import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Button } from '@components/common/Button';
import { Label } from '@components/common/Label';
import { SkillBar } from '@components/progress/SkillBar';
import { ConfusionPairRow } from '@components/progress/ConfusionPairRow';
import { CaseConfusionRow } from '@components/progress/CaseConfusionRow';
import { TopicMasteryCard, WeakTopicsCard } from '@components/progress/TopicMasteryCards';
import { skillDrillQuizId } from '@utils/mastery';
import { buildSkillRows } from '@components/progress/skillRows';
import { useProgressDashboard } from '@hooks/useProgressDashboard';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { usePremium } from '@context/PremiumContext';
import { MISTAKES_QUIZ_ID } from '@services/practiceService';
import { LEVEL_COMPLETE_THRESHOLD, type WeeklyFeedback } from '@utils/skills';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';

/** Hâkimiyet A1 üzerinden ölçülür; A2 kutusu A2 ünitelerinin ders sayımını gösterir (27 Kasım). */
const CURRENT_LEVEL = 'A1';
const PREVIEW_PAIRS = 3;

function feedbackText(t: Messages, feedback: WeeklyFeedback): string {
  switch (feedback.kind) {
    case 'newWords':
      return t.progress.feedback.newWords(feedback.count);
    case 'activeDays':
      return t.progress.feedback.activeDays(feedback.count);
    case 'weakSkill':
      return t.progress.feedback.weakSkill(t.progress.skills[feedback.skill]);
    case 'start':
      return t.progress.feedback.start;
  }
}

export function ProgressScreen({ navigation }: HomeStackScreenProps<'Progress'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const dashboard = useProgressDashboard();
  const { hasFullAccess, openPaywall } = usePremium();
  const t = useT();
  const copy = t.progress;

  if (!dashboard) {
    return (
      <ScreenContainer edges={[]} style={styles.center}>
        <ActivityIndicator color={colors.brand.primary} />
      </ScreenContainer>
    );
  }

  const mastery = Math.round(dashboard.levelProgress * 100);
  const levelDone = dashboard.levelProgress >= LEVEL_COMPLETE_THRESHOLD;
  const practiceMistakes = () => {
    if (!hasFullAccess) {
      openPaywall('mistakes');
      return;
    }
    navigation.navigate('QuizTab', { screen: 'Quiz', params: { categoryId: MISTAKES_QUIZ_ID }, initial: false });
  };

  return (
    <ScreenContainer edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
        <View style={styles.levelCard}>
          <Text style={styles.eyebrow}>{copy.eyebrow}</Text>
          <View style={styles.levelRow}>
            <View style={styles.levelBlock}>
              <Text style={styles.levelCaption}>{copy.currentLevel}</Text>
              <Text style={styles.levelCode}>{CURRENT_LEVEL}</Text>
              <Text style={styles.levelMeta}>{levelDone ? copy.levelDone : copy.mastery(mastery)}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.text.onAccent} />
            <View style={[styles.levelBlock, styles.levelNext]}>
              <Text style={styles.levelCaption}>{copy.nextLevel}</Text>
              <Text style={[styles.levelCode, styles.levelCodeNext]}>{dashboard.nextLevel.level}</Text>
              <Text style={styles.levelMeta}>
                {dashboard.nextLevel.totalLessons > 0
                  ? copy.lessonsDone(dashboard.nextLevel.completedLessons, dashboard.nextLevel.totalLessons)
                  : copy.comingSoon}
              </Text>
            </View>
          </View>
          <View style={styles.levelTrack}>
            <View style={[styles.levelFill, { width: `${mastery}%` }]} />
          </View>
        </View>

        <View style={styles.feedbackList}>
          {dashboard.feedback.map((feedback) => (
            <View key={feedback.kind} style={styles.feedbackRow}>
              <Ionicons name="ribbon-outline" size={16} color={colors.brand.secondary} />
              <Text style={styles.feedbackText}>{feedbackText(t, feedback)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          {buildSkillRows(dashboard, t, colors).map((row) => (
            <SkillBar key={row.skill} label={row.label} value={row.value} ratio={row.ratio} color={row.color} hint={row.hint} />
          ))}
        </View>

        <WeakTopicsCard
          mastery={dashboard.topicMastery}
          onDrill={(route, skill) =>
            navigation.navigate('QuizTab', { screen: 'Quiz', params: { categoryId: skillDrillQuizId(route, skill) }, initial: false })
          }
          onExam={(route) => navigation.navigate('LessonsTab', { screen: 'TopicExam', params: { route }, initial: false })}
        />
        <TopicMasteryCard mastery={dashboard.topicMastery} />

        <View style={styles.card}>
          <CardMark icon="calendar-sync" />
          <View style={styles.cardHeader}>
            <CardTitle icon="calendar-sync">
              <Text style={styles.cardTitle}>{copy.reviewTitle}</Text>
            </CardTitle>
            <Text style={styles.cardMeta}>{copy.reviewLadder}</Text>
          </View>
          <View style={styles.forecastRow}>
            <ForecastTile value={dashboard.forecast.today} label={copy.reviewToday} highlight styles={styles} />
            <ForecastTile value={dashboard.forecast.tomorrow} label={copy.reviewTomorrow} styles={styles} />
            <ForecastTile value={dashboard.forecast.thisWeek} label={copy.reviewWeek} styles={styles} />
          </View>
          <Text style={styles.cardBody}>{copy.reviewBody}</Text>
          {dashboard.forecast.today > 0 && (
            <Button label={copy.reviewNow(dashboard.forecast.today)} onPress={() => navigation.navigate('Review')} />
          )}
        </View>

        <View style={styles.card}>
          <CardMark icon="arrow-decision-outline" />
          <View style={styles.cardHeader}>
            <CardTitle icon="arrow-decision-outline">
              <Text style={styles.cardTitle}>{copy.mistakesTitle}</Text>
            </CardTitle>
            {dashboard.confusions.length > PREVIEW_PAIRS && (
              <Pressable onPress={() => navigation.navigate('Mistakes')} style={styles.link} accessibilityRole="button">
                <Text style={styles.linkText}>{copy.seeAll}</Text>
              </Pressable>
            )}
          </View>
          {dashboard.confusions.length === 0 && dashboard.caseConfusions.length === 0 ? (
            <Text style={styles.cardBody}>{copy.mistakesEmpty}</Text>
          ) : (
            <>
              {dashboard.confusions.slice(0, PREVIEW_PAIRS).map((pair) => (
                <ConfusionPairRow key={pair.wordIds.join('|')} pair={pair} />
              ))}
              {dashboard.caseConfusions.length > 0 && (
                <Label style={styles.caseHeading}>{copy.caseConfusion.heading}</Label>
              )}
              {dashboard.caseConfusions.map((confusion) => (
                <CaseConfusionRow key={`${confusion.asked}>${confusion.chosen.join('+')}`} confusion={confusion} />
              ))}
              <Pressable style={styles.practiceButton} onPress={practiceMistakes} accessibilityRole="button">
                {!hasFullAccess && <Ionicons name="lock-closed" size={14} color={colors.brand.primary} />}
                <Text style={styles.practiceText}>{copy.practiceMistakes}</Text>
                {!hasFullAccess && (
                  <View style={styles.proPill}>
                    <Text style={styles.proPillText}>{t.premium.badge}</Text>
                  </View>
                )}
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.card}>
          <CardMark icon="notebook-outline" size={88} />
          <View style={styles.cardHeader}>
            <CardTitle icon="notebook-outline">
              <Text style={styles.cardTitle}>{t.mistakeBook.cardTitle}</Text>
            </CardTitle>
            {dashboard.mistakeBookCount > 0 && (
              <Pressable onPress={() => navigation.navigate('MistakeBook')} style={styles.link} accessibilityRole="button">
                <Text style={styles.linkText}>{t.mistakeBook.open}</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.cardBody}>{t.mistakeBook.cardBody(dashboard.mistakeBookCount)}</Text>
        </View>

        <Pressable style={styles.statsLink} onPress={() => navigation.navigate('Stats')} accessibilityRole="button">
          <Text style={styles.linkText}>{copy.detailedStats}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.brand.primary} />
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

function ForecastTile({
  value,
  label,
  highlight = false,
  styles,
}: {
  value: number;
  label: string;
  highlight?: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={[styles.forecastTile, highlight && styles.forecastTileHighlight]}>
      <Text style={styles.forecastValue}>{value}</Text>
      <Text style={styles.forecastLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { gap: spacing.md, paddingTop: spacing.sm },
    // Ekranın tek dolu bloğu: A1 hâkimiyeti.
    levelCard: { backgroundColor: colors.brand.primary, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md },
    eyebrow: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent, opacity: 0.85 },
    levelRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    levelBlock: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    levelNext: { alignItems: 'flex-end' as const, opacity: 0.6 },
    levelCaption: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.onAccent, opacity: 0.85 },
    levelCode: { fontFamily: fontFamily.display, fontSize: 44, lineHeight: 52, color: colors.text.onAccent },
    levelCodeNext: { color: colors.text.onAccent },
    levelMeta: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent },
    levelTrack: { height: 8, borderRadius: radius.full, backgroundColor: ledgeOf(colors.brand.primary), overflow: 'hidden' as const },
    levelFill: { height: 8, borderRadius: radius.full, backgroundColor: colors.text.onAccent },

    feedbackList: { gap: spacing.sm },
    feedbackRow: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: spacing.sm, paddingHorizontal: spacing.xs },
    feedbackText: { flexShrink: 1, fontFamily: fontFamily.medium, fontSize: fontSize.body, lineHeight: 22, color: colors.text.primary },

    card: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, padding: spacing.md, gap: spacing.sm, overflow: 'hidden' as const },
    cardHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: spacing.sm },
    cardTitle: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    cardMeta: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    cardBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },

    forecastRow: { flexDirection: 'row' as const, gap: spacing.sm },
    forecastTile: {
      flexGrow: 1,
      flexBasis: 0,
      alignItems: 'center' as const,
      paddingVertical: spacing.sm,
      borderRadius: radius.lg,
      backgroundColor: colors.background.surface,
    },
    forecastTileHighlight: { borderWidth: 1.5, borderColor: colors.brand.primary },
    forecastValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    forecastLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },

    link: { minHeight: minTouchSize, justifyContent: 'center' as const },
    linkText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
    caseHeading: { marginTop: spacing.sm },
    practiceButton: {
      minHeight: minTouchSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.brand.primary,
      marginTop: spacing.xs,
    },
    practiceText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
    proPill: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.brand.secondary },
    proPillText: { fontFamily: fontFamily.bold, fontSize: fontSize.micro, color: colors.text.onAccent },
    statsLink: {
      minHeight: minTouchSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
    },
  };
}
