# Gerçek ödeme planı (Pro aboneliği)

Durum: **ertelendi** (29 Eylül 2026 — gerçek ödeme ve reklam en sona bırakıldı). Uygulamada her şey hazır ama `MONETIZATION_ENABLED = false` (`src/config/features.ts`) ve `IS_TEST_STORE = true` (`src/services/purchaseService.ts`).

## Önerilen yol: RevenueCat + Google Play Faturalandırma

Play'de dijital içerik satmanın tek izinli yolu **Google Play Faturalandırma**. Doğrudan kullanmak için satın alma makbuzlarını bir sunucuda doğrulamak gerekir; bu projede sunucu yok. **RevenueCat** bu doğrulamayı, abonelik durumunu, denemeleri ve yenilemeleri bizim yerimize yönetir ve iOS'u da aynı koddan kapsar.

- Maliyet (yazıldığı tarihte): aylık izlenen gelir belli bir eşiğin altındayken ücretsiz, üstünde gelirin küçük bir yüzdesi — başlamadan güncel fiyatına bak.
- Google'ın payı: aboneliklerde **%15**.
- Alternatif: `expo-iap` / `react-native-iap` ile doğrudan Play Faturalandırma. Ücretsiz ama makbuz doğrulaması ve iade/iptal takibi bize kalır (Supabase gelince bir Edge Function ile yapılabilir).

## Adımlar

### 1. Play Console
1. Ödeme profili ve vergi bilgileri (Play Console > Ayarlar > Ödeme profili).
2. BILLING izinli bir AAB'yi **dahili test** kanalına yükle (ürün tanımlamak için önce bir derleme gerekiyor).
3. Para kazanma > Abonelikler: ürün `srpski_pro`
   - Temel plan `monthly` — 1 ay, otomatik yenilenir, 4,99 € (Play diğer ülkelere yerel fiyat önerir; Türkiye için ayrıca ayarla)
   - Temel plan `yearly` — 1 yıl, 29,99 €
   - Teklif: **7 gün ücretsiz deneme**, uygunluk "yeni müşteriler" — her iki plana
4. Lisans test kullanıcıları ekle (Ayarlar > Lisans testi): test hesabıyla satın alma ücretsizdir ve abonelik dakikalar içinde yenilenir/biter.
5. Google Cloud'da hizmet hesabı oluşturup Play Console'a bağla (RevenueCat'in makbuz doğrulaması için).

### 2. RevenueCat
1. Proje → Android uygulaması (`com.srpskijezik.app`) → hizmet hesabı JSON'u yükle.
2. Yetki (entitlement): `pro`. Ürünler: `srpski_pro:monthly`, `srpski_pro:yearly` → ikisi de `pro`'ya bağlı.
3. Offering `default`: `$rc_monthly` ve `$rc_annual` paketleri.
4. Android genel API anahtarını al (gizli değil, uygulamaya gömülür).

### 3. Kod
- `npx expo install react-native-purchases` → prebuild. **Expo Go'da gerçek satın alma çalışmaz** (RevenueCat Expo Go'da sahte "önizleme" moduna geçer); gerçek test dev build ya da dahili test kanalından yapılır.
- Değişen tek dosya `purchaseService.ts`:
  - açılışta `Purchases.configure({ apiKey })`
  - `getOfferings` → `Purchases.getOfferings()`; fiyat metni mağazadan (`product.priceString`), deneme `introPrice` / `subscriptionOptions`'tan
  - `purchase(plan)` → `Purchases.purchasePackage(pkg)`
  - `getEntitlement` → `customerInfo.entitlements.active.pro` (bitiş tarihi, `periodType === 'TRIAL'` → deneme)
  - `restorePurchases` → `Purchases.restorePurchases()`
  - `addCustomerInfoUpdateListener` → iptal/yenileme uygulama açıkken de yansısın
  - `endTestSubscription` ve settings'teki `premium.*` anahtarları kalkar; hak artık mağazadan okunur (önbellek olarak tutulabilir, çevrimdışı açılış için)
- Ayarlar'a "Aboneliği yönet" → Play abonelik sayfasına bağlantı (`https://play.google.com/store/account/subscriptions?sku=srpski_pro&package=com.srpskijezik.app`).
- `IS_TEST_STORE = false`, `MONETIZATION_ENABLED = true`.
- Hesap sistemi (Supabase) gelince: `Purchases.logIn(supabaseUserId)` — abonelik cihazdan hesaba taşınır.

### 4. Güncellenecek belgeler
- Gizlilik politikası ve KVKK metni: RevenueCat'in işlediği veriler (anonim kullanıcı kimliği, satın alma geçmişi).
- Play Data safety: "Satın alma geçmişi — toplanıyor, uygulama işlevi".
- `docs/store/listing.md`: "tamamen ücretsiz" cümleleri → ücretsiz + Pro.

### 5. Test listesi
- Deneme başlat → Ayarlar'da bitiş tarihi → Play'den iptal → dönem sonunda ücretsize dönüş
- Aylık → yıllık yükseltme
- Uygulamayı sil-kur → "Satın alımları geri yükle"
- Deneme hakkı bir kez: ikinci hesapta var, aynı hesapta yok
- Çevrimdışı açılış: son bilinen hak korunur

## Reklam (daha da sonra)
AdMob (`react-native-google-mobile-ads`) + AB/İngiltere için UMP rıza formu. `AdSlot` bileşeninin içi banner'a döner; yalnızca sonuç ekranlarında, asla alıştırma ortasında. Data safety'ye reklam kimliği eklenir, "Reklam içeriyor" beyanı Evet olur.
