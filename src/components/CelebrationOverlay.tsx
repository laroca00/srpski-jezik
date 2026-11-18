import { Pressable, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedIcon } from '@components/common/AnimatedIcon';
import { StreakWeek } from '@components/streak/StreakWeek';
import { useStreakWeek } from '@hooks/useStreakWeek';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext, type Celebration } from '@context/GamificationContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

/**
 * Oturum bittikten sonra gelen tam ekran kutlama: günün ilk oturumunda seri
 * ("🔥 N günlük seri" + hafta şeridinde bugünün tiki basılır), seviye
 * atlanınca seviye. Başarım kartından farklı olarak kendiliğinden kapanmaz —
 * seri, günün ana ödülü; kullanıcı görmeden geçmemeli.
 */
export function CelebrationOverlay() {
  const { pendingCelebration, dismissCelebration } = useGamificationContext();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  if (!pendingCelebration) return null;

  return (
    <Animated.View
      key={pendingCelebration.id}
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={[styles.scrim, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}
    >
      <CelebrationBody celebration={pendingCelebration} onContinue={dismissCelebration} />
    </Animated.View>
  );
}

function CelebrationBody({ celebration, onContinue }: { celebration: Celebration; onContinue: () => void }) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const week = useStreakWeek();
  const t = useT();
  const copy = t.streak;
  const isStreak = celebration.kind === 'streak';

  return (
    <View style={styles.sheet} accessibilityViewIsModal>
      <View style={styles.body}>
        <Animated.View
          entering={ZoomIn.springify().damping(10)}
          style={[styles.badge, { backgroundColor: isStreak ? colors.brand.secondary : colors.brand.primary }]}
        >
          <AnimatedIcon name={isStreak ? 'flame' : 'star'} size={64} color={colors.text.onAccent} motion={isStreak ? 'flicker' : 'rise'} delay={120} />
        </Animated.View>

        {celebration.kind === 'streak' ? (
          <>
            <Animated.Text entering={ZoomIn.delay(150).springify().damping(12)} style={styles.bigNumber}>
              {celebration.days}
            </Animated.Text>
            <Text style={styles.eyebrow}>{copy.dayStreakLabel}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {copy.celebrationTitle(celebration.days)}
            </Text>
            <Text style={styles.subtitle}>{copy.celebrationBody}</Text>
            <View style={styles.week}>
              <StreakWeek days={week} size="lg" animateToday />
            </View>
            {celebration.freezeEarned && (
              <Animated.View entering={FadeIn.delay(700)} style={styles.freezeNote}>
                <Ionicons name="snow" size={16} color={colors.accent.slateBlue} />
                <Text style={styles.freezeText}>{copy.freezeEarned}</Text>
              </Animated.View>
            )}
          </>
        ) : (
          <>
            <Label style={[styles.eyebrow, styles.levelEyebrow]}>{copy.levelEyebrow}</Label>
            <Animated.Text entering={ZoomIn.delay(150).springify().damping(12)} style={styles.title} accessibilityRole="header">
              {copy.levelTitle(celebration.level)}
            </Animated.Text>
            <Text style={styles.subtitle}>{copy.levelBody}</Text>
          </>
        )}
      </View>

      <Pressable style={[buttonBase, buttonVariants.filled, styles.button]} onPress={onContinue} accessibilityRole="button">
        <Text style={styles.buttonText}>{t.common.continue}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    scrim: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 30,
      backgroundColor: colors.background.primary,
      paddingHorizontal: spacing.lg,
    },
    sheet: { flex: 1 },
    body: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
    badge: {
      width: 128,
      height: 128,
      borderRadius: 64,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    bigNumber: { fontFamily: fontFamily.serifBold, fontSize: 80, lineHeight: 90, color: colors.text.primary, marginTop: spacing.lg },
    eyebrow: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.brand.secondary },
    levelEyebrow: { color: colors.brand.primary, marginTop: spacing.lg },
    title: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.heading1,
      color: colors.text.primary,
      marginTop: spacing.md,
      textAlign: 'center' as const,
    },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      textAlign: 'center' as const,
    },
    week: {
      alignSelf: 'stretch' as const,
      marginTop: spacing.xl,
      padding: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
    },
    freezeNote: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs, marginTop: spacing.md },
    freezeText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.accent.slateBlue },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const, minHeight: minTouchSize },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
  };
}
