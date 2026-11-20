# Gece işi kuyruğu (backlog)

> `content/night-2026-11-20` dalının paylaşılan durumu. Her tur ilk `- [x]` olmayan maddeyi alır; `- [~]` yarım kalmış demektir, not kalan işi söyler.

- [x] Dativ hâli (tekil) — teslim: `utils/dative.ts` (tekilde datif = lokativ, lokativin kuralı ve istisnaları paylaşılır), `data/dativeData.ts`, `dative` soru tipi (kişi + "Idem prema"), `DativeScreen`, ünite 17 (`u17_dat`, `u17_l1`), i18n tr+en, 337 isimlik bağımsız tablo + mutasyon kontrolü, grammar.md bölümü.
- [x] İstatistik halka grafiği (issue #6) — teslim: `utils/donut.ts` (dilim payı, toplamı 100 yüzde, yay geometrisi, küçük dilime en az açı; 12 test), `components/stats/WordDonut.tsx` (react-native-svg, kimlik tonları + nötr iz, dilim sayıları, lejant, ekran okuyucu özeti), İstatistik ekranında bilinen/öğreniliyor kutucuklarının yerine; design.md bölümü. Cihazda görülmedi.
- [~] Sözlüğü 500 yeni kelimeyle genişlet (482 → ~980) — **400/500**. Parti 1 bitti: `counting` (40), `timewords` (30), `connectors` (30), ünite 18-19. Parti 2 bitti: `actions` (50 fiil → conjugationData + ortaç), `qualities` (50 sıfat → adjectiveData), ünite 20-21. Parti 3 bitti: `schoolwork` (50 isim), `wellbeing` (50 isim), ünite 22-23, altı hâl tablosu. Parti 4 bitti: `kitchen` (50), `clothing` (50, kıyafet + alışveriş), ünite 24-25. Kalan: parti 5 (100 isim: teknoloji, ulaşım/seyahat, ev/günlük eşya, şehir/doğa eksikleri; isteğe bağlı birkaç zarf) → nounData + altı hâl tablosu, ünite 26-27. Yeni isim kategorisini `accusative.test.ts`'teki kapsam testine ve `LESSON_GENDER_CATEGORIES`'e eklemeyi unutma. Tekrar yok (test var), TR+EN, yalnız Latin, sabit id.
- [ ] Sözlükte yeni hâllerle çekimli arama: `inflectedForms` genitiv, instrumental ve datif biçimlerini de üretsin ("knjige" → Knjiga, "ocem" → Otac). Testler + learning.md "Sözlük".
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
