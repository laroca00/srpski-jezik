import { useEffect } from 'react';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedIcon } from '@components/common/AnimatedIcon';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Button } from '@components/common/Button';
import { StreakWeek } from '@components/streak/StreakWeek';
import { useStreakWeek } from '@hooks/useStreakWeek';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { springConfig } from '@design/animations';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import { useT } from '@context/LocaleContext';
import { FREEZE_EARN_INTERVAL_DAYS, MAX_STREAK_FREEZES, STREAK_MILESTONES, nextStreakMilestone } from '@utils/streak';
import type { Colors } from '@design/colors';

export function StreakScreen({ navigation }: HomeStackScreenProps<'Streak'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { streak, longestStreak, streakDoneToday, streakFreezes, todayXp } = useGamificationContext();
  const week = useStreakWeek();
  const t = useT();
  const copy = t.streak;

  const milestone = nextStreakMilestone(streak);
  const previousMilestone = Math.max(0, ...STREAK_MILESTONES.filter((value) => value <= streak));
  const milestoneRatio = milestone > previousMilestone ? (streak - previousMilestone) / (milestone - previousMilestone) : 0;

  const flameScale = useSharedValue(0.6);
  useEffect(() => {
    flameScale.value = withSequence(withSpring(1.12, { damping: 8, stiffness: 180 }), withSpring(1, springConfig));
    // Yalnızca ekran açılışında.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const flameStyle = useAnimatedStyle(() => ({ transform: [{ scale: flameScale.value }] }));

  const status = streakDoneToday
    ? { title: copy.doneToday, body: copy.doneTodayBody }
    : streak > 0
      ? { title: copy.atRisk, body: copy.atRiskBody }
      : { title: copy.startToday, body: copy.startTodayBody };

  return (
    <ScreenContainer edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
        <View style={styles.hero}>
          <Animated.View style={[styles.flameCircle, !streakDoneToday && styles.flameCircleIdle, flameStyle]}>
            <AnimatedIcon name="flame" size={56} color={streakDoneToday ? colors.text.onAccent : colors.brand.secondary} motion="flicker" playKey={streakDoneToday} />
          </Animated.View>
          <Text style={styles.bigNumber} accessibilityRole="header">
            {streak}
          </Text>
          <Text style={styles.banner}>{copy.dayStreakLabel}</Text>
          <Text style={[styles.statusTitle, !streakDoneToday && streak > 0 && styles.statusRisk]}>{status.title}</Text>
          <Text style={styles.statusBody}>{status.body}</Text>
        </View>

        <View style={styles.weekCard}>
          <StreakWeek days={week} size="lg" />
        </View>

        <View style={styles.statRow}>
          <StatTile icon="trophy-outline" value={copy.days(longestStreak)} label={copy.longest} styles={styles} color={colors.brand.secondary} />
          <StatTile icon="star-outline" value={`${todayXp} XP`} label={copy.todayXp} styles={styles} color={colors.brand.primary} />
        </View>

        <View style={styles.card}>
          <CardMark icon="snowflake" />
          <View style={styles.cardHeader}>
            <CardTitle icon="snowflake">
              <Text style={styles.cardTitle}>{copy.freezesTitle}</Text>
            </CardTitle>
            <Text style={styles.cardMeta}>{copy.freezesCount(streakFreezes, MAX_STREAK_FREEZES)}</Text>
          </View>
          <View style={styles.freezeSlots}>
            {Array.from({ length: MAX_STREAK_FREEZES }, (_, index) => (
              <View key={index} style={[styles.freezeSlot, index < streakFreezes && styles.freezeSlotFull]}>
                <Ionicons name="snow" size={22} color={index < streakFreezes ? colors.text.onAccent : colors.text.placeholder} />
              </View>
            ))}
          </View>
          <Text style={styles.cardBody}>{copy.freezesBody(FREEZE_EARN_INTERVAL_DAYS, MAX_STREAK_FREEZES)}</Text>
        </View>

        <View style={styles.card}>
          <CardMark icon="flag-variant-outline" />
          <View style={styles.cardHeader}>
            <CardTitle icon="flag-variant-outline">
              <Text style={styles.cardTitle}>{copy.milestoneTitle}</Text>
            </CardTitle>
            <Text style={styles.cardMeta}>{copy.days(milestone)}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(milestoneRatio * 100)}%` }]} />
          </View>
          <Text style={styles.cardBody}>{copy.milestoneLeft(milestone, milestone - streak)}</Text>
        </View>

        <View style={styles.card}>
          <CardMark icon="information-outline" size={88} />
          <CardTitle icon="information-outline">
            <Text style={styles.cardTitle}>{copy.rulesTitle}</Text>
          </CardTitle>
          <Text style={styles.cardBody}>{copy.rulesBody}</Text>
        </View>

        {!streakDoneToday && <Button label={copy.practiceCta} onPress={() => navigation.navigate('LessonsTab')} />}
      </ScrollView>
    </ScreenContainer>
  );
}

function StatTile({
  icon,
  value,
  label,
  color,
  styles,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  color: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.statTile}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    content: { gap: spacing.md, paddingTop: spacing.sm },
    hero: { alignItems: 'center' as const, paddingVertical: spacing.lg },
    flameCircle: {
      width: 104,
      height: 104,
      borderRadius: 52,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.secondary,
    },
    flameCircleIdle: { backgroundColor: colors.background.secondary },
    bigNumber: { fontFamily: fontFamily.serifBold, fontSize: 64, lineHeight: 72, color: colors.text.primary, marginTop: spacing.md },
    banner: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.brand.secondary },
    statusTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary, marginTop: spacing.md },
    statusRisk: { color: colors.brand.secondary },
    statusBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
      textAlign: 'center' as const,
    },
    weekCard: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, padding: spacing.md },
    statRow: { flexDirection: 'row' as const, gap: spacing.sm },
    statTile: {
      flexGrow: 1,
      flexBasis: 0,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.md,
      gap: 4,
    },
    statValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    statLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    card: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, padding: spacing.md, gap: spacing.sm, overflow: 'hidden' as const },
    cardHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    cardTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    cardMeta: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    cardBody: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },
    freezeSlots: { flexDirection: 'row' as const, gap: spacing.sm },
    freezeSlot: {
      width: 48,
      height: 48,
      borderRadius: radius.lg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderStyle: 'dashed' as const,
      borderColor: colors.border.strong,
    },
    freezeSlotFull: { backgroundColor: colors.accent.slateBlue, borderStyle: 'solid' as const, borderColor: colors.accent.slateBlue },
    track: { height: 8, borderRadius: radius.full, backgroundColor: colors.border.default, overflow: 'hidden' as const },
    fill: { height: 8, borderRadius: radius.full, backgroundColor: colors.brand.secondary },
  };
}
