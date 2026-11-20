# Fića — Google Play yayın kılavuzu

Bu belge Play Console'da **yapılacak her şeyi sırasıyla** ve **her alana yazılacak cevabı** içerir. Senin işin: dosyaları yüklemek ve buradaki metinleri ilgili kutulara yapıştırmak.

Hazırlanış: 20 Kasım 2026. Uygulama sürümü 1.0.0 (versionCode 1), paket `com.laroca.fica`.

---

## 0. Önce senin açman gerekenler

| Ne | Neden | Durum |
|---|---|---|
| Play Console geliştirici hesabı | Yükleme | ✅ var (2023 sonrası kişisel hesap → kapalı test zorunlu, 4. adım) |
| **Ödeme profili** (Play Console > Ayarlar > Ödeme profili) | Abonelik satmak için zorunlu. Uygulama içi satış yapan kişisel hesaplarda Google adresini herkese açık gösterir | ⬜ |
| **AdMob hesabı** (admob.google.com, aynı Google hesabıyla) | Gerçek reklam geliri. Kapalı test için gerekmez (test reklamı çalışır); **üretime çıkmadan önce** gerekir (7. adım) | ⬜ |

---

## 1. Uygulamayı oluştur

Play Console > **Uygulama oluştur**

| Alan | Değer |
|---|---|
| Uygulama adı | `Fića: Sırpça Öğren` |
| Varsayılan dil | Türkçe – tr-TR |
| Uygulama mı, oyun mu | Uygulama |
| Ücretsiz mi, ücretli mi | **Ücretsiz** (abonelik uygulama içi satılır) |
| Beyanlar | Geliştirici Program Politikaları ✓, ABD ihracat yasaları ✓ |

---

## 2. Mağaza ayarları ve mağaza girişi

### 2.1 Mağaza ayarları (Büyüme > Mağaza varlığı > Mağaza ayarları)

| Alan | Değer |
|---|---|
| Kategori | Eğitim |
| Etiketler | Dil öğrenme, Eğitim |
| E-posta adresi (herkese açık) | `fica.appsupport@gmail.com` — Play hesabının giriş e-postası burada görünmez |
| Telefon, web sitesi | boş (7. adımda web sitesi eklenir) |

### 2.2 Ana mağaza girişi (Büyüme > Mağaza varlığı > Ana mağaza girişi)

- **Uygulama adı, kısa açıklama, tam açıklama:** `docs/store/listing.md` → "Türkçe (tr-TR)" bölümündeki üç kutu, olduğu gibi.
- **İngilizce çeviri:** aynı sayfada "Çevirileri yönet" > "Kendi çevirilerimi ekle" > İngilizce (ABD) → listing.md "English (en-US)" bölümü.
- **Uygulama simgesi:** `docs/store/graphics/play-icon-512.png`
- **Öne çıkan görsel:** `docs/store/graphics/feature-graphic-1024x500.png`
- **Telefon ekran görüntüleri:** `docs/store/screenshots/` içindeki 8 dosya, numara sırasıyla (01 → 08). İngilizce girişe de aynıları.
- Tablet görüntüleri: gerekmiyor.

---

## 3. Uygulama içeriği (Politika > Uygulama içeriği)

Her satırı "Başlat" ile aç, cevabı gir, kaydet.

### 3.1 Gizlilik politikası
```
https://laroca00.github.io/fica-legal/privacy-policy.html
```

### 3.2 Reklamlar
**Evet, uygulamam reklam içeriyor.** (Ödüllü reklam: canları bitince, kullanıcı isterse.)

### 3.3 Uygulama erişimi
Giriş yok. Pro'yu da inceleyebilsinler diye **"Bazı işlevler kısıtlı"** seç ve şu talimatı ekle:

| Alan | Değer |
|---|---|
| Ad | Pro features |
| Talimat | aşağıdaki kutu |

```
No account or login is needed. Pro features (unlimited lessons and hearts, level 4-5 exercises, mistake review, detailed statistics) are a paid subscription. To review them without paying: open Settings > Profile, scroll to "Activation code", paste the code below and tap "Activate".

Code:
v1.eyJuIjoiR29vZ2xlIFBsYXkgxLBuY2VsZW1lIiwiZSI6IjIwMjctMTItMzEiLCJpIjoicmV2aWV3MDEifQ.AzUcfr8W3oh0mBjRadlGZ2Ig3E-0eEA4nx0IUKBdaxagt6wVdhdOt2TaP-7NdF6VczVCxoL6tFtoIhWD5eCRBQ
```

### 3.4 İçerik derecelendirmesi
Anket: e-posta `fica.appsupport@gmail.com`, kategori **"Referans, Haberler veya Eğitim"**.

| Soru | Cevap |
|---|---|
| Şiddet | Hayır |
| Cinsellik, çıplaklık | Hayır |
| Küfür / kaba dil | Hayır |
| Uyuşturucu, alkol, tütün | **Evet, alkole değinme** — kelime listesinde Vino (şarap), Pivo (bira), Rakija geçiyor; yalnızca sözlük kelimesi, tüketim gösterilmiyor ya da özendirilmiyor |
| Kumar / benzetimli kumar | Hayır |
| Kullanıcılar arası etkileşim, içerik paylaşımı | Hayır |
| Konum paylaşımı | Hayır |
| Dijital satın alma | **Evet** (abonelik) |
| Korku, rahatsız edici içerik | Hayır |

Alkol değinmesi bazı bölgelerde yaş etiketini bir basamak yükseltebilir; bu beklenen bir sonuçtur.

### 3.5 Hedef kitle ve içerik
| Soru | Cevap |
|---|---|
| Hedef yaş grupları | **18 ve üzeri** (yetişkinlere yönelik A1 kursu; 13-17 eklenirse reklam ve abonelik için Aileler kuralları devreye girer) |
| Uygulama çocukların ilgisini çekebilir mi | Hayır |

### 3.6 Veri güvenliği

**Veri toplama ve güvenlik**

| Soru | Cevap |
|---|---|
| Uygulama gerekli kullanıcı veri türlerini topluyor veya paylaşıyor mu? | **Evet** (AdMob, yalnızca reklam izlendiğinde) |
| Tüm kullanıcı verileri aktarım sırasında şifreleniyor mu? | **Evet** (TLS) |
| Kullanıcıların verilerinin silinmesini istemesi için bir yol sağlıyor musunuz? | **Evet** — uygulama içi "Tüm verileri sıfırla"; reklam kimliği cihaz ayarlarından sıfırlanır |

**Veri türleri** — her birinde: Toplanıyor ✓, Paylaşılıyor ✓, geçici değil, **isteğe bağlı: Evet** (yalnızca kullanıcı "Reklam izle"ye basınca)

| Veri türü | Amaçlar |
|---|---|
| Konum > Yaklaşık konum (IP'den) | Reklam veya pazarlama, Analiz, Dolandırıcılığı önleme |
| Uygulama etkinliği > Uygulama etkileşimleri | Reklam veya pazarlama, Analiz, Dolandırıcılığı önleme |
| Uygulama bilgileri ve performansı > Teşhis | Reklam veya pazarlama, Analiz, Dolandırıcılığı önleme |
| Cihaz veya diğer kimlikler | Reklam veya pazarlama, Analiz, Dolandırıcılığı önleme |

Toplanmayanlar: ad, e-posta, öğrenme verisi (cihazda kalır), satın alma geçmişi (Play'den cihazda okunur, bize gelmez), mesajlar, fotoğraf, ses, rehber.

Kaynak: Google'ın AdMob veri açıklaması, https://developers.google.com/admob/android/privacy/play-data-disclosure — SDK sürümü değişince yeniden kontrol et.

### 3.7 Diğer beyanlar

| Beyan | Cevap |
|---|---|
| Devlet uygulaması | Hayır |
| Finans özellikleri | Hayır |
| Sağlık | Hayır |
| Haber uygulaması | Hayır |
| Reklam kimliği (AD_ID izni) | **Evet, reklam kimliği kullanılıyor — amaç: Reklam** |
| Ön plan hizmeti izinleri | 5.2'ye bak |

---

## 4. Kapalı test (zorunlu: 12 test kullanıcısı, 14 gün)

2023'ten sonra açılan kişisel hesaplar üretime ancak **en az 12 kişinin 14 gün boyunca kesintisiz katıldığı** bir kapalı testten sonra başvurabilir. Hocalar bunun için uygun.

1. Test ve yayın > Test > **Kapalı test** > "Kanal oluştur" (ad: `hocalar`).
2. **Test kullanıcıları:** "E-posta listesi oluştur" → hocaların **Google Play'de kullandıkları Gmail adresleri** (en az 12; birkaç fazla ekle, biri ayrılırsa sayı düşmesin).
3. **Yeni sürüm oluştur** → AAB'yi yükle (5. adım). Play App Signing'i ilk seferde **kabul et**.
4. Sürüm notu: listing.md "Sürüm notları" (tr-TR ve en-US).
5. Ülkeler: en azından Türkiye ve hocaların bulunduğu ülkeler.
6. "İncelemeye gönder". Onaydan sonra kanal sayfasındaki **katılım linkini** hocalara gönder; her biri linkten "Test kullanıcısı ol"a basıp uygulamayı Play'den kurar.
7. Hocalara Pro kodu: `node scripts/pro-codes.mjs "Ad Soyad" 2027-06-30` → çıkan **linki** e-postayla gönder (telefonda dokununca Pro açılır).
8. 14 gün dolunca: Yayın > Üretim > "Üretim erişimi için başvur" (Google kaç kişinin test ettiğini, ne geri bildirim aldığını, ne düzelttiğini sorar).

**iPhone kullanan hocalar** Play testine katılamaz; 12 kişilik sayıya dahil edilemez.

---

## 5. AAB (yüklenecek dosya)

### 5.1 Dosya
```
android/app/build/outputs/bundle/release/app-release.aab
```
Upload anahtarıyla imzalı (`~/.srpski-signing/upload.jks`, şifreler `~/.gradle/gradle.properties`). Yeniden üretmek:
```bash
npx expo prebuild --platform android --clean
cd android && ./gradlew bundleRelease
```
Her yeni yüklemede `app.json` → `android.versionCode` bir artırılır.

**Yedekle (kaybedersen güncelleme yükleyemezsin ya da kod üretemezsin):** `~/.srpski-signing/upload.jks`, `~/.gradle/gradle.properties`'teki `SRPSKI_UPLOAD_*` satırları, `~/.srpski-signing/pro-license.seed`.

### 5.2 İzinler (sürüm manifesti)

Play Console bu listeyi AAB'den kendisi okur; burada ne beklemen gerektiği var:

| İzin | Nereden | Ne için |
|---|---|---|
| `INTERNET`, `ACCESS_NETWORK_STATE` | React Native, AdMob | reklam yükleme, Play Billing |
| `com.android.vending.BILLING` | expo-iap | Fića Pro aboneliği |
| `com.google.android.gms.permission.AD_ID`, `ACCESS_ADSERVICES_*` | AdMob | reklam kimliği (bkz. 3.7, "Reklam kimliği: Evet") |
| `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `c2dm RECEIVE` | expo-notifications | günlük hatırlatma, yeniden başlatmadan sonra hatırlatmanın sürmesi |
| `VIBRATE` | expo-haptics | dokunsal geri bildirim |
| `MODIFY_AUDIO_SETTINGS` | expo-audio | seslendirme |
| `WAKE_LOCK`, `FOREGROUND_SERVICE` | androidx.work (AdMob ve bildirimlerin bağımlılığı) | arka plan işi planlama |
| `BIND_GET_INSTALL_REFERRER_SERVICE` | Play Install Referrer (AdMob) | yükleme kaynağı |

**Ön plan hizmeti beyanı gerekmez:** yalnızca türsüz `FOREGROUND_SERVICE` var; Android 14 beyanını isteyen `FOREGROUND_SERVICE_*` türlü izinler ve `foregroundServiceType` taşıyan bir hizmet yok. Konum, kamera, mikrofon, kişiler, SMS, depolama izni yok; bu yüzden "Hassas izinler" formu çıkmaz.

---

## 6. Abonelik ürünü (Para kazanma > Ürünler > Abonelikler)

Ödeme profili açıldıktan ve AAB **herhangi bir kanala yüklendikten sonra** tanımlanabilir. Kimlikler kodla birebir aynı olmalı:

1. **Abonelik oluştur:** ürün kimliği `fica_pro`, ad `Fića Pro`.
2. **Temel plan ekle:** kimlik `monthly`, otomatik yenilenen, faturalandırma dönemi **1 ay**, fiyat **4,99 EUR** → "Fiyatları güncelle" ile diğer ülkelere Play'in önerisi; Türkiye için TRY fiyatını gözden geçir. **Etkinleştir.**
3. **Temel plan ekle:** kimlik `yearly`, otomatik yenilenen, **1 yıl**, **29,99 EUR**, aynı şekilde. **Etkinleştir.**
4. Her iki temel plana **Teklif ekle:** teklif kimliği `trial7`, uygunluk **"Yeni müşteri edinme — bu aboneliği hiç almamış"**, aşama **Ücretsiz deneme, 7 gün**. **Etkinleştir.**
5. Ayarlar > **Lisans testi:** kendi Gmail'ini ve test edecek hocaları ekle. Bu hesaplar satın alırken ücret ödemez, abonelik dakikalar içinde yenilenir.

Uygulama ürünleri Play'den okur: paywall'daki fiyat, deneme ve yıllık tasarruf kendiliğinden gelir.

---

## 7. Üretimden önce: gerçek reklam kimlikleri

Kapalı testte AdMob **test reklamları** çalışır (gelir yok, sorun değil). Üretime başvurmadan önce:

1. admob.google.com > Uygulamalar > **Uygulama ekle** > Android > "Uygulama Google Play'de listelenmiş mi?" → `com.laroca.fica` ara.
2. Uygulama kimliğini (`ca-app-pub-XXXX~YYYY`) ve **Ödüllü** reklam birimi kimliğini (`ca-app-pub-XXXX/ZZZZ`) bana ver.
3. AdMob > Gizlilik ve mesajlaşma > **AB onay mesajı** (GDPR) oluştur ve yayınla. Uygulamadaki onay formu buradan gelir.
4. AdMob'un verdiği app-ads.txt satırını `https://laroca00.github.io/fica-legal/app-ads.txt` olarak yayınlarım; Play mağaza ayarlarındaki web sitesine `https://laroca00.github.io/fica-legal/` yazılır.

Ben kimlikleri `app.json` ve `src/config/ads.ts`'e koyar, versionCode'u artırır, yeni AAB üretirim.

---

## 8. Kontrol listesi

- [ ] Ödeme profili
- [ ] Uygulama oluşturuldu (1)
- [ ] Mağaza ayarları, giriş, görseller, İngilizce çeviri (2)
- [ ] Uygulama içeriği: gizlilik, reklam, erişim, derecelendirme, hedef kitle, veri güvenliği, diğer (3)
- [ ] Kapalı test kanalı, 12+ test kullanıcısı, AAB, inceleme (4, 5)
- [ ] Abonelik `fica_pro`, 2 temel plan, 2 deneme teklifi, lisans test kullanıcıları (6)
- [ ] 14 gün kapalı test
- [ ] AdMob hesabı, kimlikler bana (7) → yeni AAB
- [ ] Üretim erişimi başvurusu
