# Gece işi kuyruğu (backlog)

> `content/night-2026-11-20` dalının paylaşılan durumu. Her tur ilk `- [x]` olmayan maddeyi alır; `- [~]` yarım kalmış demektir, not kalan işi söyler.

- [x] Dativ hâli (tekil) — teslim: `utils/dative.ts` (tekilde datif = lokativ, lokativin kuralı ve istisnaları paylaşılır), `data/dativeData.ts`, `dative` soru tipi (kişi + "Idem prema"), `DativeScreen`, ünite 17 (`u17_dat`, `u17_l1`), i18n tr+en, 337 isimlik bağımsız tablo + mutasyon kontrolü, grammar.md bölümü.
- [x] İstatistik halka grafiği (issue #6) — teslim: `utils/donut.ts` (dilim payı, toplamı 100 yüzde, yay geometrisi, küçük dilime en az açı; 12 test), `components/stats/WordDonut.tsx` (react-native-svg, kimlik tonları + nötr iz, dilim sayıları, lejant, ekran okuyucu özeti), İstatistik ekranında bilinen/öğreniliyor kutucuklarının yerine; design.md bölümü. Cihazda görülmedi.
- [~] Sözlüğü 500 yeni kelimeyle genişlet (482 → ~980) — **100/500**. Parti 1 bitti: `counting` (40), `timewords` (30), `connectors` (30), ünite 18-19. Kalan: parti 2-5 (fiiller → conjugationData + geçmiş zaman; sıfatlar → adjectiveData; günlük isimler okul/iş/sağlık/alışveriş/mutfak/kıyafet/teknoloji/duygular → nounData + altı hâl tablosu). 100'erlik 5 parti, her parti kendi kategorisi ve dersleriyle (ünite 20+) ayrı commit. Tekrar yok (test var), TR+EN, yalnız Latin, sabit id.
- [ ] Sözlükte yeni hâllerle çekimli arama: `inflectedForms` genitiv, instrumental ve datif biçimlerini de üretsin ("knjige" → Knjiga, "ocem" → Otac). Testler + learning.md "Sözlük".
- [ ] Örnek cümleler: örnek cümlesi olmayan kelimelere (14-16. ünitelerdeki 120 isim ve 3. maddenin yeni kelimeleri) TR+EN çevirili, A1, yalnız öğretilmiş dilbilgisiyle cümle.
- [ ] Okuma metinleri: 12. üniteden itibaren yeni üniteler için diyalog/hikâye + reading_comprehension soruları (evidence alanıyla, TR+EN).
- [ ] Vokativ (hitap hâli): küçük modül — kural, istisnalar, soru tipi, selamlaşma/aile dersleriyle bağlantı.
- [ ] Gelecek zaman (futur I, "ću/ćeš…" + mastar ve "radiću" kaynaşık biçimi): kural, çekim testi, soru tipi, ünite.

## Tur notları

- **Tur 1 (20 Kasım, ~03:00):** Dal `origin/main`'den açıldı (PR #12 dosyaları var). Madde 1 bitti. Testler 948 → 964. Karışık quizde en yeni üç hâlin sırası karıştırıldı (datif aile quizinde hiç çıkmıyordu). Not: `CLAUDE.md` depoda yok (`.gitignore`'da), "Güncel durum" sayaç satırı güncellenemedi; sayılar burada: 482 kelime, 24 kategori (değişmedi), 17 ünite, 102 ders, 34 test dosyası, 964 test. Sahibin bakması gereken: kruška/pečurka/košarka lokativ-datifi tabloda krušci/pečurci/košarci (iki biçim de geçer, kruški/pečurki günlük dilde daha yaygın). Cihazda çalıştırılmadı.
