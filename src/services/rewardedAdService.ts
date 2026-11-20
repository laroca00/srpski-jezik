import { Platform, TurboModuleRegistry } from 'react-native';
import { REWARDED_AD_UNIT_ID } from '@/config/ads';

/**
 * "Reklam izle, +1 can". Gerçek AdMob ödüllü reklamı yalnızca native modülün
 * derlendiği sürümde (APK / dev build) var. Expo Go'da (iPhone'da ücretsiz tek
 * yol) modül yok: kütüphaneyi yüklemek bile modül değerlendirilirken çöker, o
 * yüzden önce modülün varlığına bakılır ve kütüphane yalnızca o zaman
 * dinamik import ile yüklenir. Modül yoksa çağıran kendi reklam sayfamızı
 * gösterir (HouseAdModal).
 */
export type RewardedAdOutcome = 'rewarded' | 'dismissed' | 'failed';

export function isNativeAdsAvailable(): boolean {
  return Platform.OS !== 'web' && TurboModuleRegistry.get('RNGoogleMobileAdsRewardedModule') != null;
}

let initialized: Promise<unknown> | null = null;

/** Reklamı yükler ve gösterir; ödül kazanıldıysa 'rewarded'. Yalnızca isNativeAdsAvailable() true iken çağrılır. */
export async function showRewardedAd(): Promise<RewardedAdOutcome> {
  const ads = await import('react-native-google-mobile-ads');
  initialized ??= ads.default().initialize();
  await initialized;

  const unitId = Platform.OS === 'ios' ? REWARDED_AD_UNIT_ID.ios : REWARDED_AD_UNIT_ID.android;
  const rewarded = ads.RewardedAd.createForAdRequest(unitId, { requestNonPersonalizedAdsOnly: true });

  return new Promise<RewardedAdOutcome>((resolve) => {
    let earned = false;
    const unsubscribers = [
      rewarded.addAdEventListener(ads.RewardedAdEventType.LOADED, () => {
        rewarded.show().catch(() => finish('failed'));
      }),
      rewarded.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      }),
      rewarded.addAdEventListener(ads.AdEventType.CLOSED, () => finish(earned ? 'rewarded' : 'dismissed')),
      rewarded.addAdEventListener(ads.AdEventType.ERROR, (error) => {
        console.warn('[rewardedAd] Reklam yüklenemedi:', error);
        finish('failed');
      }),
    ];

    function finish(outcome: RewardedAdOutcome) {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      resolve(outcome);
    }

    rewarded.load();
  });
}
