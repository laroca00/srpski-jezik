# Srpski Jezik

Sıfırdan başlayan Türkçe ve İngilizce konuşanlar için A1 seviyesi Sırpça öğrenme uygulaması. React Native + Expo, tamamen çevrimdışı çalışır: içerik uygulamayla birlikte gelir, ilerleme cihazda SQLite'ta tutulur, sunucu yoktur.

## Özellikler

- **Müfredat:** 10 ünite, 63 ders, 300 kelime (15 kategori). Kilit durumu saklanmaz, ders sırasından türetilir.
- **Dilbilgisi modülleri:** Kiril alfabesi, şimdiki zaman çekimi, isim cinsiyeti, akuzatif, geçmiş zaman (perfekat), sıfat uyumu. Her biri kural ekranı ve 12 soruluk konu testiyle biter.
- **Alıştırma oturumu:** 17 soru tipi (çoktan seçmeli, yazma, dikte, cümle kurma, kelime bankası, dinle-diz, diyalog, okuma anlama…). Yanlış soru kuyruğun sonuna eklenir, oturum her soru doğru bilinince biter.
- **Aralıklı tekrar:** 1 · 2 · 4 · 7 · 14 · 30 günlük kutular, zorlanılan kelimeler için kısalan aralık, kişisel pratik.
- **Okuma:** durum diyalogları ve kısa hikâyeler, cümleye dokununca ses + çeviri.
- **Sözlük:** çekimli biçimle arama ("idem" → ići, "kafu" → kafa), işaret/alfabe duyarsız.
- **Latin / Kiril:** içerik yalnızca Latin tutulur, Kiril gösterim kayıpsız transliterasyonla türetilir.
- **Türkçe / İngilizce arayüz**, açık/koyu tema, seri + koruma, günlük hedef ve yerel hatırlatma bildirimleri.

## Teknoloji

| Alan | Seçim |
|---|---|
| Framework | Expo SDK 57 (React Native 0.86, React 19, New Architecture) |
| Dil | TypeScript, strict |
| Navigasyon | React Navigation v7 (Bottom Tabs + Native Stack) |
| Depolama | `expo-sqlite` (şema sürümü `PRAGMA user_version` ile) |
| Animasyon | Reanimated 4 + `react-native-worklets`, Gesture Handler |
| Ses | `expo-audio` (kayıt) + `expo-speech` (TTS yedeği) |
| Test | Jest (`jest-expo`) |

Global state kütüphanesi bilinçli olarak yok: kalıcı her şey SQLite'ta, ekranlar hook'larla (`useProgress`, `useSettings`…) okur. Aynı verinin ikinci bir kopyası senkronizasyon hatası kaynağı olurdu.

## Kurulum

Gereksinimler: Node 20+ (24 ile geliştiriliyor), npm.

```bash
npm install
npx expo start
```

Telefondaki **Expo Go** ile QR kodu okutmak yeterli (aynı Wi-Fi). Projedeki bütün native modüller Expo Go'da hazır geldiği için development build gerekmez.

### Android derlemesi

JDK 21 ve Android SDK gerekir.

```bash
npx expo prebuild --platform android   # app.json değiştiyse
npx expo run:android                    # emülatör / cihaz

cd android
./gradlew assembleRelease               # APK
./gradlew bundleRelease                 # Play için AAB
```

Release imzası `plugins/withReleaseSigning.js` ile eklenir; anahtar depo dışında durur (`~/.srpski-signing/upload.jks`, şifreler `~/.gradle/gradle.properties` içinde `SRPSKI_UPLOAD_*`). Anahtar yoksa derleme debug imzasına düşer.

`android/` prebuild çıktısıdır, elle düzenlenmez; native değişiklik config plugin olarak yazılır.

### Komutlar

```bash
npm test             # birim testleri
npm run type-check   # tsc --noEmit
npm run lint         # expo lint
```

## Proje yapısı

```
src/
  components/   common · layout · flashcard · quiz · reading · home
  screens/      route başına tek dosya
  navigation/   RootNavigator, sekme ve stack tanımları
  services/     SQLite erişimi ve domain servisleri (ilerleme, quiz, ses, bildirim…)
  hooks/        servislerin React tarafı
  context/      tema, ayarlar, ses, gamification, dil
  data/         salt okunur içerik (kelimeler, müfredat, dilbilgisi, okuma metinleri)
  utils/        saf kurallar (transliterasyon, cinsiyet, akuzatif, aralıklı tekrar, oturum motoru…)
  i18n/         tr / en sözlükleri
scripts/        ses üretimi, yasal metin dışa aktarma, marka görselleri
plugins/        Expo config plugin'leri
docs/           mağaza ve yasal belgeler
```

İçerik koddan ayrıdır: yeni kelime eklemek için `src/data/vocabularyData.json` yeterli. İçerik veritabanına kopyalanmaz, her açılışta bundle'dan okunur.

## Testler

Testler saf mantığa odaklanır: dilbilgisi verisi, kural türetmeleri ve soru üretimi. Cinsiyet, akuzatif, çekim ve sıfat testleri kuraldan türetilmeyen bağımsız doğruluk tablolarına karşı çalışır; kural ya da istisna listesi bozulursa test kırılır.

Veritabanı birim testlerde açılmaz: `test/mocks/expo-sqlite.js` bir test farkında olmadan veritabanına uzanırsa hata verir.

## Telaffuz sesleri

Ses varsayılan olarak cihazın TTS motorundan (`sr-RS`) gelir. Kayıtlı MP3 kullanmak için:

```bash
cp .env.example .env                      # GOOGLE_TTS_API_KEY
node scripts/generate-audio.js
node scripts/apply-audio-urls.js --base-url https://<bucket>/audio
```

İndirilen dosyalar cihazda önbelleğe alınır, 30 günden eskileri açılışta temizlenir.
