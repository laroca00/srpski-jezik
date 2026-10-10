/**
 * expo-sqlite'ın test sahtesi.
 *
 * Testler kalıcı depolamaya HİÇ dokunmaz — yalnızca saf mantığı (çeviri,
 * cinsiyet kuralı, çekim verisi, kilit türetme, soru üretimi) hedefliyorlar.
 * Ne var ki bu mantığın bulunduğu servisler modül seviyesinde `expo-sqlite`'ı
 * import ediyor; native modül Node altında yüklenemediği için import zincirinin
 * çökmemesi adına bu ince sahte kullanılıyor.
 *
 * Veritabanı davranışı test edilecekse bu sahte YETMEZ — o zaman entegrasyon
 * testi ve gerçek cihaz gerekir. Bu yüzden açma denemesi sessizce boş bir
 * nesne dönmek yerine GÜRÜLTÜLÜ şekilde hata veriyor: bir test farkında olmadan
 * veritabanına uzanırsa bunu görmek istiyoruz.
 */
function unsupported() {
  throw new Error('expo-sqlite testte açılamaz: bu test saf mantık dışına çıkıyor.');
}

module.exports = {
  openDatabaseAsync: unsupported,
  openDatabaseSync: unsupported,
  deserializeDatabaseAsync: unsupported,
  deserializeDatabaseSync: unsupported,
};
