import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedIcon } from '@components/common/AnimatedIcon';
import type { QuizStackScreenProps } from '@navigation/types';
import { AnimatedCounter } from '@components/AnimatedCounter';
import { ConfettiBurst } from '@components/ConfettiBurst';
import { useVocabulary } from '@hooks/useVocabulary';
import { useProgress } from '@hooks/useProgress';
import { CATEGORIES, getCategoryById } from '@data/categoriesData';
import {
  MISTAKES_QUIZ_ID,
  PRACTICE_QUIZ_ID,
  PRESENT_QUIZ_CATEGORY,
  PRESENT_QUIZ_ID,
  specialQuizName,
} from '@services/practiceService';
import { EXAM_PASS_ACCURACY, EXAM_QUIZ_ID, examPassed } from '@services/examService';
import { MISTAKE_BOOK_QUIZ_ID } from '@services/mistakeBookService';
import { parseSkillDrillQuizId } from '@utils/mastery';
import { PRACTICE_HEART_REWARD } from '@utils/hearts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLocale, useT } from '@context/LocaleContext';
import { categoryNameOf } from '@utils/localize';
import { usePremium } from '@context/PremiumContext';
import { AdSlot } from '@components/premium/AdSlot';
import { Button } from '@components/common/Button';
import { KilimBand } from '@components/KilimBand';

const RING_SIZE = 168;
const RING_STROKE = 14;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const CATEGORY_RING_SIZE = 40;
const CATEGORY_RING_STROKE = 5;
const CATEGORY_RING_RADIUS = (CATEGORY_RING_SIZE - CATEGORY_RING_STROKE) / 2;
const CATEGORY_RING_CIRCUMFERENCE = 2 * Math.PI * CATEGORY_RING_RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function QuizResultScreen({ route, navigation }: QuizStackScreenProps<'QuizResult'>) {
  const colors = useThemeColors();
  const textStyles = useTextStyles();
  const styles = useThemedStyles(createStyles);
  const { summary } = route.params;
  const { hasFullAccess, openPaywall } = usePremium();
  const { t, language } = useLocale();
  const copy = t.quizResult;
  // Prezent quizi fiil kategorisinin rengini/ikonunu taşır, adı specialQuizName'den gelir.
  const category =
    getCategoryById(summary.categoryId === PRESENT_QUIZ_ID ? PRESENT_QUIZ_CATEGORY : summary.categoryId) ?? CATEGORIES[0];
  // Zayıf kelime quizi gerçek bir kategori değil; CATEGORIES[0] yedeğine
  // düşerse "Yeni Quiz" Selamlaşma quizini başlatırdı.
  const isPractice = summary.categoryId === PRACTICE_QUIZ_ID;
  const title = specialQuizName(t, summary.categoryId) ?? categoryNameOf(category, language);
  const isPersonal =
    isPractice ||
    summary.categoryId === MISTAKES_QUIZ_ID ||
    summary.categoryId === MISTAKE_BOOK_QUIZ_ID ||
    parseSkillDrillQuizId(summary.categoryId) !== null;
  const heroColor = isPersonal ? colors.brand.primary : categoryTone(colors, category.id);
  const heroIcon = (isPersonal ? 'fitness-outline' : category.icon) as keyof typeof Ionicons.glyphMap;

  const [showConfetti, setShowConfetti] = useState(summary.isPerfect);

  const { items: categoryWords } = useVocabulary({ categoryId: summary.categoryId });
  const wordIds = useMemo(() => categoryWords.map((word) => word.id), [categoryWords]);
  const { progressMap: flashcardProgressMap } = useProgress(wordIds);

  useEffect(() => {
    if (!summary.isPerfect) return;
    const timer = setTimeout(() => setShowConfetti(false), 2500);
    return () => clearTimeout(timer);
  }, [summary.isPerfect]);

  const accuracyColor =
    summary.accuracy > 80 ? colors.feedback.success : summary.accuracy > 60 ? colors.brand.secondary : colors.feedback.error;

  const handleNewQuiz = () => {
    navigation.replace('Quiz', { categoryId: summary.categoryId });
  };

  const handleBackHome = () => {
    // Quiz sekmesini QuizHome'a sıfırla: yoksa sekmeye dönen kullanıcı eski
    // sonucu görüyordu. popToTop yerine reset — yığında tek ekran olabilir
    // (başka sekmeden doğrudan pratiğe gelinmişse) ve popToTop orada hata verir.
    navigation.reset({ index: 0, routes: [{ name: 'QuizHome' }] });
    navigation.navigate('HomeTab');
  };

  const handleReviewAnswers = () => {
    if (!hasFullAccess) {
      openPaywall('mistakes');
      return;
    }
    navigation.navigate('ReviewAnswers', { answers: summary.answers });
  };

  const knownCount = Object.values(flashcardProgressMap).filter((status) => status === 'known').length;
  const flashcardTotal = wordIds.length;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroBand, { backgroundColor: heroColor }]}>
          <View style={styles.heroBody}>
            <AnimatedIcon name={heroIcon} size={28} color={colors.text.onAccent} motion="pop" />
            <Text style={[textStyles.heading1, styles.heroTitle]}>{title}</Text>
            {summary.categoryId === EXAM_QUIZ_ID ? (
              <Text style={styles.examVerdict}>{examPassed(summary.accuracy) ? copy.examPassed(EXAM_PASS_ACCURACY) : copy.examFailed(EXAM_PASS_ACCURACY)}</Text>
            ) : null}
            <Text style={styles.heroSubtitle}>{isPractice ? copy.practiceDone(PRACTICE_HEART_REWARD) : copy.quizResult}</Text>
          </View>
          <KilimBand height={28} tones={[colors.text.onAccent, colors.brand.secondary, colors.background.primary]} />
        </View>

        <AccuracyRing accuracy={summary.accuracy} color={accuracyColor} />

        <View style={styles.breakdownRow}>
          <BreakdownStat label={copy.correct} value={summary.correctCount} color={colors.feedback.success} />
          <BreakdownStat label={copy.incorrect} value={summary.incorrectCount} color={colors.feedback.error} />
          <BreakdownStat label={copy.skipped} value={summary.skippedCount} color={colors.text.secondary} />
        </View>

        <View style={styles.xpCard}>
          <Ionicons name="star" size={20} color={colors.brand.primary} />
          <AnimatedCounter value={summary.xpEarned} durationMs={800} style={styles.xpValue} suffix={copy.xpEarned} />
        </View>
        {summary.isPerfect && (
          <View style={styles.perfectBadge}>
            <Ionicons name="ribbon-outline" size={16} color={colors.brand.secondary} />
            <Text style={styles.perfectText}>{copy.perfect(summary.perfectBonusXp)}</Text>
          </View>
        )}

        {flashcardTotal > 0 && (
          <View style={styles.categoryProgressCard}>
            <CategoryProgressRing ratio={knownCount / flashcardTotal} color={categoryTone(colors, category.id)} />
            <View style={styles.categoryProgressText}>
              <Text style={styles.categoryProgressTitle}>{copy.categoryProgress}</Text>
              <Text style={styles.categoryProgressSubtitle}>{copy.knownOf(knownCount, flashcardTotal)}</Text>
            </View>
          </View>
        )}

        <Pressable style={styles.reviewToggle} onPress={handleReviewAnswers}>
          <Text style={styles.reviewToggleText}>{copy.reviewAnswers}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.brand.primary} />
        </Pressable>

        <AdSlot />

        <View style={styles.actions}>
          <Button label={copy.newQuiz} onPress={handleNewQuiz} />
          <Pressable style={styles.secondaryAction} onPress={handleBackHome}>
            <Text style={styles.secondaryActionText}>{copy.backHome}</Text>
          </Pressable>
        </View>
      </ScrollView>

      {showConfetti && <ConfettiBurst />}
    </SafeAreaView>
  );
}

function AccuracyRing({ accuracy, color }: { accuracy: number; color: string }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(200, withTiming(accuracy / 100, { duration: 900 }));
  }, [accuracy, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <View style={styles.ringWrapper}>
      <Svg width={RING_SIZE} height={RING_SIZE}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke={colors.background.secondary}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        <AnimatedCircle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke={color}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={RING_CIRCUMFERENCE}
          animatedProps={animatedProps}
          rotation={-90}
          originX={RING_SIZE / 2}
          originY={RING_SIZE / 2}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <AnimatedCounter
          value={accuracy}
          durationMs={900}
          style={[styles.ringValue, { color }]}
          prefix={t.format.percentAffix.prefix}
          suffix={t.format.percentAffix.suffix}
        />
        <Text style={styles.ringLabel}>{t.quizResult.accuracy}</Text>
      </View>
    </View>
  );
}

function CategoryProgressRing({ ratio, color }: { ratio: number; color: string }) {
  const colors = useThemeColors();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(ratio, { duration: 700 });
  }, [ratio, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CATEGORY_RING_CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <Svg width={CATEGORY_RING_SIZE} height={CATEGORY_RING_SIZE}>
      <Circle
        cx={CATEGORY_RING_SIZE / 2}
        cy={CATEGORY_RING_SIZE / 2}
        r={CATEGORY_RING_RADIUS}
        stroke={colors.background.secondary}
        strokeWidth={CATEGORY_RING_STROKE}
        fill="none"
      />
      <AnimatedCircle
        cx={CATEGORY_RING_SIZE / 2}
        cy={CATEGORY_RING_SIZE / 2}
        r={CATEGORY_RING_RADIUS}
        stroke={color}
        strokeWidth={CATEGORY_RING_STROKE}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={CATEGORY_RING_CIRCUMFERENCE}
        animatedProps={animatedProps}
        rotation={-90}
        originX={CATEGORY_RING_SIZE / 2}
        originY={CATEGORY_RING_SIZE / 2}
      />
    </Svg>
  );
}

function BreakdownStat({ label, value, color }: { label: string; value: number; color: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.breakdownStat}>
      <Text style={[styles.breakdownValue, { color }]}>{value}</Text>
      <Text style={styles.breakdownLabel}>{label}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { alignItems: 'center' as const, padding: spacing.lg, paddingBottom: spacing.xl },
    heroBand: {
      alignSelf: 'stretch' as const,
      borderRadius: radius.xl,
      overflow: 'hidden' as const,
      marginBottom: spacing.lg,
    },
    heroBody: { alignItems: 'center' as const, padding: spacing.lg, gap: spacing.xs },
    heroTitle: { color: colors.text.onAccent, textAlign: 'center' as const },
    examVerdict: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent, textAlign: 'center' as const, marginTop: spacing.xs },
    heroSubtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.onAccent,
      opacity: 0.85,
    },
    ringWrapper: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center' as const, justifyContent: 'center' as const },
    ringCenter: { position: 'absolute' as const, alignItems: 'center' as const },
    ringValue: { fontFamily: fontFamily.bold, fontSize: 36 },
    ringLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    breakdownRow: { flexDirection: 'row' as const, gap: spacing.xl, marginTop: spacing.lg },
    breakdownStat: { alignItems: 'center' as const },
    breakdownValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading1 },
    breakdownLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    xpCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      marginTop: spacing.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    xpValue: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    perfectBadge: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      marginTop: spacing.sm,
    },
    perfectText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.brand.secondary },
    categoryProgressCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      marginTop: spacing.xl,
      alignSelf: 'stretch' as const,
      backgroundColor: colors.background.secondary,
      borderRadius: radius.lg,
      padding: spacing.md,
    },
    categoryProgressText: { flex: 1 },
    categoryProgressTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    categoryProgressSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    reviewToggle: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      marginTop: spacing.xl,
      padding: spacing.xs,
    },
    reviewToggleText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
    actions: { alignSelf: 'stretch' as const, marginTop: spacing.xl, gap: spacing.sm },
    secondaryAction: { alignItems: 'center' as const, justifyContent: 'center' as const, paddingVertical: spacing.md },
    secondaryActionText: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.secondary },
  };
}
