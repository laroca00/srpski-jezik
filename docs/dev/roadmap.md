# Yol haritası

> 24 Kasım 2026'da yazıldı. Ufuklar: **Şimdi** (bu hafta), **Yayına kadar** (sunucu ve mağaza), **Sonra** (mevcut özelliklerin derinleşmesi + A2), **Uzak** (deneysel). Her madde: neden, neye bağlı, kabaca boyut (S küçük, M birkaç gün, L hafta+).
> Gece otomasyonunun kuyruğu `backlog.md`; buradan oraya madde taşınır. Kuyruk azalınca buradan doldurulur.

## Şimdi

| Madde | Neden | Bağımlılık | Boyut |
|---|---|---|---|
| 2000 kelime (726 yeni: 200 A1, 526 A2) | A1 sonrası için içerik yok; "A2 yakında" vaadi | gece kuyruğu, 09:00 dil denetimi | L (15 parti) |
| Padež sorularını sıkılaştırma | eleme ile geçiliyordu | — | M, `feat/quiz-case-rigor` |
| Yeni ikon (balon + Ć) | kilim elması beğenilmedi | #26 merge | S |
| Hibrit ses | kayıt yok; Sırpça sesi olmayan telefonda sessizlik | Azure TTS anahtarı (dosyalar için) | M |

## Sonraki güncellemeler planı (26 Kasım)

Sahibin isteği: gece otomasyonu için önümüzdeki haftaların planı. Sıra öncelik sırası; "gece" işaretliler kuyruğa alınabilir, "elle" işaretliler sahiple ya da cihazda yapılır.

| # | İş | Neden | Kim | Boyut |
|---|---|---|---|---|
| 0 | Soru kalitesi denetimi (backlog Ö0) ve kalite ilkeleri | Sahibin isteği: soruya boğmasın, her soru öğretsin; tuhaf eşleşme ve belirsiz şık temizlenmeli | gece | M |
| 0b | Ders içeriğini tamamlama (D1) ve anlama/işaretleme düzeltmesi (D2) | Sahibin geri bildirimi: ev odaları dersi 7-8 kelime; anlama sorusu cevabı söylüyor; şık işaretleme kötü | gece | L |
| 1 | Ölçme sınavları (backlog Ö1-Ö7): konu sınavı 20 soru, ünite sınavı 15 | Konu testleri 12 soruluk alıştırma; öğrenme ölçülmüyor | gece | L |
| 2 | 2300 kelime (backlog) | A2'ye geçecek kullanıcıya içerik | gece | L |
| 3 | Her yeni üniteye bir diyalog ve bir okuma metni (u44, u45 ve sonrası) | Yeni kelimeler bağlamda görülmüyor | gece | S/ünite |
| 4 | Haftalık kontrol sınavı: haftanın kelimelerinden 15 soru, bildirim kutusuna düşer | Seriyi ölçmeye bağlar | gece | S |
| 5 | Gölgeleme (shadowing) alıştırması: dinle, tekrar et, kendini değerlendir (konuşma tanıma yok, native modül yok) | Konuşma becerisi hiç çalışılmıyor | gece | M |
| 6 | Yönlendirmeli yazma: Sırpça form doldurma, kısa mesaj yazma (errands ile) | Üretim yalnızca tek kelime | gece | M |
| 7 | Kiril okuma turu: aynı metni Kiril'de okuma ve anlama soruları | Kiril yalnızca harf düzeyinde | gece | S |
| 8 | Sözlük ve arama performansı 2300 kelimede (ölçüm + gerekirse önbellek) | Liste büyüyor | gece | S |
| 9 | Erişilebilirlik turu: TalkBack ile her ekran, dinamik yazı boyutu | Mağaza ve kullanıcı | elle | S |
| 10 | Ses klipleri (Azure anahtarı gelince) | Telefonda Sırpça ses yoksa sessizlik | elle | M |
| 11 | Supabase faz 1-3 (hesap, canlar, senkron) ve Play iç test | Yayının ön koşulu | elle | L |
| 12 | Öğretmen modu: Pro kodlu öğretmenin sınıf kodu, öğrenci ilerlemesi | Aktivasyon kodlarının doğal devamı; sunucuya bağlı | elle | L |

## Yayına kadar

Sahibin kararı (22 Kasım): sunucu olmadan yayın yok. Ayrıntı `server.md`.

- **Supabase faz 1:** anonim hesap, canlar ve günlük sınır sunucuda, seri sunucuda. `feat/server-hearts` + `feat/accounts` rebase edilip PR'lanır. *Proje URL + anon anahtar bekleniyor.* L
- **Faz 2, Pro doğrulama:** Play satın alma token'ı Edge Function'da doğrulanır, RTDN ile iptal; aktivasyon kodları sunucuda (iptal + cihaz sınırı). M
- **Faz 3, senkron:** ilerleme, SRS kutuları, hata defteri; hesap silme. L
- **AdMob:** gerçek kimlikler, UMP onayı, sunucu tarafı ödül doğrulaması (SSV). M
- **Yasal:** `legal.ts` metinleri, hukuk okuması, Data safety formu, "Fića" marka araması. M (dış bağımlılık)
- **Cihaz turu:** cihazda hiç görülmemiş ekranlar: roleplay sonu, dinleme TTS zinciri, hata defteri, seviye testi, 34-36. üniteler, kelime halkası, TalkBack ile eşleştirme, yazılan hâl sorusu. S
- **Play iç test sürümü.** S
- **GitHub Actions faturası:** 24 Kasım'da CI "ödeme başarısız / harcama limiti" yüzünden başlamadı. Engelleyici CI çalışmadan merge riskli. S (sahip)

## Sonra: mevcut özelliklerin gelişimi

**Quiz ve ölçme**
- Hâl çerçeve bankası: her hâl ve tür için 10-15 tam cümle ("Posle posla idem kod ___ na kafu"). Öğrenci anlamdan hâl çıkarır. M, gece kuyruğuna uygun (dil denetimiyle)
- Karışık quiz'e eksik tipler: zamir, sayı, olumsuzluk, sıfat + isim öbekleri; seviye testine de. M
- Biçim düzeyinde zayıflık: SRS bugün kelimeyi tutuyor; "kuća'nın lokativini bilmiyor" ayrı ölçülmeli. Hata defteri + beceri paneli buna bağlanır, İlerleme'de "padež ustalığı" görünür. M (28 Kasım, Ö7: İlerleme'de "Konu ustalığı" ve "Zayıf konular" kartları, sınav yanlışları defterde konusuyla, zayıf beceriden alıştırma. Ölçü konu düzeyinde; "kuća'nın lokativi" gibi kelime × hâl düzeyi henüz yok, hata defteri soruyu tutuyor.)
- Karışıklık çiftleri hâl düzeyinde: lokativ ↔ datif (aynı biçim, farklı anlam) gibi. S
- Cevap ekranı yeniden tasarımı (sahiple, cihazda). M

**İçerik**
- `numeralWord` 100 üstü, fiyat kalıpları (kuyrukta). S
- Sözlükte kısa zamir araması ga / mu / joj (kuyrukta). S
- Diyaloglara dinleme anlama soruları (kuyrukta). S
- Roleplay'e XP ve beceri istatistiği. S
- Sıra sayıları için sıfat kuralı. S
- Tek biçim iki hâle uyuyorsa sözlükte ikisini de göstermek. S

**Ses** (hibrit sesten sonra)
- Kelime + örnek cümle klipleri iki sesle (kadın/erkek), cümle cümle hikâye klipleri. M
- Uyarlanan hız: dinleme başarısı düşükse varsayılan hız iner, ikinci dokunuş yavaş. S
- Dinleme sorularında yalnız klibi olan cümleler (cihaz sesi yoksa). S

**Başarımlar** (sahibin isteği, 24 Kasım: çok daha fazla başarım, aşama aşama)
- Yapıldı (#42): 9 yol, 40 kademeli başarım (Bronz → Efsane), İstatistik'te yol başına ilerleme.
- Kayıt tutulmayan etkinlikleri kaydedip yol yapmak: sayı oyunu, Č/Ć oyunu, hızlı eşleştirme rekoru, hata defterinden düzeltilen soru, dinlenen hikâye, rol yapma sahnesi. Her biri için küçük bir sayaç (settings ya da yeni tablo) + yol. M
- Gizli / sürpriz başarımlar: gece yarısı çalışmak, bir günde 3 farklı etkinlik, Kiril yazı tercihine geçmek, bir haftada her gün tam puan. Kataloğa "gizli" bayrağı: açılana kadar "???" görünür. S
- Konu başarımları: her dilbilgisi modülünün testini %100 bitirmek (akuzatif, lokativ… ayrı rozetler), A1 bitirme rozeti. S
- Aşama kutlaması: açılma ekranında aşama rengi ve "Gümüş'e yükseldin" dili; aynı yolda iki aşama birden açılırsa tek kutlama. S
- Başarım paylaşımı: rozet görselini paylaşma (görüntü üretimi native değil, view-shot gerekir: sahiple konuşulur). M
- Lig (#7) geldiğinde haftalık başarımlar (ilk 3, lig yükselme). Sunucuya bağlı. M

**Alışkanlık ve motivasyon**
- Haftalık lig (#7), sunucu faz 1'e bağlı. L
- Seri hatırlatıcısı daha akıllı: kullanıcının alıştığı saate göre. S
- Ana ekran widget'ı (günün kelimesi + seri). Native, Expo Go'yu kapatır: sahiple konuşulur. M

## Sonra: A2

Kelime iskeleti gece kuyruğunda. Dilbilgisi modülleri ayrı, sırayla:
1. **Fiil görünüşü (aspekt):** pisati/napisati; geçmişte ve gelecekte seçim. En önemli A2 konusu. L
2. **Önekli hareket fiilleri:** ući / izaći / prići / otići. M
3. **Sıfat karşılaştırması:** veći, najveći, -iji; düzensizler (dobar → bolji). M
4. **Emir kipi:** čitaj / čitajte, nemoj + mastar. M
5. **Koşul kipi:** bih / bi + geçmiş sıfat-fiil ("Hteo bih kafu"). M
6. **Çoğul genitif tam tablosu:** sayıların ötesinde (mnogo ljudi, puno knjiga). M
7. A2 okuma metinleri ve diyaloglar (her A2 ünitesine bir hikâye). M
8. A2 seviye testi kuşakları. S

## Uzak (deneysel)

- **AI sohbet:** öğrencinin bildiği kelime ve dilbilgisiyle sınırlı konuşma partneri. Sunucu + LLM anahtarı + maliyet sınırı. L
- **Konuşma tanıma:** `speak` sorusunu puanlamak. Native modül, Expo Go'yu kapatır. L
- **Öğretmen paneli:** aktivasyon kodunun devamı; sınıf, ödev, ilerleme. Sunucu faz 3'e bağlı. L
- **iOS mağaza yolu:** Apple geliştirici hesabı, TestFlight. M
- **Kiril el yazısı alıştırması:** harf çizme (gesture), A1 başında. M

## İlke

Yeni özellik eklemeden önce sor: öğrencinin gerçekten bildiğini ölçüyor mu, yoksa eleme ile mi geçiliyor? Padež işinden çıkan ders bu.
