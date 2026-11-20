# Müfredat ve alıştırma sistemi

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

## Müfredat (üniteler → dersler)

`data/lessonData.ts`: 10 ünite, 63 ders. **300 kelimenin tamamı, altı dilbilgisi modülü** (Kiril / çekim / cinsiyet / akuzatif / geçmiş zaman / sıfat uyumu) **ve okuma içeriği** (2-6, 8 ve 10. ünitelerde tekrardan önce birer hikâye, 7. ünitede her durum dersinin ardından diyaloğu, 9. ünitede kafe diyaloğu) sıraya dizilmiştir; kapsam makineyle doğrulanır. `dialogue` / `story` ders türleri için bkz. Okuma.

**Ders id'si sıradan bağımsızdır.** Akuzatif dersi `u5_l3` ile `u5_l4` (tekrar) arasına `u5_acc` id'siyle girdi; tekrarın id'si değişseydi onun tamamlanma kaydı kaybolurdu. Araya ders eklemek, o noktayı geçmiş kullanıcıda sonraki dersleri yeniden kilitler (kilit türetildiği için) — bilinen, kabul edilen bir yan etki.

Üç ders türü ve "tamamlandı" ölçütleri farklıdır:
- `vocabulary` — **çok aşamalı ders** (5-10 dk): kartlarla tanıtım → alıştırma oturumu (LessonQuiz `mode: 'lesson'`): Dinleme → Çeviri (iki yön) → Dilbilgisi (kural kartıyla) → Konuşma → Mini quiz. **Ders oturum bitince tamamlanır**, kartları bitirmek yetmez (eskiden yetiyordu: pratik yapmadan bütün müfredat açılabiliyordu). Sıra `quizService.generateLessonFlow`'da sabit, karıştırılmaz; yanlışlar yine sona gelir. Dilbilgisi aşaması yalnızca kuralı ÖNCEDEN öğretilmiş derste: fiil → çekim, yiyecek/eşya → cinsiyet; selamlaşma ve sayılarda yok (akuzatif eşya derslerinden sonra öğretildiği için sorulmaz). **Konuşma = dinle ve tekrarla, puanlanmaz** (`speak` tipi; kullanıcı onaylar): gerçek telaffuz tanıma native modül ister, Expo Go'yu kapatırdı. Ses kapalıyken dinleme ve konuşma aşamaları düşer. Tamamlanmış dersin "Kartları tekrar et"i akışsız (flow=false) eski kart modudur.
- `grammar` — kural ekranı + sonunda **12 soruluk konu testi** (alfabe dışındaki konularda 4 soru Doğru/Yanlış önermesi: "mi govorim" doğru mu?) (`GrammarTestButton` → LessonQuiz `mode: 'grammar'`, `quizService.generateGrammarQuiz`). Ders **test bitince** tamamlanır, ekranı açmak artık yetmez. Test konuya özel: Kiril → harf soruları iki yönde (Kiril→Latin tuzak/yeni harflere ağırlıklı, benzediği harf şıklarda: В sorusunda B) + kelime okuma; çekim / geçmiş zaman / cinsiyet (en az 3 istisna) / akuzatif kendi soru tipleriyle. Kelime havuzu tüm liste. Serbest çalışmadan açılan kural ekranında da aynı test aynı derse bağlı (ders kimliği rota adından çözülür). Harf soruları `letter_` önekli sahte kelime taşır; oturum sonunda istatistik/tekrar kaydına yalnızca kelime listesindeki kimlikler yazılır (`useExerciseSession`).
- `review` — dersin kelimeleri üzerinden oturum; oturum **bitince** tamamlanır. Eski %60 doğruluk eşiği kalktı: oturum ancak her soru doğru bilinince biter (yanlışlar sona tekrar gelir), yani bitirmek zaten geçmek demek. Can biterse ders tamamlanmaz.
- `vocabulary` dersinin bu ilk oturumu seviye 1'dir; sonrası 2-5 seviyeleri (aynı kelimeler, tekrar amaçlı — bkz. Alıştırma Oturumu).

**Kilit durumu kaydedilmez, türetilir** (`lessonService.buildUnitStates`): ilk ders daima açık, sonraki her ders küresel sırada kendinden önceki ders tamamlanmışsa açılır. Kaydedilseydi içerik güncellemesi (yeni ders eklemek, sırayı değiştirmek) bayat kilit kayıtları bırakırdı. Buna karşılık **tamamlanma türetilemez** — kullanıcının neyi bitirdiği başka hiçbir kayıttan çıkarılamaz — bu yüzden Kiril/cinsiyet modüllerindeki "türet, saklama" tercihi burada geçerli değil ve veritabanına yazılır.

**Kelime id'leri elle yazılmaz**, `range('greetings', 1, 8)` ile üretilir; 130 id'yi elle yazmak tipo riski taşır.

**Ekran paylaşımı, kopya değil:**
- Quiz çalıştırıcı `components/quiz/QuizRunner.tsx`'e çıkarıldı; hem Quiz sekmesindeki kategori/zayıf kelime quizi hem `LessonQuizScreen` onu kullanır. Soru tipi bayrakları **tek bir `options` nesnesi** olarak geçer ve yalnızca `quizService.buildQuizOptions` ile kurulur. Bayraklar eskiden katman katman elle taşınıyordu ve `includePastTense` `QuizRunner`'da düşmüştü: geçmiş zaman soruları hiç üretilmiyordu, tsc de bunu göremiyordu (bkz. Şu Anki Durum). Ekranların işi yalnızca kelimeleri hazırlamak ve sonucu nereye götüreceğine karar vermek.
- `FlashcardScreen` `lessonId`/`wordIds` parametreleriyle **ders moduna** geçer: kategori sekmeleri gizlenir, deste yalnızca dersin kelimelerinden oluşur, deste bitince ders tamamlanır.
- **Dikkat:** ders modunda route'taki `categoryId` bir ÜNİTE kimliğidir, gerçek kategori değil. Kart rozeti kelimenin kendi kategorisinden okunur — bir kez bu yüzden her ders kartı yanlışlıkla "Selamlaşma" rozetiyle etiketlenmişti.

Dersler sekmesinin kökü artık `UnitsScreen`. Eski kategori gezintisi + dilbilgisi kısayolları + okuma listesi `Browse` rotasında ("Serbest çalışma") korunuyor; oradaki arama kutusu artık Sözlük'ü açar (ikinci, daha zayıf bir arama kalmasın diye).

## Soru Dağılımı

12 soru = 1 word_match bloğu (4) + 8 tekli soru. `generateQuizGroups`:

1. **Gramer tipleri önce ve yalnızca UYGUN kelimeye atanır** (geçmiş zaman → çekim → akuzatif → cinsiyet). Eskiden tip kelimeye körlemesine atanıyordu; fiil olmayan kelimeye düşen geçmiş zaman sorusu sessizce çoktan seçmeliye dönüyor, gerçek sıklık kâğıttakinin çok altında kalıyordu.
2. Her gramer tipi en fazla **2** soru alır, tur tur dağıtılır (önce her tipe 1, sonra 2.). Toplam gramer sorusu tekli soruların **yarısını geçmez**.
3. Geçmiş zaman sıranın başında: en yeni ve en az pratik edilen modül. Sonuç (test sabitler): fiil quizi her seferinde **2 geçmiş zaman + 2 çekim**, yiyecek quizi **2 akuzatif + 2 cinsiyet**.
4. Kalan kelimeler genel tiplere döngüyle dağılır: çoktan seçmeli, dinle-seç, boşluk doldurma, **yazma**, **cümle kurma**, (Latin dışı tercihte) Kiril.

**Yazma (`typing`):** puanlama `utils/answerMatch.ts`'te. İşaret eksikliği (cao ↔ ćao; đ için dj ya da d) ve ≥5 harfli kelimede tek harf hatası **doğru** sayılır ama doğru yazım gösterilir (çoğu klavyede š/č/ć/ž/đ yok; ekranda tek dokunuşla ekleme tuşları var). Kısa kelimede tolerans yok: sok ↔ sol başka kelime. Kiril yazılan cevap Latin'e çevrilip karşılaştırılır. `outcomeFromAnswer` typing için bu puanlayıcıyı kullanır, diğer tipler için birebir eşitlik.

**Cümle kurma (`sentence_order`):** örnek cümleler (3-7 kelime) karıştırılır. Noktalama atılır, **büyük harf korunur**: Sırpçada kelime sırası esnek ("Pijem kafu ujutru" / "Ujutru pijem kafu") ama yalnızca kaynak cümle doğru sayılıyor; büyük harfli ilk kelime başlangıcı ele vererek doğru ama farklı bir dizilişin yanlış sayılma ihtimalini düşürür. Kutucuklar indisle takip edilir (aynı kelime iki kez geçebilir).

## Okuma: Diyalog ve Hikâye

Kelime ve tek cümle düzeyindeki soruların ölçemediği şeyi ölçer: birkaç repliği/cümleyi bir arada takip etmek. İçerik `data/dialogueData.ts` ve `data/storyData.ts`'te (salt okunur, veritabanına girmez); ders başlığı içerikten alınır (`storyLesson` / `dialogueLesson`), iki yerde yazılıp kaymasın diye.

- **Akış:** LessonDetail → okuma ekranı (`DialogueScreen`: replikler "Devam" ile tek tek açılır, açılan replik bir kez seslendirilir, balona dokununca çeviri; `StoryScreen`: tek paragraf, cümleye dokununca ses + çeviri kartı) → `LessonQuiz` `mode: 'reading'`. **Ders alıştırma bitince tamamlanır**, okumak yetmez. Okuma ekranı ders hakkı harcamaz; limit alıştırmada. Ders kimliği içerikten çözülür, Serbest çalışmadan açılan metin de aynı derse bağlıdır (GrammarTestButton ilkesi).
- **`dialogue_reply`:** son 2 replik balon olarak gösterilir, öğrencinin sıradaki repliği Sırpça şıklardan seçilir; seçilen şık boş balona yazılır. Diyalog sırasıyla sorulur. **Yanlış şıklar elle yazılır** (`replyDistractors`), diyalogun öteki repliklerinden otomatik çekilmez: alışveriş gibi gevşek bir sohbette "Kartla ödeyebilir miyim?" hemen her yerde makul bir cevaptır. Şıklar bağlamda YANLIŞ ama yakın seçilir (içecek sorulana "Harika, çorbayı alıyorum"). Mağazada "Račun, molim vas" şık olmaz: "fiş lütfen" anlamına da gelir.
- **`reading_comprehension`:** metnin tamamı + arayüz dilinde soru ve şıklar (ölçülen şey Sırpça metni anlamak, Sırpça soru okumak değil). Şıkların İLKİ doğrudur, üretimde karıştırılır; `optionsTr`/`optionsEn` sıra olarak eşlidir. Kanıt cümlesi (`evidence`) cevaptan SONRA vurgulanır ve geri bildirimde çevirisiyle gösterilir.
- Ardından metnin cümleleriyle iki yönde kelime bankası + (ses açıksa) dinle-diz, her biri farklı cümleyle; fazla kutucuklar aynı metinden gelir.
- **Replik/cümle soru motoruna `readingLineAsWord` ile girer** (`dialogue_` / `story_` önekli sahte kelime, harf sorularındaki `letterAsWord` deseni): kelime istatistiği, tekrar kaydı ve günlük hedef bunları saymaz. Beceri paneline **okuma** olarak yazılırlar. Konuşma (`speak`) sorusu bilinçli olarak YOK: `spoken_words` kelime kimliğine yazıldığı için konuşma yüzdesini sahte kimliklerle şişirirdi.
- Hikâyeler öğretilecek dilbilgisini önceden kullanabilir (u4'te "jabuku"): bağlamda görmek kuralı tanıdık kılar.

## 300 Kelimelik Liste (8-10. üniteler)

2 Ekim'de A1 listesi 178 → **300** kelimeye çıktı: 15 yeni fiil (`verbs_026`-`040`: Hteti, Morati, Reći, Dati, Uzeti, Pitati, Čekati, Misliti, Putovati, Otvoriti, Zatvoriti, Sedeti, Stajati, Kuvati, Plivati) + 6 kategori: `family` (14), `basics` (soru/bağlaç/sıklık, 23), `adjectives` (sıfat + renk, 24), `body` (vücut + kıyafet, 16), `calendar` (günler/mevsimler/hava, 16), `places` (14). Aynı gün müfredata **8. Aile ve Günlük Hayat, 9. Kendini İfade Et, 10. Şehirde Yaşam** üniteleri olarak girdiler (19 ders; ilk turda yalnızca sözlük + Quiz sekmesindeydiler, `extended` işareti kaldırıldı). Sona eklendikleri için mevcut ilerleme kilitlenmez.

- Bütün dilbilgisi modüllerinden sonra geldikleri için ders akışında dilbilgisi aşaması var: fiil → çekim, isim (aile/vücut/takvim/yerler) → cinsiyet (`LESSON_GENDER_CATEGORIES`). Soru/bağlaç ve sıfat derslerinde yok.
- **61 yeni isim `nounData`'da**; 6 yeni istisna: Deda (-a ama eril), Posao (-o ama eril, "posla"), Jesen (ünsüz ama dişil), Usta (nötr çoğul-only), Pantalone (dişil çoğul-only), Cipele (dişil çoğul, tekili cipela — çoğul-only DEĞİL). **Roditelji istisna değil:** -i ile bitiyor, kural zaten eril diyor (gereksiz istisna testi yakaladı). Durum kategorilerinin 37 gerçek ismi de (2 Ekim, 3. tur) `NOUN_IDS_IN_SITUATIONS` ile eklendi; kalıp/sıfat/yön zarfı dışarıda. Hiçbiri cinsiyet istisnası değil; akuzatifte konobara, lekara (canlı) ve **vegetarijanca** (kayan a, veride). Bu kategorilerde artık cinsiyet sorusu (quiz + 7. ünite ders akışı) var, akuzatif sorusu yok.
- Yeni fiillerin çekimi bağımsız tabloyla test edilir; geçmiş zamanda tek yeni istisna **Reći → rekao**. **Hteti**'de Moći gibi iki kişi aynı biçimi paylaşır (on/oni **hoće**).
- **Yazılışı aynı kelimeler:** "Nedelja" hafta (`numbers_018`) + pazar günü (`calendar_007`), "Sto" masa/yüz. `pickDistractors` şıkları anlamın yanında yazılışa göre de tekilleştirir.
- Kategori listesi JSON ve `categoriesData.ts`'te iki kez duruyor; test ikisinin aynı olmasını ve `wordCount`'ların gerçek sayıyla tutmasını sabitler.
- JSON'a toplu ekleme biçimi: kelimeler satır başına tek kayıt, kategori grupları arasında boş satır.

## Sözlük

`DictionaryScreen` (Dersler kökündeki kart ve Serbest çalışmadaki arama kutusu açar) + `WordDetailScreen`. Kurallar saf olarak `utils/dictionary.ts`'te.

- **Çekimli biçimle arama** (2 Ekim): öğrenci metinde gördüğünü arar — "idem" → Ići, "rekao" → Reći, "kafu" → Kafa, "oca" → Otac. Biçimler yazılmaz, modüllerden türetilir (`inflectedForms`: şimdiki zaman, ortaç; isimlerde değişiyorsa akuzatif, lokativ, genitiv, instrumental — datif lokativ satırında). Tam biçim eşleşmesi sözlük biçiminin baştan eşleşmesinin önündedir, birebir sözlük biçiminin arkasında ("da" → önce Da, sonra Dati). Biçimde önek araması 3 harften kısa sorguda yapılmaz. Sözlük biçimi eşleşmiyorsa satırda neden çıktığı yazılır ("idem · ja, şimdiki zaman").
- **Hâl biçimleri** (20 Kasım): genitiv ("knjige" → Knjiga) ve instrumental ("ocem" → Otac) 18 Kasım'dan beri aranıyor. Datif tekilde lokativle aynı biçim olduğu için ayrı satır eklenmez; lokativ satırı "lokativ ya da datif" diye açıklanır ("majci" → Majka). Biçimler hâl modüllerinin override'larını da kullanır, yani 500 kelimelik genişlemenin düzensiz biçimleri de bulunur ("polaska" → Polazak, "autoputem" → Autoput, "četki" → Četka). `dictionary.test.ts` her hâl için arama sırasını (ilk sonuç) ve bir ismin en fazla dört hâl satırı verdiğini (Otac: oca, ocu, oca, ocem) sabitler; genitiv ya da instrumental satırını `inflectedForms`'tan silmek testi kırıyor.
- **Bilinçli kısıt:** aynı biçim iki hâlde çıkabilir (oca = akuzatif ve genitiv); satırda ilk eşleşen hâl (akuzatif) yazılır. İki açıklamayı birden göstermek satırı uzatırdı; kelime sayfası zaten hepsini gösteriyor.
- **Arama işaret, alfabe ve Türkçe karakter duyarsız:** "cao" → Ćao, "хвала" → Hvala, "cay" → Čaj; đ için "dj" de "d" de. `String.normalize` KULLANILMAZ (Hermes), açık katlama tablosu var. Eşleşme sırası: tam → baştan → kelime başı → içinde → yalnızca ikinci dildeki karşılıkta.
- **Sıralama gösterilen alfabeye göre:** abeceda (A B C Č Ć D Dž Đ…) ve azbuka (А Б В Г Д Ђ…) sıraları FARKLIDIR; Kiril tercihinde bölümler azbukaya göre. Kelime önce Kiril'e çevrilir, digraflar (Lj, Nj, Dž) böylece tek harf sayılır.
- Kelime sayfası dilbilgisini yeniden yazmaz, modüllerden türetir: cinsiyet + istisna notu (`nounData`), nesne hâli (`toAccusative`), şimdiki zaman tablosu (`conjugationData`), geçmiş zaman ortacı (`getParticiple`). Tekrar dersleri "geçtiği dersler"de listelenmez (her kelimeyi içerirler).

## Zayıf Kelimeler

Kelime, en az bir kez yanlış cevaplandıysa ya da atlandıysa zayıftır; **art arda 2 doğruyla** listeden çıkar (`utils/weakWords.ts`). Yalnızca toplam yanlış sayısına bakmak kelimeyi öğrenildikten sonra da sonsuza kadar listede tutardı. Sıralama: en çok yanlış önce, eşitlikte en son yanlış önce.

- Her oturum bitince `useExerciseSession` cevapları `wordStatsService.recordWordOutcomes` ile işler (`QuizAnswerRecord.wordId` bunun için eklendi).
- Ayrı "zayıf kelime quizi" kartı YOK artık: zayıf kelimeler **Kişisel Pratik**'in içinde öne çekiliyor (bkz. Alıştırma Oturumu → Aralıklı tekrar). Haftalık özet en zayıf 3 kelimeyi hâlâ buradan gösterir.
- **Tuzak (pratikte de geçerli):** `useVocabulary` `wordIds` boşken TÜM kelimeleri döner ve yeni id'lerle sorgu bir render gecikmeli başlar; oturum ancak yüklenen liste seçilen id'lerle birebir eşleşince kurulur.
- Pratik (`PRACTICE_QUIZ_ID`) gerçek bir kategori değil; sonuç ekranı ve istatistik geçmişi onu `practiceService.specialQuizName` ile tanır, yoksa `CATEGORIES[0]` yedeğine düşüp "Yeni Quiz" Selamlaşma quizini başlatırdı.

## Alıştırma Oturumu (Duolingo tarzı)

29 Eylül'de quiz akışı baştan yazıldı. Eski akışta 11 soru bileşeninin her biri kendi cevaplama/ilerleme/geri bildirimini taşıyordu (kimi otomatik geçiyor, kimi buton bekliyordu), yanlış yapılan kelime bir daha görülmüyordu. Artık:

**Katmanlar:**
- `utils/session.ts` — saf motor. Yanlış soru, şıkları karıştırılmış bir kopyasıyla kuyruğun **sonuna** eklenir; oturum ancak her soru en az bir kez doğru bilinince biter. İlerleme çubuğu **yalnızca doğru cevapta** dolar. Doğruluk yalnızca ilk denemeden hesaplanır; tekrar sorusu XP vermez.
- `hooks/useExerciseSession.ts` — motoru React'e bağlar: Kontrol Et → `describeFeedback` → Devam; oturum sonunda quiz geçmişi (yalnızca bitirilen oturum), kelime istatistiği ve aralıklı tekrar kaydı yazılır.
- `components/quiz/ExerciseSession.tsx` — iskelet: kapat + ilerleme + can, soru, `CheckFooter`. Soru bileşenleri (`ChoiceExercise`, `TypeExercise`, `TileExercise`, `QuestionWordMatch`) yalnızca **cevap girer**; seçim Kontrol Et'e kadar değiştirilebilir.
- **Tuzak:** son can yanlış cevapla gidince motor anında `out_of_hearts` olur ve `currentItem` null döner. Geri bildirim paneli açıkken soru durumdan bağımsız gösterilmeli; yoksa ekran bomboş kalıp çıkış yolu olmuyordu (cihazda yakalandı).
- Oturum ekranlarında (Quiz, LessonQuiz, TimedMatch) **alt sekme çubuğu gizlenir** (`TabBar` → `FULLSCREEN_ROUTES`): Kontrol Et / panel çubuğun altında kalıyordu.
- Dinle-seç sorusunda yazılı kelime artık gösterilmiyor; eskiden gösteriliyordu ve soru dinlemeden cevaplanabiliyordu.
- **"Şu an dinleyemiyorum"**: kalan dinleme soruları oturumdan düşer (hedef küçülür, ilerleme yine dolabilir) ve 1 saat boyunca yeni oturumlara dinleme sorusu girmez (`audioPreferenceService`).

**Canlar** (`utils/hearts.ts`, settings'te `hearts.count` / `hearts.anchor`): 5 can, kategori quizinde ve ders oturumunda her yanlış 1 can. Eksik can **4 saatte bir** dolar; dolum çapası tam candan ilk düşüşte başlar (saat başında değil). Can 0'da ders/kategori açılmaz ama `OutOfHeartsPanel` geri sayımı ve "Pratik yap"ı gösterir: **pratik can harcamaz ve bitirilince +1 can verir** — limit tekrar yaptırmak için, kilitlemek için değil. Can kapısı yalnızca oturum başında değerlendirilir (`useSessionPrerequisites`); ortada biterse oturum kendisi kapatır. Sunucu yok, saat cihazdan okunur (ileri alınarak hile yapılabilir, bilinçli kabul).

**Ders seviyeleri** (`utils/difficulty.ts`, `lesson_progress.level`): kelime dersi seviye 1'de kartlarla tamamlanır; 2-5 aynı kelimelerle quiz oturumudur ve zorluk soru tipinden gelir — 1 tanıma, 2 bağlam (boşluk, cümle dizme, gramer başlar), 3 kelime bankası, 4 üretim (yazma, dikte; eşleştirme bloğu yok), 5 ustalık (şıklı tanıma sorusu yok). Seviye yalnızca ARTAR. Seviyesiz quizler (kategori, tekrar dersi, ünite sınavı) seviye 3 profilini kullanır. "Seviye 2'ye" gibi ekler `levelWithDative` ile (sabit "'e" "2'e" üretiyordu).

**Ünite sınavı** ("Biliyorum, sınavla atla", kilitli ünitelerde): ünitenin tekrar dersinin kelimeleriyle, **kendi 3 canıyla** (kalıcı canlara dokunmaz). Geçilirse o ünitenin sonuna kadarki bütün dersler tamamlanır (`completeLessonsThroughUnit`) — kilit sıradan türetildiği için öncekiler de tamamlanmalı.

**Aralıklı tekrar ve Kişisel Pratik** (`utils/memory.ts`, `practiceService`): 6 kutu, **1 · 2 · 4 · 7 · 14 · 30 gün** (29 Eylül 8. turda 1/2/4/8/16'dan değişti; `confidence_level` artık 1-6). Doğru cevap bir kutu ileri, **yanlış iki kutu geri** (30 günlük kelime 7 güne). **Zorlanılan kelime daha sık gelir:** etkin hata sayısı (`word_stats` toplam yanlış − art arda doğru) aralığı `1/(1+0.25·hata)` ile kısaltır, en fazla yarıya, 1 günün altına değil (`difficultyFactor`, `activeLapses`); art arda doğrular cezayı eritir. Vade hesabı (`progressService`) ile pratik seçimi aynı kuralı kullanır. **Quiz cevapları da tekrar kaydını günceller** (`recordQuizReviews`: oturumda hep doğru → bir kutu ileri, en az bir yanlış → iki geri); eskiden yalnızca kart kaydırması güncelliyordu ve quizde bilinen kelime yine "tekrar zamanı"na düşüyordu. Yan etki: günlük hedef sayacı quiz kelimelerini de sayar. Hafıza gücü doğrusal (tekrarda 1, vadede 0.5, vadenin 2 katında 0); pratik en zayıf 12 kelimeden kurulur, quizde yanlış yapılan kelime gücün yarısıyla sayılır (öne çekilir). Yeterli çalışılmış kelime yoksa dolgu yapılır — canı bitmiş yeni kullanıcı pratik de yapamasaydı uygulama kilitlenirdi.

**Doğru/Yanlış (`true_false`) ve ters çeviri (`translate_choice`)** (29 Eylül, 6. tur): `toTrueFalse` herhangi bir şıklı soruyu önermeye çevirir — yarı olasılıkla doğru cevap, yarı olasılıkla şıklardan biri gösterilir; şıklar zaten makul tuzak olduğu için yanlış önerme de öğretir. Boşluklu soruda önerme cümlenin kendisi (`contextSentence`), boşluksuzda kelimeye iliştirilen iddia (`claim`: "Kafa = kahve"). Yanlış önermede açıklama doğrusunu gösterir. Şıklar sabit sırada [Doğru, Yanlış]. Seviye 1-2 ve varsayılan döngüde ikisi, seviye 3'te Doğru/Yanlış var; ders akışının mini quizi çoktan seçmeli + ters çeviri + doğru/yanlış. Kategori quizlerindeki gramer soruları bilinçli olarak önermeye çevrilmez (dağılım testi tip sayar).

**Yeni soru tipleri:** `translate_bank` (Türkçe → Sırpça kutucuk + 3 fazla kelime), `reverse_bank` (Sırpça → Türkçe), `listen_order` (yalnız ses, TTS ile cümle), `dictation` (dinle-yaz, yazma puanlamasıyla). Fazla kelimeler büyük harfle başlamaz — cümle başı ya da özel isim (Beogradu, Türkiye'den) "başka cümleden geldim" diye ele verirdi. Büyük harf kontrolü `\p{Lu}` regex'iyle DEĞİL (Babel/Hermes'te sorunlu), küçük harfe çevirip karşılaştırarak yapılır.

**Hızlı Eşleştirme** (`TimedMatchScreen`): 60 saniye, 5'li tahtalar, dokun-dokun (sürükleme hız turunda yavaş). Can harcamaz, çift başına 2 XP, rekor settings'te. Aynı Türkçe karşılığa sahip iki kelime aynı tahtaya konmaz. Zaman çubuğu bilinçli olarak lineer (bir saat, fiziksel nesne değil).

## İlerleme Paneli

`ProgressScreen` (Home stack `Progress`; Ana Sayfa'daki `ProgressSummaryCard` açar — eski `StatsWidget` kaldırıldı). Kaynak `progressDashboardService` (`useProgressDashboard`, dataVersion ile tazelenir), kurallar `utils/skills.ts`.

- **Beceri yüzdeleri doğruluk oranı değil hâkimiyet tahminidir.** Puanlanan beceriler (dilbilgisi / dinleme / okuma): her cevapta eski sayaçlar 0,97 ile küçülür (son ~50 cevap belirleyici) ve payda en az 20'dir — 3/3 doğru "%100" göstermez (~%15). Hangi soru tipinin hangi beceriye yazıldığı `SKILL_BY_TYPE`'ta; kelime soruları hiçbir beceriye yazılmaz, word_match hiç sayılmaz (blok otomatik "doğru").
- **Kelime** = öğrenilen kelime (`status known` ya da kutu ≥ 3) / 130. **Konuşma puanlanmadığı için yüzdesi KAPSAMDIR**: sesli tekrar edilen örnek cümle / 130 — onay tuşuyla şişirilemez.
- **Seviye:** içerik yalnızca A1; "Şu anki seviye A1 · %X hâkimiyet", "Sonraki A2 · içerik yakında". Hâkimiyet = 5 beceri + müfredat oranının **düz** ortalaması (tek beceriyle seviye bitmez), %90'da "tamamlandı". Kullanıcıya A2 denmez (bkz. hafıza: CEFR yol haritası).
- **Geri bildirim cümleleri** (en fazla 2): bu hafta **tanışılan** yeni kelime ("öğrendin" DEĞİL — sayaç kelimenin ilk görüldüğü günü sayıyor, hepsi yanlış yapılmış olabilir) → son 7 günde aktif gün → yalnızca yeterli kanıtla (≥10 cevap) ve %60 altındaysa en zayıf beceri.
- Tekrar takvimi kartı: bugün (vadesi geçmiş dâhil) / yarın / bu hafta sayıları + "şimdi tekrar et".

## Karıştırılan Kelimeler

`utils/confusions.ts` + `learningSignalsService`. Yanlış cevapta seçilen şık başka bir kelimenin Sırpçası ya da **aktif dildeki** anlamıysa o kelime "karıştırılan"dır; yalnızca şıkları kelime olan tiplerde (çoktan seçmeli, ters çeviri, dinle-seç, boşluk) — çekim/cinsiyet şıkları aynı kelimenin biçimleri. Yönlü kayıtlar ekranda yönsüz çifte toplanır (kafa→voda + voda→kafa = bir çift).

- İlerleme panelinde ilk 3 çift, `MistakesScreen`'de ilk 10. **Çiftler herkese görünür, "Hatalarını çalış" Pro** (`MISTAKES_QUIZ_ID`): çiftlerin iki tarafı + zayıf kelimeler, can harcamaz, can ödülü yok (can ödülü yalnızca Kişisel Pratik'te).
- Sinyaller (beceri, karıştırma, konuşma) oturum sonunda tek transaction'da `recordLearningSignals` ile yazılır; can bitse de yazılır.

## 482 Kelimelik Liste (14-16. üniteler)

18 Kasım 2026'da liste 362 → **482** kelimeye çıktı: 6 yeni kategori, her biri 20 isim — `home` (ev, eşyalar, komšija), `animals`, `nature`, `countries` (ülkeler, şehirler, milliyetler, jezik, pasoš), `freetime` (spor, müzik, etkinlikler), `city` (taşıtlar, şehir yerleri, yol). Müfredatta **14. Ev ve Doğa, 15. Hayvanlar ve Boş Zaman, 16. Dünya ve Şehir** (her ünite 6 kelime dersi + tekrar; toplam 100 ders). Sona eklendikleri için mevcut ilerleme kilitlenmez.

- **Hepsi isim:** dört hâl modülünün (akuzatif, lokativ, genitiv, instrumental) ve cinsiyetin bağımsız tablolarına girdiler; 338 ismin tamamı tablolarda. Yeni kategoriler `NOUN_CATEGORIES`'te, ders akışında cinsiyet aşaması alırlar.
- **Tek yeni cinsiyet istisnası:** komšija (-a ama eril, deda gibi). Canlı eril isimler (`ANIMATE_IDS`): eril hayvanlar (psa, konja, miša), Srbin, Turčin, stranac, komšija.
- **Yeni hâl istisnaları:** pas'ta kayan a (psa, psu, psom), centar → centra, pesak → peska, -et genişlemesi (drvo → drveta, ćebe → ćebeta), -i ile biten alıntılar (taksi → taksiju / taksija / taksijem, hobi aynı), put → putem, ses değişimine girmeyen mački / kokoški / patki, **sıfat gibi çekilen ülke adları** (u Turskoj, u Engleskoj, u Nemačkoj: lokativ -oj; genitif ve instrumental kurala uyar: Turske, Turskom).
- **"na" alan yeni yerler** `NA_PLACE_IDS`'e eklendi (na terasi, na planini, na plaži, na trgu, na koncertu, na granici…); kelime sayfası ve genitivin "sa"sı bunu kullanır.
- **Özel isimler** `proper` etiketi taşır: kelime sayfası hâl biçimlerini küçültmez ("u Srbiji"). Hâl quizleri yeni kategorileri henüz sormaz (cinsiyet sorar); istisna: beş yeni taşıt instrumentalin ulaşım kalıbına girdi (idem biciklom, putujem avionom).

## 980'e Doğru: 500 Kelimelik Genişleme (20 Kasım 2026, sürüyor)

Hedef 482 → ~980 kelime, 100'erlik beş parti; her parti kendi kategorileri ve üniteleriyle (18+) ayrı commit. İlerleme `docs/dev/backlog.md`'de.

- **Parti 1 (100): dilbilgisi tablosuna girmeyen kelimeler.** `counting` (11-19, onlar, yüzler, milion, sıra sayıları prvi…deseti, miktar: pola, nekoliko, svaki, više, manje, dosta, samo, oko), `timewords` (prekjuče, jutros, uskoro, odmah, već, ponekad, obično, na vreme…), `connectors` (u, na, iz, od, do, sa, bez, za, kod, o, pre, posle, između, ispred, iza, pored, ispod, iznad, preko, kroz, prema; jer, ako, pa, nego, dok, zato, takođe, čak, ipak). Müfredatta **18. Sayılar ve Miktar** (6 ders + tekrar), **19. Ne Zaman, Nerede, Neden?** (8 ders + tekrar).
- **Sıra sayıları sıfat modülüne alınmadı:** sözlük biçimi belirli -i'li (prvi, drugi); `adjectiveData` kuralı (eril = sözlük biçimi, dişil +a) bunlardan *prvia üretirdi. Kelime sayfası onlar için üç cins göstermez; ileride ayrı bir "belirli sıfat" kuralıyla eklenebilir.
- **Eşsesli:** "Oko" hem göz (`body_004`, isim) hem "civarında" (`counting_040`, zarf). Kimlik ayrı, isim modülü kimlikle çalıştığı için zarfa cinsiyet sorulmaz. Yeni test: aynı yazılış + aynı anlam iki kez eklenemez, kimlik kategorinin önekini taşır.
- Edatların Türkçe karşılığı ekle verilir ("-den", "-e kadar"); hangi hâli aldıkları kelime kartında değil, hâl modüllerinde öğretilir.
- Telaffuz (IPA) üretim betiğiyle kurallı çevrildi, vurgu ilk hecede (A1 sadeleştirmesi, mevcut kayıtlarla aynı ilke).
- **Parti 2 (100): fiil ve sıfat.** `actions` (50 fiil: trčati, prati, pomagati, naći, ući, izaći, otići, poslati, sećati se, doručkovati…) → `conjugationData` (altı kişi elle) + geçmiş zaman ortacı (kural; -ći ile biten dördü istisna). `qualities` (50 sıfat: visok, uzak, debeo, prazan, tužan, sladak, kiseo, svež, drugačiji, taman, svetao…) → `adjectiveData`. Müfredatta **20. Günlük Eylemler** (7 ders + tekrar), **21. Nasıl Bir?** (6 ders + tekrar); dersler çekim ve sıfat sorusunu kendiliğinden alır (`lessonGrammarType`).
- **Fiil artık iki kategoride** (`verbs`, `actions`). Fiil olup olmadığı kategoriden değil `hasConjugation`'dan okunur; `conjugationData.test.ts` iki kategoriyi birden süzer, aksi hâlde yeni fiiller tablo dışında kalırdı. Quiz sekmesindeki "şimdiki zaman" quizi (`generatePresentQuiz`) zaten `hasConjugation` kullandığı için 90 fiilin hepsinden sorar.
- **Örnek cümle kuralı fiillerde:** her örnek, çekim tablosundaki bir şimdiki zaman biçimini içerir (çapraz doğrulama testi). Bitmişlik bildiren fiiller (naći, ući, poslati…) bu yüzden "moram da / hoću da / ne mogu da + şimdiki zaman" kalıbıyla örneklendi.
- **Sıfat eşleşmesine üç yeni tür:** `size` (eşya + kıyafet: debela knjiga), `taste` (meyve-sebze + içecek/yemek: kiseo limun), `sound` (taşıt + alet: tih auto). "Slobodan" kişiyle değil eşyayla eşleşir (slobodna stolica). Renk dışı yeni sıfatlar `person` ile aile isimlerine bağlanır.
- **Parti 3 (100): isimler.** `schoolwork` (50: učenik, razred, čas, zadatak, ispit, ocena, pitanje, reč, rečnik, gramatika, ranac, predmet, istorija, matematika, sastanak, plata, ugovor, firma, projekat, inženjer, advokat, programer, zubar, pisac, kupac…) ve `wellbeing` (50: bol, prehlada, grip, kašalj, alergija, tableta, sirup, pacijent, termin, bolest, stomak, grlo, leđa, rame, lice, prst, koleno, osmeh, strah, ljubav, sreća, tuga, radost, briga, nada, stres, san, teretana, vitamin…). Müfredatta **22. Okul ve İş** (6 ders + tekrar), **23. Sağlık ve Duygular** (6 ders + tekrar); derslerde cinsiyet sorusu (`LESSON_GENDER_CATEGORIES`).
- Her isim altı tabloya da girdi (cinsiyet, akuzatif, lokativ, genitiv, instrumental, datif); tablolar elle yazıldı, kural ve istisnalar bunları üretiyor. Yeni istisnalar: **cinsiyet** reč, bolest, ljubav, radost (ünsüzle biten dişil), leđa (nötr çoğul); **canlılık** okul/iş kişileri ve pacijent (Vidim šefa); **kayan a** zadatak, sastanak, projekat (-at), kašalj, san (snu, sna, snom), akuzatifte pisca/kupca (lokativ/genitiv/instrumental -ac kuralıyla doğru); **-en** rame → ramenu, ramena, ramenom.
- **Parti 4 (100): isimler.** `kitchen` (50: lonac, tiganj, činija, flaša, tegla, rerna, sudopera, ulje, sirće, brašno, maslac, kobasica, pica, sendvič, kolač, med, džem, čorba, gulaš, burek, ajvar, kajmak, pljeskavica, doručak, ručak, večera, pivo, rakija, sladoled, hrana, piće, jelo…) ve `clothing` (50: košulja, suknja, džemper, kaput, šal, čarapa, kaiš, odelo, prsten, kofer, džep, dugme, pamuk, vuna, čizma, patika, kabina, izlog, kusur, kovanica, bankomat, supermarket, rasprodaja, korpa, paket, broj, narudžbina, dostava…). Müfredatta **24. Mutfak ve Sofra**, **25. Kıyafet ve Alışveriş** (6'şar ders + tekrar).
- Yeni cinsiyet istisnası yok. Override'lar: sirće, dugme (-et: sirćetu, dugmeta, dugmetom), doručak, ručak (kayan a), **maslac** (-ac ile bittiği hâlde a DÜŞMEZ: maslaca, maslacu, maslacem — novac/lonac kuralının istisnası; kural *maslca üretiyordu).
- Çoğul-only giysiler (farmerke, patike, čizme) alınmadı: dişil çoğul-only genitifi kural -a yapıyor (naočare → naočara), farmerke'de doğrusu farmerki. Tekil čizma ve patika alındı.
- Sözlük testi: "bread" İngilizce aramasında artık Hleb'in ardından Kifla (bread roll) da çıkıyor; beklenti güncellendi.
- **Parti 5 (100): isimler.** `technology` (50: laptop, tablet, ekran, tastatura, punjač, baterija, kabl, internet, mreža, šifra, poruka, imejl, aplikacija, fajl, zvučnik, štampač, poziv, sajt, struja, utičnica, sijalica, usisivač, pegla, fen, četka, tuš, fioka, hodnik, podrum, balkon, garaža, fotelja, grejanje, klima, kanta, smeće, metla, čekić, ekser, alat…) ve `journeys` (50: putovanje, prtljag, let, kapija, viza, carina, smeštaj, recepcija, hostel, kamp, šator, razglednica, suvenir, menjačnica, peron, kašnjenje, polazak, dolazak, autoput, pumpa, benzin, guma, kamion, motor, vozilo, luka, tunel, pravac, sever, jug, istok, zapad, kraj, pećina, vodopad, dolina, potok, talas, pustinja, okean, vrh, staza, svet, priroda, pejzaž, grana, lišće, senka, pogled, razdaljina). Müfredatta **26. Teknoloji ve Ev**, **27. Yolculuk ve Doğa** (6'şar ders + tekrar). 500/500 tamam: 482 → 982 kelime.
- Yeni cinsiyet istisnası yok. Override'lar: **četka → četki** (-tk- kümesinde ses değişimi yok, ćerka → ćerki gibi; kural *četci veriyordu), polazak/dolazak (kayan a: polaska, polasku, polaskom), **autoput → autoputem** (put → putem gibi). Lokativ/datif ses değişimli biçimler kuralla: poruci, fioci, luci, senci.
- Sıfat eşleşmesi: hız/ses sıfatlarına (brz, spor, glasan, tih) yalnızca iki anlamda da uyan yeni isimler `technology`/`transport` etiketi aldı (laptop, štampač, kamion, motor, vozilo). Internet ("glasan internet" olmaz), zvučnik, fen, usisivač etiketsiz bırakıldı.
- Eşsesli tuzağı önlendi: "kada" (küvet) alınmadı, "Kada?" (ne zaman) zaten var; yerine umivaonik.
- **Çift biçim:** ünsüzle biten dişillerin instrumentali iki biçimlidir (ljubavi / ljubavlju, radosti / radošću, bolesti / bolešću, reči / rečju). Tablo jesen ve ponoć'la tutarlı olarak -i yazar; bu kelimeler instrumental kalıplarında sorulmaz.
- Hâl quizleri (akuzatif, lokativ, genitiv, instrumental, datif) yeni kategorileri henüz sormaz: kalıp türü (`accusativeKind`, `dativeKind`…) kategoriye göre seçiliyor ve "Pričamo o stresu" gibi kalıplar elle seçilmeden doğal olmayabilir. İleride meslek kişileri (inženjer, zubar) datif/instrumental kişi kalıbına eklenebilir. Kelime sayfası ve sözlük bütün hâl biçimlerini zaten gösterir/bulur.
- **Alınmayanlar:** braon, roze (çekimsiz; kural *braona üretirdi), lenj (nötr biçimi lenjo/lenje tartışmalı), skup/jeftin/vruć (mevcut skupo/jeftino/vruće ile aynı anlam).
