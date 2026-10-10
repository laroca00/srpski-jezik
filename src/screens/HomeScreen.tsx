import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { UpperText } from '@components/common/UpperText';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Card } from '@components/common/Card';
import { Button } from '@components/common/Button';
import { ProgressSummaryCard } from '@components/home/ProgressSummaryCard';
import { ProgressRing } from '@components/home/ProgressRing';
import { AchievementBanner } from '@components/home/AchievementBanner';
import { StreakCard } from '@components/home/StreakCard';
import { useVocabulary } from '@hooks/useVocabulary';
import { useStatistics } from '@hooks/useStatistics';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { useReviewQueue } from '@hooks/useReviewQueue';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { timingConfig } from '@design/animations';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { usePremium } from '@context/PremiumContext';
import type { Colors } from '@design/colors';

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const colors = useThemeColors();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { items: allWords } = useVocabulary();
  const { stats } = useStatistics();
  const { goal, studiedToday, ratio: goalRatio, isCompleted } = useDailyGoal();
  const { words: dueWords } = useReviewQueue();
  const { profile, t } = useLocale();
  const { hasFullAccess, openPaywall } = usePremium();

  const totalWords = allWords.length;
  // Pazar ve pazartesi özet "hazır" diye çağrılır; diğer günlerde sade bağlantı.
  const weekday = new Date().getDay();
  const isWeekEnd = weekday === 0 || weekday === 1;
  const now = new Date();
  const greeting = t.format.greeting(now.getHours());

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
      >
        <FadeSlideIn delay={0}>
          <View style={styles.hero}>
            <UpperText style={styles.heroEyebrow}>{t.format.fullDate(now)}</UpperText>
            <Text style={[textStyles.display, styles.heroGreeting]}>{profile.name ? t.home.greetingWithName(greeting, profile.name) : greeting}</Text>
            <View style={styles.heroRule} />
            <Text style={styles.heroSubtitle}>{t.home.subtitle}</Text>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={60}>
          <StreakCard onPress={() => navigation.navigate('Streak')} />
        </FadeSlideIn>

        <FadeSlideIn delay={100}>
          <Card style={styles.progressCard}>
            <ProgressRing ratio={goalRatio} size={72} strokeWidth={8}>
              {isCompleted ? (
                <Ionicons name="checkmark" size={26} color={colors.feedback.success} />
              ) : (
                <Text style={styles.ringValue}>
                  {studiedToday}/{goal}
                </Text>
              )}
            </ProgressRing>
            <View style={styles.progressTextBlock}>
              <Text style={styles.progressTitle}>{isCompleted ? t.home.dailyGoalDone : t.home.dailyGoal}</Text>
              <Text style={styles.progressSubtitle}>{t.home.studiedToday(studiedToday, goal)}</Text>
              <Text style={styles.progressFootnote}>{t.home.knownTotal(stats.wordsKnown, totalWords)}</Text>
            </View>
          </Card>
        </FadeSlideIn>

        {dueWords.length > 0 && (
          <FadeSlideIn delay={120}>
            <Pressable style={styles.reviewCard} onPress={() => navigation.navigate('Review')}>
              <View style={styles.reviewIcon}>
                <Ionicons name="repeat" size={20} color={colors.text.onAccent} />
              </View>
              <View style={styles.reviewTextBlock}>
                <Text style={styles.reviewTitle}>{t.home.reviewDue(dueWords.length)}</Text>
                <Text style={styles.reviewSubtitle}>{t.home.reviewSubtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.brand.primary} />
            </Pressable>
          </FadeSlideIn>
        )}

        <FadeSlideIn delay={150}>
          <ProgressSummaryCard onPress={() => navigation.navigate('Progress')} />
        </FadeSlideIn>

        <FadeSlideIn delay={220}>
          <AchievementBanner />
        </FadeSlideIn>

        <FadeSlideIn delay={260}>
          <View style={styles.linkRow}>
            <Pressable
              style={styles.statsLink}
              onPress={() => (hasFullAccess ? navigation.navigate('WeeklySummary') : openPaywall('stats'))}
            >
              <Ionicons name={hasFullAccess ? 'calendar-outline' : 'lock-closed'} size={16} color={colors.brand.primary} />
              <Text style={styles.statsLinkText}>{isWeekEnd ? t.home.weeklyReady : t.home.weekly}</Text>
            </Pressable>
            <Pressable style={styles.statsLink} onPress={() => navigation.navigate('Stats')}>
              <Text style={styles.statsLinkText}>{t.home.stats}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.brand.primary} />
            </Pressable>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={290}>
          <View style={styles.quickActions}>
            <Button label={t.home.goToLessons} onPress={() => navigation.navigate('LessonsTab')} />
            <Button label={t.home.solveQuiz} variant="outlined" onPress={() => navigation.navigate('QuizTab')} />
          </View>
        </FadeSlideIn>
      </ScrollView>
    </ScreenContainer>
  );
}

/** Ana Sayfa bölümlerinin sırayla (kademeli gecikmeli) belirmesi için — statik bir ekranın "canlı" hissetmesini sağlar. */
function FadeSlideIn({ delay, children }: { delay: number; children: ReactNode }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, timingConfig.transition));
    translateY.value = withDelay(delay, withTiming(0, timingConfig.transition));
    // Sadece mount'ta bir kere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

function createStyles(colors: Colors) {
  return {
    content: { gap: spacing.lg, paddingBottom: spacing.xl },
    hero: {
      backgroundColor: colors.background.feature,
      borderRadius: radius.xl,
      padding: spacing.xl,
    },
    heroEyebrow: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      letterSpacing: 1.2,
      color: colors.brand.primary,
    },
    heroGreeting: {
      color: colors.text.primary,
      marginTop: spacing.xs,
    },
    heroRule: {
      width: 40,
      height: 3,
      borderRadius: radius.sm,
      backgroundColor: colors.brand.primary,
      marginTop: spacing.md,
    },
    heroSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      marginTop: spacing.sm,
    },
    progressCard: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    ringValue: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.text.primary },
    progressTextBlock: { flex: 1 },
    progressTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    progressSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    progressFootnote: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder, marginTop: spacing.xs },

    reviewCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      backgroundColor: colors.background.feature,
      borderRadius: radius.lg,
      padding: spacing.md,
    },
    reviewIcon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.primary,
    },
    reviewTextBlock: { flex: 1 },
    reviewTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    reviewSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },

    linkRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, flexWrap: 'wrap' as const },
    statsLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 4,
      paddingVertical: spacing.xs,
      minHeight: 44,
    },
    statsLinkText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },

    quickActions: { gap: spacing.sm },
  };
}
