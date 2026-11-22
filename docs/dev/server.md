# Sunucu (Supabase) planı

Karar (22 Kasım 2026, sahip): **sunucu olmadan mağazaya çıkılmaz.** Kapalı test de sunuculu sürümle başlar. Tetikleyen sorun: can dolumu cihaz saatine bakıyor (`utils/hearts.ts`), saati ileri alan kullanıcı can kazanıyor; ücretsiz sürümdeki günlük ders hakkı (`FREE_DAILY_LESSONS`) ve seri de aynı açığa sahip.

İlk sürüm dört işi kapsar: canlar + güvenilir saat, Pro doğrulama, hesap + ilerleme senkronu, diğer kullanıcılarla karşılaştırma (#7).

## Ana kurallar

- **Ücretsiz kullanıcı için internet şart.** Ders başlatmak, can harcamak ve can almak sunucuya gider; bağlantı yoksa ders başlamaz ve ekran bunu söyler. Sözlük, dilbilgisi ekranları ve okuma (can harcamayanlar) çevrimdışı çalışmaya devam eder. Hangi ekranın neye ihtiyaç duyduğu uygulanırken netleşir.
- **Pro çevrimdışı çalışır.** Pro'nun canı sınırsız, günlük sınırı yok; sunucuya ihtiyacı yalnızca hakkın hâlâ geçerli olduğunu doğrulamak için. Doğrulanmış hak, bitiş tarihiyle cihazda önbelleğe alınır; çevrimdışı açılış bu tarihe kadar Pro sayılır, bağlantı gelince yenilenir. Önbellek süresi en fazla aboneliğin bitişi + kısa bir tolerans (ör. 3 gün), cihaz saatine değil son sunucu zamanına göre sayılır.
- **Saat yalnızca sunucudan.** Can dolumu, günlük hak ve seri günü sunucu zamanıyla (`now()`) hesaplanır; istemci zaman göndermez.
- **İçerik bundle'da kalır.** Kelime, müfredat, dilbilgisi sunucuya taşınmaz (mevcut kural). Sunucuda yalnızca kullanıcı verisi var.
- **Expo Go açık kalır.** `@supabase/supabase-js` saf JS; oturum deposu `expo-sqlite/kv-store`, ek olarak `react-native-url-polyfill`. Yeni native modül yok. Google ile giriş native modül ister, o yüzden ilk sürümde e-posta kodu (OTP).
- **Yerel SQLite kalıcı kopya olarak kalır.** Ekranlar hâlâ hook'larla SQLite'tan okur; sunucu senkronun hedefidir. Can ve günlük hak ise sunucunun kararıdır, yerelde yalnızca gösterim için önbelleklenir.

## Aşamalar

### 1. Temel: anonim hesap + canlar + günlük hak + seri

- İlk açılışta sessiz `signInAnonymously()`: kayıt ekranı yok, her kurulum bir kullanıcı kimliği alır.
- Tablolar: `hearts (user_id, hearts, anchor)`, `daily_usage (user_id, day, lessons, speaking)`, `streak (user_id, current, best, last_day)`. RLS: kullanıcı yalnızca kendi satırını okur, **hiçbir tabloya doğrudan yazamaz**; yazma yalnızca `security definer` RPC'lerle.
- RPC'ler: `get_hearts()`, `spend_heart()`, `start_lesson()` (günlük hakkı düşer, can 0 ise reddeder), `complete_practice()` (+1 can, kötüye kullanıma karşı günlük üst sınır ve en kısa süre), `record_activity()` (seri). Kural `utils/hearts.ts` ile aynı; sunucu tarafı SQL'de yeniden yazılır, doğruluk tablosu iki tarafta da test edilir.
- **Reklam ödülü:** istemci "reklamı izledim" diyemez. AdMob sunucu taraflı doğrulama (SSV) bir Edge Function'a geri çağrı yapar, imzayı doğrular, `user_id` (reklama `customData` olarak verilir) için +1 can yazar. Expo Go'daki kendi 2 dakikalık sayfamız (`HouseAdModal`) bu yüzden can veremez; yalnızca geliştirmede kalır ya da kaldırılır.
- Kişinin günü: seri ve günlük hak "gün"ü sunucu zamanı + kullanıcının profildeki saat dilimiyle hesaplar. Saat dilimi değişikliği de hile yolu; değişiklik günde bir kez kabul edilir.

### 2. Pro doğrulama

- **Play abonelikleri:** satın alma sonrası `purchaseToken` bir Edge Function'a gider; fonksiyon Play Developer API'den (`purchases.subscriptionsv2.get`) doğrular, `entitlements (user_id, source, expires_at)` yazar. İptal ve yenilemeler için Play Gerçek Zamanlı Geliştirici Bildirimleri (RTDN, Pub/Sub → Edge Function). Gereken: Google Cloud hizmet hesabı, Play Console'da yetkili.
- **Aktivasyon kodları:** imzalı kod (`scripts/pro-codes.mjs`) yine kullanılır, ama artık sunucuda kullanılır (`redeem_code` RPC): kod kimliği (`i`) bir kez bağlanır, cihaz/hesap sınırı ve iptal mümkün olur (bugün ikisi de yok, bkz. product.md).
- İstemci `isPremium` / `hasFullAccess`'i sunucunun `entitlements` cevabından (ve çevrimdışıyken onun önbelleğinden) okur.

### 3. Hesap + ilerleme senkronu

- Anonim hesap e-posta koduyla kalıcı hesaba bağlanır (`linkIdentity` / `updateUser`); aynı ilerleme kalır. İkinci telefonda aynı e-postayla giriş → sunucudaki ilerleme indirilir.
- Senkronlanan tablolar: ders tamamlama, kelime istatistikleri, beceri istatistikleri, quiz geçmişi, hata defteri, profil, ayarların bir kısmı. Çakışma kuralı tablo tablo yazılır: tamamlama kayıtları birleşim (geri alınmaz), sayaçlar en büyük değer / toplam, profil son yazan kazanır (`updated_at` sunucu zamanı).
- Play hesap silme şartı: hesap olan uygulama hem uygulama içinden hem webden hesap silmeyi sunmak zorunda. Uygulama içi "Hesabımı sil" + fica-legal'de bir silme sayfası/formu.

### 4. Karşılaştırma (#7)

- Haftalık XP ligi: `weekly_xp (user_id, week, xp)`, XP yalnızca sunucuda tamamlanan oturumlardan artar (istemci "XP'm 9999" diyemez).
- Görünen ad: profil adı, kısa ve filtreli; isteyen ligde görünmemeyi seçebilir. Ayrıntı bu aşamaya gelince yazılır.

## Yasal ve mağaza etkisi

- Gizlilik politikası ve Play Veri güvenliği formu değişir: kullanıcı kimliği, e-posta (hesap bağlanınca), öğrenme ilerlemesi, satın alma durumu artık sunucuya gidiyor. `docs/store/RELEASE.md` §3.6 bu aşamada yeniden yazılır.
- Sunucu bölgesi: AB (Frankfurt), KVKK/GDPR için.

## Sahibin yapacakları

1. supabase.com'da proje aç (bölge **Frankfurt / eu-central-1**), proje URL'sini ve **anon (public) anahtarı** ver. Service role anahtarını verme, repoya da girmez; Edge Function'lar onu Supabase'in kendi secret'larından okur.
2. Supabase CLI ile bağlanmak için erişim token'ı (`supabase login`) bu makinede yapılır; şema `supabase/migrations/` altında repoda tutulur.
3. 2. aşama için: Google Cloud'da hizmet hesabı + Play Console'da API erişimi (adımlar o aşamada yazılır).
4. 1. aşamadaki reklam ödülü için: AdMob hesabı ve ödüllü reklam biriminde SSV geri çağrı URL'si.
