import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { HomeStackScreenProps } from '@navigation/types';
import { useStatistics } from '@hooks/useStatistics';
import { useQuizHistory } from '@hooks/useQuizHistory';
import { useGamificationContext } from '@context/GamificationContext';
import { getLongestStreak } from '@services/gamificationService';
import { getAchievementProgress } from '@services/achievementService';
import { getCategoryById } from '@data/categoriesData';
import { specialQuizName } from '@services/practiceService';
import { formatPercentage, formatRelativeDate } from '@utils/formatters';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { ledgeOf } from '@design/identity';
import { useDesignTokens, useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { AchievementProgress } from '@/types/achievement';
import { useLocale } from '@context/LocaleContext';
import { categoryNameOf, localized } from '@utils/localize';
import { usePremium } from '@context/PremiumContext';
import { LockedFeature } from '@components/premium/LockedFeature';
import { WordDonut } from '@components/stats/WordDonut';
import { StudyHeatmap } from '@components/stats/StudyHeatmap';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { newWordCount } from '@utils/donut';

const RECENT_QUIZ_LIMIT = 5;

/**
 * "Zaten hesaplanan ama hiçbir yerde gösterilmeyen" verinin ekranı: seviye,
 * en uzun seri, quiz istatistikleri, başarım kataloğu ve son quizler.
 */
export function StatsScreen(_props: HomeStackScreenProps<'Stats'>) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const { totalXp, level, streak, dataVersion } = useGamificationContext();
  const { stats } = useStatistics();
  const { history } = useQuizHistory();
  const { t, language } = useLocale();
  const copy = t.stats;
  const { hasFullAccess } = usePremium();

  const [longestStreak, setLongestStreak] = useState(0);
  const [achievements, setAchievements] = useState<AchievementProgress[]>([]);

  useEffect(() => {
    getLongestStreak()
      .then(setLongestStreak)
      .catch((error) => console.warn('[StatsScreen] En uzun seri okunamadı:', error));
    getAchievementProgress()
      .then(setAchievements)
      .catch((error) => console.warn('[StatsScreen] Başarımlar okunamadı:', error));
  }, [dataVersion]);

  const unlockedCount = achievements.filter((entry) => entry.isUnlocked).length;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.levelPanel}>
          <Label style={styles.levelEyebrow}>{copy.level(level?.level ?? 1)}</Label>
          <Text style={[textStyles.display, styles.levelXp]}>{totalXp} XP</Text>
          <View style={styles.levelTrack}>
            <View style={[styles.levelFill, { width: `${Math.round((level?.progressRatio ?? 0) * 100)}%` }]} />
          </View>
          <Text style={styles.levelHint}>
            {copy.toNextLevel(Math.max(0, (level?.xpForNextLevel ?? 0) - (level?.xpIntoLevel ?? 0)))}
          </Text>
        </View>

        <View style={styles.streakRow}>
          <StreakTile icon="flame" value={streak} label={copy.currentStreak} />
          <StreakTile icon="trophy-outline" value={longestStreak} label={copy.longestStreak} />
        </View>

        <StudyHeatmap />

        <Label style={styles.sectionTitle}>{copy.study}</Label>
        <WordDonut
          known={stats.wordsKnown}
          learning={stats.wordsLearning}
          fresh={newWordCount(INITIAL_VOCABULARY.length, stats.wordsKnown, stats.wordsLearning)}
        />
        {hasFullAccess && (
          <View style={styles.statsGrid}>
            <StatTile value={stats.quizzesTaken} label={copy.quizzes} />
            <StatTile value={formatPercentage(t, stats.averageAccuracy)} label={copy.averageAccuracy} />
            <StatTile value={stats.perfectQuizzes} label={copy.perfectQuizzes} />
          </View>
        )}
        {!hasFullAccess && <LockedFeature title={t.premium.lockedStats.title} body={t.premium.lockedStats.body} reason="stats" />}

        <Label style={styles.sectionTitle}>{copy.achievements(unlockedCount, achievements.length)}</Label>
        <View style={styles.achievementList}>
          {achievements.map((entry) => (
            <AchievementRow key={entry.achievement.id} entry={entry} />
          ))}
        </View>

        {hasFullAccess && history.length > 0 && (
          <>
            <Label style={styles.sectionTitle}>{copy.recentQuizzes}</Label>
            <View style={styles.historyList}>
              {history.slice(0, RECENT_QUIZ_LIMIT).map((entry) => {
                const category = getCategoryById(entry.categoryId);
                return (
                  <View key={entry.id} style={styles.historyRow}>
                    <View style={[styles.categoryDot, { backgroundColor: category?.color }]} />
                    <View style={styles.historyTextBlock}>
                      <Text style={styles.historyTitle}>
                        {category ? categoryNameOf(category, language) : (specialQuizName(t, entry.categoryId) ?? entry.categoryId)}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {entry.questionsCorrect}/{entry.questionsTotal} · {formatRelativeDate(t, entry.timeStarted)}
                      </Text>
                    </View>
                    <Text style={styles.historyAccuracy}>{formatPercentage(t, entry.accuracy)}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StreakTile({ icon, value, label }: { icon: keyof typeof Ionicons.glyphMap; value: number; label: string }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.streakTile}>
      <Ionicons name={icon} size={20} color={colors.brand.secondary} />
      <Text style={styles.streakValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function StatTile({ value, label }: { value: number | string; label: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.statTile}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function AchievementRow({ entry }: { entry: AchievementProgress }) {
  const colors = useThemeColors();
  const { cardBase } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { achievement, isUnlocked, unlockedAt } = entry;
  const { t, language } = useLocale();

  return (
    <View style={[cardBase, styles.achievementRow, !isUnlocked && styles.achievementRowLocked]}>
      <View style={[styles.achievementIcon, !isUnlocked && styles.achievementIconLocked]}>
        <Ionicons
          name={(isUnlocked ? achievement.icon : 'lock-closed') as keyof typeof Ionicons.glyphMap}
          size={18}
          color={isUnlocked ? colors.text.onAccent : colors.text.placeholder}
        />
      </View>
      <View style={styles.achievementTextBlock}>
        <Text style={[styles.achievementTitle, !isUnlocked && styles.lockedText]}>
          {localized(achievement, 'title', language)}
        </Text>
        <Text style={styles.achievementDescription}>
          {isUnlocked && unlockedAt
            ? t.stats.unlocked(formatRelativeDate(t, unlockedAt))
            : localized(achievement, 'description', language)}
        </Text>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, paddingBottom: spacing['2xl'], gap: spacing.md },

    // Ekranın tek dolu bloğu: seviye ve XP.
    levelPanel: {
      backgroundColor: colors.brand.primary,
      borderRadius: radius.xl,
      padding: spacing.xl,
    },
    levelEyebrow: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.onAccent,
      opacity: 0.85,
    },
    levelXp: { color: colors.text.onAccent, marginTop: spacing.xs },
    levelTrack: {
      height: 6,
      borderRadius: radius.sm,
      backgroundColor: ledgeOf(colors.brand.primary),
      marginTop: spacing.md,
      overflow: 'hidden' as const,
    },
    levelFill: { height: '100%' as const, borderRadius: radius.sm, backgroundColor: colors.text.onAccent },
    levelHint: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.onAccent,
      opacity: 0.85,
      marginTop: spacing.sm,
    },

    streakRow: { flexDirection: 'row' as const, gap: spacing.sm },
    streakTile: {
      flex: 1,
      alignItems: 'center' as const,
      gap: 4,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.md,
    },
    streakValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading1, color: colors.text.primary },

    sectionTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      letterSpacing: 0.4,
      color: colors.text.secondary,
      marginTop: spacing.md,
    },

    statsGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    statTile: {
      flexGrow: 1,
      flexBasis: '30%' as const,
      alignItems: 'center' as const,
      gap: 2,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
    },
    statValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    tileLabel: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },

    achievementList: { gap: spacing.sm },
    achievementRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, padding: spacing.md },
    achievementRowLocked: { opacity: 0.75 },
    achievementIcon: {
      width: 36,
      height: 36,
      borderRadius: radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.primary,
    },
    achievementIconLocked: { backgroundColor: colors.background.secondary },
    achievementTextBlock: { flex: 1 },
    achievementTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    lockedText: { color: colors.text.secondary },
    achievementDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },

    historyList: { gap: spacing.xs },
    historyRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.subtle,
    },
    categoryDot: { width: 6, height: 6, borderRadius: 3 },
    historyTextBlock: { flex: 1 },
    historyTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    historyMeta: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    historyAccuracy: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
