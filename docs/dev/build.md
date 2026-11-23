# Build ve çalıştırma

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Build ve Çalıştırma

**Expo Go ARTIK ÇALIŞIR** (28 Eylül, Realm göçünden sonra). Projedeki tüm native modüller Expo Go'nun SDK 57 kabuğunda hazır geliyor, yani en hızlı yol:

```bash
npx expo start          # QR çıkar; telefondaki Expo Go ile okut
```

Bunun tek koşulu Metro'nun açık ve telefonun aynı Wi-Fi'da olması. **iPhone'a kurulum için pratikte tek bedava yol bu** — Apple Developer üyeliği ($99/yıl) ya da bir Mac gerektirmez.

Bilgisayardan bağımsız çalışan bir kurulum gerekiyorsa (Metro yok, uygulama tek başına açılıyor) development/release build hâlâ geçerli:

Gerekli ortam (bu makinede doğrulandı): Node 24, JDK 21 (`JAVA_HOME` = Android Studio'nun `jbr` dizini), Android SDK `~/AppData/Local/Android/Sdk`, `Pixel_7` AVD tanımlı.

```bash
npm install                                   # bağımlılıklar (kurulu)
npx expo prebuild --platform android          # app.json değiştiyse ŞART (aşağıdaki nota bak)
npx expo run:android --device Pixel_7         # derle + kur + Metro'yu başlat
```

- **Cihaz seçimi:** `--device` **AVD adını** ister (`Pixel_7`), adb serisini (`emulator-5554`) değil — serial verilirse `Could not find device with name` hatası alırsın. Emülatör önceden açık değilse Expo hangi cihazı istediğini interaktif sorar.
- **Emülatörü elle başlatmak:** `$ANDROID_HOME/emulator/emulator.exe -avd Pixel_7`, sonra `adb wait-for-device`.
- **Prebuild yıkıcıdır:** `android/` dizinini silip app.json'dan yeniden üretir. Native dosyalara elle dokunma — her prebuild'de kaybolur; native değişiklik gerekiyorsa config plugin yaz. Prebuild sonrası ilk derleme uzun sürer (Gradle cache boşalır).
- **app.json ↔ native drift:** Bu proje bir kez bu tuzağa düştü — app.json'daki splash rengi değişti ama prebuild tekrar çalıştırılmadığı için üretilmiş `colors.xml` eski değerde kaldı. app.json'a dokunduysan prebuild'i tekrar çalıştır.
- **Sadece JS değiştiyse** yeniden derlemeye gerek yok: `npx expo start --dev-client` yeter.
- **`CI=1` ile Metro başlatma:** CI modu dosya izlemeyi KAPATIR ("reloads are disabled") — değişiklikler pakete girmez, eski kod çalışmaya devam eder. Arka planda çalıştırırken de `CI` verme.
- **Play için imzalı AAB:** `cd android && ./gradlew bundleRelease`. İmzayı `plugins/withReleaseSigning.js` ekler; anahtar proje dışında (`~/.srpski-signing/upload.jks`, şifreler `~/.gradle/gradle.properties` → `SRPSKI_UPLOAD_*`). Yoksa derleme sessizce debug anahtarına düşer ve Play yüklemeyi reddeder. Her yüklemede `app.json` → `android.versionCode` +1. Ayrıntı: `docs/store/RELEASE.md`.
- **İkon/splash/mağaza görselleri elle çizilmez:** `node scripts/generate-brand-assets.js` (Edge headless) tek tasarımdan hepsini üretir.
- **Kurulu dev build'i açılışta `libreactnative.so` bulunamadı diye çöküyorsa** APK bozuktur; `npx expo run:android --device Pixel_7 --no-bundler` ile yeniden kur (29 Eylül'de böyle oldu, 32 sn sürdü).

## iPhone'a sideload (Mac olmadan)

`.github/workflows/ios-unsigned.yml` macOS runner'da imzasız bir `Fica-unsigned.ipa` üretir. Yalnızca elle tetiklenir: GitHub → Actions → "iOS unsigned IPA" → Run workflow (ya da `gh workflow run ios-unsigned.yml --ref <dal>`). Çıktı run sayfasında artifact olarak 14 gün durur.

- **Maliyet:** repo private; macOS dakikası bedava kotadan 10 kat düşer. İlk derleme 6,5 dk sürdü (22 Kasım), yani kota ~30 derlemeye yeter. Pod cache sonrakileri kısaltır.
- **Proje adı `Fia`:** prebuild "Fića"daki ć'yi atıyor; scheme ve `.app` adı `Fia`. Workflow adı prebuild çıktısından okur, sabit yazma. Ana ekranda görünen ad yine "Fića".
- **Kurulum:** Windows'ta Sideloadly (ya da AltStore) IPA'yı bedava Apple ID ile yeniden imzalar. İmza 7 gün geçerli; aynı anda en fazla 3 sideload uygulama. iOS 16+ için Ayarlar → Gizlilik ve Güvenlik → Geliştirici Modu açık olmalı.
- **Ne çalışmaz:** push entitlement (`aps-environment`) bedava hesapta yok; imzasız derleme entitlement gömmediği için sorun çıkarmaz, yerel bildirimler çalışır. `expo-iap` StoreKit satın alması çalışmaz; Pro aktivasyon koduyla açılır. AdMob test kimliğiyle test reklamı gösterir.
- Release derlemesi JS'i gömer: Metro ve aynı Wi-Fi gerekmez, Expo Go'dan farkı bu.
