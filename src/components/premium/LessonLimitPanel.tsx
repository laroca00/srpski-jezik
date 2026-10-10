import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { usePremium } from '@context/PremiumContext';
import { useT } from '@context/LocaleContext';
import { FREE_DAILY_LESSONS } from '@utils/premium';
import type { Colors } from '@design/colors';

interface LessonLimitPanelProps {
  onPractice: () => void;
  onExit: () => void;
}

/**
 * Ücretsiz planın günlük ders hakkı bitince. Can panelinin kardeşi: kilitlemek
 * yerine iki yol gösterir — Pro ya da pratik (pratik her zaman serbest).
 */
export function LessonLimitPanel({ onPractice, onExit }: LessonLimitPanelProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { openPaywall } = usePremium();
  const t = useT();
  const copy = t.premium.lessonLimit;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.body}>
        <Ionicons name="hourglass-outline" size={72} color={colors.brand.secondary} />
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.body(FREE_DAILY_LESSONS)}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable style={[buttonBase, buttonVariants.filled, styles.button]} onPress={() => openPaywall('lessons')} accessibilityRole="button">
          <Text style={styles.buttonText}>{copy.upgrade}</Text>
        </Pressable>
        <Pressable style={[buttonBase, buttonVariants.outlined, styles.button]} onPress={onPractice} accessibilityRole="button">
          <Text style={styles.outlinedText}>{copy.practice}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={onExit} accessibilityRole="button">
          <Text style={styles.secondaryText}>{copy.exit}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary, padding: spacing.lg },
    body: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, gap: spacing.md },
    title: { fontFamily: fontFamily.serifBold, fontSize: fontSize.heading1, color: colors.text.primary, textAlign: 'center' as const },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: 22,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
    actions: { gap: spacing.sm },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    outlinedText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
    secondary: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    secondaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.secondary },
  };
}
