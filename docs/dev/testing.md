# Testler

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Testler

`npm test` — 46 dosya, 1787 test (21 Kasım 2026). Hedef **saf mantık**: gramer verisi, kural türetmeleri ve soru üretimi. Ekran/render testi yok (bilinçli: UI bu projede hızla değişiyor, asıl kırılgan yer içerik doğruluğu).

| Dosya | Neyi sabitler |
|---|---|
| `utils/__tests__/transliterate.test.ts` | 130 kelime + örnek cümlede gidiş-dönüş kayıpsızlığı, digraflar, istisnalar |
| `data/__tests__/nounData.test.ts` | 638 ismin **bağımsız doğruluk tablosu** (620 kural + 18 istisna; 20 Kasım'da reč, bolest, ljubav, radost, leđa eklendi), isim sayılan her kelimenin tabloda olması, "Sto" ikiliği |
| `data/__tests__/conjugationData.test.ts` | 540 biçim (90 fiil, `verbs` + `actions`), 32 düzensiz/gövde değiştiren fiilin elle sabitlenmiş biçimi, dönüşlülükte "se" tutarlılığı, örnek cümlelerle çapraz doğrulama |
| `data/__tests__/lessonData.test.ts` | Müfredat kapsamı: 130 kelimenin tamamı bir derste geçiyor mu |
| `services/__tests__/lessonService.test.ts` | Kilit türetme kuralı |
| `services/__tests__/quizService.test.ts` | `generateQuizGroups` değişmezleri (zamir↔cevap uyumu dâhil) |
| `utils/__tests__/pastTense.test.ts` | 90 fiilin ortacı (9 istisna: -ći'li sekiz fiil + jeo), "jeso" tuzağı, özne uyumu tablosu |
| `utils/__tests__/accusative.test.ts` | 55 + 61 (+ 300 isim: okul/iş, sağlık/duygu, mutfak, kıyafet/alışveriş, teknoloji/ev, yolculuk/doğa) **bağımsız akuzatif tabloları** (brata, oca, dedu, roditelje, šefa, pisca, kupca) + örnek cümlelerle çapraz doğrulama ("Zatvori vrata", *vratu değil) |
| `utils/__tests__/answerMatch.test.ts` | Yazma puanlaması: işaret eksikliği, đ→dj/d, Kiril girdi, kısa kelimede tolerans yok |
| `utils/__tests__/streak.test.ts` | Seri + koruma harcama/kazanma, açılışın seriyi uzatmaması, hafta şeridi, yerel tarih (UTC hatası), ay/yıl sınırı |
| `utils/__tests__/xpCalculator.test.ts` | Artan seviye eşikleri |
| `utils/__tests__/premium.test.ts` | Pro hakkının süresi, 7 günlük deneme, günlük sayaç sıfırlama, ders/konuşma sınırları, seviye 4-5 kilidi, euro biçimi |
| `utils/__tests__/skills.test.ts` | Az kanıtta düşük puan, yakın geçmişin ağırlığı, tip→beceri eşlemesi, seviye ortalaması, geri bildirim önceliği |
| `utils/__tests__/confusions.test.ts` | Karıştırılan kelime tespiti (iki dilde, dilbilgisi hariç), yönsüz çift sıralaması |
| `data/__tests__/legal.test.ts` | Yasal metinlerin TR/EN eşliği, doldurulmamış yer tutucu yok, deneme/fiyatın koddakiyle aynı olması |
| `utils/__tests__/weakWords.test.ts` | Zayıflık ve "2 doğruyla mezuniyet" kuralı, sıralama |
| `utils/__tests__/reminder.test.ts` | Hatırlatma planı (hedef bittiyse bugün sessiz) + cümle parçalayıcı |
| `utils/__tests__/session.test.ts` | Oturum motoru: yanlış sona eklenir, ilerleme yalnız doğruda dolar, can biter, ses düşürme |
| `utils/__tests__/hearts.test.ts` | Can dolumu, çapa, pratik ödülü, saat geri alma |
| `utils/__tests__/memory.test.ts` | 1-2-4-7-14-30 merdiveni, yanlışta iki kutu geri, zorluk çarpanı, tekrar takvimi, hafıza gücü, pratik sıralaması, seviye profilleri |
| `utils/__tests__/exerciseFeedback.test.ts` | Geri bildirim paneli metni |
| `utils/__tests__/alphabetQuiz.test.ts` | Harf soruları (tuzak harf şıklarda) + 5 dilbilgisi konu testinin 12 soru/doğru tip değişmezleri |
| `utils/__tests__/timedMatch.test.ts` | Hızlı tur tahtası (tekrar yok, aynı anlam iki kez yok — iki dilde) |
| `i18n/__tests__/i18n.test.ts` | TR/EN sözlük anahtar eşliği, boş metin yok, tekil/çoğul |
| `data/__tests__/englishContent.test.ts` | İngilizce içerik eşliği: örnek cümleler, ders/kategori adları, not alanları |
| `data/__tests__/readingData.test.ts` | Diyalog/hikâye bütünlüğü: iki dilde çeviri, Kiril gidiş-dönüş, sorulan replikte şıkların tekliği, kanıt cümlesi aralıkta, çeviri sorusuna yetecek dizilebilir cümle |
| `services/__tests__/readingQuiz.test.ts` | Okuma alıştırması: replikler diyalog sırasıyla ve doğru bağlamla, anlama şıkları iki dilde, çeviri soruları farklı cümlelerle, seste kapalıyken dinleme yok, okuma kimlikleri kelime listesinde yok |
| `utils/__tests__/adjective.test.ts` | 73 sıfatın **bağımsız üç cins tablosu** (niska, uska, slatka, kisela, svetla, drugačije) (kayan a, -e nötr, topla/teška/bela), sorunun ismin GERÇEK cinsiyetine uyması (deda, auto), anlamlı isim eşleşmesi (tat → yiyecek, ses → taşıt/alet, boyut → eşya/kıyafet; "sto" eşsesliğine dayanıklı), çoğul isim yok |
| `utils/__tests__/genitive.test.ts` | 638 ismin **bağımsız genitif tablosu** (ses değişimi yok: banke, gramatike; kayan a: zadatka, sna, kašlja; ramena; kayan a: petka, oca; deteta, stola, soli, çoğullar), gereksiz override yok, iz/sa = lokativin u/na, dört soru kalıbı, konu testinde her kalıptan en az 2, karışık quizde "Nema" yok. Mutasyonla sınandı: ses değişimi eklemek, kayan a’yı kaldırmak, ünsüz dişili -e yapmak, bir override silmek, deda kuralını bozmak testi kırıyor |
| `utils/__tests__/instrumental.test.ts` | 638 ismin **bağımsız instrumental tablosu** (-om/-em: mužem, čajem, bratom, zavojem, osećajem; kayan a: novcem, petkom, ocem; solju, detetom, stolom), gereksiz override yok, beş soru kalıbı, kalıp listelerindeki her kimlik bir isim, konu testinde her kalıptan en az 2, karışık quizde yalnızca kişi/ulaşım. Mutasyonla sınandı: j/c’yi sert saymak, -em’i kaldırmak, nötr -e’yi -om yapmak, solju’yu silmek, kayan a’yı kaldırmak testi kırıyor |
| `utils/__tests__/dative.test.ts` | 638 ismin **bağımsız datif tablosu** (majci, knjizi, šefu, piscu, tuzi, baki, ćerki, dedi, komšiji, ocu, prodavcu, detetu, roditeljima), datif = lokativ paylaşımı, akuzatif/datif ayrımı (brata / bratu), iki soru kalıbı, konu testinde her kalıptan en az 5, karışık quizde yalnızca kişi ve aile quizinde datifin gerçekten çıkması. Mutasyonla sınandı: istisnaları geçirmemek, *dedu, ses değişimini kaldırmak, baki'yi silmek testi kırıyor |
| `utils/__tests__/vocative.test.ts` | 49 kişi isminin **bağımsız vokativ tablosu** (brate, sine, oče, mužu, prijatelju, radniče, prodavče, pišče, sestro, bako, učenice, dete; iki biçimliler: konobaru/konobare, deda/dedo), iki biçimlilerin quizde sorulmaması, gereksiz override yok, şıklarda akuzatif/datif/yalın tuzakları, açıklama dalları, konu testinde aile ve kişiden en az 4, karışık quizde yalnızca 28. ünite tekrarında (u1 ve u8'de yok), sözlükte brate → Brat. Mutasyonla sınandı: k/g/h değişimi, -ica, yumuşak -u, override'lar, nötr değişmezliği |
| `utils/__tests__/future.test.ts` | 90 fiilin **bağımsız kaynaşık gelecek zaman tablosu** (radiću, biću, ješću, ići ću, igraću se, hteću, praću) + 6 fiilde altı kişi, kısa biçimlerin Hteti'den okunması, "ja ću se igrati" sırası, açıklama dalları, sorulmayan fiiller (hteti, moći, dönüşlü yardımcı türü), konu testinde iki türden en az 5. Mutasyonla sınandı: ješću, -ći ayrı yazımı, yardımcı türetme, dönüşlü "se" |
| `utils/__tests__/pronouns.test.ts` | 10 zamirin **bağımsız beş hâl tablosu** (uzun/kısa: mene/me, njemu/mu, nju/je, nje/je, nama/nam, sobom), yalnızca "ona"nın akuzatif/genitivde ayrılması, ekran şablonlarının elle yazılmış cümlelere dolması, **klitik sırası** dokuz elle yazılmış cümleyle (Dao mi ga je, Da li si mu ga dao, Sviđa mi se, Bojim ga se, Ja ću ti ga dati, Video sam je), sıra şıkları (ga ti, tebi ga, te ga; "ga ga" yok), kısa kalıpta vurgulu uzun biçimin şık olmaması, edattan sonra kısa tuzak (akuzatif hariç), özne dışlaması, konu testinde 5 kısa + 5 uzun + 2 sıra. Mutasyonla sınandı (8 mutasyon) |
| `utils/__tests__/numbers.test.ts` | Sayı → biçim tablosu (1, 21, 101 yalın; 2-4, 22-24 paukal; 11-14, 111-112 çoğul genitif), sayı yazımı (jedna, dve, dvadeset jedna), 88 sayılabilen ismin **bağımsız çoğul genitif tablosu** (sati, meseci, sestara, olovaka, svezaka, torbi, studenata, ključeva, braće, dece), listede olmayan sınır kelimeleri (mesta, pisama, turista, agenata), gereksiz istisna yok, elle yazılmış 34 ifade (dva stola, pet sati, dvadeset jedna jabuka, četiri jajeta). Mutasyonla sınandı (8 mutasyon). Quiz katmanı: elle yazılmış 33 tam kalıp cümlesi (Pet čajeva, molim; Karta košta jedan evro; Vidim šest pasa; U gradu ima dvadeset prodavnica), her kalıp × isim × sayı geçerli soru kurar, akuzatif kalıbında son basamağı 1 olan sayı yok, dete hiçbir kalıpta yok, brat yalnızca 2-4, şık tablosu, konu testi (12 soru, her isim bir kez, en az bir 11-14), ekran cümleleri (Sada su dva sata, Godina ima dvanaest meseci). Mutasyonla sınandı (9 mutasyon) |
| `utils/__tests__/negation.test.ts` | Olumsuz şimdiki zamanın **bağımsız tablosu** (nisam, nemaju, nećeš, ne mogu, ne znam, ne igram se), yalnızca biti / imati / hteti kaynaşır, öteki her fiilde ayrı "ne"; "li" ve "da li" soruları (Je li, Jeste li, Igraš li se, Da li se igrate), kısa cevaplar (Da, jesam / Ne, ne znam). Mutasyonla sınandı (7 mutasyon) |
| `utils/__tests__/donut.test.ts` | Halka grafik: yüzdelerin toplamı 100 (en büyük kalan), boş veri, tek dilim tam halka, boşluk + yuvarlak uç payı, küçük dilime en az açı (üst üste binmez), large-arc bayrağı, dilim etiketi eşiği, yeni kelime sayısı eksiye inmez |
| `data/__tests__/exampleSentences.test.ts` | Örnek cümle denetimi: her kelimede SR/TR/EN cümle, iki kelime aynı cümleyi paylaşmaz, yalnız Latin, henüz öğretilmeyen gelecek zaman yok (ayrı klitik ću/ćeš… ve mastardan kaynaşık videćemo/radiću; "hoću", "kuću", "noću" yakalanmaz). Denetimin kendisi de sınanır (kaynaşık dal kapatılınca test kırılıyor) |
| `data/__tests__/caseRoles.test.ts` | 22-27. ünitelerin isimlerinin hâl rolleri: bağımsız u/na tablosu (27 yer: na sastanku, na peronu, u luci), kişi/eşya/konu/yer → kalıp eşlemesi, elle yazılmış cümleler (Idem kod zubara, Pomažem kupcu, Pričam sa piscem, sa sastanka, Idem prema severu, Nema maslaca), listede olmayan isimler (Stomak, Ukus, Vuna) sorulmaz, karışık quiz kuralları korunur. Mutasyonla sınandı |
| `utils/__tests__/dictionary.test.ts` | Sözlük: işaret/Kiril/Türkçe karakter katlama, eşleşme sırası, abeceda ≠ azbuka sırası, digraf baş harfleri, çekimli arama (fiil, ortaç, beş hâl: knjige → Knjiga, ocem → Otac, polaska → Polazak, majci → Majka; mutasyonla sınandı) |

**Doğruluk tabloları kuraldan türetilmez, dil bilgisinden yazılır.** Testin değeri tam olarak bu: kural + istisna listesi bağımsız bir tabloyu üretebiliyor mu? Kural değişir ya da bir istisna düşerse test kırılır.

**Veritabanına dokunulmaz.** `test/mocks/expo-sqlite.js` yalnızca import zincirinin Node altında çökmemesini sağlar. Sahte, açma denemesinde sessizce boş nesne dönmek yerine **gürültülü şekilde hata verir** — bir test farkında olmadan veritabanına uzanırsa bunun görünmesi isteniyor. Veritabanı davranışı test edilecekse bu sahte YETMEZ; entegrasyon testi ve gerçek cihaz gerekir.

**Jest alias'ları `jest.config.js`'te tekrarlanır.** Metro `tsconfig.json` path'lerini native destekler, Jest desteklemez — biri değişirse diğeri de değişmeli.

Yeni testler (29 Eylül) de mutasyonla doğrulandı: akuzatifte -a→-u'yu cinsiyete bakmadan uygulamak ("vratu"), koruma harcamayı silmek, gramer kotasını 1'e indirmek ve kısa kelimede yazım toleransı açmak dördü de ilgili testleri kırdı. (Akuzatifteki çoğul-only dalını silmek hiçbir testi kırmadı: bugünkü veride o dal eşdeğer, "vrata" nötr olduğu için zaten değişmiyor. Savunma amaçlı duruyor.) İlk turdaki doğrulama: çekim sorusunda zamir/cevap uyumunu bozmak, digraf sıralamasını kaldırmak ve bir cinsiyet istisnasını silmek — üçü de ilgili testleri kırdı.
