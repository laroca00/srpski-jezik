import { TabScrollView } from '@components/layout/TabScrollView';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { HomeHero } from '@components/home/HomeHero';
import { HomeHeader } from '@components/home/HomeHeader';
import { InboxPopover, type AnchorRect } from '@components/home/InboxPopover';
import { ProgressSummaryCard } from '@components/home/ProgressSummaryCard';
import { StreakCard } from '@components/home/StreakCard';
import { WordOfDayCard } from '@components/home/WordOfDayCard';
import { WeeklyChallengeCard } from '@components/home/WeeklyChallengeCard';
import { FamiliarWordsCard } from '@components/home/FamiliarWordsCard';
import { useVocabulary } from '@hooks/useVocabulary';
import { useFeaturedAchievement } from '@hooks/useFeaturedAchievement';
import { useScriptPreference } from '@hooks/useScriptPreference';
import { useDailyGoal } from '@hooks/useDailyGoal';
import { useReviewQueue } from '@hooks/useReviewQueue';
import { useLessons } from '@hooks/useLessons';
import { useInbox } from '@hooks/useInbox';
import type { InboxTarget } from '@utils/inbox';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { identityTone } from '@design/identity';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { serbianGreeting } from '@utils/greeting';
import { usePremium } from '@context/PremiumContext';
import type { Colors } from '@design/colors';

/**
 * Tepede selam satırı (HomeHeader), altında ekranın tek odağı olan sıradaki ders kartı (HomeHero,
 * 25 Kasım referans görselinden; eskiden durum çubuğunun altına uzanan dolu blok). Geri kalan her şey düz:
 * seri bilgi kartı; günlük hedef, son başarım, tekrar, özet ve istatistik tek bir liste grubu (27 Kasım'a
 * kadar günlük hedef ve başarım ayrı kartlardı, Ana Sayfa yedi kartlık bir yığına dönmüştü).
 * Bölümler sırayla kayarak girmez; hareket yalnızca basmaya cevap verir.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const { items: allWords } = useVocabulary();
  const achievement = useFeaturedAchievement();
  const script = useScriptPreference();
  const { goal, studiedToday, isCompleted } = useDailyGoal();
  const { words: dueWords } = useReviewQueue();
  const { units, nextLesson, isLoading: lessonsLoading } = useLessons();
  const { profile, t, language } = useLocale();
  const { hasFullAccess, openPaywall } = usePremium();
  const inbox = useInbox();
  // Balon açıkken: zilin konumu ve açılış anı (saat render'da değil basınca okunur).
  const [inboxOpen, setInboxOpen] = useState<{ anchor: AnchorRect; at: Date } | null>(null);

  const now = new Date();
  const greeting = script.render(serbianGreeting(now.getHours())).primary;
  // Pazar ve pazartesi özet "hazır" diye çağrılır; diğer günlerde sade bağlantı.
  const isWeekEnd = now.getDay() === 0 || now.getDay() === 1;
  const nextUnit = nextLesson ? units.find((state) => state.lessons.includes(nextLesson)) : undefined;
  const unitIndex = (nextUnit ? nextUnit.unit.order : 1) - 1;
  const tone = nextUnit ? identityTone(colors, unitIndex) : colors.brand.primary;

  const openInboxTarget = (target: InboxTarget) => {
    setInboxOpen(null);
    switch (target) {
      case 'lesson':
        if (nextLesson) openLesson(nextLesson.lesson.id);
        else navigation.navigate('LessonsTab');
        return;
      case 'review':
        navigation.navigate('Review');
        return;
      case 'streak':
        navigation.navigate('Streak');
        return;
      case 'stats':
        navigation.navigate('Stats');
        return;
      case 'weekly':
        if (hasFullAccess) navigation.navigate('WeeklySummary');
        else openPaywall('stats');
        return;
      case 'reminderSettings':
        navigation.navigate('SettingsTab', { screen: 'SettingsReminder', initial: false });
    }
  };

  const openLesson = (lessonId: string) =>
    navigation.navigate('LessonsTab', { screen: 'LessonDetail', params: { lessonId }, initial: false });

  return (
    // İçerik kaydırılınca saatin/pilin altından akmasın: kap kenar boşluksuz, üst boşluk içerikte, durum çubuğu arkası sayfa rengi.
    <ScreenContainer edges={[]} padded={false}>
      <TabScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: tabBarHeight + spacing.lg }}
      >
        <View style={styles.content}>
        <HomeHeader
          date={t.format.fullDate(now)}
          greeting={profile.name ? t.home.greetingWithName(greeting, profile.name) : greeting}
          unread={inbox.unread}
          onOpenInbox={(anchor) => {
            setInboxOpen({ anchor, at: new Date() });
            inbox.markSeen();
          }}
        />

        {lessonsLoading && !nextLesson ? null : (
          <HomeHero
            tone={tone}
            next={nextLesson && nextUnit ? { unitState: nextUnit, lessonState: nextLesson } : undefined}
            onContinue={() => nextLesson && openLesson(nextLesson.lesson.id)}
          />
        )}

        <StreakCard onPress={() => navigation.navigate('Streak')} />

        <FamiliarWordsCard onOpen={() => navigation.navigate('LessonsTab', { screen: 'Turkisms', initial: false })} />

        <WeeklyChallengeCard />

        <WordOfDayCard words={allWords} />

        <ListGroup>
          <ListRow
            icon={isCompleted ? 'checkmark' : 'flag-outline'}
            markerFill={isCompleted ? colors.brand.primary : undefined}
            title={isCompleted ? t.home.dailyGoalDone : t.home.dailyGoal}
            meta={t.home.dailyGoalMeta(studiedToday, goal)}
          />
          {achievement ? (
            <ListRow
              icon={achievement.icon as keyof typeof Ionicons.glyphMap}
              title={localized(achievement, 'title', language)}
              meta={localized(achievement, 'description', language)}
            />
          ) : null}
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
        </View>
      </TabScrollView>
      <View pointerEvents="none" style={[styles.statusBackdrop, { height: insets.top }]} />
      <InboxPopover
        anchor={inboxOpen?.anchor ?? null}
        openedAt={inboxOpen?.at ?? new Date(0)}
        items={inbox.items}
        reminderEnabled={inbox.reminderEnabled}
        onClose={() => setInboxOpen(null)}
        onOpenTarget={openInboxTarget}
      />
    </ScreenContainer>
  );
}

function createStyles(colors: Colors) {
  return {
    statusBackdrop: { position: 'absolute' as const, top: 0, left: 0, right: 0, backgroundColor: colors.background.primary },
    content: { gap: spacing.md, paddingHorizontal: spacing.lg },
  };
}
