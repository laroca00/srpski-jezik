# Google Play yayın kontrol listesi

Uygulamanın **bugünkü** davranışına göre Play Console'da verilecek cevaplar. Reklam, gerçek ödeme ya da hesap sistemi eklendiğinde işaretli bölümler değişir.

> Yasal metinler bir taslaktır; yayından önce bir hukukçuya okutulmalıdır.

## Durum (30 Eylül)

- [x] Satış ekranı / Pro / reklam kapalı (`MONETIZATION_ENABLED = false`) — ilk sürüm tamamen ücretsiz
- [x] Mağaza metinleri: `docs/store/listing.md` (TR/EN)
- [x] Taslak ekran görüntüleri: `docs/store/screenshots/` (1080×2160; ilerleme boş, kullanım verisiyle yeniden çekilmeli)
- [x] Yayın (release) sürümü emülatörde Metro olmadan açıldı
- [x] Marka ikonu (adaptive + tek renk + splash) ve mağaza görselleri: `docs/store/graphics/play-icon-512.png`, `feature-graphic-1024x500.png` — hepsi `node scripts/generate-brand-assets.js` ile tek tasarımdan üretilir
- [x] Upload anahtarıyla imzalı AAB (yerel derleme, aşağıdaki "Derleme ve imza")
- [x] Arka plan ses servisi kapatıldı (`enableBackgroundPlayback: false`): `FOREGROUND_SERVICE*` izinleri düştü, Play'in "ön plan hizmeti" beyanı (video kanıtlı) gerekmiyor
- [ ] `src/config/legal.ts` kimlik bilgileri (aşağıda 0. bölüm)
- [ ] Geliştirici hesabı, 12 kişilik 14 günlük kapalı test (2023 sonrası açılan kişisel hesaplarda üretime çıkmadan önce zorunlu)

## Derleme ve imza

```bash
npx expo prebuild --platform android --clean   # app.json değiştiyse
cd android && ./gradlew bundleRelease          # → android/app/build/outputs/bundle/release/app-release.aab
```

- İmza `plugins/withReleaseSigning.js` ile eklenir; anahtar **projede değil**: `~/.srpski-signing/upload.jks`, şifreler `~/.gradle/gradle.properties` (`SRPSKI_UPLOAD_*`). Bu özellikler olmayan makinede derleme debug anahtarına düşer ve AAB Play'e yüklenemez.
- **Anahtarı ve `gradle.properties`'teki şifreyi yedekle** (parola yöneticisi / şifreli yedek). Play App Signing açık olduğundan kaybedilirse Play Console'dan upload anahtarı sıfırlanabilir, ama bu günler sürer.
- Play Console'da ilk yüklemede **Play App Signing**'i kabul et (Google'ın ürettiği uygulama imzalama anahtarı; bizimki yalnızca yükleme anahtarı).
- Her yeni yüklemede `app.json` → `android.versionCode` bir artırılır (Play aynı kodu ikinci kez kabul etmez), `version` kullanıcıya görünen sürümdür.
- Alternatif: `eas build -p android --profile production` (Expo hesabı gerekir; EAS kendi anahtarını tutar, `versionCode`'u uzaktan artırır). İki yolu karıştırma: ilk yüklenen AAB hangi anahtarla imzalandıysa upload anahtarı odur.

## 0. Önce doldurulacaklar

- [ ] `src/config/legal.ts` → `controllerName` (veri sorumlusu: kişi ya da şirket adı), `contactEmail`
- [ ] `node scripts/export-legal.js` çalıştır → `docs/legal/*.html` üretilir
- [ ] `docs/legal/privacy-policy.html`'i herkese açık bir adrese yükle (ör. GitHub Pages) ve adresi `src/config/legal.ts` → `privacyPolicyUrl`'e yaz
- [ ] Play Console > Uygulama içeriği > **Gizlilik politikası** alanına aynı URL'yi gir

## 1. Veri güvenliği (Data safety) formu

| Soru | Cevap | Gerekçe |
|---|---|---|
| Uygulama gerekli kullanıcı veri türlerini topluyor ya da paylaşıyor mu? | **Hayır** | Tüm veri cihazdaki SQLite'ta kalıyor; hiçbir sunucuya istek atılmıyor (analiz, reklam, hesap yok) |
| Veriler aktarım sırasında şifreleniyor mu? | Uygulanamaz | Aktarım yok |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | **Evet** | Ayarlar > "Tüm verileri sıfırla" (anında, cihazda) |

İsteğe bağlı girilen **ad** yalnızca cihazda tutulduğu için Google'ın tanımına göre "toplanan veri" değildir (cihaz dışına çıkmıyor).

**Değişecek:**
- AdMob eklenince: "Cihaz veya diğer kimlikler" (reklam kimliği) + "Uygulama etkileşimleri" → toplanıyor ve reklam amaçlı paylaşılıyor. Ayrıca AB/İngiltere için **UMP rıza formu** (GDPR) zorunlu.
- Google Play Faturalandırma / RevenueCat eklenince: "Satın alma geçmişi" → toplanıyor (uygulama işlevi).
- Supabase hesapları eklenince: "E-posta adresi", "Ad", "Kullanıcı kimlikleri" + öğrenme verisi → toplanıyor; aktarımda şifreli (HTTPS).

## 2. İzinler

`app.json` → `android.blockedPermissions` ile `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE` ve `SYSTEM_ALERT_WINDOW` kaldırıldı (Expo varsayılanları; uygulama kullanmıyor). Kalanlar:

| İzin | Neden |
|---|---|
| `INTERNET`, `ACCESS_NETWORK_STATE` | Kelime ses dosyası indirme (şu an ses dosyası yok, TTS kullanılıyor) |
| `POST_NOTIFICATIONS` | Günlük hatırlatma (kullanıcı açarsa istenir) |
| `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`, `VIBRATE` | Zamanlanmış yerel bildirimler yeniden başlatmadan sonra da çalsın |
| `MODIFY_AUDIO_SETTINGS` | expo-audio oynatma (arka plan oynatma kapalı, ön plan servisi yok) |

> `blockedPermissions` ancak `npx expo prebuild` sonrası manifeste yansır.

## 3. Hesap silme

Google Play, **uygulama içinde hesap oluşturulabiliyorsa** hem uygulama içinden hem web'den hesap silme ister. Şu an hesap yok → bu gereklilik **uygulanmaz**; formda "Uygulama hesap oluşturmaya izin vermiyor" seçilir.

**Supabase girişi eklenince (bkz. hafıza: hesap planı):**
- [ ] Ayarlar'da "Hesabımı sil" (sunucudaki tüm veriyi siler, cihazdakini de)
- [ ] Giriş gerektirmeyen bir web sayfası: silme talebi formu → URL Play Console'a
- [ ] Gizlilik politikasına saklama süresi ve silme süresi (ör. 30 gün) eklenir

## 4. Abonelikler (gerçek ödeme bağlandığında)

- Ürün: `srpski_pro` — temel planlar `monthly` (P1M, €4,99) ve `yearly` (P1Y, €29,99)
- Teklif: **7 gün ücretsiz deneme**, uygunluk "yalnızca yeni aboneler" — uygulamadaki `TRIAL_DAYS` ve `premium.trialUsed` ile aynı kural
- Paywall'da deneme sonrası fiyat ve iptal yolu butonun hemen üstünde yazıyor (Play'in abonelik politikası bunu istiyor) — değiştirirken koru
- Abonelik Koşulları uygulama içinde (Ayarlar ve paywall'dan) açılıyor
- Fiyatlar kodda yer tutucu (`PLAN_PRICES_EUR`); mağaza bağlanınca fiyat metni mağazadan okunmalı

## 5. Diğer "Uygulama içeriği" beyanları

| Beyan | Cevap |
|---|---|
| Reklamlar | Şu an **Hayır** (AdSlot yalnızca Pro'nun kendi tanıtımı, ağ reklamı değil). AdMob eklenince Evet |
| Uygulama erişimi | Tüm özellikler kısıtlamasız (giriş yok) |
| Hedef kitle | 13+ önerilir. "Çocuklara yönelik" seçilirse Aileler politikası devreye girer ve AdMob ayarları kısıtlanır |
| İçerik derecelendirmesi | Anket: şiddet/cinsellik/kumar yok → "Herkes" / PEGI 3 bekleniyor |
| Devlet uygulaması, finans, sağlık | Hayır |
| KVKK | Sunucuda kişisel veri işlenmiyor; hesap sistemi gelince VERBİS kayıt yükümlülüğü ayrıca değerlendirilmeli |
