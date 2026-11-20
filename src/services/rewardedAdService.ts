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
/**
 * 'unavailable': reklam istenemez (AB/İngiltere'de onay yok); çağıran kendi
 * sayfamızı gösterir, kullanıcı canı yine kazanabilir.
 */
export type RewardedAdOutcome = 'rewarded' | 'dismissed' | 'failed' | 'unavailable';

export function isNativeAdsAvailable(): boolean {
  return Platform.OS !== 'web' && TurboModuleRegistry.get('RNGoogleMobileAdsRewardedModule') != null;
}

let initialized: Promise<unknown> | null = null;

/**
 * AB/İngiltere için onay (Google UMP; AdMob orada sertifikalı onay yönetimi
 * istiyor). Gerekiyorsa formu gösterir, gerekmiyorsa (ör. Türkiye) hemen döner.
 * Reklam istenebilir mi döndürür; onay okunamazsa reklam istenmez.
 */
async function canRequestAds(ads: typeof import('react-native-google-mobile-ads')): Promise<boolean> {
  try {
    const info = await ads.AdsConsent.gatherConsent();
    return info.canRequestAds;
  } catch (error) {
    console.warn('[rewardedAd] Reklam onayı alınamadı:', error);
    return false;
  }
}

/** Ayarlar'da "Reklam gizlilik tercihleri" gösterilmeli mi (onay gereken bölgede). */
export async function adPrivacyOptionsRequired(): Promise<boolean> {
  if (!isNativeAdsAvailable()) return false;
  const ads = await import('react-native-google-mobile-ads');
  const info = await ads.AdsConsent.getConsentInfo();
  return info.privacyOptionsRequirementStatus === ads.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
}

/** Kullanıcının reklam onayını değiştirebileceği Google formu. */
export async function showAdPrivacyOptions(): Promise<void> {
  const ads = await import('react-native-google-mobile-ads');
  await ads.AdsConsent.showPrivacyOptionsForm();
}

/** Reklamı yükler ve gösterir; ödül kazanıldıysa 'rewarded'. Yalnızca isNativeAdsAvailable() true iken çağrılır. */
export async function showRewardedAd(): Promise<RewardedAdOutcome> {
  const ads = await import('react-native-google-mobile-ads');
  if (!(await canRequestAds(ads))) return 'unavailable';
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
