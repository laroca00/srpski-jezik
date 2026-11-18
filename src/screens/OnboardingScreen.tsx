import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@components/common/Button';
import { GoalStep, LanguageStep, NameStep, ScriptStep, WelcomeStep } from '@components/onboarding/OnboardingSteps';
import { spacing, minTouchSize } from '@design/spacing';
import { identityGlyph } from '@design/identity';
import { fontFamily } from '@design/typography';
import { timingConfig } from '@design/animations';
import { useLocale } from '@context/LocaleContext';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { DEFAULT_DAILY_GOAL } from '@services/goalService';
import { DEFAULT_SCRIPT_PREFERENCE } from '@services/scriptService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { CATEGORIES } from '@data/categoriesData';
import type { OnboardingChoices } from '@services/onboardingService';
import type { ScriptPreference } from '@/types/alphabet';

interface OnboardingScreenProps {
  onComplete: (choices: OnboardingChoices) => void;
}

type StepId = 'language' | 'welcome' | 'name' | 'goal' | 'script';
const STEPS: StepId[] = ['language', 'welcome', 'name', 'goal', 'script'];

/**
 * İlk açılışta bir kere gösterilen tanıtım + profil kurulumu. Her adım tek
 * dokunuşla geçilir: hepsinin makul bir varsayılanı var (dil cihazdan, isim
 * boş bırakılabilir), bu yüzden "Atla" butonu yok — atlanacak zorunlu soru yok.
 *
 * Dil ve isim LocaleContext'te önizlenir (ekran seçilen dile anında döner);
 * hepsi yalnızca son adımda, `onComplete` ile birlikte kaydedilir.
 */
export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { profile, t } = useLocale();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const [stepIndex, setStepIndex] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(DEFAULT_DAILY_GOAL);
  const [script, setScript] = useState<ScriptPreference>(DEFAULT_SCRIPT_PREFERENCE);

  const step = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete({ profile, dailyGoal, script });
      return;
    }
    setStepIndex((current) => current + 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Marka anı: adım başına köşeden taşan soluk dev Kiril harf (Ćilim; onboarding'e özel). */}
      <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
        {identityGlyph(stepIndex)}
      </Text>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topRow}>
          {stepIndex > 0 && (
            <Pressable
              onPress={() => setStepIndex((current) => current - 1)}
              hitSlop={8}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel={t.common.back}
            >
              <Ionicons name="chevron-back" size={22} color={colors.text.secondary} />
            </Pressable>
          )}
        </View>

        <ScrollView contentContainerStyle={styles.stepWrapper} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeSlideIn key={step}>
            {step === 'language' && <LanguageStep />}
            {step === 'welcome' && <WelcomeStep />}
            {step === 'name' && <NameStep onSubmit={handleNext} />}
            {step === 'goal' && <GoalStep value={dailyGoal} onChange={setDailyGoal} />}
            {step === 'script' && <ScriptStep value={script} onChange={setScript} />}
          </FadeSlideIn>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {STEPS.map((id, index) => (
              <View key={id} style={[styles.dot, index === stepIndex && styles.dotActive]} />
            ))}
          </View>
          <Button label={isLastStep ? t.common.start : t.common.continue} onPress={handleNext} />
          <Text style={[textStyles.micro, styles.footnote]}>{t.onboarding.footnote(INITIAL_VOCABULARY.length, CATEGORIES.length)}</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Adım değişince içerik `key` ile yeniden mount edilir; bu efekt tam o an bir kere çalışır. */
function FadeSlideIn({ children }: { children: ReactNode }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(18);

  useEffect(() => {
    opacity.value = withTiming(1, timingConfig.transition);
    translateY.value = withTiming(0, timingConfig.transition);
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
    flex: { flex: 1 },
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingHorizontal: spacing.xl,
    },
    glyph: {
      position: 'absolute' as const,
      top: -spacing['2xl'] - spacing.xl,
      right: -spacing.xl,
      fontFamily: fontFamily.display,
      fontSize: 360,
      lineHeight: 380,
      color: colors.text.primary,
      opacity: 0.05,
    },
    topRow: { height: minTouchSize, justifyContent: 'center' as const, alignItems: 'flex-start' as const },
    backButton: {
      width: minTouchSize,
      height: minTouchSize,
      justifyContent: 'center' as const,
      marginLeft: -spacing.sm,
    },
    stepWrapper: { flexGrow: 1, justifyContent: 'center' as const, paddingVertical: spacing.md },
    footer: { gap: spacing.lg, paddingTop: spacing.md },
    dots: { flexDirection: 'row' as const, gap: spacing.xs, justifyContent: 'center' as const },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.border.strong,
    },
    dotActive: {
      width: 20,
      backgroundColor: colors.brand.primary,
    },
    footnote: {
      textAlign: 'center' as const,
      marginBottom: spacing.sm,
    },
  };
}
