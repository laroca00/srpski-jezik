/**
 * Ücretsiz/Pro modeli açık mı. KAPALI iken uygulama tamamen ücretsizdir:
 * günlük sınır yok, Pro'ya ait her özellik açık, paywall / abonelik bölümü /
 * reklam alanı hiç görünmez. Canlar oyunun kuralı olarak kalır (Pro'dan
 * önce de vardı); yalnızca "Pro ile sınırsız can" teklifi kaybolur.
 *
 * Gerçek ödeme (Google Play Faturalandırma) bağlanana kadar KAPALI kalmalı:
 * fiyat gösterip ödeme almayan bir satış ekranı Play'in ödeme politikasına
 * aykırıdır ve kullanıcıyı yanıltır. Açma koşulları: purchaseService gerçek
 * mağazaya bağlı (IS_TEST_STORE = false) ve abonelik ürünleri Play Console'da
 * tanımlı (bkz. docs/store/play-console-checklist.md).
 */
export const MONETIZATION_ENABLED = false;
