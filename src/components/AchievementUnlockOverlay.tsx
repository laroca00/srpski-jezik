import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Label } from '@components/common/Label';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedIcon } from '@components/common/AnimatedIcon';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import type { Colors } from '@design/colors';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { tierColor } from '@components/stats/AchievementTrackRow';

/** Kutlama ekranda ne kadar kalır (kullanıcı dokunursa daha erken kapanır). */
const VISIBLE_MS = 3600;

/**
 * Bir başarım İLK KEZ açıldığında üstten yaylanarak giren kutlama kartı.
 * Kuyruk GamificationContext'te tutulur; bu bileşen kuyruğun başındakini
 * gösterip kapanınca düşürür — aynı anda birden fazla başarım açılırsa
 * (ör. ilk quiz + kusursuz quiz) sırayla gösterilirler.
 *
 * Giriş/çıkış animasyonu bilinçli olarak Reanimated'ın declarative
 * entering/exiting API'siyle: elle shared value yönetmeye gerek kalmıyor,
 * kart kuyruktan düşerken çıkış animasyonu tamamlanabiliyor (bu yüzden dış
 * kapsayıcı her zaman mount'ta kalır, içerideki kart koşullu render edilir).
 */
export function AchievementUnlockOverlay() {
  const { pendingUnlock, dismissUnlock } = useGamificationContext();
  const colors = useThemeColors();
  const { shadows } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t, language } = useLocale();

  useEffect(() => {
    if (!pendingUnlock) return;
    const timer = setTimeout(dismissUnlock, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [pendingUnlock, dismissUnlock]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
      {pendingUnlock && (
        <Animated.View key={pendingUnlock.id} entering={FadeInUp.springify().damping(18)} exiting={FadeOutUp.duration(240)}>
          <Pressable style={[styles.card, shadows.strong]} onPress={dismissUnlock} accessibilityRole="button">
            <View
              style={[
                styles.iconWrapper,
                // Aşama rengi (bronz…efsane); gizli başarım mürdüm.
                { backgroundColor: pendingUnlock.hidden ? colors.accent.wine : tierColor(colors, pendingUnlock.tier) },
              ]}
            >
              <AnimatedIcon name={pendingUnlock.icon as keyof typeof Ionicons.glyphMap} size={22} color={colors.text.onAccent} motion="pop" delay={150} />
            </View>
            <View style={styles.textBlock}>
              <Label style={styles.eyebrow}>
                {pendingUnlock.hidden
                  ? t.achievementHiddenFound
                  : pendingUnlock.tier > 0
                    ? t.achievementTierUnlocked(t.stats.tierNames[pendingUnlock.tier - 1])
                    : t.achievementUnlocked}
              </Label>
              <Text style={styles.title}>{localized(pendingUnlock, 'title', language)}</Text>
              <Text style={styles.description}>{localized(pendingUnlock, 'description', language)}</Text>
            </View>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      paddingHorizontal: spacing.lg,
      // Tam ekran seri kutlamasının (zIndex 30) üstünde kalsın.
      zIndex: 40,
    },
    card: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      backgroundColor: colors.background.feature,
      borderRadius: radius.xl,
      padding: spacing.md,
    },
    iconWrapper: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.primary,
    },
    textBlock: { flex: 1 },
    eyebrow: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
    },
    title: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
      marginTop: 2,
    },
    description: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: 2,
    },
  };
}
