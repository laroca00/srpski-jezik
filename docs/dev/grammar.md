# Dilbilgisi modülleri

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Kiril Desteği (iki alfabe)

Sırpça dijgrafik bir dildir: Latin (abeceda) ve Kiril (azbuka) yazımlarının ikisi de resmîdir ve **birebir, kayıpsız** eşleşir.

**Tek kaynak kuralı:** Kelime verisi yalnızca **Latin** yazımı tutar. `vocabularyData.json`'a Kiril alanı EKLENMEZ — Kiril gösterimi `utils/transliterate.ts` ile anında türetilir. Böylece yeni kelime eklemek Kiril tarafında iş çıkarmaz ve iki alanın birbirinden kayması imkânsızdır.

- `utils/transliterate.ts` — 30 harflik çift tablosu (tek doğruluk kaynağı) + `toCyrillic`/`toLatin`. Digraf'lar (Dž/Lj/Nj → Џ/Љ/Њ) tek harftir ve çeviri kuralları **uzunluğa göre azalan** sırada uygulanır, yoksa "nj" yanlışlıkla "нј" olur. Tamamı büyük yazım (DŽEM → ЏЕМ) ayrıca eşlenir; alfabe dışı karakterler (boşluk, "?", rakam) korunur.
- `DIGRAPH_EXCEPTIONS` — "nadživeti" (над-живети), "injekcija" (ин-јекција) gibi dž/lj/nj'nin digraf OLMADIĞI kelimeler. Kural tabanlı çözülemez, kelime kelime bilinir. Mevcut 130 kelimede böyle bir kelime yok; liste büyürse buraya eklenmeli.
- `data/alphabetData.ts` — öğretim içeriği (Türkçe okunuş ipucu, tuzak notu, örnek kelime). Kiril karşılıklarını tekrar yazmaz, çift tablosundan çeker. Harfler Türkçe konuşana göre 3 gruba ayrılır: **same** (7 harf, bedava), **false_friend** (8 harf — В=v, С=s, Р=r, Н=n, У=u, Х=h, И=i, З=z; hataların çoğu buradan), **new** (15 harf).
- `ScriptPreference` = `latin` | `cyrillic` | `both`, settings tablosunda `script.preference` anahtarıyla. Varsayılan **latin**: A1 öğrencisi uygulamayı ilk açtığında okuyamadığı bir alfabeyle karşılaşmamalı. Tercih onboarding'in son adımında **mutlaka sorulur** (atlanacak zorunlu soru olmadığı için "Atla" butonu yok). Onboarding `SettingsProvider`'ın dışında render edildiği için seçim yerel state'te tutulur ve `onboardingService.completeOnboarding` ile, provider mount edilmeden önce yazılır; aksi hâlde provider ilk okumada varsayılanı görürdü.
- `useScriptPreference()` ayrı bir provider açmaz, **SettingsContext üzerine** kuruludur — tercih değişince Sırpça metin gösteren tüm ekranların yeniden render olması gerekiyor, context bunu zaten sağlıyor.
- `<SerbianText>` — Sırpça metin gösteren ortak bileşen. **Sadece gösterim katmanıdır:** cevap karşılaştırma, arama ve eşleştirme her zaman Latin kaynak değeriyle yapılır, aksi halde Kiril moduna geçen kullanıcının doğru cevapları yanlış sayılır.
- `script_match` quiz tipi — soru kökü Kiril, şıklar Latin. Kullanıcının tercihinden **bağımsız olarak** sabittir (Kiril modunda şıkları da Kiril göstermek soruyu anlamsızlaştırır) ve yalnızca tercih `latin` DEĞİLKEN üretilir; Latin kullanıcıya hiç görmediği bir alfabeyi sormak cezalandırma olur. `QuizScreen` tercih yüklenene kadar bekler, çünkü `useQuiz` soruları ilk render'da bir kere üretir.

## Fiil Çekimi (şimdiki zaman)

25 A1 fiilinin altı kişilik prezent çekimi — 150 biçim, `data/conjugationData.ts` (20 Kasım 2026: 90 fiil, 540 biçim; 50'si `actions` kategorisinde, 20'si düzensiz ya da gövde değiştiren: pomagati → pomažem, prodavati → prodajem, zvati → zovem, poslati → pošaljem…). Ölçek büyüdü ama karar değişmedi: 90 fiilin 26'sı kurala uymadığı için çekim yine elle yazılır.

**Neden Kiril'deki gibi kuraldan türetilmiyor:** 25 fiilin 8'i düzensiz ya da gövde değiştiriyor (`Biti→sam`, `Ići→idem`, `Moći→mogu`, `Jesti→jedem`, `Piti→pijem`, `Doći→dođem`, `Pisati→pišem`, `Kupovati→kupujem`). 17 fiil için kural yazıp 8 istisnayı elle girmek, 150 biçimi doğrudan yazmaktan ne daha kısa ne daha güvenli olurdu. Türetme Kiril'de 130 kelimeyi kurtardığı için değerliydi; bu ölçekte sadece hata yüzeyi açıyor. **Kural mı yazılacak elle mi girilecek, ölçeğe bakılarak karar verilir.**

- Veri veritabanına YAZILMAZ, bundle'dan `wordId` ile okunur (`getConjugation`). Bu tercih Realm döneminde bir seed tuzağından doğdu (seed koleksiyon boş değilse erken dönüyordu, yani JSON'a eklenen yeni alan mevcut kurulumlara hiç ulaşmıyordu); SQLite'a geçişte aynı kural **tüm** bundled içeriğe uygulandı (bkz. Veri Kalıcılığı) ve tuzak kökten kalktı.
- `ConjugationScreen` fiilleri **sınıfa göre** gruplar (-am / -im / -em / düzensiz), düzensiz ve gövde değiştirenleri ayrıca rozetler. Sınıf öğretim kalıbını, rozet "neyi ezberlemem gerek" sorusunu yanıtlar.
- `script_match` gibi `conjugation` de yeni bir quiz tipidir. **Dikkat dağıtıcılar aynı fiilin başka kişileridir**, başka fiillerden değil — öğrencinin zorlandığı yer kişi ekleri (-m/-š/-mo/-te), hangi fiil olduğu değil.
- Yalnızca kelime havuzunda çekimi olan fiil varsa üretilir (`includeConjugation`); çekimi olmayan kelimeye denk gelirse builder null döner ve `multiple_choice` yedeğine düşülür.
- Flashcard'ın arka yüzü fiilse çekim özeti gösterir (ja/ti/on) — ayrı ekrana gitmeden temas anında öğretir.

**Frekans:** eski "frekans notu" (çekim 12 soruda en fazla 1 kez) artık geçerli değil. 29 Eylül'de soru dağılımı yeniden yazıldı, bkz. Soru Dağılımı.

## İsim Cinsiyeti (rod)

Sırpçada isim cinsiyeti büyük ölçüde son harften okunur: ünsüz → eril, -a → dişil, -o/-e → nötr.

**Türetme yeniden kazandı:** 165 ismin **153'ü kuralla** doğru çözülüyor, yalnızca **12'si** istisna olarak yazılı (20 Kasım 2026: 638 ismin 620'si kuralla, 18 istisna — son eklenenler reč, bolest, ljubav, radost, leđa) (ilk 67 isimde 61/6; 8-10. ünitelerin 61 isminde 55/6; durum kategorilerinin 37 isminde 37/0). Fiil çekiminde tersi geçerliydi (8/25 düzensiz olduğu için elle yazıldı) — ölçüt her seferinde aynı: *kural kaç kelimeyi kurtarıyor.*

- `utils/gender.ts` saf kuralı, `data/nounData.ts` hangi kelimelerin isim olduğunu ve istisnaları tutar.
- **İstisnalar wordId ile anahtarlanır, kelime metniyle DEĞİL:** veride "Sto" iki kez geçiyor — `objects_006` masa (eril isim), `numbers_013` yüz (sayı, isim bile değil). Metne göre anahtarlansaydı sayıya masanın cinsiyeti uygulanırdı.
- Kelime verisinde sözcük türü alanı yok. İsimler `food` + `objects` kategorilerinin tamamı ve `numbers` içinden elle seçilmiş 12 gerçek isimdir; sayılar (jedan, dva) ve zarflar (danas, sutra) dışarıda — onlara cinsiyet sormak yanlış olurdu.
- 6 istisna: `So` (-o ama dişil), `Auto`/`Sto` (-o ama eril), `Vrata` (-a ama nötr çoğul), `Naočare` (-e ama dişil çoğul), `Ponoć` (ünsüz ama dişil). İkisi **pluralia tantum** — tekili yok, ayrıca işaretlenir.
- Renkler tek yerde: `GenderBadge.genderColor`. Marka yeşili (brand) kasıtlı kullanılmadı — o renk "doğru/ilerleme" anlamı taşıyor, cinsiyet ayrımına karışmamalı.
- `gender` quiz tipinde şıklar her zaman üç rod'un tamamı; dikkat dağıtıcı seçmeye gerek yok. Yanlış cevapta kural mı istisna mı olduğu açıklanır — istisna kelimede açıklamasız doğru cevap hiçbir şey öğretmez.

## Akuzatif (nesne hâli)

"Pijem kafu": geçişli fiilin nesnesi. `utils/accusative.ts` saf kuralı, cinsiyet `nounData`'dan gelir (tekrar yazılmaz).

**Kural ezici farkla kazandı:** A1 tekilde biçim değiştiren TEK grup -a ile biten dişil isimler (kafa → kafu). Cansız eril, nötr, -a ile bitmeyen dişil (so, ponoć) ve çoğul-only isimler (vrata, naočare) değişmez. Yiyecek + eşyadaki 55 ismin hiçbiri istisna listesi gerektirmedi. **Aile kelimeleriyle (8. ünite) canlı eril isimler geldi:** canlılık `nounData.ANIMATE_IDS`'te (brat → brata, sin → sina, prijatelj → prijatelja); -a ile biten eril isim dişil gibi -u alır (deda → dedu, kural); kuralın çözemediği iki biçim veride yazılı (`ACCUSATIVE_OVERRIDES`: otac → oca kayan a, roditelji → roditelje eril çoğul). **Kelime sayfası her ismin akuzatifini gösterir** — bu yüzden canlılık bilgisi olmadan aile isimleri eklenseydi sayfada "Otac → otac" yazacaktı; `toAccusative`'e her zaman `getNounGender`'ın tam sonucu verilir.

- **Asıl tuzak "vrata":** -a ile bitiyor ama nötr çoğul, *vratu olmaz. Test bunu hem bağımsız tabloyla hem örnek cümleyle ("Zatvori vrata") sabitler, dikkat dağıtıcılarda da -u biçimi bulunur.
- `accusative` quiz tipi ismin türüne göre fiille sorulur (`quizService.accusativeKind`): yiyecek/eşya/kıyafet → Imam/Vidim/Tražim/Kupujem; aile → Imam/Vidim/Tražim ("Kupujem brata" saçma); yerler → yalnızca Tražim. **Zaman isimleri ve vücut bölümleri sorulmaz:** "Imam ponoć", "Kupujem glavu" anlamsız.
- Dikkat dağıtıcılar aynı ismin başka ekleridir (-u/yalın/-a/-e/-i). 2 harflik gövdeler (so → su, sa) gerçek ama alakasız kelimeler ürettiği için elenir; bu yüzden "So" quizde sorulmaz, yalnızca ekranda anlatılır.
- Cevaptan sonra `explanationTr` kuralı gösterir; değişmeyen isimde açıklamasız doğru cevap bir şey öğretmez (cinsiyet modülündeki ilkeyle aynı).
- `QuestionConjugation` bileşenini paylaşır (üçüncü kullanıcısı): yapı aynı, yönerge parametreli.

## Lokativ (bulunma hâli)

"Živim u Beogradu", "Pekar radi u pekari": Gde? sorusunun cevabı ve "o + isim". `utils/locative.ts` saf kuralı, cinsiyet `nounData`'dan; müfredatta `u11_loc`, ekran `LocativeScreen`.

- **Kural kazandı: 218 ismin 195'i.** Eril/nötr → -u; -a ile biten dişil (ve deda) → -i, gövde k/g/h ise ses değişir (banka → banci, knjiga → knjizi); ünsüzle biten dişil → -i; çoğul-only → -ima / -ama; -ac'ta kayan a düşer (novac → novcu).
- **23 biçim veride** (`nounData.LOCATIVE_OVERRIDES`): -ak'taki kayan a (petak → petku ama oblak → oblaku, kuralla ayrılamaz), dete → detetu, sto → stolu, posao → poslu, değişime girmeyen baka → baki, ćerka → ćerki. Test gereksiz override'ı yakalar.
- **u / na kuralla çözülmez:** `data/locativeData.ts` → `NA_PLACE_IDS` (na pijaci, na fakultetu, na stanici…); listede olmayan her yer "u". Aynı dosyada `WORKPLACES` (meslek → iş yeri).
- `locative` quiz tipi `QuestionConjugation` desenini paylaşır. Yer isimleri edatıyla ("Ja sam u ___", iş yerinde "Pekar radi u ___"), öteki isimler "Pričamo o ___" ile sorulur; zaman, vücut, hava isimleri sorulmaz. **Karışık quizde yalnızca yer isimleri** lokativ alır ("o" kalıbı her isme uyduğu için öteki tipleri boğardı); konu testi (12 soru, en az 8'i yer) ikisini de sorar. Şıklarda asıl tuzaklar: *banki (ses değişimi yok), školu (akuzatif), yalın hâl.
- İki kelimelik isim ("Glavno jelo") sorulmaz: sıfat da çekilir.
- Kelime sayfası lokativi edatıyla gösterir; sözlük "banci" → Banka, "stolu" → Sto bulur.

## Sıfat Uyumu

"nov telefon / nova knjiga / novo jaje": sıfat ismin cinsiyetine uyar. Kural `utils/adjective.ts`'te, hangi kelimenin sıfat olduğu, isim eşleşme türü ve istisnalar `data/adjectiveData.ts`'te. Müfredatta 9. ünitede `u9_adj` (sıfat derslerinden önce); kural ekranı `AdjectiveScreen`, konu testi 12 soru (en az 2 düzensiz sıfat).

- **Kural yine kazandı: 23 sıfatın 20'si** (20 Kasım'da 73'ün 64'ü — `qualities` kategorisi; yeni istisnalar aynı iki ses olayı: -eo/-ao → -l- (debeo, kiseo, svetao) ve kayan a düşünce benzeşme (nizak → niska, uzak → uska, sladak → slatka)). Eril = sözlük biçimi, dişil -a, nötr -o. Kuralın içinde iki ses olayı: **kayan a** (iki heceli -an/-ar/-ak: dobar → dobra, srećan → srećna; tek heceli star/lak düşmez) ve **palatalden sonra nötr -e** (loš → loše). Veride yazılı 3 istisna: topao → topla, težak → teška (ž, k'den önce š olur), beo → bela.
- **Soru ismin GERÇEK cinsiyetini kullanır** (`getNounGender`), sonunu değil: "umoran deda", "nov auto", "lepa jesen" — test, -a ile biten her ismi dişil sayan mutasyonu yakalar.
- **Sıfat anlamlı isimle eşleşir** (`AdjectiveNounKind`): duygu → aile, sıcaklık → içecek/yemek, hız → taşıt/alet, renk/ağırlık → eşya/kıyafet, genel → eşya/kıyafet/yer. "Srećan sto" çıkmaz. Çoğul isimler (`isPluralNoun`: cipele, roditelji + çoğul-only'ler) hiç eşleşmez — tekil uyum onlara uymaz.
- Ders akışında sıfat dersleri (u9_l4-l6) dilbilgisi aşaması olarak sıfat sorusu alır. Durumlardaki sıfat/zarflar (bolestan, skupo, ukusno) modüle alınmadı: 7. ünite sıfat dersinden önce.
- Sözlükte "crvena" → Crven (dişil biçim); kelime sayfasında üç biçim + istisna notu.

### Çoğulda sıfat (23 Kasım, 36. ünite "Novi Stolovi")

- **Kural, istisnasız:** `agreeAdjectivePlural` — yalın çoğul eril -i, dişil -e, nötr -a; akuzatif çoğulda yalnızca eril -e (stare filmove); datif / lokativ / instrumental üç cinste -im (velikim gradovima). **Gövde dişil tekilin -a'sız hâli:** kayan a ve -ao/-eo → -l- orada zaten çözülmüş (dobra → dobri, topla → topli, teška → teški), bu yüzden 9 tekil istisnası çoğulda ek veri istemedi. Bağımsız tablo 73 sıfatın eril çoğulu + 14 sıfatın beş biçimi.
- **Tuzak: palatalden sonra nötr TEKİL -e (loše, sveže) ama nötr ÇOĞUL hep -a** (loša, sveža jaja). Sıfatta k / g / h değişmez (jaki, dugi, tihi; isimdeki učenici gibi değil). İkisi de mutasyonla sınandı; ayrıca gövdeyi sözlük biçiminden almak (*dobari), eril akuzatifi atlamak, -ima yazmak — beşi de testi kırıyor.
- **Soru elle seçilmiş 25 çiftle** (`ADJECTIVE_PLURAL_ITEMS`: sıfat + isim + kalıp + hâl; 10 yalın, 8 akuzatif, 7 -im). Rastgele eşleştirme yerine elle: "prljave tanjire", "vrednim učenicima" gibi doğal öbekler; kalıplar 34-35. ünitedekilerle aynı fiil ve edatlar. Soru tipi `adjective` (aynı bileşen), konu testi 5 yalın + 4 akuzatif + 3 -im, her zaman bir sveža jaja. Eril akuzatif sorusu veriden garanti (dişil/nötr akuzatif çifti 3 < 4, test sabitler; ayrı aşama gereksizdi, mutasyonda sağ kaldığı için kaldırıldı).
- **Şıklar:** yalında üç cins + tekil (nov), akuzatifte yalın biçimler (*stari filmove), -im'de ismin ekini sıfata taşımak (*velikima gradovima), yalın ve akuzatif.
- **Toplu ve ikil çoğullar sorulmaz:** deca / braća dişil tekil uyum alır (mala deca, Vidim malu decu, Imam dobru braću), oči / uši dişil çoğul (plave oči). Ekranda elle yazılmış dört cümle (`COLLECTIVE_ADJECTIVE_SENTENCES`); tekil akuzatif sıfat kuralı modülde olmadığı için kuraldan kurulmadı.
- Seviye testine girmedi (u33-u36 dışarıda).

## Geçmiş Zaman (perfekat)

Geçmiş zaman = **biti**'nin klitik biçimi (sam/si/je/smo/ste/su) + **radni pridev** (ortaç).

**Ortaç özneye uyar, kişiye değil.** "Ja sam radio" (erkek) / "Ja sam radila" (kadın) — aynı kişi, farklı biçim. İsim cinsiyeti modülü bu yüzden bunun önkoşuluydu; yol haritasında "cinsiyetin açtığı kapı" diye işaretlenen şey buydu.

**Kural yine kazandı.** 25 fiilin **21'i** mastardan türetiliyor (sondaki `-ti` atılır, `o/la/lo/li/le/la` eklenir), yalnızca **4'ü** elle yazılı. Şimdiki zamanda tersi geçerliydi (8/25 düzensiz olduğu için hepsi elle yazılmıştı) — ölçüt her seferinde aynı: *kural kaç kelimeyi kurtarıyor.*

İstisnalar: `Ići→išao`, `Doći→došao`, `Moći→mogao` (üçü de `-ći` ile biter, kural hiç uygulanamaz) ve `Jesti→jeo`. **20 Kasım:** 50 yeni fiille (`actions`) 90 fiilin 81'i kuraldan; yeni istisnaların dördü de -ći (`Naći→našao`, `Ući→ušao`, `Izaći→izašao`, `Otići→otišao`). prati → prao, zvati → zvao, početi → počeo, poslati → poslao şimdiki zamanda düzensiz ama ortaçta kurala uyar — şimdiki zamanla geçmiş zamanın düzensizliği ayrı şeyler. **26 Kasım (directions):** altı yeni istisna wordId ile: dördü yine -ći (`preći→prešao`, `proći→prošao`, `sići→sišao`, `stići→stigao`; stići'de gövde -g-, *stišao değil), ikisi -sti (`presesti→preseo`, `odvesti→odveo`; kural *presesto / *odvesto verirdi). Toplam 15. **26 Kasım (routine):** `leći→legao` (gövde -g-, reći → rekao gibi; kural uygulanamaz). Toplam 16. Aynı partide şimdiki zamanda -ati ile bitip -em / -im alan üç fiil (brijati → brijem, trajati → traje, zaspati → zaspim) ortaçta kurala uyar (brijao, trajao, zaspao): yine "iki zamanın düzensizliği ayrı şeyler".

**`Jesti` neden ayrıca tehlikeli:** kural ona uygulanabiliyor ama **"jeso" gibi makul ama yanlış** bir sonuç üretiyor. Diğer üçü gürültülü şekilde başarısız olur (kural uygulanamaz), bu sessizce yanlış öğretir. Bu yüzden `getParticiple` istisna listesini HER ZAMAN kuraldan önce kontrol eder ve test bunu ayrıca sabitler.

Yardımcı fiil ayrıca tanımlanmaz — `conjugationData`'daki `Biti` çekiminden okunur, tek doğruluk kaynağı orası (test bunu da doğruluyor).

**Quiz sorusu yalnızca 3. kişiyle sorulur** (on/ona/ono, oni/one/ona). "ja sam ___" / "vi ste ___" sorularında konuşanın cinsiyeti bilinmediği için radio da radila da doğrudur, tek doğru cevap yoktur. Soru tipi aylarca hiç üretilmediği için (bkz. Şu Anki Durum) bu belirsizlik 29 Eylül'de cihazda ilk açılışta görüldü. 3. kişi satırları altı biçimin tamamını kapsıyor. **Dönüşlü fiiller (Videti se, Igrati se...) sorulmaz:** ortaç "video se" diye yapışık tutuluyor ve soru kökünde "ona je videla se" gibi bozuk bir cümle çıkıyor (doğrusu "ona se videla" — klitik sırası). **Klitik sırası** (2 Ekim'de düzeltildi): tablo eskiden dönüşlü fiillerin altı kişisinde de "sam igrao se" gösteriyordu. `pastTensePhrase` yardımcı fiili "se"nin önüne alır (**ja sam se igrao**) ve 3. tekilde "je"yi düşürür (**on se igrao**); test bağımsız tabloyla sabitler. Quiz hâlâ dönüşlü fiil sormuyor (soru kökü "ona je ___" kalıbında).

`past_tense` quiz tipi `QuestionConjugation` bileşenini paylaşır: iki sorunun yapısı birebir aynı (özne + boşluk, yanında mastar, aynı fiilin farklı biçimleri), tek fark yönerge — ayrı bileşen yazmak yerine yönerge parametreleştirildi.

## Genitiv (yokluk, köken)

"Nema hleba", "Dolazim iz škole", "Idem kod lekara", "od ponedeljka do petka", "čaša vode". `utils/genitive.ts` saf kuralı, cinsiyet `nounData`'dan; müfredatta 12. ünite `u12_gen` (Yokluk ve Köken), ekran `GenitiveScreen`. Yalnızca **tekil**: çoğul genitif (kilo jabuka, mnogo ljudi) A1'de yok, hem ekleri hem gövdeleri çok düzensiz.

- **Kural kazandı: 218 ismin 198'i.** Eril ünsüz → +a; eril -o (auto) ve nötr -o/-e → -a; -a ile biten dişil (ve deda) → -e; ünsüzle biten dişil → +i; çoğul-only: nötr aynı kalır (vrata), dişil -e → -a (naočare → naočara); -ac'ta kayan a düşer (novac → novca).
- **Lokativin aksine ses değişimi YOK:** banka → banke, knjiga → knjige. Test bunu lokativle yan yana sabitler; şıklarda *bance tuzak olarak bulunur.
- **20 biçim veride** (`nounData.GENITIVE_OVERRIDES`): kayan a (petak → petka, vetar → vetra, otac → oca), -et/-en genişlemesi (dete → deteta, vreme → vremena, podne → podneva), sto → stola, posao → posla, so → soli, çoğullar (cipele → cipela, roditelji → roditelja). Çoğu lokativdekiyle aynı gövde sorunu ama **ayrı yazılır**: doğruluk bir hâlden ötekine türetilmez. Baka/ćerka burada yok, genitifte kural doğru (bake, ćerke).
- **iz / sa kuralla çözülmez ama ayrı liste de yok:** `data/genitiveData.originPreposition` lokativin `NA_PLACE_IDS` listesinden türer (u školi → iz škole, na poslu → sa posla); iki liste kaymasın diye tek kaynak.
- `genitive` quiz tipi dört kalıpla sorulur (`quizService.genitiveKind`): yiyecek/eşya/kıyafet "Nema ___" (içecekte "Čaša / Šolja ___", `DRINK_MEASURES`), yerler "Dolazim iz/sa ___", kişiler "Idem kod ___", hafta günleri "Radim do ___". Vücut, hava, zaman isimleri sorulmaz. **Karışık quizde "Nema ___" yok:** her yiyecek/eşya ismine uyduğu için akuzatif ve cinsiyetin kotasını yiyordu (yiyecek quizinin "2 akuzatif + 2 cinsiyet" testi kırıldı). Genitiv kotada en sonda. Konu testi (12 soru) her kalıptan en az 2 soru sorar.
- Şıklarda asıl tuzaklar: *školi (lokativ), *gradu (lokativ), *bance (ses değişimini taşımak), yalın hâl.
- Kelime sayfası "nema X" kalıbıyla gösterir; sözlük "škole" → Škola bulur. `GenitiveScreen` ortak `components/grammar/CaseParts` parçalarını kullanır (instrumental de kullanacak).

## İnstrumental ("ile")

"Idem sa bratom", "Idem autobusom", "Pišem olovkom", "Kafa sa mlekom", "Sedimo za stolom". `utils/instrumental.ts` saf kuralı, cinsiyet `nounData`'dan; müfredatta 13. ünite `u13_ins` (Kiminle, Neyle?), ekran `InstrumentalScreen` (genitivle aynı `CaseParts`). Yalnızca tekil.

- **Kural kazandı: 218 ismin 197'si.** Eril sert ünsüz → +om; eril yumuşak ünsüz (č ć š ž đ j c; lj/nj/dž son harfle yakalanır) → +em; -ac'ta kayan a düşer → -cem (novac → novcem); nötr -o → -om, nötr -e → -em (more → morem); -a ile biten dişil ve deda → -om (ses değişimi yok); ünsüzle biten dişil → +i; çoğul-only → -ima / -ama.
- **21 biçim veride** (`nounData.INSTRUMENTAL_OVERRIDES`): kayan a (petkom, ocem, pirinčem, vetrom, graškom), -et/-en (detetom, jajetom, vremenom, podnevom), stolom, poslom, **so → solju**, **rečju, ljubavlju** (tek ünsüzlü gövdeli -i dişillerde norm -ju; -st gövdeliler radosti/bolesti -i'de kalır, iki biçim de doğru olduğu için bu sınıf instrumental quizinde sorulmaz), naočarima, cipelama, roditeljima, glavnim jelom.
- **Çift biçim:** yumuşak gövdenin önceki hecesinde e varsa standart -om'a da izin verir (mesecem/mesecom, muzejem/muzejom). Kural ve tablo -em yazar; bu kelimeler hiçbir kalıpta sorulmaz. prijatelj/učitelj'de -em tek yaygın biçim, onlar sorulur.
- **Plan düzeltmesi:** ispred / iza / pored genitif alır, instrumental değil. İnstrumentalin konum edatları pred / za / pod / nad.
- `instrumental` quiz tipi beş kalıpla (`quizService.instrumentalKind`): kişi "Idem sa / Pričam sa ___" (aile, meslek kişileri, konobar, lekar), ulaşım "Idem / Putujem ___" (edatsız), araç (`TOOL_FRAMES`: Pišem olovkom, Plaćam karticom), eşlik eden yiyecek (`PAIRING_FRAMES`: Kafa sa mlekom), konum (`POSITION_FRAMES`: Sedimo za stolom, Čekam te pred školom). Kişi dışındakiler `data/instrumentalData.ts`'te kelime kelime seçili: "Pišem kašikom" gibi saçma cümle kurulmasın. **Karışık quizde yalnızca kişi ve ulaşım**, kotada genitivden sonra. Konu testi her kalıptan en az 2.
- Şıklarda asıl tuzak -om / -em karışıklığı (*mužom, *gradem), lokativ -u, genitif -a/-e, yalın hâl.

## Datif ("kime?")

"Dajem poklon bratu", "Pomažem majci", "Pišem pismo prijatelju", "Idem prema školi". `utils/dative.ts`, kullanım bilgisi `data/dativeData.ts`; müfredatta 17. ünite `u17_dat` (Kime?), ekran `DativeScreen` (öteki hâllerle aynı `CaseParts`). Yalnızca tekil; zamir datifi (mi, ti, mu, joj — "sviđa mi se") bu modülde yok.

- **Ayrı kural yazılmadı: tekilde datif = lokativ** (Sırpça dilbilgileri ikisini "DL" diye tek sütunda verir: bratu / o bratu, majci / o majci, ocu, detetu, baki). `toDative` lokativin kuralını ve lokativin 39 istisnasını (`nounData.LOCATIVE_OVERRIDES`) kullanır. Ayrı bir `DATIVE_OVERRIDES` aynı listenin kopyası olurdu ve zamanla kayardı. "Kural kaç kelimeyi kurtarıyor" sorusunun cevabı burada "hepsini, çünkü zaten yazılı". Doğruluk yine **bağımsız tabloyla** sınanır (337 isim, datif olarak yazıldı); lokativ tablosu bozulursa ya da iki hâl ayrışırsa test kırılır.
- İki biçimli kelimelerde (kruška → krušci / kruški, pečurka → pečurci / pečurki) tablo lokativin seçtiği biçimi yazar; bunlar datif kalıplarında sorulmaz. İleride lokativde değişirse ikisi birlikte değişir.
- `dative` quiz tipi iki kalıpla (`quizService.dativeKind`): kişi "Dajem poklon / Pomažem / Pišem pismo ___" (aile — Porodica hariç —, meslek kişileri, konobar, lekar, komšija) ve yön "Idem prema ___" (`TOWARD_PLACE_IDS`, elle seçili: "prema poslu" gibi tuhaf cümle çıkmasın). **Karışık quizde yalnızca kişi.** Konu testi her kalıptan en az 5.
- **Karışık quizde en yeni üç hâl (genitiv, instrumental, datif) artık karışık sırada kotaya girer.** Aile quizinde dördü de uyar ama kota (8 tekli sorunun yarısı = 4) yetmez; sabit sırada sonuncu olan datif hiç sorulmuyordu (test yakaladı).
- Şıklarda asıl tuzaklar: akuzatif (*majku, *brata: "kimi?" ile "kime?" karışır), ses değişimini unutmak (*majki), genitif (*majke), instrumental, yalın hâl. Lokativ şık olamaz, biçimi aynı.
- Kelime sayfası "prema X" kalıbıyla gösterir. Sözlükte datif ayrı satır olmaz (biçim lokativle aynı); lokativ satırının açıklaması "lokativ ya da datif" der.
- Mutasyonla sınandı: lokativ istisnalarını datife geçirmemek, -a'lı eril isme -u vermek (*dedu), ses değişimini kaldırmak ve baki override'ını silmek testi kırıyor.

## Hâl kalıp bankası (25 Kasım)

Hâl soruları eskiden tür başına 1-3 kısa kökle soruluyordu ("Imam ___", "Idem kod ___"); öğrenci kalıbı ezberleyip eki tanıyordu. Şimdi her hâl ve tür için 10-11 tam cümle var, cümle türe göre rastgele seçilir. Kalıplar kendi veri dosyalarında: akuzatif `caseRolesData.ts`, lokativ `locativeData.ts`, genitiv `genitiveData.ts`, instrumental `instrumentalData.ts`, datif `dativeData.ts`.

- **Biçim:** tam cümle, tek `___`, nokta ya da soru işaretiyle biter. Boşluk cümle ortasında olabilir ("Pokazujem ___ grad.", "Posle ___ imam vremena."); `ChoiceExercise` boşluktan böler. `{p}` yerin edatıdır: akuzatif ve lokativde u / na (`locativePreposition`), genitivde iz / sa (`originPreposition`).
- **Yön ve durum ayrı:** akuzatif yer kalıplarının hepsinde hareket fiili var ("Idem u ___", "Žurim na ___", "Vodim brata u ___") ya da "Tražim ___"; lokativ yer kalıplarının hiçbirinde yok ("Ja sam u ___", "Vidimo se na ___"). Test iki listeyi fiile göre ayırır.
- **Yalnızca şimdiki zaman**, gelecek zaman yok (29. ünite öncesinde de sorulabilsin diye). "Sutra" gibi zarf + şimdiki zaman serbest.
- **Kalıp her kelimeye uymalı:** ulaşım kalıplarında varış yeri yok ("Idem u školu avionom" saçma olurdu), genitiv kişi kalıpları her kişiye uyanlarla sınırlı ("Ključ je kod ___", "Poklon je od ___"; "Spavam kod ___" konobarla tuhaf olduğu için alınmadı). "Mislim o ___" yerine "Šta misliš o ___?": "misliti o" görüş sorar, düz cümlede "mislim na" daha doğal.
- **Kelimeye bağlı kalıplar bankada değil:** instrumental araç / eşlik / konum (`TOOL_FRAMES` vb.) kelime başına tek cümle olarak kaldı; fiil kelimeyle seçiliyor.
- İçecekte ölçü kalıbı ("Šolja ___.") bankayla eşit ağırlıkta, soruların yarısı.
- Test `data/__tests__/caseFrames.test.ts`: tür başına ≥10, tek boşluk, Latin, gelecek yok, edat hâle uygun, `{p}` doluyor. Altı mutasyonla sınandı.

## Yeni kategorilerin hâl soruları (22-27. üniteler)

20 Kasım'da eklenen altı isim kategorisi (schoolwork, wellbeing, kitchen, clothing, technology, journeys) önce yalnızca cinsiyetle soruluyordu; biçimleri altı tabloda sınanmış olsa da hiçbir hâl kalıbı onları seçmiyordu (kalıp seçimi kategori adına bağlı). Şimdi:

- **Rol kelime kelime yazıldı, kategoriden çıkarılmadı:** `data/caseRolesData.ts` → `NEW_PERSON_IDS` (17 kişi: učenik, šef, zubar, kupac, pacijent, prodavačica…), `NEW_THING_IDS` (eşya ve yiyecek: "Kupujem košulju", "Nema maslaca"), `NEW_TOPIC_IDS` (yalnızca konu: "Pričamo o matematici / o putovanju"). Aynı kategoride "Kupujem tiganj" doğal, "Kupujem ukus" saçma; `person` etiketi de yetmiyor (sıfatlarda ve milliyetlerde de var).
- **Yerler mevcut listelere eklendi, ayrı liste yok:** `SITUATION_PLACE_IDS` (učionica, teretana, luka, garaža… ve "orada bulunulan" etkinlikler čas, ispit, sastanak, pauza), `NA_PLACE_IDS` (na času, na ispitu, na sastanku, na pauzi, na kapiji, na carini, na recepciji, na peronu, na pumpi, na tavanu, na balkonu), `TOWARD_PLACE_IDS` (prema severu/jugu/istoku/zapadu, prema luci, prema teretani), `TRANSPORT_IDS` (kamionom, motorom). Köken edatı yine lokativden türer (na sastanku → sa sastanka).
- Rol başına kalıplar: kişi → akuzatif (Vidim), genitiv (Idem kod), instrumental (Pričam sa), datif (Pomažem), lokativ konu; eşya → akuzatif, genitiv "Nema", lokativ konu; yer → lokativ "Ja sam u/na", genitiv köken. Karışık quiz kuralları değişmedi (lokativ yalnızca yer, genitiv "Nema"sız, datif yalnızca kişi), yani 22-27. ünitelerin tekrar quizlerine artık genitiv/instrumental/datif kişi soruları da girer.
- Bilinçli olarak dışarıda: vücut (stomak, grlo), duygular (radost, ljubav: iki biçimli instrumental), malzemeler (vuna, svila), öğünler ve genel isimler (hrana, jelo), zaman isimleri (raspust, smena). Ders akışının dilbilgisi aşaması değişmedi (bu derslerde cinsiyet).
- Test: `data/__tests__/caseRoles.test.ts` — bağımsız u/na tablosu (27 yer), rol → kalıp eşlemesi, elle yazılmış cümleler ("Idem kod zubara", "Pomažem kupcu", "Pričam sa piscem", "sa sastanka", "Idem prema severu"), listede olmayan isimlerin sorulmaması. Mutasyonla sınandı: sastanak'ı "na" listesinden çıkarmak, datif/genitiv kişi dalını ve akuzatif eşya dalını kaldırmak testi kırıyor.

## Vokativ (hitap hâli)

"Zdravo, brate!", "Hvala, sestro!", "Dobar dan, profesore!", "Laku noć, bako!". `utils/vocative.ts` saf kuralı, kişi listesi ve istisnalar `data/vocativeData.ts`'te; müfredatta 28. ünite `u28` (Hitap: `u28_voc` + tekrar), ekran `VocativeScreen` (öteki hâllerle aynı `CaseParts`). Yalnızca tekil ve yalnızca **seslenilen kişiler**: "sto" ya da "grad" için hitap biçimi öğretmek yanlış olurdu, bu yüzden 49 kişilik liste (`VOCATIVE_PERSON_IDS`) elle tutulur, kategoriden çıkmaz.

- **Kural kazandı: 49 ismin 47'si.** Eril sert ünsüz → +e (brate, profesore, šefe); k/g/h → č/ž/š + e (radniče, učeniče, seljače); -ac → -če (prodavče, glumče, kupče, stranče); yumuşak ünsüz (j, lj, nj, č, ć, š, ž, đ, dž) → +u (mužu, prijatelju, vozaču); -ar/-er meslek eki → +u; -a dişil → -o (sestro, majko, bako, ćerko); -ica → -ice (učenice, konobarice); -a ile biten eril (deda, komšija) ve nötr (dete) değişmez.
- **2 biçim veride** (`VOCATIVE_OVERRIDES`): otac → oče (kural *otče), pisac → pišče (kural *pisče; s, č'den önce š olur).
- **İki biçimli 14 kelime quizde sorulmaz** (`VOCATIVE_DOUBLE_FORM_IDS`): -ar/-er meslekleri (konobaru / konobare, lekaru / lekare, frizeru / frizere, inženjeru / inženjere…) ve deda / dedo, komšija / komšijo. Tablo ikisini de yazar, kural birini vermeli. Ekranda ve kelime sayfasında görünürler; ekran "ikisi de doğru" der.
- `vocative` quiz tipi iki kalıp ailesiyle (`quizService.vocativeKind`): aile samimi kalıplarla ("Zdravo / Hvala / Laku noć, ___!"), öteki kişiler selamlaşma derslerinin kalıplarıyla ("Dobar dan / Izvinite / Hvala, ___!"). Konu testi her aileden en az 4.
- **Selamlaşma/aile bağı:** karışık quizde vokativ YALNIZCA selamlaşmalar ve seslenilebilen kişiler aynı dersteyse açılır — pratikte 28. ünitenin tekrarı (selamlar + aile + meslekler). 1. ünitenin selamlarında vokativ henüz öğretilmedi, 8. ünitenin ailesinde selam kalıbı yok; test ikisini de sabitler. Orada kotada ilk sırada (konunun kendisi).
- Şıklarda asıl tuzaklar: yalın hâl (*Zdravo, brat!), -e / -u karışıklığı (*bratu — datif!, *muže), dişilde -e / -u (*sestre, *sestru), ses değişimini unutmak (*radnike).
- Kelime sayfası kişi isimlerinde "Hitap: Zdravo, brate!" satırını gösterir; sözlük "brate" → Brat, "oče" → Otac bulur (yalnızca kişi isimlerinde vokativ satırı var).
- Mutasyonla sınandı: k/g/h değişimini, -ica kuralını, yumuşak ünsüz -u'sunu, override'ları ve nötrün değişmezliğini kaldırmak testi kırıyor.

## Gelecek Zaman (futur I)

"Ja ću raditi", "Sutra ćemo putovati", "Radiću sutra", "Ići ću". `utils/future.ts` saf kuralı; müfredatta 29. ünite `u29` (`u29_fut` + fiil/zaman ifadesi tekrarı), ekran `FutureScreen` (öteki dilbilgisi ekranlarıyla aynı `CaseParts`).

- **Yardımcı fiil ayrıca tanımlanmaz:** kısa biçimler (ću, ćeš, će, ćemo, ćete, će) `conjugationData`'daki Hteti çekiminden (hoću, hoćeš…) baştaki "ho" atılarak okunur — geçmiş zamanın Biti'yi okumasıyla aynı ilke.
- **Kaynaşık biçim kuralla:** fiil cümle başındaysa mastarın -ti'si düşer ve kısa biçim yapışır (radiću, putovaćemo, igraću se). 90 fiilin 81'i yalnızca bu kuralla, 8 -ći fiili ayrı yazım dalıyla (ići ću, doći ćemo — kural bilir, istisna değil), **yalnızca 1'i elle**: jesti → ješću (s + ć → šć; kural *jesću verirdi, geçmiş zamandaki "jeso" gibi sessiz hata). "Kural kaç kelimeyi kurtarıyor": 89/90. **26 Kasım:** jesti ile aynı ses olayı iki yeni -sti fiilinde: `presesti → presešću`, `odvesti → odvešću` (wordId ile `FUSED_STEM_EXCEPTIONS`). -ći fiilleri (preći, proći, sići, stići) kural dalıyla ayrı yazılır.
- **Söz dizimi notu ekranda:** "Sutra radiću" denmez; ya "Sutra ću raditi" ya "Radiću sutra". Soru kökleri buna uyar: yardımcı türü "On ___ raditi sutra.", kaynaşık türü "___ sutra. (mi)".
- `future` quiz tipi iki türle: yardımcı (şıklar öteki kişilerin kısa biçimleri) ve kaynaşık (şıklar öteki kişilerin kaynaşık biçimleri + aynı kişinin şimdiki zamanı: radimo — "zaman karıştı" tuzağı). Dönüşlü fiiller yardımcı türünde sorulmaz (klitik sırası "ću se"), hteti ve moći hiç sorulmaz ("ja ću hteti" A1'de tuhaf). Konu testi her türden en az 5.
- **Kısa kalıp yalnızca izin listesindeki fiillerle (27 Kasım):** "Oni će morati sutra.", "Mi ćemo tešiti sutra." tümleçsiz tuhaf. `FUTURE_FRAME_VERB_IDS` (quizService) tümleçsiz de doğal duran 42 fiili elle tutar (ići, raditi, putovati, spavati, večerati, igrati se…); geçişlilik veride yok ve sınır anlamsal ("Kupovaćemo sutra" doğal, "Tešićemo sutra" değil), bu yüzden kural yok. Listede olmayan fiil konu testinde ve sınavın yedek havuzunda sorulmaz; sınavda kendi örnek cümlesiyle (`buildFutureExamQuestion`) ve dönüşümde gelir, orada tümleç cümlede zaten var.
- **Karışık quizde YOK** (bilinçli): fiil içeren her ders gelecek zamanı isterdi ama 29. üniteden önceki derslerde öğretilmedi; vokativdeki gibi temiz bir "yalnızca bu ünite" sinyali de yok (fiil + zaman ifadesi 19. ünitede de var). Sonraki adım: ders kimliğine göre açmak.
- Örnek cümle denetimi (`exampleSentences.test.ts`) gelecek zamanı yasaklamaya devam ediyor: örnek cümleler kelimenin ilk dersinden itibaren görünür, o dersler 29. üniteden önce.
- Mutasyonla sınandı: ješću istisnasını silmek, -ći fiillerini kaynaştırmak, yardımcıyı yanlış türetmek ve dönüşlüde "se"yi düşürmek testi kırıyor.

## Şahıs Zamirlerinin Hâlleri (21 Kasım 2026)

"Volim te", "Vidim ga", "Mama mi piše pismo", "Idem sa tobom", "Pričamo o njemu", "Dajem ti ga". Tablo `data/pronounData.ts`'te, saf mantık `utils/pronouns.ts`'te; müfredatta 30. ünite `u30` (`u30_pro` + tekrar), ekran `PronounScreen` (öteki dilbilgisi ekranlarıyla aynı `CaseParts`).

- **Kural yok, elle tablo.** 10 zamir (ja, ti, on, ona, ono, mi, vi, oni, one, sebe) × 5 hâl (akuzatif, genitiv, datif, instrumental, lokativ), her hâlde uzun ve — varsa — kısa biçim. Biçimler gövdeden türetilemeyecek kadar düzensiz ve küçük bir kapalı küme: kural yazmak tabloyu kodla yeniden yazmak olurdu. Nötr çoğul "ona" (= onlar) tutulmadı: dişil tekil "ona" ile karışır, biçimleri oni ile aynı. Backlog "14 zamir" diyordu; on / ono ve oni / one ayrı satır, "Vi" (saygı) vi ile aynı olduğu için ayrı tutulmadı.
- **Tek düzensizlik akuzatif/genitivde:** ona → nju (akuzatif) / nje (genitiv). Geri kalan herkeste iki hâlin biçimleri aynı; test bunu sabitler. Lokativ = datifin uzun biçimi (o meni), kısa biçimi yok; instrumental de kısasız (sa mnom; "mnome, njime, njome" de doğru ama tablo kısa yazımı tutar ve uzun eki hiçbir şıkta göstermez).
- **Klitik sırası gerçek bir kural** (`orderClitics`): li → yardımcı (sam, si, ću…) → datif → akuzatif/genitiv → se → "je" (biti'nin 3. tekili en sonda). "je" iki rol taşır (dişil akuzatif ve yardımcı), bu yüzden sıra yazıma değil açıkça verilen role bakar. Ekrandaki sıra örnekleri (Dajem ti ga, Mama mi ga daje, Dao mi ga je, Sviđa mi se) bu kuraldan dizilir.
- `pronoun` quiz tipi üç türle: **kısa** (`SHORT_FRAMES`: Volim ___, Mama ___ zove, Dajem ___ poklon, Baka ___ piše pismo), **uzun** (`LONG_FRAMES`: Idem kod ___, Ne mogu bez ___, Idem prema ___, Mislim na ___, Ovaj poklon je za ___, sa ___, o ___), **sıra** (`ORDER_FRAMES`: Poklon? Dajem ___ sutra → ti ga). Konu testi 5 + 5 + 2; kısa sorularda zamirler birbirinden farklı. Zamir kelime listesinde olmadığı için soru `pronoun_` önekli sahte kayıt taşır (`letter_` deseni): istatistiğe ve tekrar kaydına yazılmaz.
- **Şık kuralları (asıl tuzak):** kısa kalıpta AYNI hâlin uzun biçimi asla şık olmaz — "Volim tebe" de doğru (vurgulu) bir cümle, Doğru/Yanlış önermesinde "yanlış" demek yanıltırdı. Bu yüzden vurgu/karşıtlık kalıbı da soru olarak yok, yalnızca ekranda ("Volim tebe, ne njega"). Uzun kalıpta (edattan sonra) aynı hâlin kısası tuzaktır (*kod ga, *o ti, *prema ti), **akuzatif hariç**: "za me", "na nj" eski ama geçerli biçimler. Öteki hâllerin biçimleri ve yalın hâl her iki türde şık. Sıra sorusunun şıkları: ters sıra (*ga ti), uzun datif (*tebi ga: "ga" ikinci yerden kayar), datif yerine akuzatif (*te ga); "ga ga" gibi aynı kelimeyi iki kez içeren şık atılır. mi / vi'de (nas = nas) bazı sorular 3 şıkla kalır.
- **Kalıbın öznesi sorulmaz** (`exclude`): "Volim ___" kalıbında ja ve mi yok (*Volim me — doğrusu "Volim sebe"; "Volim nas" tuhaf). Dönüşlü "sebe" ve tekrar eden ono / one hiçbir kalıpta sorulmaz; ekranda görünürler.
- "mi" iki şeydir: yalın "biz", datifin kısası "bana". Ekranda ayrı bölüm ("Mi smo ovde" / "On mi piše"). Şıklar aynı zamirin biçimlerinden geldiği için iki "mi" aynı soruda karşılaşmaz.
- **Karışık quizde YOK** (bilinçli, gelecek zamandaki gibi): zamir sorusu kelimeye bağlı değil, karışık quiz kelimeden soru kurar. 30. ünitenin tekrarı bu yüzden zamirle kullanılan fiiller + aileyle kelime tekrarı; zamir soruları konu testinde. Sonraki adım: ders kimliğine göre tekrar oturumuna zamir soruları eklemek.
- Okuma metinleri ve örnek cümleler hâlâ zamir klitiği kullanmıyor (30. üniteden önceki dersler); bu ünite sonrası metinler kullanabilir.
- Mutasyonla sınandı: nju → nje, mnom → mnome, datifi akuzatiften sonraya almak, se'yi datiften öne almak, "je"yi öteki yardımcılarla aynı yuvaya koymak, kısa kalıpta vurgulu uzun biçimi şıka sokmak, akuzatifte edattan sonra kısa biçimi şıka sokmak ve özne dışlamasını kaldırmak — sekizi de testi kırıyor.

## Sayı + İsim (21 Kasım 2026)

"jedan sto, dva stola, pet stolova", "tri kafe", "jedanaest jabuka", "dvadeset jedna jabuka", "pet sati", "šest meseci". Kural `utils/numbers.ts`, veri `data/countData.ts` (sayılabilen isimler, istisnalar, sayı yazımı, quiz kalıpları, ekran örnekleri). Ekran `NumbersScreen`, soru tipi `count`, 31. ünite "Koliko Košta?" (`u31_num` + tekrar).

- **Biçimi sayının son iki basamağı belirler** (`countForm`): son basamak 1 → yalın tekil (21, 31, 101), 2-4 → "paukal" (22-24), geri kalanı ve **11-14** → çoğul genitif (111-114 dâhil). 1 ve 2 isme uyar: jedan / jedna / jedno, dva / dve (`numeralWord`, 1-100).
- **2-4'ün biçimi ayrıca yazılmadı:** tekil genitiften okunur (`toGenitive` + nounData istisnaları: dva stola, četiri jajeta, dva deteta). Dişilde yalın çoğulla aynı (tri kafe), yani tek kaynak yeterli.
- **Çoğul genitif kuralı kazandı: 88 sayılabilen ismin 71'i.** Ünlüyle biten (dişil, nötr, -a / -o'lu eril) → son ünlü yerine -a ve gövdenin son ünsüz kümesine "a" girer (sestra → sestara, devojka → devojaka, olovka → olovaka, pismo → pisama, karta → karata); s / š / z / ž + t / d kümesine girmez (mesto → mesta, turista → turista); lj / nj / dž tek harf (šolja → šolja). Ünsüzle biten dişil → +i (reč → reči). Tek heceli eril → +ova, yumuşak ünsüzden sonra +eva (grad → gradova, čaj → čajeva, ključ → ključeva). Çok heceli eril → +a, kayan a yerinde kalır (zadatak → zadataka, novac → novaca); -nt / -rt'ye "a" girer (student → studenata, koncert → koncerata).
- **17 biçim veride** (`GENITIVE_PLURAL_OVERRIDES`, wordId ile): sati, dana, meseci, stolova, zuba, pasa, prstiju, braće, dece, ćerki, svezaka (s → z), torbi, tašni, lampi, jakni, ruku, nogu. -b / -p / -n kümeli dişillerin -i'si (torbi, lampi, tašni, jakni) kural olarak yazılmadı: "pesama, banaka" ile aynı kümelerde iki davranış var, kelime kelime bilinir.
- **Liste elle tutulur** (`COUNTABLE_IDS`): sayılamayan / ölçüyle sayılan isimler (hleb, voda, mleko: "dve flaše vode") ve çoğul-only isimler (vrata, cipele: toplu sayı "petora vrata", A1 dışı) yok. Auto bilinçli olarak dışarıda (çoğul genitifinde "auta / automobila" kararsızlığı), torta da ("torti / torata").
- Mutasyonla sınandı: 11-14 istisnasını kaldırmak, st-yasağını kaldırmak, -eva'yı -ova yapmak, -nt / -rt dalını kaldırmak, digrafı tek harf saymamak, "meseci" istisnasını silmek, "dve"yi "dva" yapmak ve küme "a"sını tamamen kaldırmak — sekizi de testi kırıyor.
- **Kalan iş:** fiyat ve saat kalıpları (Koliko košta? — Sto dinara: dinar ve evro henüz kelime listesinde yok; "dva sata", "pet minuta"), `count` soru tipi, kural ekranı, ünite.
- **Para kelimeleri eklendi:** `shopping_013` Dinar (kuraldan: dinara / dinara), `shopping_014` Evro. Evro -o ile bitse de ERİL (cinsiyet istisnası, auto gibi): tekil genitif evra kuraldan, çoğul genitif **evra** veride (kural *evara verirdi). Sayılabilen liste 90'a çıktı; isim sayısı 640.
- **`count` soru tipi:** "Imam pet ___." → stolova. Kalıplar (`COUNT_FRAMES`) isimleri ve sayıları kendisi seçer: kalıp yalnızca anlamlı düştüğü isimlerle kurulur (Kupujem → meyve, eşya; Vidim → hayvan, otobüs, öğrenci; U gradu ima → müze, park, otel; Čekam → sat, minut, dan; Učim srpski → nedelja, mesec, godina; Danas imam → čas, ispit, zadatak; Imam → aile ve eşya; {N} ___, molim → içecek ve yiyecek siparişi; Kafa / Karta košta → dinar / evro).
- **Tuzak: akuzatif kalıbında 1 sorulmaz.** "Imam ___" kalıbında 1 ile isim yalın değil akuzatif olur (Imam jednu sestru, jednog brata), yani "1 → yalın" kuralı doğru cevabı vermez. Akuzatif kalıplarının sayılarında son basamağı 1 olan yok; 1 yalnızca yalın kalıpta (Jedna kafa, molim) ve cansız erille fiyatta (košta jedan evro: akuzatif = yalın) sorulur. Test sabitler.
- **Dete kalıplarda yok:** 5 ve üstünde toplu sayı ister (petoro dece), A1 dışı. "pet dece" tablodaki biçim, ama soru olarak sorulmaz. Brat yalnızca 2-4 ile (dva brata); "pet braće" ekranda, soruda yok (petoro braće daha standart).
- **Şıklar:** aynı ismin öteki iki sayı biçimi (yalın, tekil genitif, çoğul genitif) + sayıdan sonra hiç gelmeyen instrumental (kafom, stolom). Doğru cevapla çakışan düşer (dişilde yalın = çoğul genitif: pet kafa). Kuralın istisnasız verdiği biçim (*toraba) şık değil: torbi / toraba gibi iki biçimin yaşadığı kelimelerde doğru Sırpçayı yanlış saydırırdı.
- **Konu testi:** 2 yalın + 4 paukal + 6 çoğul genitif (`COUNT_QUIZ_MIX`), her isim bir kez, en az bir 11-14 tuzağı.
- **Saat:** "Sada je pet sati / Sada su dva sata / Sada je jedan sat" ekranda; fiil uyumu (je / su) sorulmuyor, yalnızca açıklamada.
- **Karışık quizde YOK** (zamirlerdeki gibi): sayı sorusu kalıba bağlı, karışık quiz kelimeden soru kurar. 31. ünitenin tekrarı sayılar, zaman birimleri ve para kelimeleriyle kelime tekrarı.
- Mutasyonla sınandı (ikinci adım): evro istisnasını ya da cinsiyet istisnasını silmek, akuzatif kalıplarına 1 eklemek, brat'ı 5 ile sormak, şıklardan doğru cevabı ayıklamamak, {N}'yi büyük harfe çevirmemek, 11-14 açıklamasını silmek, 11-14 önceliğini kaldırmak ve isim tekrarına izin vermek — hepsi testi kırıyor.

## Olumsuzluk ve Soru (21 Kasım 2026)

"Ne, nisam umoran", "Nemam vremena", "Ne znam", "Da li govoriš srpski?", "Jesi li umoran?", "Gde si?". `data/negationData.ts` (elle tablolar + 35 kalıp), `utils/negation.ts` (kural, şıklar, açıklama), `negation` soru tipi, `NegationScreen`, 32. ünite "Ne Znam" (`u32_neg` + tekrar).

- **Kural yok, elle tablo:** yalnızca üç fiil olumsuzlukla kaynaşır ve biçimleri düzensiz: biti → nisam, nisi, nije, nismo, niste, nisu; imati → nemam…; hteti → neću… (anahtar wordId). Öteki her fiil ayrı "ne" alır: ne govorim, ne mogu, ne znam. **"neznam", "nemogu" yazım hatası**; soru tipinde şık olarak kullanılabilir. Test, tablo dışındaki 87 fiilin hepsinde "ne" + çekim olduğunu sabitler.
- **Soru iki yolla:** "Da li + fiil" (Da li govoriš?) ya da "fiil + li" (Govoriš li?). İkisi de doğru; soru tipinde ikisinden biri yanlış sayılmamalı. Biti'de "li" uzun biçimle: Jesi li, Jesmo li; **3. tekilde "Je li"** (Je li on ovde?), "Jeste li" 2. çoğul.
- **Tuzak: dönüşlü "se" klitik sırasına uyar.** "li" sorusunda li'den sonra (Igraš li se?), "da li" sorusunda li'nin hemen ardından, fiilin ÖNÜNDE (Da li se igrate?, *Da li igrate se). Bu hata ilk sürümde vardı; bağımsız tablo yakaladı.
- **Kısa cevap fiille:** Da, znam / Ne, ne znam; biti'de uzun biçim: Da, jesam / Ne, nisam; 3. tekil "Da, jeste".
- **Soru kelimesiyle soru:** "li" ve "da li" gelmez (Gde živiš?); biti kısa biçimde kalır (Gde si?, *Gde jesi); dönüşlü "se" soru kelimesinin hemen arkasına, fiilin önüne geçer (Kada se budiš?, *Kada budiš se). `whVerb` = "da li" sorusunun fiil kısmı.
- **Soru tipi (`negation`), dört tür:** `negative` (Ja ___ umoran → nisam; kısa cevap "Jesi li umoran? — Ne, ___."), `li` (___ vi srpski? → Govorite li), `da_li` (___ ujutru? → Da li se tuširaš), `wh` (Gde ___? → si). Konu testi 5 + 3 + 1 + 3; ilk 4'ü doğru/yanlış önermesine döner.
- **Karar: "li" ve "Da li" birbirinin şıkkı olamaz.** İkisi de doğru; şıklar yalnızca biçim ve sıra hatasıdır (*Li govorite, *Da govorite li, *Si li, *Igraš se li, *Da li igraju se, *Gde da li si). Test, her kalıp için ötekisi de doğru olan biçimi elle listeleyip şıklarda olmadığını doğrular.
- **Karar: kişi şıkkı yalnızca öznesi belli kalıpta.** `negative` ve `li` kalıplarında özne yazılı (Ja, Mi, ti, vi, Marko) ya da sorudan belli; öznesiz "Gde ___?" sorusunda "je" de doğru olurdu, o yüzden `da_li` / `wh` şıkları kişi değiştirmez. Yanlış kişi sabit tablodan (`WRONG_PERSON`): ti → vi, çünkü ti → on "Je li ti umoran?" verirdi ve "ti" datif okunabilir.
- **Karar: "da li" kalıpları yalnızca dönüşlü fiillerle.** Asıl tuzak se'nin yeri; dönüşsüz fiilde "Da li govoriš" ile "Govoriš li" farkı şıkla sınanamaz (ikisi de doğru).
- **Cümle sıralama soru tipi bu turda eklenmedi:** Sırpçada söz dizimi serbest ("Srpski ne znam" da doğru), kutucuk sorusu tek bir doğru sıra bekliyor; yanlış "yanlış" riski yüksek. Doğru/yanlış önermeleri konu testinde var.
- Mutasyonla sınandı: nije yazımını bozmak, "ne"yi fiile yapıştırmak, 3. tekilde "jeste li", se'yi li'den önce almak, "da li" sorusunda se'yi fiilden sonra bırakmak, biti kısa cevabında kısa biçim ve hteti'yi kaynaşanlardan çıkarmak — yedisi de testi kırıyor.
- **Cümleyi olumsuza çevirmek (27 Kasım, konu sınavı):** "ne" fiilin hemen önüne gelir, fiilden önceki klitik yerinde kalır ("Ja te ne vidim", "Prijateljica me ne teši"). Çevrilmeyen cümleler (`verbExam.negativeFrame`): zaten olumsuz (ne, ništa, niko, nikad…); **olumsuzluk uyumu** gereken sözcük var (nešto → ništa, neko → niko, takođe → ni, već → još; "samo" anlamı kaydırır); **sıklık zarfı fiilin önünde** (*"Ja uvek ne plaćam karticom", *"Ja svaki dan ne hodam": doğal olanı "Ja ne plaćam uvek…", anlam da değişir); iki yüklemli cümle. **imati çevrilmez** (wordId): "Imam sestru" → "Nemam sestre", nesne genitife geçer; olumsuz imati yalnız elle kalıplarda ("Mi ___ novca."). odspavati (tamamlanmış görünüş) çevrilmez. **Tarz / miktar zarfı fiilin önünde** (dobro, malo, mnogo, brzo…) çevrilmez: *"On dobro ne zarađuje", doğrusu "On ne zarađuje dobro". **Öznesiz 2. çoğul örnek cümle emirdir** ("Obavestite nas do petka.", "Pratite znakove za centar."): başına "Vi" eklenmez, hiçbir fiil sınavı sorusuna girmez. Tartışmaya açık: "Mi subotom ne čistimo stan", "Ja leti ne plivam u moru" gibi zaman zarfı + ne kabul edildi (doğal).


## Çoğul Yalın ve Akuzatif (22 Kasım 2026)

"Ovo su stolovi", "Vidim stolove", "Imam dve sestre" değil — sayısız çoğul: "Volim knjige", "Deca su u parku". Kural `utils/plural.ts`, veri `data/pluralData.ts`. Kullanıcıya "A2" denmez.

- **Kapsam elle tutulur** (`PLURAL_IDS`): sayılabilen 90 isim (`COUNTABLE_IDS`) + otac, muž, profesor, učenica, oko, uho. Sayılamayan (hleb, voda) ve çoğul-only (vrata) isimler yok.
- **Kural 96 ismin 86'sını çözüyor.** -a'lı dişil ve eril (deda) → -e; ünsüzlü dişil → +i; nötr → -a (jaje → jaja da kuraldan: -et- genişlemesi çoğulda yok); akuzatif üçünde de yalınla aynı. Eril gövde **tekil genitiften** okunur (stola → stol-, zadatka → zadatk-): tek heceli (yalın tekilden sayılır) → +ovi / yumuşak ünsüzden sonra +evi (gradovi, čajevi, noževi, ključevi), çok heceli → +i. Yalında -i'den önce k / g / h → c / z / s ve "tc" → "c" (učenici, zadaci); **akuzatifte ses değişimi yok** (učenike, zadatke) — asıl tuzak bu.
- **10 biçim veride** (`PLURAL_OVERRIDES`, wordId ile): sati (*satovi "kol saatleri" demek), dani, zubi, prsti, psi, očevi, braća / braću ve deca / decu (toplu çoğul, dişil tekil gibi çekilir: "Deca su ovde", "Vidim decu"), oči, uši (eski ikil). Test her istisnanın gerçekten gerekli olduğunu da sınar.
- **Evro → evri / evre** kuraldan (eril, -o düşer). Tartışmaya açık değil ama sahibi bakabilir.
- Mutasyonla sınandı: -evi'yi kaldırmak, "tc" → "c"'yi kaldırmak, ses değişimini kaldırmak, akuzatife ses değişimi uygulamak, tek heceli dalı kaldırmak, genitif istisnasını yok saymak, heceyi gövdeden saymak, -a'lı erili dişil saymamak, pas ve brat istisnalarını silmek — onu da testi kırıyor.
- **`plural` soru tipi:** "Ovo su ___." → stolovi, "Vidim ___." → stolove. Kalıplar (`PLURAL_FRAMES`) isimleri kendisi seçer: Ovo su (eşya, yiyecek, sofra takımı), Gde su (kişi, hayvan), Ovde su (yerler), Kupujem, Vidim, Volim (film, şarkı, konser, hayvan), Perem (ruke, zube, sofra takımı), Učim (reči, pesme), Radim (zadatke, ispite). **Sayılamayan içecekler (kafa, čaj, pivo, sok), zaman birimleri ve para hiçbir kalıpta yok:** "Volim kafe" kahve fincanları / kafeler demek; çoğulları sayıyla anlamlı. Oko, uho, prst kalıpta yok, yalnızca ekranda.
- **Şıklar:** öteki hâlin çoğulu, tekil yalın ve akuzatif, çoğul genitif, tekil instrumental (nötr ve ünsüzlü dişilde yalın = akuzatif = çoğul genitif olduğu için gerekli: selo / sela / selom) ve erilde iki tipik hata — öteki ek (*gradi, *telefonovi) ve akuzatife ses değişimi (*zadace). **Başka bir ismin gerçek çoğulu şık olmaz:** učenik için *učenice tuzak olurdu ama "kız öğrenciler" demek, "Vidim učenice" doğru Sırpça.
- **Konu testi:** 5 yalın + 7 akuzatif (`PLURAL_QUIZ_MIX`), her isim bir kez; önce bir ses değişimi (učenik / zadatak), bir düzensiz çoğul, en az 6 eril (dişil ve nötrde iki hâl aynı, fark erilde).
- **Karışık quizde YOK** (sayı ve zamirlerdeki gibi): soru kalıba bağlı. 34. ünitenin tekrarı çoğulu sorulan isimlerle kelime tekrarı.
- Mutasyonla sınandı (ikinci adım): ses değişimi, düzensiz ve eril aşamalarını kaldırmak, "gerçek çoğul" süzgecini kaldırmak, instrumental şıkkı kaldırmak, açıklamadan akuzatif ve ses değişimi cümlelerini silmek, "Volim" kalıbına kafa eklemek, isim tekrarına izin vermek — dokuzu da testi kırıyor.
- **Datif / lokativ / instrumental çoğul (23 Kasım):** üçü tek biçim, `PluralForms` dört alana çıktı (`dativeLocative`, `instrumental`). -a'lı dişil ve eril → -ama (ženama, dedama); ünsüzlü dişil → +ima (rečima); nötr → -ima (selima, jajima); eril → **yalın çoğulun gövdesi** + -ima, yani -ov- / -ev- ve ses değişimi korunur (gradovima, čajevima, učenicima, zadacima). Akuzatif gövdesinden kurulsaydı *učenikima çıkardı — mutasyonla sınandı.
- **Tuzak: -a'lı dişilde ses değişimi yok** (ruka → tekil datif ruci, ama çoğul rukama; knjigama). Test bunu ayrıca sabitler.
- **Toplu çoğullar ayrılır:** braća / deca dişil tekil gibi çekilir: datif-lokativ braći / deci, instrumental braćom / decom ("sa decom", *sa decima değil). Bu yüzden datif-lokativ ile instrumental ayrı alan; öteki 94 isimde aynı.
- 10 istisnanın dört biçimi de veride elle (satima, danima, psima, očevima, očima, ušima…). Bağımsız tablo (96 isim) dilbilgisinden yazıldı. Mutasyon: -ama → -ima, eril gövdeyi akuzatiften almak, nötrde -ama, ünsüzlü dişilde -ama, braćom → braći, deci → decima — altısı da testi kırıyor.
- **Not, kelime listesi dışı:** tek heceli her eril -ovi almaz: konj → konji, gost → gosti, put → putevi. Listeye böyle bir isim girerse istisnaya yazılmalı.
- **35. ünite "Sa Prijateljima"** (`u35_plc` + `u35_l1` tekrar, u34'ün ardında; dilbilgisi rotası `PluralCases`, ekran `PluralCasesScreen`). Soru tipi yine `plural`, kalıplar ayrı liste (`PLURAL_OBLIQUE_FRAMES`): datif "Pomažem ___", "Dajem poklone ___"; lokativ "Pričamo o ___", "Živimo u ___"; instrumental "Idem u park sa ___", "Pričam sa ___". Hepsi tekilde öğretilmiş fiil + edat. Kişi kalıplarında otac / muž yok ("Pomažem očevima" yapay); parkta hayvanlardan yalnızca psi.
- **Şıklar:** yalın ve akuzatif çoğul, aynı hâlin tekili (gradu / gradom; yönerge "çoğul" diyor), dişilde *-ima (*ženima), erilde öteki ek (*gradima, *telefonovima) ve ses değişimini unutmak (*učenikima, *zadatkima); toplu çoğulda öteki hâl (deci ↔ decom) ve *decima / *braćima. **Başka ismin gerçek çoğulu şık olmaz:** učenica için *učenicima yanlış değil, "erkek öğrencilere" demek; süzülür. Kendi tekili (učenici, kız öğrenciye) süzülmez.
- **Konu testi:** 7 datif-lokativ + 5 instrumental (`PLURAL_OBLIQUE_QUIZ_MIX`), her isim bir kez; önce bir toplu çoğul instrumentalde (sa decom / sa braćom), bir ses değişimi, en az üç -ama. Sonra instrumental, en son geri kalanı: instrumental kalıpları yalnızca kişi + psi alır, datif kişileri bitirirse ~%0,5 testte 11 soru çıkıyordu (tam suite'te yakalandı; test 300 tura çıktı, 4000 turda 0 eksik).
- **Tartışmalı, sahibine:** doğru-yanlışa dönen soruda tekil şık gösterilirse cümle ("Pomažem sestri.") dilbilgisel olarak doğru Sırpçadır ama "yanlış" sayılır; 34. ünitede de aynı ("Vidim grad."). Gerekirse çoğul sorularında tekil şık doğru-yanlışa hiç girmemeli.
- Mutasyonla sınandı (soru katmanı): toplu çoğul aşamasını, -ama aşamasını, *-ima / *decima / *učenikima şıklarını, "üç hâl aynı" cümlesini, toplu çoğul açıklamasını, "gerçek çoğul" süzgecinin kendi-biçim istisnasını kaldırmak ve kişi kalıbına otac eklemek — dokuzu da testi kırıyor.
- Seviye testine girmedi (u33-u35 dışarıda, u34 gibi).
- Sıfat çoğul uyumu: aşağıda, Sıfat Uyumu > Çoğulda sıfat.

## Hâllerde sıfat ve zamir (23 Kasım, 43. ünite "U Našem Novom Stanu")

Hâl modülleri yalnızca ismi çekiyordu; sahibin isteğiyle her hâl ekranının sonuna ortak bir bölüm (`components/grammar/CaseAgreementSection`) ve ayrı bir modül (`CaseAgreement`, ekran `CaseAgreementScreen`, ders `u43_agr`) eklendi.

- **Sıfat: kural, istisnasız.** `utils/adjectiveCase.declineAdjective`: gövde dişil tekilin -a'sız hâli (kayan a ve -ao/-eo → -l- orada çözülmüş: dobr-, topl-, cel-). Eril/nötr genitiv -og, datif-lokativ -om, instrumental -im; palatal gövdeden sonra -eg / -em (lošeg, svežem, poslednjem). Dişil -u, -e, -oj, -om. Akuzatif: dişil -u, nötr ve cansız eril yalın, **canlı eril genitif** (Vidim dobrog prijatelja). Uzun biçimler (novoga, novome) ve kısa eril genitif (nova) A1'de yok.
- **İşaret ve iyelik zamirleri elle** (`data/caseAgreementData`): moj / tvoj kısa biçim alır (mog, mom; kuralın vereceği mojeg eski ve seyrek), ovaj / taj / onaj gövdeyi kısaltır (ovog, tog). naš, vaš, njegov, njen, njihov sıfat kuralıyla birebir; test ikisini karşılaştırır, biri kayarsa kırılır.
- **Şahıs zamirleri** mevcut `pronounData` tablosundan (30. ünite); bölüm hâl başına uzun / kısa biçimi ve hâle özgü kullanım notunu gösterir (lokativ ve instrumentalde kısa biçim yok).
- **Soru elle seçilmiş 37 öbekle** (`AGREEMENT_ITEMS`: kalıp + niteleyen + isim + hâl). İsim öteki modüllerin kuralı + verisiyle çekilir, niteleyen sıfat kuralından ya da zamir tablosundan. Soru tipi `adjective`; kök "Živim u ___. (nov stan)". **Şıklarda isim hep doğru, yalnızca niteleyenin eki yanlış** (*novog stanu, *novoj stanu): öğretilen şey uyum, ismin hâli değil (o kendi modülünde). Tuzaklar bilinçli: -a ile biten eril isim (starom komšiji, našeg komšiju), palatal (svežeg hleba, poslednjem spratu), -ao (okruglim stolom). Konu testi her hâlden en az 2 öbek (`pickAgreementItems`).
- Doğrulama: 8 sıfatın 3 cins × 6 hâl bağımsız tablosu + 37 öbeğin elle yazılmış cevabı. Mutasyon: palatal -eg'i kaldırmak, canlı akuzatifi kaldırmak, dişil -oj → -i, moj'un kısa biçimini kaldırmak testi kırıyor.
- Karışık quize ve seviye testine girmedi. Cihazda görülmedi: bölümün beş hâl ekranında görünüşü, uzun satırlar (njegovog / njegove / njegovog) dar ekranda.

## A2 iş kelimeleri (27 Kasım, 48. ünite "Na Poslu")

- **kolega:** -a ile biten eril (komšija, deda gibi): cinsiyet istisnası wordId ile, canlı. Datif / lokativ *kolezi değil **kolegi**: kişi adlarında k/g/h ses değişimi yapılmıyor (lokativ istisnası, datif de oradan). "dva kolege" (2-4 + tekil genitif -e) diyalogda bilerek kullanıldı.
- **poslodavac:** canlı + kayan a; akuzatif kuralı canlı -ac'ta a'yı düşürmüyor (*poslodavaca), stanodavac gibi akuzatif istisnası `poslodavca`. Genitif / datif / instrumental (poslodavca, poslodavcu, poslodavcem) kuraldan.
- **Fiiller:** -ovati / -ivati → -uj- (organizujem, napredujem, zarađujem, sarađujem) notlu; upravljati instrumental ister (upravljam firmom), notta. Geçmiş ve gelecek hepsi kuraldan, yeni istisna yok.
- **Örnek cümlede bitmiş fiil:** çekim testi örnek cümledeki "sam/je + ortaç" biçimini şimdiki zaman sanıp eşleştiriyor; bitmiş fiillerin (zaposliti se, otpustiti, dogovoriti se, odobriti, prijaviti se) örneği "da + şimdiki zaman" ile yazıldı (Želim da se zaposlim, Šef mora da odobri…). Gelecek zamanlı örnek cümle de yasak (exampleSentences testi), "Sutra ću predstaviti" yerine "Moram da predstavim".
- **Bilinçli dışarıda:** pripremiti (spremati ile eşanlamlı şık), klijent (errands'taki stranka "müşteri" ile eşanlamlı), mušterija, zarada (plata), računar / mejl (kompjuter, imejl var), godišnji odmor (odmor var), zakasniti (`aspect` partisine), otkaz isim olarak (yerine "dati otkaz" öbeği; ikisi aynı soruda eşanlamlı şık olurdu), koleginica (kolega ile aynı çeviri).

## A2 okul kelimeleri (28 Kasım, 49. ünite "Na Fakultetu")

- **Kayan a:** semestar → semestra, amfiteatar → amfiteatra, izostanak → izostanka. Kural kayan a'yı görmüyor; genitiv, datif / lokativ ve instrumental wordId ile override (akuzatif yalınla aynı, cansız). udžbenik / prosek eril -u ile, ses değişimi yok (udžbeniku, proseku).
- **književnost:** -ost dişil, cinsiyet istisnası. Instrumental uygulamadaki öteki -ost isimleri gibi **književnosti** (hrabrosti, zavisti); norm "književnošću"yu da kabul eder, iki biçim de doğru, uygulama tek biçim öğretiyor.
- **brucoš:** canlı (akuzatif brucoša), yumuşak ünsüzden sonra instrumental -em (brucošem; esej → esejem de öyle).
- **Fiiller:** polagati → polažem (g → ž), upisati → upišem (s → š), prepisivati → prepisujem, predavati → predajem (davati gibi) notlu. **pasti** düzensiz: padnem; geçmiş **pao** (kural *paso verirdi) ve gelecek **pašću** (kural *pasću; jesti gibi s + ć → šć) wordId istisnası. Bitmiş fiillerin (položiti, upisati, zapamtiti, oceniti, pasti) örneği "da + şimdiki zaman".
- **Dikkat (tuzak):** "upisuje" upisati'nin değil upisivati'nin biçimi; upisati'nin şimdiki zamanı upišem / upiše. Ders girişinde bu hata yapılmış, sözcük denetimi yakaladı.
- **Polagati / položiti:** iki ayrı anlam (sınava girmek / sınavı geçmek), aynı soruda şık olabilirler; çeviriler bu yüzden ayrık yazıldı.
- **Hâl rolleri:** kişi brucoš; eşya udžbenik, kreda, pernica (indeks ve lektira eşya değil: "Kupujem indeks" olmaz); konu predavanje, stipendija, esej, obrazovanje, književnost, takmičenje, nagrada, matura, eksperiment, ekskurzija; yer (hepsi "u") menza, amfiteatar, čitaonica, gimnazija.
- **Bilinçli dışarıda:** dişil eşler profesorka, studentkinja, nastavnica, učiteljica (erkek biçimle aynı çeviri, eşanlamlı şık; koleginica gibi), nastavnik (učitelj ile aynı "öğretmen"), naučiti / objašnjavati / odgovarati (var olan učiti / objasniti / odgovoriti ile görünüş çifti, `aspect` partisine), kurs (work'teki obuka "İş eğitimi, kurs" ile çakışır), srednja škola (gimnazija ile aynı "lise"), domaći zadatak (zadatak "ödev" ile eşanlamlı).

## A2 medya kelimeleri (28 Kasım, 50. ünite "Šta Ima Novo?")

- **-lac isimleri:** gledalac, slušalac, čitalac çekimde l → o ve kayan a: gledaoca, gledaocu, gledaocem (stanodavac'ın kayan a'sından farklı: kural *gledalca / *gledalaca veriyordu). Akuzatif (canlı), genitiv, datif / lokativ ve instrumental wordId ile override. Çoğul (gledaoci, gledalaca) henüz öğretilmiyor; ders diyaloğu tekil kullanıyor.
- **radio:** -o ile ama eril (auto gibi), cinsiyet istisnası. Çekimde gövdeye -j- girer: radija, radiju (override); instrumental **radiom** kuraldan doğru çıkıyor.
- **vest:** ünsüzle biten dişil (cinsiyet istisnası; reč, noć gibi). Instrumental tek heceli gövdede norm -ju: **vešću** (st + j → šć; so → solju, reč → rečju gibi override). "vesti" de duyulur; bu sınıf instrumental quizinde zaten sorulmuyor.
- **novine:** çoğul-only dişil (naočare, makaze gibi): novina, novinama kuraldan. Hâl kalıplarına (eşya) bilerek eklenmedi.
- **Kayan a:** članak → članka, snimak → snimka override; dokumentarac → dokumentarca kural (-ac) ile doğru. kritika → kritici (k → c) kural.
- **Fiiller:** emitovati → emitujem (-ovati → -uj-), komentarisati → komentarišem (s → š), lagati → lažem (g → ž, ležati ile karıştırılmasın diye not), čuti → čujem (-j-) notlu. Geçmiş (čuo, lagao) ve gelecek (čuću) kuraldan doğru; yeni istisna yok.
- **Hâl rolleri:** kişi voditelj, gledalac, slušalac, čitalac, urednik; eşya časopis, antena; konu vest, emisija, članak, serija, kritika, glasina, anketa, dokumentarac, skandal, kviz. istina ve tajna bilerek hiçbir kalıpta değil: konu kalıbında "Govorimo o istini" doğal ama "Mislim o tajni" tuhaf; tek tek kalıp seçimi gelecek bir tura.
- **Sıfat öbekleri (elle):** popularna pesma / serija, popularan film / kviz; aktuelna vest, aktuelan problem / članak; lokalni radio / kanal, lokalna vest / pijaca; svetski jezik / grad / skandal, svetska štampa; javni park / toalet / prevoz, javna biblioteka; zvaničan jezik / sajt / izvor, zvanična objava.
- **Hazırlık listesinden çıkanlar (eşanlamlı şık riski):** televizija (televizor "Television" ile aynı), informacija (znanje "Bilgi" ile aynı Türkçe), autor (pisac "Yazar"), reportaža (Türkçe "röportaj" intervju ile karışır), saznati (učiti "Öğrenmek"), privatan (poseban "Özel"), pratilac (üçüncü -lac yerine čitalac), laž (instrumental laži / lažju çift biçim). Yerlerine čitalac, antena, kritika, skandal, kviz, tajna, izmisliti, zvaničan.
- **Dikkat (tuzak):** ders girişi ve diyalog denetimi "to", "nije", "neko", "ovaj", iyelik zamirleri (moju, tvoju) ve sıfatların hâl biçimlerini (zvaničnu) bilinen sözcük saymıyor; diyaloglar bunlarsız yazıldı.

## A2 ilişki kelimeleri (28 Kasım, 51. ünite "Kako Ste Se Upoznali?")

- **Kayan a:** svekar → svekra, izlazak → izlaska (akuzatif / genitiv / datif-lokativ / instrumental override, gerektiği kadar). samac → samca, udovac → udovca: genitiv, datif ve instrumental (-cem) -ac kuralından doğru; yalnızca canlı akuzatif override (poslodavca gibi).
- **mladoženja:** -a ile ama eril (kolega, komšija gibi), cinsiyet istisnası; hâller -a isim gibi kuraldan (mladoženju, mladoženji, mladoženjom). Hâl kalıplarına bilerek alınmadı (sıfat uyumunda eril / dişil karışıklığı riski).
- **vernost:** -ost dişil istisna. Instrumental **vernosti**: uygulama -ost isimlerinde -i biçimini öğretiyor (hrabrosti, književnosti); vernošću da doğru ama tutarlılık için seçilmedi. Not metni "iz vernosti" örneğiyle.
- **podrška → podršci** (k → c) kuraldan doğru.
- **Fiiller:** slagati se → slažem se (g → ž), razvesti se → razvedem se, sresti → sretnem, raskinuti → raskinem, ćutati → ćutim (-ati ama -i- çekimi, ležati gibi) notlu. Geçmişte razveo se ve sreo wordId istisnası (kural *razvesao / *sresao verirdi); **istisna biçimi kuralın " se" ekini almadığı için dönüşlü fiilde se elle yazılı** (ilk dönüşlü istisna). Gelecekte razvešću se ve srešću (s + ć → šć) istisna. Altı fiilin örnek cümlesi şimdiki zamana çevrildi (çapraz denetim geçmiş zamanlı örneği "biçim yok" sayıyor; şimdiki biçim de elle tabloyu sınıyor). Ayrıca beş gövde değiştiren fiilin altı kişisi bağımsız tabloda: örnek cümle yalnızca bir kişiyi yakaladığı için slagati se / ćutati'nin öteki kişilerindeki mutasyon önce sağ kalıyordu.
- **Hâl rolleri:** kişi poznanik, svedok, kum, svekrva, svekar, partner; konu razvod, svađa, prijateljstvo, dogovor, sukob, nesporazum, izdaja, poseta, veridba, godišnjica. Durum adları (samac, udovica, udovac), simpatija ve vernost hiçbir kalıpta değil.
- **Sıfat öbekleri (elle):** veran muž / prijatelj, verna žena / prijateljica; grub / sebičan aile ve arkadaşlarla (sebično dete de); nežna majka / baka, nežan otac / muž / deda; razveden eşin kendisiyle değil ("razveden muž" çelişkili): razvedena majka / sestra, razveden otac / brat / prijatelj; zajednička kuhinja, zajednički stan / cilj / život, zajedničko kupatilo; ljubavno pismo, ljubavni film / život, ljubavna pesma / poruka.
- **Hazırlık listesinden çıkanlar:** ljubomora (zavist "Haset, kıskançlık" ile karışır), rastati se (otići "Gitmek, ayrılmak" ve raskinuti ile aynı anlam), udati se / oženiti se (venčati se "Evlenmek" ile aynı Türkçe; ayrıca "oženjen" yalnız erkek için, dişil biçimi tabloda yanlış öğretirdi), oženjen, kuma (kum'la aynı çeviri). Yedeklerden rodbina (rođak "Akraba") ve tašta / tast (svekrva / svekar) alınmadı. Yerlerine veriti se, veridba, godišnjica, zajednički, ljubavni.

## A2 spor kelimeleri (28 Kasım, 52. ünite "Ko Vodi?")

- **-a ile eril kişiler:** sudija ve sportista cinsiyet istisnası (kolega, mladoženja gibi); hâller -a isim gibi kuraldan (sudiju, sudiji, sudijom; sportistu, sportisti). Sıfat uyumunda eril / dişil karışıklığı riski yüzünden hâl kalıplarına alınmadı. Kadın sporcu (sportistkinja) bu partide yok.
- **poluvreme:** vreme gibi -men- genişlemesi; genitiv / datif-lokativ / instrumental override (poluvremena, poluvremenu, poluvremenom). Akuzatif nötr, değişmez.
- **Ses değişimi kuraldan doğru:** odbojka → odbojci (k → c), snaga → snazi (g → z; kolega'daki *kolezi istisnası kişi adlarına özgü).
- **Canlılar:** igrač, trener, navijač, šampion, kapiten (akuzatif -a), sudija ve sportista da canlı listesinde (kolega gibi).
- **Fiiller:** zagrejati se -em sınıfı (grejati → grejem gibi) notlu; smršati → smršam, boriti se → bore se ile birlikte altı kişilik bağımsız tabloda. Geçmiş ve gelecek kuraldan, yeni istisna yok.
- **Hazırlık listesinden çıkan:** istegnuti se. Geçmişi istegao se / istegnuo se ikiliği (ikisi de kullanılıyor, yazma sorusunda tek doğru cevap olmaz); ayrıca "ısınma esnemesi" anlamında asıl fiil istezati se, istegnuti daha çok "kas çekmek". Yerine boriti se (Mücadele etmek).
- **Çeviri çakışmasına bakılarak seçilenler:** trening EN "Training session, workout" (obuka "Training" ile aynı olmasın), igrač TR "Oyuncu (takımda, oyunda)" (glumac "Oyuncu"), navijati EN "To cheer for (a team)" (podrška "Support" ile aynı olmasın).
- **Hâl rolleri:** kişi igrač, trener, šampion, kapiten; eşya dres, reket; konu trening, pobeda, poraz, gol, maraton, prvenstvo, sezona, rekord; yer teren ("na": na terenu, idem na teren). navijač ("Imam navijača" tuhaf), medalja ("Kupujem medalju" olmaz), soyut isimler (snaga, kondicija) hiçbir kalıpta değil.
- **Sıfat öbekleri (elle):** sportska torba / odeća / patika, sportski kanal / teren; fizička vežba / snaga / kondicija, fizički posao, fizičko zdravlje; aktivan aile ve çocukla (aktivno dete, aktivan deda); izdržljiv igrač / sportista / šampion / brat, izdržljiva sestra; olimpijski bazen / šampion / rekord, olimpijska medalja; timski sport / trening, timska igra; nerešen rezultat / problem, nerešena utakmica.

## A2 çevre kelimeleri (28 Kasım, 53. ünite "Naša Planeta")

- **seme:** vreme ve poluvreme gibi -men- genişlemesi; genitiv / datif-lokativ / instrumental override (semena, semenu, semenom). Akuzatif nötr, değişmez.
- **Ses değişimi kuraldan doğru:** buka → buci, plastika → plastici (k → c). požar r'den sonra -om alır (požarom), kural doğru veriyor.
- **Canlılar:** insekt ve mrav (Vidim insekta / mrava); zmija dişil -a, akuzatif zaten -u.
- **Fiiller:** zagađivati -uj- (zagađujem, zagađuju), disati -em ve s → š (dišem, dišu) notlu; štedeti -im sınıfı, ekavski geçmiş štedeo / štedela kuraldan. topiti se ile birlikte dördü altı kişilik bağımsız tabloda. Yeni istisna yok. Örnek cümle testi için disati ve štedeti gövde listesine (dišem, štedimo).
- **Atılanlar ve gerekçe:** limenka (datifte limenci / limenki ikiliği), staklo (staklen "Cam" ile aynı Türkçe), klima (var olan "Klima" = klima cihazı; yerine klimatske promene öbeği), kontejner (kanta "Çöp kovası" ile eşanlamlı şık riski), zagrevati se (sport'taki zagrejati se "Isınmak" ile aynı Türkçe). Zaten vardı: priroda, smeće, đubre, kanta, biljka, pustinja, pećina, vodopad, talas, dolina, oblak, magla, oluja, led, vazduh, struja, ugalj, kesa, flaša, papir, čist, prljav, zelen, opasan, ugasiti, uključiti, isključiti, planeta, budućnost, fabrika.
- **Çeviri çakışmasına bakılarak seçilenler:** nafta TR "Ham petrol" / EN "Crude oil, petroleum" (ulje "Oil", benzin ile karışmasın), požar TR "Yangın" (vatra "Ateş"), zagađen TR "Kirli, kirlenmiş (hava, su)" (prljav "Kirli"; ikisi aynı soruda şık olursa belirsizlik riski düşük ama sabah bakılsın).
- **Hâl rolleri:** eşya karton, seme; konu zagađenje, smog, ekologija, reciklaža, energija, nafta, suša, poplava, zemljotres, požar, vulkan; yer elektrana ("u": u elektrani). Malzemeler (plastika, ambalaža), hayvanlar ve soyut isimler (toplota, zaštita, buka) hiçbir kalıpta değil.
- **Sıfat öbekleri (elle):** ekološki problem, ekološka kesa / hrana; zagađen vazduh / grad, zagađena voda / reka, zagađeno more / jezero; organski otpad, organska hrana, organsko voće / povrće / mleko; obnovljiva energija, obnovljiv izvor; prirodan sok, prirodna hrana, prirodno sredstvo; divlja životinja / mačka, divlji konj, divlje cveće; zaštićena vrsta / životinja / šuma / biljka.

## A2 bayram ve gelenek kelimeleri (29 Kasım, 54. ünite "Praznici i Običaji")

- **anđeo:** -o ile biter ama eril (cinsiyet istisnası); sondaki -o aslında -l, posao / ugao gibi: anđela, anđelu, anđelom. Canlı: Vidim anđela (akuzatif override).
- **orkestar:** kayan a (orkestra, orkestru, orkestrom); cansız, akuzatif değişmez.
- **čestitka:** -tk- grubunda ses değişimi yok, tetka → tetki gibi: čestitki (lokativ override; kural *čestitci veriyordu). harmonika → harmonici (k → c) kuraldan doğru.
- **Bajram, Ramazan:** büyük harfle (bayram adı); doğruluk tabloları küçük harfle karşılaştırır. Lokativ o Bajramu, o Ramazanu.
- **muzičar, vašar:** r'den sonra -om (muzičarom, vašarom), kural doğru; pečenje nj'den sonra -em.
- **Sıfatlar:** svečan'da a kaymaz (svečana, svečano; prostran gibi, sıfat istisnası); tradicionalan kayan a kuraldan (tradicionalna); -šnji (uskršnji, novogodišnji) yumuşak gövde: nötr -e.
- **Fiiller:** 12 fiil düzenli; yedisi bitmiş görünüşte (ukrasiti, pokloniti, nazdraviti, ugostiti, okupiti se, ispratiti, obeležiti), örneklerde şimdiki zaman yalnızca "da" ile ya da genel doğrularda (Za Božić se cela porodica okupi). Beşi altı kişilik bağımsız tabloda.
- **Atılanlar ve gerekçe:** jelka (datifte jelci / jelki ikiliği), maska (aynı ikilik riski), proslava (slavlje "Kutlama" ile aynı anlam), dekoracija (ukras ile eşanlamlı), krsna slava (slava ile aynı Türkçe), pozivati (pozvati var), darivati (pokloniti ile eşanlamlı), paliti (upaliti "Yakmak" ile aynı Türkçe), mladenci (çoğul-only), Deda Mraz (iki kelime birlikte çekilir), lampice (çoğul-only), svetac (kayan a + -em; sonraya). Zaten vardı: praznik, rođendan, Božić, Uskrs, Nova godina, slava, poklon, torta, sveća, venčanje, svadba, slavlje, gost, domaćin, žurka, zabava, ponoć, običaj, tradicija, zdravica, kolo, nošnja, ples, pesma, kolač, crkva, ukras, balon, iznenađenje, godišnjica, festival, koncert, zvono, razglednica, slaviti, čestitati, pozvati, dočekati, plesati, pevati, svirati, poželeti, praznični, veseo, Sve najbolje!
- **Çeviri çakışmasına bakılarak seçilenler:** Bajram TR "Ramazan ya da Kurban Bayramı" (praznik "Bayram, resmî tatil" ile aynı olmasın), nevesta TR "Gelin (düğündeki)" (snaja "Gelin"; mladoženja gibi), svečan EN "Formal, ceremonial" (praznični "Festive"), česnica EN "loaf" (sözlükte "bread" araması yalnızca hleb ve kifla döndürsün).
- **Hâl rolleri:** kişi sveštenik, nevesta, muzičar; eşya čestitka, pozivnica, kostim, pečenje, sarma, ikona, truba, harmonika; konu vatromet, doček, karneval, imendan, Bajram, Ramazan, post; yer vašar ("na": na vašaru) ve džamija ("u"). anđeo ("Idem kod anđela" tuhaf), gozba, trpeza, molitva ve evde yapılan česnica / badnjak hiçbir kalıpta değil.
- **Sıfat öbekleri (elle):** svečana večera / haljina / atmosfera, svečan ručak / doček, svečano odelo; božićni poklon / ukras / post, božićna pesma / večera; uskršnje jaje, uskršnji ručak / post; novogodišnja žurka / čestitka, novogodišnji poklon / vatromet / doček; rođendanska torta / žurka / čestitka / sveća, rođendanski poklon; tradicionalna nošnja / muzika / kuhinja, tradicionalno jelo, tradicionalan običaj / ples.
- **Ders girişleri:** jaje'nin çoğulu (jaja) sözlük biçimlerinde yok, diyalog tekille kuruldu (crveno jaje, uskršnje jaje). Kaynaşık gelecek (ukrasiću) ve "moj" henüz öğretilmiş sayılmıyor; yerine "Mogu da ukrasim", sahipsiz isim.

## A2 fiil görünüşü çiftleri (29 Kasım, 55. ünite "Vid Glagola")

- **Parti = eksik eşler.** Aday çiftlerin hemen hepsinde bir üye zaten vardı (pisati, čitati, kupovati, dati…). 50 yeni fiil `aspect` kategorisinde; var olan 45 fiilin kimliği ve çevirisi değişmedi, yalnızca `tags`'e `aspect:<bitmemiş mastar>` eklendi (`aspect:pisati`). İki çift tamamen yeni: pričati / ispričati, ostaviti / ostavljati. Etiket elle yazılır; önek tahmin edilemediği için (na-pisati, s-kuvati, u-raditi) mastardan türetilmez. Saf yardımcılar `utils/aspect.ts`.
- **Çeviri notu.** Eşin karşılığı aynı olduğu için yeni üyeye not eklendi: bitmiş fiil "(bitmiş)" / "(completed)", bitmemiş fiil "(süren, tekrarlanan)" / "(ongoing, repeated)". Tamamen yeni çiftlerde temel üye (pričati, ostaviti) notsuz.
- **Tek doğru cevap.** `pickDistractors` görünüş eşini çeldirici yapmaz ve iki çeldiricinin eş olmasına da izin vermez; `orderForWordMatch` eşi eşleştirme bloğunun gerisine kaydırır (aynı anlamlı kelimelerdeki kuralın aynısı). Test: yalnızca çiftlerden oluşan havuzda 200 üretim × iki dil.
- **sesti çiftsiz.** Gerçek eşi sedati (seyrek); sedeti "oturuyor olmak" durum fiilidir, çift sayılmadı. Not çekim kartında.
- **Örnek cümleler.** Bitmiş fiillerin örnekleri "da + şimdiki zaman" kalıbında (Moram da napišem pismo baki.): bitmiş fiil şimdiki zamanda tek başına pek kullanılmaz ve çekim testi örnekte şimdiki zaman biçimi arıyor.
- **İstisnalar (wordId ile).** Geçmiş: prevesti → preveo, pojesti → pojeo, pomoći → pomogao, sesti → seo (kural *seso), obući se → obukao se. Gelecek: prevešću, poješću, sešću (s + ć → šć); pomoći ću ve obući ću se -ći kuralıyla ayrı. Şimdiki zaman elle: napišem, prevedem, pojedem, popijem, operem, dajem, šaljem, počinjem, odlučujem, posećujem, pokazujem, pomognem, sednem, ustanem, obučem se / obuku se.
- **Sonraya.** Kelime kartında eşi gösteren satır (UI) ve görünüş dilbilgisi modülü bu maddede değil.

## A2 hareket fiilleri (29 Kasım, 56. ünite "Glagoli Kretanja")

- **40 fiil, `motion` kategorisi.** Var olan -ći fiillerinin (ući, otići, preći, proći, sići, stići) bitmemiş eşleri (-laziti, stizati), üç tamamen yeni çift (prići / prilaziti, obići / obilaziti, poći / polaziti, popeti se / penjati se), nositi ailesi (donositi; odneti / odnositi; preneti / prenositi; uneti, izneti), dovesti / dovoditi, odvoziti, prevoziti, leteti ailesi (odleteti, doleteti, poleteti, sleteti, preleteti), trčati ailesi (otrčati, dotrčati, pretrčati), preplivati, prošetati, odšetati, spustiti se, zaobići, naići.
- **Görünüş etiketi burada da.** Eşi olan her fiil `aspect:<bitmemiş mastar>` taşır, şık filtresi aynı (fiil görünüşü bölümü). Var olan izaći / izlaziti de bu turda etiketlendi. Anahtar çakışmasın diye vraćati se'nin anahtarı `vraćati-se` (aspect partisindeki vraćati "geri vermek" ayrı çift).
- **Bilinçli olarak alınmadı:** krenuti / kretati (poći ile aynı anlam, eşanlamlı şık riski), zaustaviti se (stati var), doleteti / poleteti / sleteti'nin bitmemiş eşleri doletati / poletati / sletati (yazımı ve çekimi -ećem / -ećeš ile ayrı bir parti ister), prevesti "taşımak" anlamı (prevesti 55. ünitede "çevirmek" olarak var; prevoziti çiftsiz).
- **İstisnalar (wordId ile).** Geçmiş: prići → prišao, obići → obišao, poći → pošao, zaobići → zaobišao, naići → naišao (ići → išao gibi), dovesti → doveo. Gelecek: dovešću; -ći fiilleri kuralla ayrı (prići ću). -neti fiilleri geçmişte ve gelecekte kurala uyar (odneo, odneću), şimdiki zaman elle (odnesem).
- **leteti ailesi `regular`.** -eti → -im, videti → vidim gibi; trčati ailesi ise trčati gibi `stem_change` + not.
- **Test notu.** "Prezent quizi her fiili kapsar" testi rastgele kapsama ölçüyor; fiil sayısı 306'ya çıkınca 200 tur sınırda kaldı, 500 tura çıkarıldı (kural değişmedi).
