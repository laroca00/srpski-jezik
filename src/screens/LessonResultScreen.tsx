import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { LessonSessionMode, LessonsStackScreenProps } from '@navigation/types';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { getLessonById, getUnitById } from '@data/lessonData';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import { LevelDots } from '@components/LevelDots';
import { formatDuration, formatPercentage } from '@utils/formatters';
import { localized } from '@utils/localize';
import { useLocale } from '@context/LocaleContext';
import type { Messages } from '@/i18n';
import { usePremium } from '@context/PremiumContext';
import { AdSlot } from '@components/premium/AdSlot';
import { levelRequiresPremium } from '@utils/premium';

function heroTitle(t: Messages, mode: LessonSessionMode, passed: boolean, level: number | undefined): string {
  if (!passed) return t.lessonResult.failed;
  if (mode === 'test') return t.lessonResult.unitSkipped;
  if (mode === 'level' && level) return t.levels.completed(level);
  return t.lessonResult.lessonDone;
}

/**
 * Ders oturumu sonucu. Oturum ancak her soru doğru bilinince bittiği için
 * buraya gelmek geçmek demektir; tek istisna ünite sınavı — kendi 3 canı
 * bitince de buraya gelir.
 */
export function LessonResultScreen({ route, navigation }: LessonsStackScreenProps<'LessonResult'>) {
  const { lessonId, summary, mode = 'review', level } = route.params;
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const { t, language } = useLocale();
  const copy = t.lessonResult;
  const { hasFullAccess, openPaywall } = usePremium();

  const lesson = getLessonById(lessonId);
  const unit = lesson ? getUnitById(lesson.unitId) : undefined;
  const passed = summary.outcome !== 'out_of_hearts';
  const canLevelUp = passed && mode === 'level' && level !== undefined && level < MAX_LESSON_LEVEL;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: passed ? colors.background.feature : colors.background.secondary }]}>
          <Ionicons
            name={passed ? (mode === 'level' ? 'trophy' : 'checkmark-circle') : 'refresh-circle'}
            size={44}
            color={passed ? colors.brand.primary : colors.text.secondary}
          />
          <Text style={styles.heroTitle}>{heroTitle(t, mode, passed, level)}</Text>
          <Text style={styles.heroSubtitle}>
            {mode === 'test'
              ? unit
                ? localized(unit, 'title', language)
                : ''
              : lesson
                ? localized(lesson, 'title', language)
                : copy.reviewFallback}
          </Text>
          {mode === 'level' && level !== undefined && passed && (
            <View style={styles.dotsSpacing}>
              <LevelDots level={level} />
            </View>
          )}
        </View>

        <View style={styles.statRow}>
          <Stat value={formatPercentage(t, summary.accuracy)} label={copy.firstTry} />
          <Stat value={String(summary.mistakes ?? summary.incorrectCount)} label={copy.mistakes} />
          <Stat value={formatDuration(t, summary.timeTakenSeconds ?? 0)} label={copy.time} />
        </View>

        {/* Geçilemeyen oturum quiz geçmişine yazılmaz, yani XP de kazanılmaz — göstermek yanıltırdı. */}
        {passed && (
        <View style={styles.xpPill}>
          <Ionicons name="star" size={16} color={colors.brand.primary} />
          <Text style={styles.xpText}>
            {summary.xpEarned} XP{summary.isPerfect ? copy.perfect : ''}
            {(summary.maxCombo ?? 0) >= 5 ? copy.combo(summary.maxCombo ?? 0) : ''}
          </Text>
        </View>
        )}

        {!passed && (
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>{copy.testFailedNote}</Text>
          </View>
        )}

        {canLevelUp ? (
          <Pressable
            style={[buttonBase, buttonVariants.filled, styles.primaryButton]}
            onPress={() =>
              levelRequiresPremium(level + 1) && !hasFullAccess
                ? openPaywall('advanced')
                : navigation.replace('LessonQuiz', { lessonId, mode: 'level', level: level + 1 })
            }
          >
            <Text style={styles.primaryText}>{t.levels.goTo(level + 1)}</Text>
          </Pressable>
        ) : (
          !passed && (
            <Pressable
              style={[buttonBase, buttonVariants.filled, styles.primaryButton]}
              onPress={() => navigation.replace('LessonQuiz', { lessonId, mode, level })}
            >
              <Text style={styles.primaryText}>{copy.tryAgain}</Text>
            </Pressable>
          )
        )}

        <AdSlot />

        <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate('Units')}>
          <Text style={styles.secondaryText}>{copy.backToLessons}</Text>
        </Pressable>

        {summary.answers.length > 0 && (
          <Pressable
            style={styles.reviewLink}
            onPress={() => (hasFullAccess ? navigation.navigate('ReviewLessonAnswers', { answers: summary.answers }) : openPaywall('mistakes'))}
          >
            <Text style={styles.reviewLinkText}>{copy.reviewAnswers}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.brand.primary} />
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.lg },

    hero: { alignItems: 'center' as const, padding: spacing.xl, borderRadius: radius.xl, gap: spacing.sm },
    heroTitle: { fontFamily: fontFamily.serifBold, fontSize: fontSize.heading1, textAlign: 'center' as const, color: colors.text.primary },
    heroSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    dotsSpacing: { marginTop: spacing.xs },

    statRow: { flexDirection: 'row' as const, gap: spacing.sm },
    stat: {
      flex: 1,
      alignItems: 'center' as const,
      paddingVertical: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      gap: 2,
    },
    statValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    statLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },

    xpPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      alignSelf: 'center' as const,
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    xpText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },

    noteCard: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.background.secondary },
    noteText: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, lineHeight: 18 },

    primaryButton: { alignItems: 'center' as const },
    primaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    secondaryButton: { alignItems: 'center' as const, paddingVertical: spacing.sm },
    secondaryText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },

    reviewLink: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.xs,
    },
    reviewLinkText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
