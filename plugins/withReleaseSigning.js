/**
 * Release derlemesini Play'e yüklenebilir bir "upload key" ile imzalar.
 * Expo'nun ürettiği build.gradle release'i debug anahtarıyla imzalıyor; Play
 * bunu reddeder. android/ her prebuild'de silindiği için elle düzeltme
 * kaybolur — bu yüzden config plugin.
 *
 * Anahtar ve şifreler projede DEĞİL, kullanıcının ~/.gradle/gradle.properties
 * dosyasında durur (OneDrive'a/depoya girmesin):
 *   SRPSKI_UPLOAD_STORE_FILE=C:/Users/<ad>/.srpski-signing/upload.jks
 *   SRPSKI_UPLOAD_STORE_PASSWORD=...
 *   SRPSKI_UPLOAD_KEY_ALIAS=upload
 *   SRPSKI_UPLOAD_KEY_PASSWORD=...
 * Özellikler yoksa (başka bir makine, CI) debug anahtarına düşer: derleme
 * kırılmaz ama çıkan AAB Play'e yüklenemez — bilinçli.
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// withReleaseSigning';

const SIGNING_CONFIG = `
        release { ${MARKER}
            if (project.hasProperty('SRPSKI_UPLOAD_STORE_FILE')) {
                storeFile = file(SRPSKI_UPLOAD_STORE_FILE)
                storePassword = SRPSKI_UPLOAD_STORE_PASSWORD
                keyAlias = SRPSKI_UPLOAD_KEY_ALIAS
                keyPassword = SRPSKI_UPLOAD_KEY_PASSWORD
            }
        }`;

function applySigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  const withConfig = gradle.replace(
    /(signingConfigs\s*\{[\s\S]*?debug\s*\{[\s\S]*?\n\s*\})/,
    `$1${SIGNING_CONFIG}`,
  );
  // Yalnızca release buildType'ının içindeki satır değişir; debug'daki aynen kalır.
  // İki yazım da kabul edilir: Expo şablonu `signingConfig signingConfigs.debug`
  // yazar, expo-iap dosyayı Gradle 10 atama yazımına (`signingConfig = ...`) çevirir.
  const withBuildType = withConfig.replace(
    /(release\s*\{[^{}]*?)signingConfig\s*=?\s*signingConfigs\.debug/,
    "$1signingConfig = project.hasProperty('SRPSKI_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
  );

  if (withConfig === gradle || withBuildType === withConfig) {
    throw new Error('withReleaseSigning: build.gradle beklenen yapıda değil, plugin güncellenmeli.');
  }
  return withBuildType;
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = applySigning(cfg.modResults.contents);
    return cfg;
  });
};
