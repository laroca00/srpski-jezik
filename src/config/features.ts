/**
 * Ücretsiz/Pro modeli açık mı. KAPALI iken uygulama tamamen ücretsizdir:
 * günlük sınır yok, Pro'ya ait her özellik açık, paywall / abonelik bölümü /
 * reklam alanı hiç görünmez. Canlar oyunun kuralı olarak kalır.
 *
 * 20 Kasım 2026'da AÇILDI: hocalar ve test edenler Ücretsiz ile Pro'yu
 * karşılaştırabilsin diye. Mağaza bağlı değilken (IS_TEST_STORE) paywall fiyat
 * ve satın alma göstermez, yalnızca aktivasyon kodu alanı gösterir: ödeme
 * almayan bir satış ekranı Play'in ödeme politikasına aykırı olurdu, kod alanı
 * değil. Pro yalnızca imzalı kodla açılır (utils/license.ts).
 */
export const MONETIZATION_ENABLED = true;
