/**
 * Reklam birimi kimlikleri. Şimdilik Google'ın herkese açık TEST kimlikleri
 * kullanılıyor (react-native-google-mobile-ads TestIds.REWARDED ile aynı):
 * test reklamı gösterir, gelir getirmez, hesap askıya alınma riski yoktur.
 *
 * Mağaza sürümünden önce AdMob hesabındaki gerçek "ödüllü" reklam birimi
 * buraya, uygulama kimliği app.json'daki react-native-google-mobile-ads
 * eklentisine yazılır. Gerçek kimlikle kendi cihazında reklama tıklamak
 * AdMob kurallarına aykırıdır; geliştirirken test kimliği kalır.
 */
export const REWARDED_AD_UNIT_ID = {
  android: 'ca-app-pub-3940256099942544/5224354917',
  ios: 'ca-app-pub-3940256099942544/1712485313',
} as const;

/** Kendi reklam sayfamızın süresi (AdMob yokken: Expo Go, iPhone). */
export const HOUSE_AD_SECONDS = 120;
