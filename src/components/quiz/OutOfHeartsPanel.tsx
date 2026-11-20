import { useEffect, useState } from 'react';
import { useNow } from '@hooks/useNow';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { useT } from '@context/LocaleContext';
import { PRACTICE_HEART_REWARD, formatRefillCountdown } from '@utils/hearts';
import { isNativeAdsAvailable, showRewardedAd } from '@services/rewardedAdService';
import { HouseAdModal } from './HouseAdModal';
import type { Colors } from '@design/colors';

interface OutOfHeartsPanelProps {
  /** true: oturum ortasında bitti; false: başlamadan önce 0 can. */
  duringSession: boolean;
  onPractice: () => void;
  onExit: () => void;
  /** Reklamla can kazanıldı: ekran oturumu yeniden başlatır. */
  onHeartEarned: () => void;
}

/** Reklam başına kazanılan can. */
const AD_HEART_REWARD = 1;

/**
 * Can bitince kilitlenmek yerine yol gösterir: bir sonraki canın geri sayımı,
 * "Pratik yap" (can harcamaz, bitirince can kazandırır) ve ücretsiz planda
 * "Reklam izle · +1 can". Reklam, AdMob derlenmiş sürümde gerçek ödüllü
 * reklam; Expo Go'da kendi 2 dakikalık sayfamız (HouseAdModal).
 */
export function OutOfHeartsPanel({ duringSession, onPractice, onExit, onHeartEarned }: OutOfHeartsPanelProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { hearts, nextHeartAt, refreshHearts, addHearts } = useGamificationContext();
  const { monetizationEnabled, isPremium, openPaywall } = usePremium();
  const [adBusy, setAdBusy] = useState(false);
  const [houseAdOpen, setHouseAdOpen] = useState(false);
  const [adError, setAdError] = useState(false);
  const now = useNow();
  const t = useT();
  const copy = t.outOfHearts;

  // Geri sayım dolduysa canı uygula; panel açık kalsa da sayı güncellensin.
  useEffect(() => {
    if (nextHeartAt !== null && now >= nextHeartAt) {
      refreshHearts().catch((error) => console.warn('Can tazelenemedi:', error));
    }
  }, [now, nextHeartAt, refreshHearts]);

  const grantHeart = async () => {
    await addHearts(AD_HEART_REWARD);
    onHeartEarned();
  };

  const watchAd = async () => {
    setAdError(false);
    if (!isNativeAdsAvailable()) {
      setHouseAdOpen(true);
      return;
    }
    setAdBusy(true);
    try {
      const outcome = await showRewardedAd();
      if (outcome === 'rewarded') await grantHeart();
      else if (outcome === 'unavailable') setHouseAdOpen(true);
      else if (outcome === 'failed') setAdError(true);
    } catch (error) {
      console.warn('Reklam gösterilemedi:', error);
      setAdError(true);
    } finally {
      setAdBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.body}>
        <Ionicons name="heart-dislike" size={72} color={colors.feedback.error} />
        <Text style={styles.title}>{duringSession ? copy.titleDuring : copy.titleBefore}</Text>
        <Text style={styles.subtitle}>{duringSession ? copy.bodyDuring : copy.bodyBefore}</Text>
        {nextHeartAt !== null && hearts === 0 && (
          <View style={styles.timer}>
            <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.timerText}>{t.hearts.nextIn(formatRefillCountdown(t, nextHeartAt - now))}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable style={[buttonBase, buttonVariants.filled, styles.button]} onPress={onPractice} accessibilityRole="button">
          <Text style={styles.buttonText}>{copy.practice(PRACTICE_HEART_REWARD)}</Text>
        </Pressable>
        {monetizationEnabled && !isPremium && (
          <Pressable
            style={[buttonBase, buttonVariants.outlined, styles.button]}
            onPress={() => {
              watchAd().catch((error) => console.warn('Reklam akışı:', error));
            }}
            disabled={adBusy}
            accessibilityRole="button"
            accessibilityState={{ busy: adBusy }}
            accessibilityLabel={adBusy ? copy.adLoading : copy.watchAd}
          >
            {adBusy ? <ActivityIndicator color={colors.brand.primary} /> : <Text style={styles.outlinedText}>{copy.watchAd}</Text>}
          </Pressable>
        )}
        {adError && <Text style={styles.adError}>{copy.adFailed}</Text>}
        {monetizationEnabled && (
          <Pressable style={[buttonBase, buttonVariants.outlined, styles.button]} onPress={() => openPaywall('hearts')} accessibilityRole="button">
            <Text style={styles.outlinedText}>{t.premium.lessonLimit.upgrade}</Text>
          </Pressable>
        )}
        <Pressable style={styles.secondary} onPress={onExit} accessibilityRole="button">
          <Text style={styles.secondaryText}>{copy.exit}</Text>
        </Pressable>
      </View>
      <HouseAdModal
        visible={houseAdOpen}
        onComplete={() => {
          setHouseAdOpen(false);
          grantHeart().catch((error) => console.warn('Can eklenemedi:', error));
        }}
        onCancel={() => setHouseAdOpen(false)}
      />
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
    timer: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    timerText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
    actions: { gap: spacing.sm },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    outlinedText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
    adError: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, textAlign: 'center' as const },
    secondary: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    secondaryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
