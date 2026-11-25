# Ürün: profil, seri, Pro, bildirim, yasal

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Profil ve Arayüz Dili (Türkçe / İngilizce)

Hedef kitle Türkçe, İngilizce ya da ikisini birden bilen öğrenciler. **Hesap sistemi henüz yok** (bkz. yol haritası: Supabase ile Google / e-posta girişi + ilerleme senkronu 2. aşamada); şimdilik tek yerel "misafir" profil var.

- **Profil** settings tablosunda: `profile.name` (isteğe bağlı hitap), `profile.language` (`tr` | `en`), `profile.bilingual` (`'true'`/`'false'`). `services/profileService.ts` okur/yazar. Kayıtta dil yoksa **Türkçe** (bu anahtar eklenmeden kurulmuş her kopya Türkçeydi); cihaz dili yalnızca onboarding'in ilk varsayılanı.
- **"Ana dil" iki ayarla ifade edilir:** `language` arayüzü ve birincil çeviriyi seçer, `bilingual` ikinci dili kartlarda/listelerde de gösterir. Quiz şıkları ve cevap karşılaştırması **her zaman tek dille** (`language`) yapılır — iki dilli şık cevabı ele verir.
- **`LocaleContext`** (`useLocale` / `useT`) RootNavigator'da en dışta, `SettingsProvider`'dan ÖNCE durur: splash, açılış hatası ve onboarding de çevrilmiş olmalı. Açılışta cihaz diliyle başlar, veritabanı açılınca kayıtlı profil `preview` ile yüklenir.
- **Sözlükler:** `src/i18n/tr.ts` kaynak, `en.ts` `Messages` tipine uymak zorunda (eksik anahtar tsc hatası). Kütüphane yok. Sayı içeren metinler fonksiyondur (İngilizce tekil/çoğul). Türkçeye özgü ekler de burada: "Seviye 2'ye" `levelWithDative` ile yalnızca tr.ts'te. `i18n/__tests__` iki sözlüğün anahtar ağacını çalışma zamanında karşılaştırır (`Record<number,string>` alanlarını tip yakalamaz).
- **React dışı metin** (bildirim, açıklama üreten kurallar) sözlüğü parametre alır: `explainAccusative(t, …)`, `describeFeedback(t, …)`, `planReminders({ t, … })`, `formatPercentage(t, …)`. `notificationService` dili `getProfile()`'dan okur; dil değişince hatırlatmalar yeniden kurulur (zamanlanmış bildirimin metni kurulduğu anın dilinde).
- **İçerik verisi kardeş alanlarla:** `turkish`/`english`, `exampleTurkishFull`/`exampleEnglishFull`, `titleTr`/`titleEn`, `noteTr`/`noteEn`, `name_tr`/`name_en`. Okuma `utils/localize.ts` ile (`meaningOf`, `localized(item, 'title', language)`, `categoryNameOf`); gösterimde iki dilli birleşik metin için `useWordText()`. Yeni içerik eklerken İngilizce alan da zorunlu; isteğe bağlı not alanlarının eşliğini `data/__tests__/englishContent.test.ts` sabitler.
- **Alfabe okunuşları çeviri değildir:** `soundEn`/`noteEn` İngilizce konuşana göre ayrıca yazıldı ("ts, as in cats"); Türkçe ipucu ("Türkçedeki c DEĞİL") İngilizce konuşana anlamsız.
- Soru üretimi dile duyarlı: `buildQuizOptions(words, script, { language, … })`. Aynı anlama gelen iki kelime şık olamaz kuralı ve Hızlı Eşleştirme tahtası anlamı **aktif dilde** karşılaştırır.
- **Onboarding** (5 adım): Dil → Hoş geldin → İsim → Günlük hedef → Alfabe. Dil ve isim önizlenir, hepsi son adımda birlikte yazılır. Eski "Tamamen çevrimdışı / Hesap yok" adımı çıkarıldı: hesap gelince yanlış olacaktı.
- Rota parametresine çevrilmiş metin konmaz (dil değişince bayat kalır): Quiz rotasındaki `categoryName` bu yüzden kaldırıldı, Flashcard başlığı `lessonId`'den okunur.
- Konsol logları ve kod yorumları Türkçe kalır (geliştiriciye yönelik).

## Seri Koruma ve Haftalık Özet

Seri kuralı saf olarak `utils/streak.ts`'te, `gamificationService` yalnızca okur/uygular/yazar:

- **Seri uygulamayı açmakla DEĞİL, o gün XP kazandıran bir oturumu bitirmekle uzar** (29 Eylül, 7. tur). Eskiden açılışta ilerliyordu: açıp kapatan kullanıcı çalışmadan seriyi koruyordu. İki adım: açılışta `settleDailyStreak` yalnızca bugünden ÖNCE kaçırılan günleri kapatır (koruma ya da seri 0); oturum bitince `GamificationContext.completeActivity` → `recordDailyActivity` bugünü ekler. Çağıranlar: `useExerciseSession` (yalnızca `won`, can biterse sayılmaz) ve Hızlı Eşleştirme (en az 1 çift). Flashcard kaydırmak seriyi uzatmaz.
- Dün çalışılıp bugün henüz çalışılmadıysa seri **risk altında**dır, kırılmış değil (gün bitmedi).
- Kaçırılan gün sayısı kadar koruma varsa korumalar o günleri **donmuş** olarak kapatır ve seri devam eder. Donmuş gün seriyi uzatmaz, yalnızca kırılmasını önler. `lastActiveDate` "seriyi taşıyan son gün" demektir (korumayla kapatılan dün dâhil), böylece aynı gün iki açılış korumayı iki kez harcamaz.
- Koruma yetmezse seri 0'a düşer ve korumalar **yakılmaz** (kısmi harcama hiçbir şey kurtarmaz).
- Arayüz: Ana Sayfa'da `StreakCard` (sayı + durum + Pzt→Paz şeridi), `StreakScreen` (Home stack, `Streak`: koruma slotları, en uzun seri, bugünkü XP, kilometre taşı 3/7/14/30/50/100/180/365), günün ilk oturumundan sonra tam ekran `CelebrationOverlay` (bugünün tiki yaylanarak basılır; seviye atlayınca da aynı overlay). Seri rengi `brand.secondary` (pirinç) — yeşil "doğru" anlamında, karıştırılmaz.
- **Seviye eğrisi artan:** 1→2 200 XP, sonra her seviye +100 (`xpToAdvance`). Eski doğrusal 500'lük sistem kalktı.
- **Toplam XP artık zamanla düşmüyor:** `cleanOldQuizHistory` 90 günden eski kayıtları silerken XP'lerini aynı transaction'da `gamification.archivedXp`'ye ekler; `getTotalXp` = arşiv + geçmiş. Eskiden silinen XP kayboluyor, seviye geriye gidiyordu.
- Serinin her 7. gününde 1 koruma kazanılır, en fazla 2. Seri ekranında slot olarak ve Ana Sayfa seri kartında gösterilir (0 iken gizli).
- **Tarih YEREL saate göre.** Eski kod `toISOString()` (UTC) kullanıyordu; Türkiye'de 00:00-03:00 arası açılışlar önceki güne yazılıyordu.

Haftalık özet (`WeeklySummaryScreen`, Ana Sayfa'dan) takvim haftası değil **bugün dâhil son 7 gün**: pazartesi açan kullanıcı boş özet görmesin. Aktif/donmuş gün şeridi, XP (geçen haftaya göre), quiz sayısı, ağırlıklı doğruluk, çalışılan/yeni kelime, tamamlanan ders ve en zayıf 3 kelime.

## Ücretsiz / Pro (monetizasyon)

29 Eylül'de eklendi. **20 Kasım 2026'da AÇILDI** (`MONETIZATION_ENABLED = true`): hocalar ve test edenler Ücretsiz ile Pro'yu karşılaştırabilsin diye. Mağaza bağlı değilken (`IS_TEST_STORE`) paywall fiyat ve satın alma **göstermez**, yalnızca aktivasyon kodu alanı gösterir (ödeme almayan satış ekranı Play politikasına aykırı olurdu; kod alanı değil). Pro bu sürümde yalnızca imzalı kodla açılır (aşağıda "Aktivasyon kodu"). Aşağıdaki paragraf açılmadan önceki durumu anlatıyor. **Önceden KAPALIYDI:** `src/config/features.ts` → `MONETIZATION_ENABLED = false`. Kapalıyken uygulama tamamen ücretsizdir: `hasFullAccess` herkes için true (sınır yok, seviye 4-5 / hata incelemesi / ayrıntılı istatistik / hata pratiği açık), paywall hiçbir yoldan açılmaz (`openPaywall` no-op), abonelik bölümü, abonelik koşulları belgesi, `AdSlot` ve can panelindeki Pro düğmesi görünmez. Canlar oyun kuralı olarak kalır (`isPremium`'a bakar, `hasFullAccess`'e değil). Gerekçe: fiyat gösterip ödeme almayan satış ekranı Play'in ödeme politikasına aykırı. Açma planı: `docs/store/payments-plan.md` (RevenueCat + Play Faturalandırma). **Özellik kilidi yazarken `hasFullAccess`, can için `isPremium` kullan.**

Kurallar saf olarak `utils/premium.ts`'te, durum `context/PremiumContext.tsx`'te (`usePremium()`), satın alma `services/purchaseService.ts`'te, günlük sayaçlar `services/usageService.ts`'te.

| | Ücretsiz | Pro |
|---|---|---|
| Ders oturumu (LessonQuiz: ders/seviye/tekrar/konu testi/ünite sınavı) | günde 5 (`FREE_DAILY_LESSONS`) | sınırsız |
| Can | 5, 4 saatte dolar | yok (`heartsMode: 'none'`, ∞ gösterilir) |
| Konuşma adımı | günde 5; bitince ders akışına girmez (`speakingEnabled`) | sınırsız |
| Seviye 4-5 | kilitli (`levelRequiresPremium`) | açık |
| Cevap/hata incelemesi (sonuç ekranı) | kilitli | açık |
| İstatistik | kelime sayıları + başarımlar | + quiz sayısı, doğruluk, son quizler, haftalık özet |
| Reklam | sonuç ekranlarında `AdSlot` | yok |

**Bilinçli olarak ÜCRETSİZ kalanlar:** pratik (can kazandıran tekrar — limit cezalandırmak için değil), bütün A1 içeriği, çevrimdışı çalışma, kategori quizleri, dilbilgisi kural ekranları. Çevrimdışı çalışma tüm uygulamanın temeli; onu Pro'ya taşımak özellik kaldırmak olurdu. "Yapay zekâ ile sohbet" paywall'dan 20 Kasım'da kaldırıldı: olmayan bir özelliği ücretli planda "Yakında" diye göstermek Play'in yanıltıcı beyan kuralına takılabilir. Yapılınca geri eklenir (sunucu + LLM anahtarı ister).

- **Sınır kapıları yalnızca oturum BAŞINDA değerlendirilir** (can kapısıyla aynı ilke): bitişte sayaç artar, kapı ortada kapanıp oturumu silmemeli. Paywall'dan Pro alınırsa açık kapı ekranı kendiliğinden açılır.
- **Paywall bir rota değil**, `PremiumProvider`'ın kökte çizdiği `Modal`: üç ayrı stack'ten aynı şekilde açılır (`openPaywall(reason)`), kapanınca kullanıcı yerinde kalır. `PaywallModal` context'i okumaz, satın alma fonksiyonları prop gelir — okusaydı require cycle oluşuyordu.
- **Ücretsiz deneme:** 7 gün (`TRIAL_DAYS`), kişi başına bir kez (`premium.trialUsed`, sıfırlamada korunur). Paywall butonu "7 gün ücretsiz başla", hemen üstünde "7 gün ücretsiz, sonra 4,99 € / ay…" — deneme sonrası ücret butona yakın görünmeli (mağaza kuralı). Test modunda deneme bitince hak düşer; mağazada ücretli plana döner.
- **Gerçek mağaza YOK — test modu:** `IS_TEST_STORE = true`; "Pro'ya geç" hakkı anında settings'e yazar, ödeme almaz ve paywall bunu açıkça yazar. Gerçek satın alma (RevenueCat / `expo-iap`) ve ağ reklamı (`react-native-google-mobile-ads`) native modül ister → **Expo Go'yu kapatır**. Bağlanınca yalnızca `purchaseService`'in içi ve `AdSlot`'un içi değişir. Fiyatlar EUR yer tutucu (`PLAN_PRICES_EUR`: 4,99 €/ay, 29,99 €/yıl; biçim dile göre `formatEuro`); gerçek, bölgeye göre yerelleştirilmiş fiyat mağazadan okunmalı. **Gerçek ödeme ve reklam kullanıcı kararıyla EN SONA bırakıldı.**
- **"Verileri Sıfırla" `premium.*` anahtarlarını silmez** (`clearAllData`): abonelik öğrenme verisi değil, satın alınmış hak.
- Render sırasında saat okunmaz (React Compiler kuralı): `PremiumContext` `checkedAt`'i okuma/yazma/paywall açılışında tazeler; `GamificationContext` bugünün anahtarını `refresh`'te.

## Aktivasyon kodu (hocalar ve test edenler, 20 Kasım 2026)

Sunucusuz, imzalı kod: `utils/license.ts` (saf doğrulama, testli), `services/licenseService.ts` (saklama), `PremiumContext` (Pro hesabı + link), `components/premium/LicenseCodeForm.tsx` (Ayarlar > Profil > Abonelik altında ve test mağazasında paywall'da).

- **Biçim:** `v1.<yük>.<imza>`, base64url. Yük UTF-8 JSON `{ n: ad, e: "YYYY-AA-GG" son gün (dahil), i: kimlik }`, Ed25519 imzalı (`tweetnacl`, saf JS; Expo Go'da çalışır). Uygulamada yalnızca **açık anahtar** var (`config/license.ts`): kod doğrulanır ama üretilemez.
- **Kod üretmek:** `node scripts/pro-codes.mjs "Ayşe Hoca" 2027-01-31` → kod + link (`fica://pro?k=…`). Özel anahtar repoda değil: `~/.srpski-signing/pro-license.seed` (ilk kez `--init`). **Kaybolursa** yeni anahtar üretilir, `config/license.ts` güncellenir ve eski kodlar yeni sürümde geçersiz olur — anahtarı yedekle.
- **Etkinleştirme:** linke dokunmak (uygulama açılır, onay uyarısı) ya da kodu Ayarlar'a yapıştırmak. Geçersiz kod çalışan eski kodun üstüne yazılmaz.
- **Pro hesabı:** `isPremium = MONETIZATION_ENABLED && (satın alınmış hak || geçerli kod)`. Son gün yerel tarih dizesiyle karşılaştırılır (o gün dahil); açık kalan uygulamada gece yarısı geçerse `checkedAt` tazelenince düşer.
- **Sınırlar:** kod iptal edilemez (süresi dolar), aynı kod birden çok cihazda çalışır. İkisi de sunucu ister (Supabase aşaması). Kod `premium.licenseToken`'da: "Verileri Sıfırla" silmez.
- **Klavye:** Ayarlar alt sayfaları `KeyboardAvoidingView` ile sarılı (`SettingsPage`); Android kenardan kenara düzende pencere klavyeyle küçülmediği için ad ve kod alanları klavyenin altında kalıyordu.

## Ödüllü reklam: "Reklam izle · +1 can" (20 Kasım 2026)

Can bitince `OutOfHeartsPanel`'de, yalnızca ücretsiz planda (`monetizationEnabled && !isPremium`). Kazanılınca ekran aynı quizi aynı parametrelerle baştan açar (`onHeartEarned` → `navigation.replace(route.name, route.params)`): oturum ortasında can bitince oturum zaten bitmiştir.

- **İki yol, tek düğme** (`services/rewardedAdService.ts`): AdMob'un native modülü derlenmişse (`TurboModuleRegistry.get('RNGoogleMobileAdsRewardedModule')`) gerçek ödüllü reklam; yoksa (Expo Go, yani iPhone'da ücretsiz test) kendi sayfamız `HouseAdModal`. Kütüphane yalnızca modül varken dinamik `import()` ile yüklenir: üstten import Expo Go'da modül değerlendirilirken çöker.
- **Kendi sayfamız:** `HOUSE_AD_SECONDS` (120 sn) geri sayım; bu sürede 15 sn'de bir dönen 8 örnek cümle (Latin + Kiril + çeviri), bekleme öğrenmeye dönsün diye. Süre dolmadan kapatılırsa can yok (AdMob'un ödüllü reklam sözleşmesiyle aynı). Saf kurallar `utils/houseAd.ts`, testli.
- **AdMob:** `react-native-google-mobile-ads` (native; dev build/APK ister, Expo Go'da yok). Ödüllü reklamın süresini biz seçemeyiz (5-30 sn); "2 dakikalık reklam" yalnızca kendi sayfamızda var. Kişiselleştirilmemiş reklam istenir. **Kimlikler şimdilik Google'ın herkese açık TEST kimlikleri** (`config/ads.ts`, `app.json` eklentisi): test reklamı gösterir, gelir getirmez.
- **Gizlilik politikası güncellendi** ("Reklamlar" bölümü, TR+EN): önceki metin "reklam kimliği toplanmaz" diyordu ve reklam eklenmeden önce güncelleneceğini söylüyordu.
- **Mağaza yayınından ÖNCE (engelleyici):** (1) AdMob hesabı, gerçek uygulama kimliği `app.json`'a, ödüllü birim kimliği `config/ads.ts`'e; (2) AEA/İngiltere için onay formu (UMP, kütüphanedeki `AdsConsent`) — AdMob orada sertifikalı onay yönetimi istiyor; (3) Play Console Veri Güvenliği formunda reklam kimliği ve "Reklam içerir" beyanı; (4) `AD_ID` izni eklenti tarafından manifeste eklenir, izin listesi buna göre güncellenir.

## Günlük Hatırlatma (bildirim)

`expo-notifications`, yalnızca **yerel** zamanlanmış bildirim (sunucu/push yok). Ayarlar'da açılır, 5 saat seçeneği var (09-22).

- Tek bir tekrarlayan bildirim DEĞİL: bugünün mesajı kişiye özel ("Bugün 5 kelime kaldı", "6 günlük serin bozulmasın") ve hedef bittiyse hiç çalmamalı; tekrarlayan bildirimin içeriği sabittir. Bunun yerine önümüzdeki 7 gün için tek seferlik bildirimler kurulur (`utils/reminder.ts` planlar) ve plan açılışta, her ilerleme değişiminde (`ReminderSync`, dataVersion) ve ayar değişiminde baştan kurulur. İleriki günlerin mesajı seriyi söylemez; o gün geldiğinde seri değişmiş olabilir.
- `rescheduleReminders` çağrıları **sıraya alınır**: flashcard'da her kaydırma bir tazeleme tetikliyor, iç içe iki "sil + kur" aynı hatırlatmayı iki kez kurardı.
- İzin, kullanıcı anahtarı açtığı an istenir; reddedilirse telefon ayarlarına yönlendirilir. Android 13+'ta izin penceresi ancak bir bildirim kanalı varken çıkıyor, `initNotifications` kanalı izinden önce kurar.
- "Verileri Sıfırla" ayarları sildiği için hatırlatma kapanır; zamanlanmış bildirimler de o anda iptal edilir.
- Native modül: app.json'a eklenti girdi, **prebuild gerekti**.

## Yasal ve Play Store

- **Metinler tek kaynakta:** `src/data/legalDocuments.json` (gizlilik, kullanım koşulları, abonelik koşulları, KVKK/GDPR aydınlatma; TR+EN). Uygulama `data/legal.ts` ile gösterir (`LegalDocumentModal`: Ayarlar > Gizlilik ve yasal, paywall altındaki bağlantılar); `node scripts/export-legal.js` aynı JSON'dan `docs/legal/*.html` üretir (Play Console gizlilik URL'si için yayımlanacak). Yer tutucular (`{{contactEmail}}`, fiyat, deneme süresi) koddan doldurulur — fiyat ya da deneme değişince metin kendiliğinden uyar, test bunu sabitler.
- **`src/config/legal.ts` yayından önce doldurulmalı** (veri sorumlusu adı, iletişim e-postası, gizlilik URL'si). Boşken uygulamada köşeli parantezli yer tutucu görünür — bilinçli.
- Metinler uygulamanın **bugünkü** davranışını anlatır: sunucu ve analiz yok, mikrofon yok; isteğe bağlı ödüllü reklam (AdMob + UMP onayı) ve Google Play aboneliği var. Davranış değişince metinler ve `docs/store/RELEASE.md` (Data safety cevapları, izinler, hesap silme, abonelik teklifleri) birlikte güncellenir. Metinler taslak; yayından önce hukukçuya okutulmalı.
- Erişim/taşıma hakkı: Ayarlar > "Verilerimi dışa aktar" (`exportAllData`, tüm tablolar JSON, Share). Silme: mevcut "Tüm verileri sıfırla". Hesap olmadığı için Play'in hesap silme şartı henüz uygulanmaz; Supabase gelince uygulama içi + web silme yolu şart.
- **İzinler:** `app.json` → `android.blockedPermissions` ile Expo'nun varsayılan `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW` izinleri kaldırıldı. `microphonePermission: false` tek başına RECORD_AUDIO'yu düşürmüyordu; gizlilik metniyle çelişirdi.

## İsim: Fića (20 Kasım 2026)

Uygulamanın adı **Srpski Jezik → Fića** (Yugoslavya'nın simgesi küçük Zastava 750'nin Sırpça takma adı; Boşnakça/Hırvatça "Fićo"). Mağaza başlığı "Fića: Sırpça Öğren" / "Fića: Learn Serbian". Pro'nun adı "Fića Pro".

- **Kimlikler:** paket `com.laroca.fica` (Android + iOS), şema `fica://` (aktivasyon linki `fica://pro?k=…`), Expo slug `fica`. Paket kimliği Play'e ilk yüklemeden sonra **değiştirilemez**; bu değişiklik ilk yüklemeden önce yapıldı. `srpskijezik://` ile üretilmiş eski test kodlarının linki artık açılmaz (kodun kendisi Ayarlar'a yapıştırılarak hâlâ çalışır).
- **Neden:** Yugoslavya'yı çağrıştıran, Türkçe/İngilizcede kolay söylenen, kısa ve maskota uygun bir ad. Elenenler: Pionir (Sırp çikolata markası), Yugo/Jugo (araba markası), Bratstvo (siyasi slogan).
- **Açık risk:** "Fića" Zastava'nın (iflas 2017, ardılı FCA Serbia) arabasının takma adı; resmî ürün adı Zastava 750. Yayından önce Sırbistan ve EUIPO marka sicilinde "Fića" araması yapılmalı.
- Repo adı (`srpski-jezik`) ve iç kod adları değişmedi.

## Gerçek satın alma: Google Play Faturalandırma (20 Kasım 2026)

Doğrudan Play Faturalandırma, `expo-iap` (v6, OpenIAP). RevenueCat ve sunucu yok. Kod `services/purchaseService.ts`, saf kurallar `utils/billing.ts` (testli).

- **Ürün (Play Console'da birebir böyle tanımlanır):** abonelik `fica_pro`; temel planlar `monthly` (P1M, otomatik yenilenir) ve `yearly` (P1Y); her iki temel plana teklif `trial7`: 7 gün ücretsiz, uygunluk "Yeni müşteri". Fiyat önerisi 4,99 € / ay, 29,99 € / yıl (Play diğer para birimlerini önerir; TRY'yi ayrıca gözden geçir).
- **Teklif seçimi** (`chooseOffer`): Play deneme teklifini yalnızca hakkı olan kullanıcıya döndürür; varsa o, yoksa temel plan. Fiyat metni yenilenen (ücretli) aşamadan. Uygulamadaki `TRIAL_DAYS`/`trialUsed` yalnızca test yolunda.
- **Hak:** her açılışta `getAvailablePurchases` → aktif `fica_pro` → Pro. Android bitiş tarihi vermiyor; hak `STORE_GRACE_MS` (3 gün) önbellekte durur, Play'e ulaşılamazsa (çevrimdışı) bu süre geçerli. Ayarlar'da tarih yerine "Google Play üzerinden yönetilir" + "Aboneliği yönet" (`deepLinkToSubscriptions`).
- **Onay (acknowledge):** satın alma dinleyicisinde ve her açılışta `finishTransaction({ isConsumable: false })`. Android 3 gün içinde onaylanmayan satın alımı iade eder; uygulama satın alma sırasında kapansa bile sonraki açılışta onaylanır.
- **İptal / bekleyen ödeme:** kullanıcı pencereyi kapatırsa uyarı yok (`PurchaseCancelledError`); nakit gibi bekleyen ödemede "onay bekliyor" (`PurchasePendingError`), hak tamamlanınca bir sonraki okumada açılır.
- **Expo Go:** `ExpoIap` modülü yok → `isStoreAvailable()` false → paywall yalnızca aktivasyon kodu (eski davranış). Kütüphane yalnızca modül varken dinamik import ile yüklenir.
- **Makbuz doğrulama yok** (sunucu yok): satın alım Play'in cihaza döndürdüğü listeye güvenir. Supabase gelince bir Edge Function ile `purchaseToken` Play Developer API'den doğrulanmalı.
- **Test:** ürünler ancak uygulama bir kanala (dahili/kapalı test) yüklendikten sonra görünür; emülatörde yükleme öncesi `fetchProducts` boş döner ve paywall "Planlar alınamadı" der. Lisans test kullanıcılarıyla (Play Console > Ayarlar > Lisans testi) satın alma ücretsizdir, abonelik dakikalar içinde yenilenir.


## Kademeli başarımlar (24 Kasım)

9 yol, 40 başarım (`utils/achievementTracks.ts`): quiz, bilinen kelime, en uzun seri, kusursuz quiz, kategori ustalığı, ders, XP, çalışılan gün, kelime defteri. Her yolda 3-5 aşama (Bronz, Gümüş, Altın, Elmas, Efsane); her aşama ayrı kimlikle `unlocked_achievement` tablosuna yazılır, şema değişmedi. İlk sürümün 6 kimliği yolların aşaması olarak korundu. Güncelleme sonrası ilk senkron sessiz (`achievements.tiers.backfilled`): eski kullanıcı geçmişten onlarca aşamayı birden kutlamasın. İstatistik ekranı yol başına tek satır (rozet, aşama noktaları, sıradakine ilerleme). Kayıt tutulmayan etkinlikler (mini oyunlar, hata defterinden düzeltme) henüz yol değil; kayıt eklenince yol olur.

Ekleme (24 Kasım, ikinci adım): 10. yol "Oyun" (mini oyun sayısı; `gameStatsService` sayaçları settings'te, quiz geçmişine yazılmaz) ve 5 gizli başarım (`HIDDEN`: gece kuşu 00-04, erkenci 05-07, hafta sonu cumartesi + ertesi pazar, Kiril tercihi, 10/10 oyun). Gizliler İstatistik'te "???" olarak durur, koşul söylenmez. Mini oyun bitince `completeActivity()` çağrılır: gün seriye sayılır ve başarımlar kontrol edilir.

## Bildirim kutusu (25 Kasım)

Ana Sayfa'daki zil, zilin hemen altında küçük bir balon açar (`components/home/InboxPopover.tsx`); sayfa değişmez, dışına dokununca kapanır. İlk sürüm alt sayfaydı, sahip balon istedi. Sahibin isteği: zil doğrudan bir ayara gitmesin, uygulamadaki her şeyin bildirimi tek kutuya düşsün, bugünün hatırlatıcıları da orada görünsün.

- **Yeni tablo yok:** kutu her açılışta mevcut veriden kurulur (`utils/inbox.buildInbox`, saf ve testli; `services/inboxService.getInbox`). Kalıcı olan tek şey `inbox.lastSeen` ayarı: okunmamış sayısı ve zildeki nokta buna göre.
- **İçerik:** bugünün hatırlatıcısı (bildirimi kuran `planReminders` ile aynı metin; saati gelmediyse "Bugün 20:00'da hatırlatacağım", geçtiyse "20:00'da gönderildi"), hedef tamam / seri bugün bekliyor (birbirini dışlar), tekrar bekleyen kelimeler, haftalık özet (pazar ve pazartesi), son 14 günde açılan başarımlar.
- Gün başına tarihlenen durum satırları (tekrar, seri, hedef, haftalık) her yeni gün bir kez okunmamış sayılır.
- Satıra basınca ilgili ekran açılır; en altta Hatırlatıcı ayarları satırı (kapalıysa "Hatırlatıcı kapalı" diye çağırır).
- Bilinçli olarak yok: gerçek push geçmişi (expo-notifications teslim edilen bildirimleri uygulama kapalıyken kaydetmez), sunucudan gelen duyurular (Supabase sonrası).
