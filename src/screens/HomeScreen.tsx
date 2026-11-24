import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Card } from '@components/common/Card';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { HomeHero } from '@components/home/HomeHero';
import { ProgressSummaryCard } from '@components/home/ProgressSummaryCard';
import { ProgressRing } from '@components/home/ProgressRing';
import { AchievementBanner } from '@components/home/AchievementBanner';
import { StreakCard } from '@components/home/StreakCard';
import { WordOfDayCard } from '@components/home/WordOfDayCard';
import { WeeklyChallengeCard } from '@components/home/WeeklyChallengeCard';
import { useVocabulary } from '@hooks/useVocabulary';
import { useStatistics } from '@hooks/useStatistics';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { useReviewQueue } from '@hooks/useReviewQueue';
import { useLessons } from '@hooks/useLessons';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { usePremium } from '@context/PremiumContext';
import type { Colors } from '@design/colors';

/**
 * Ekranın tek odağı tepedeki hero (dolu renkli blok: selam + sıradaki ders). Geri kalan her şey düz:
 * seri ve günlük hedef bilgi kartı, tekrar/özet/istatistik tek bir liste grubu.
 * Bölümler sırayla kayarak girmez; hareket yalnızca basmaya cevap verir.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { items: allWords } = useVocabulary();
  const { stats } = useStatistics();
  const { goal, studiedToday, ratio: goalRatio, isCompleted } = useDailyGoal();
  const { words: dueWords } = useReviewQueue();
  const { units, nextLesson, isLoading: lessonsLoading } = useLessons();
  const { profile, t } = useLocale();
  const { hasFullAccess, openPaywall } = usePremium();

  const now = new Date();
  const greeting = t.format.greeting(now.getHours());
  // Pazar ve pazartesi özet "hazır" diye çağrılır; diğer günlerde sade bağlantı.
  const isWeekEnd = now.getDay() === 0 || now.getDay() === 1;
  const nextUnit = nextLesson ? units.find((state) => state.lessons.includes(nextLesson)) : undefined;

  const openLesson = (lessonId: string) =>
    navigation.navigate('LessonsTab', { screen: 'LessonDetail', params: { lessonId }, initial: false });

  return (
    // Hero durum çubuğunun altına kadar uzanır: kap kenar boşluksuz, boşluk içerikte.
    <ScreenContainer edges={[]} padded={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: tabBarHeight + spacing.lg }}>
        {lessonsLoading && !nextLesson ? null : (
          <HomeHero
            date={t.format.fullDate(now)}
            greeting={profile.name ? t.home.greetingWithName(greeting, profile.name) : greeting}
            next={nextLesson && nextUnit ? { unitState: nextUnit, lessonState: nextLesson } : undefined}
            onContinue={() => nextLesson && openLesson(nextLesson.lesson.id)}
          />
        )}

        <View style={styles.content}>

        <StreakCard onPress={() => navigation.navigate('Streak')} />

        <WeeklyChallengeCard />

        <WordOfDayCard words={allWords} />

        <Card style={styles.goalCard}>
          <ProgressRing ratio={goalRatio} size={64} strokeWidth={7}>
            {isCompleted ? (
              <Ionicons name="checkmark" size={24} color={colors.feedback.success} />
            ) : (
              <Text style={styles.ringValue}>
                {studiedToday}/{goal}
              </Text>
            )}
          </ProgressRing>
          <View style={styles.goalText}>
            <Text style={styles.goalTitle}>{isCompleted ? t.home.dailyGoalDone : t.home.dailyGoal}</Text>
            <Text style={styles.goalBody}>{t.home.knownTotal(stats.wordsKnown, allWords.length)}</Text>
          </View>
        </Card>

        <ListGroup>
          {dueWords.length > 0 ? (
            <ListRow
              icon="repeat"
              markerFill={colors.brand.primary}
              title={t.home.reviewDue(dueWords.length)}
              meta={t.home.reviewSubtitle}
              onPress={() => navigation.navigate('Review')}
            />
          ) : null}
          <ListRow
            icon={hasFullAccess ? 'calendar-outline' : 'lock-closed-outline'}
            title={isWeekEnd ? t.home.weeklyReady : t.home.weekly}
            onPress={() => (hasFullAccess ? navigation.navigate('WeeklySummary') : openPaywall('stats'))}
          />
          <ListRow icon="stats-chart-outline" title={t.home.stats} onPress={() => navigation.navigate('Stats')} />
        </ListGroup>

        <ProgressSummaryCard onPress={() => navigation.navigate('Progress')} />

        <AchievementBanner />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function createStyles(colors: Colors) {
  return {
    content: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },

    goalCard: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    ringValue: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.text.primary, fontVariant: ['tabular-nums' as const] },
    goalText: { flexShrink: 1, flexGrow: 1, gap: 2 },
    goalTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    goalBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
  };
}
