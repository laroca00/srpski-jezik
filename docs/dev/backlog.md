# Gece işi kuyruğu (backlog)

> `content/night-2026-11-20` dalının paylaşılan durumu. Her tur ilk `- [x]` olmayan maddeyi alır; `- [~]` yarım kalmış demektir, not kalan işi söyler.

- [x] Dativ hâli (tekil) — teslim: `utils/dative.ts` (tekilde datif = lokativ, lokativin kuralı ve istisnaları paylaşılır), `data/dativeData.ts`, `dative` soru tipi (kişi + "Idem prema"), `DativeScreen`, ünite 17 (`u17_dat`, `u17_l1`), i18n tr+en, 337 isimlik bağımsız tablo + mutasyon kontrolü, grammar.md bölümü.
- [x] İstatistik halka grafiği (issue #6) — teslim: `utils/donut.ts` (dilim payı, toplamı 100 yüzde, yay geometrisi, küçük dilime en az açı; 12 test), `components/stats/WordDonut.tsx` (react-native-svg, kimlik tonları + nötr iz, dilim sayıları, lejant, ekran okuyucu özeti), İstatistik ekranında bilinen/öğreniliyor kutucuklarının yerine; design.md bölümü. Cihazda görülmedi.
- [x] Sözlüğü 500 yeni kelimeyle genişlet (482 → 982) — **500/500**. Teslim: `counting`, `timewords`, `connectors` (parti 1), `actions` (50 fiil) + `qualities` (50 sıfat) (parti 2), `schoolwork`, `wellbeing` (parti 3), `kitchen`, `clothing` (parti 4), `technology`, `journeys` (parti 5); ünite 18-27. Her isim cinsiyet + beş hâl tablosunda, her fiil çekim/ortaç tablosunda, her sıfat üç cins tablosunda; tekrar testi var.
- [x] Sözlükte yeni hâllerle çekimli arama — teslim: kod PR #12'den beri vardı (`inflectedForms` genitiv + instrumental, datif lokativ satırında); bu turda arama düzeyinde 4 test (knjige → Knjiga, ocem → Otac, polaska → Polazak, autoputem → Autoput, majci/četki → datif lokativ satırıyla, Otac'ın dört hâl satırı), mutasyon kontrolü, learning.md "Sözlük" güncellendi.
- [ ] Örnek cümleler: örnek cümlesi olmayan kelimelere (14-16. ünitelerdeki 120 isim ve 3. maddenin yeni kelimeleri) TR+EN çevirili, A1, yalnız öğretilmiş dilbilgisiyle cümle.
- [ ] Okuma metinleri: 12. üniteden itibaren yeni üniteler için diyalog/hikâye + reading_comprehension soruları (evidence alanıyla, TR+EN).
- [ ] Vokativ (hitap hâli): küçük modül — kural, istisnalar, soru tipi, selamlaşma/aile dersleriyle bağlantı.
- [ ] Gelecek zaman (futur I, "ću/ćeš…" + mastar ve "radiću" kaynaşık biçimi): kural, çekim testi, soru tipi, ünite.

## Tur notları

- **Tur 1 (20 Kasım, ~03:00-05:00):** Dal `origin/main`'den açıldı (PR #12 dosyaları var), PR #13 açıldı. Madde 1 (datif) ve madde 2 (halka grafik, `Closes #6`) bitti; madde 3'ün 1. partisi (100/500) bitti. Testler 948 → 978. Karışık quizde en yeni üç hâlin sırası karıştırıldı (datif aile quizinde hiç çıkmıyordu).
  - `CLAUDE.md` depoda yok (`.gitignore`'da), "Güncel durum" sayaç satırı güncellenemedi. Güncel sayılar: 582 kelime, 27 kategori, 19 ünite, 118 ders, 35 test dosyası, 978 test.
  - Sıradaki tur: madde 3, parti 2. Öneri: ~40 fiil (yeni kategori, ör. `actions`) + ~60 günlük isim. Dikkat: `conjugationData.test.ts` ve `pastTense.test.ts` fiilleri `category === 'verbs'` ile süzüyor; yeni kategorideki fiiller için bu süzgeç `hasConjugation`/`verb` etiketiyle genişletilmeli, yoksa yeni fiiller tabloya girmeden geçer. İsimler eklenince altı tablo (cinsiyet, akuzatif, lokativ, genitiv, instrumental, datif) "tablo isimlerin tamamını kapsar" testiyle zorunlu olarak güncellenir.
  - Madde 5 notu: 14-16. ünitelerin 120 isminin örnek cümlesi aslında var (JSON'da örneksiz kelime yok). Yeni partilerin kelimeleri de örnekle ekleniyor; madde 5 büyük ihtimalle yalnızca denetim olarak kalacak.
  - Sahibin bakması gereken: kruška/pečurka/košarka lokativ-datifi tabloda krušci/pečurci/košarci (iki biçim de geçer, kruški/pečurki günlük dilde daha yaygın). İstatistik grafiği ve datif ekranı cihazda görülmedi; PR'a açık/koyu ekran görüntüsü gerekiyor.
- **Tur 2 (20 Kasım):** Madde 3'ün 2-4. partileri bitti (100 → 400/500): `actions` (50 fiil), `qualities` (50 sıfat), `schoolwork`, `wellbeing`, `kitchen`, `clothing` (50'şer isim), ünite 20-25. Testler 1100 → 1301 (turun başında 978). Her parti ayrı commit, her biri yeşil itildi.
  - Güncel sayılar: 882 kelime, 33 kategori, 25 ünite, 161 ders, 35 test dosyası, 1301 test. `CLAUDE.md` hâlâ depoda yok (`.gitignore`'da), sayaç satırı güncellenemedi.
  - Sıradaki tur: madde 3, parti 5 (son 100 isim; öneri `technology` + `travel2`/`household`, ünite 26-27), sonra madde 4 (çekimli arama). Kalıp: veri betiği → altı tablo testine elle doğruluk satırı → testin gösterdiği uyuşmazlıkları gözden geçirip override yazmak (yalnızca tablo doğruysa).
  - Sahibin bakması gereken: sıfat eşleşmesine `size`/`taste`/`sound` türleri eklendi (quizService.adjectiveNounPool); yeni isim kategorileri hâl quizlerinde henüz sorulmuyor, yalnızca cinsiyet. Ünsüzle biten dişillerin instrumentali tabloda -i (ljubavi, radosti; ljubavlju da doğru).
