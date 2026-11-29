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
- **12. üniteden sonraki okumalar (20 Kasım, backlog 6. madde):** 14-16 ve 18-26. ünitelere tekrardan hemen önce birer hikâye (`s_lake_house`, `s_birthday`, `s_emre`, `s_grandma_market`, `s_late_bus`, `s_saturday`, `s_sisters`, `s_first_job`, `s_flu`, `s_sunday_lunch`, `s_new_coat`, `s_no_power`), 27. üniteye havalimanı diyaloğu (`d_airport`, 4 sorulu replik). Metinler 12-13. ünitelerin hâllerini bilinçli kullanır (ispred kuće, posle ručka, od kašlja, tramvajem, sa šefom) ama gelecek zamanı ve zamir klitiklerini (mu, ga) kullanmaz — ikisi de henüz öğretilmedi. Diyalog şıkları yine elle: kapı sorulmadan önce "Gde je kapija?" yanlış şıktır. 12, 13 ve 17. tek dersli dilbilgisi üniteleri bilinçli olarak dışarıda. İngilizce çevirilerin en az ikisi 3-7 kelime olmalı (ters kelime bankası); "It is winter and…" gibi uzun çeviriler testi kırar, kısaltmak gerekir.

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

**Eşleştirme bloğunda dokunarak seçim** (23 Kasım, `QuestionWordMatch` + saf `utils/wordMatch.ts`): sürüklemeye ek olarak dokun-seç-dokun-eşle. Soldaki kutu seçilir (çerçeve `brand.primary`, zemin `background.feature`, `tapFeedback`), seçili kutuya yeniden dokunmak seçimi kaldırır, sağdaki kutu denemedir. Deneme sürüklemedeki bırakmayla **aynı fonksiyondan** geçer (`attempt`: doğruysa eşleşir, yanlışsa sallanır); doğru/yanlış titreşimi (`answerFeedback`) artık sürüklemede de var. **Yanlışta seçim kalır** (başka anlam denenir), doğruda düşer. Erişilebilirlik: soldaki kutu `accessibilityRole="button"`, `accessibilityState.selected`, `activate` eylemi (TalkBack/VoiceOver çift dokunuşu jest işleyiciye ulaşmayabilir, eylem garanti), sağdaki kutu `Pressable`; ipucu ve "eşleşti" etiketi iki dilde. Kısa dokunuş ile sürükleme `Gesture.Race` ile ayrılır. Ortak değer yazımları `.set()` ile (React Compiler lint kuralı `useImperativeHandle` sonrası `.value =` yazımına izin vermiyor). Cihazda denenmedi: TalkBack ile çözüm, dokunuş/sürükleme ayrımı.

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

**Hâl karışıklıkları** (`utils/caseConfusions.ts`, 27 Kasım): hâl sorusunda (akuzatif, lokativ, genitiv, instrumental, datif) seçilen yanlış biçim aynı ismin hangi hâliydi: yalın, başka bir hâl ya da hiçbir hâle uymayan ek. Ayrı tablo yok; kaynak hata defteri (soru + son yanlış cevap), bu yüzden doğru bilinip defterden çıkan hata listeden de düşer. Yönlüdür ("lokativ yerine akuzatif" ≠ tersi), `wrongCount` ile ağırlıklanır, İlerleme'deki karışıklık kartında en çok 3 satır. Biçim iki hâle uyuyorsa (oca: akuzatif + genitiv) ikisi birlikte tek grup. Tekilde datif = lokativ olduğu için bu çift hiç görünmez; çoğul hâl soruları (`plural`) henüz dahil değil.

- İlerleme panelinde ilk 3 çift, `MistakesScreen`'de ilk 10. **Çiftler herkese görünür, "Hatalarını çalış" Pro** (`MISTAKES_QUIZ_ID`): çiftlerin iki tarafı + zayıf kelimeler, can harcamaz, can ödülü yok (can ödülü yalnızca Kişisel Pratik'te).
- Sinyaller (beceri, karıştırma, konuşma) oturum sonunda tek transaction'da `recordLearningSignals` ile yazılır; can bitse de yazılır.

## Hata Defteri (22 Kasım 2026)

`utils/mistakeBook.ts` (saf) + `mistakeBookService` + `MistakeBookScreen` (İlerleme panelindeki "Hata defteri" kartından açılır). Yanlış cevaplanan ve atlanan **sorular** tek ekranda: soru (kök ya da kelime), verilen cevap, doğrusu, gerekçe (sorunun o anki `explanation` alanı), kaç kez yanlış; konuya göre gruplu (alfabe, kelimeler, cümle kurma, prezent, cinsiyet, sıfat, altı hâl, geçmiş / gelecek zaman, zamir, sayı, olumsuzluk, okuma-dinleme; müfredat sırasıyla).

- **Zayıf kelimelerle çakışmama kararı:** zayıf kelime listesi KELİME tutar ve yeni soru üretir; defter SORU tutar ve aynı soruyu yeniden sorar. Aynı kelimenin akuzatif sorusu ile anlam sorusu defterde iki ayrı satırdır. Defter zayıf kelime sayaçlarına dokunmaz, Kişisel Pratik / "Hatalarını çalış" defteri okumaz.
- **Anahtar:** tip + kelime + kök + iddia + doğru cevap. Soru kimliği oturuma özgü (`q_17`) olduğu için kullanılamaz; içerik anahtarı sayesinde bir hafta sonra aynı soru yeniden üretildiğinde satırla eşleşir.
- **Defterden çıkma:** soru bir oturumda **ilk denemede** doğru bilinirse (o oturumda hiç yanlış yapılmadan) silinir; defter quizinde de, sıradan bir derste de. Yanlıştan sonra sona eklenen tekrar sorusunu bilmek silmez: doğrusu birkaç saniye önce gösterilmişti. `word_match` (blok bitince kendiliğinden doğru) ve `speak` (puanlanmaz) deftere girmez.
- **"Bunlardan quiz"** (`MISTAKE_BOOK_QUIZ_ID`): en çok yanlış yapılan önce, eşitlikte en yeni; en fazla 12 soru; can harcamaz, can ödülü yok; ses kapalıysa sesli sorular (dikte, telaffuz, dinle-sırala, dinleyerek anlama) atlanır. Kelime güncel listeden alınır (çeviri düzeltildiyse yenisi), şıklar yeniden karışır, Doğru/Yanlış düğme sırası korunur, ders akışındaki ön kural kartı gösterilmez. Defter herkese açık, defterden quiz **Pro** — "Hatalarını çalış" ile aynı kural (sahip değiştirmek isterse tek yer: `MistakeBookScreen`).
- **Bilinen sınır:** açıklama ve Doğru/Yanlış etiketleri sorunun kaydedildiği arayüz dilinde saklanır. Kullanıcı dili değiştirirse eski satırlar eski dilde görünür (yeni yanlışlar yeni dilde). Açıklamaları dilden bağımsız saklamak her soru üreticisini değiştirmek demekti; nadir bir durum için değmedi.
- Oturum sonunda `useExerciseSession` öteki kayıtlarla birlikte `recordMistakeBook` çağırır; sorular oturum durumundaki öğelerden toplanır (tekrar kopyaları aynı soru nesnesi). Defter quizi soruları hazır gruplar olarak `ExerciseSession`'a verilir (`groups` prop'u).

## Seviye Testi (22 Kasım 2026)

`utils/placement.ts` (puanlama) + `placementService` (soru seçimi, sonucu uygulama) + `components/placement/PlacementFlow.tsx` (giriş → test → sonuç; onboarding sonrası ve Ayarlar > Seviye testi aynı akışı kullanır).

- **Kuşaklar elle yazıldı:** u1-u32 on kuşağa bölündü, sınırlar dilbilgisi konularının geldiği yerde (u1-3 alfabe + prezent, u4-6 cinsiyet / akuzatif / geçmiş zaman, u7-9 sıfat, u10-11 lokativ, u12-13 genitiv + instrumental, u14-17 datif, u18-21 ve u22-27 yalnızca kelime, u28-30 vokativ / gelecek / zamir, u31-32 sayı + olumsuzluk). 33. ünite (rol yapma) teste girmez, açık kalır. Test, kuşakların müfredatı boşluksuz kapladığını ve dilbilgisi listelerinin derslerle aynı olduğunu sabitler: müfredata ünite eklenirse test kırılır ve kuşak elle güncellenir.
- **Her kuşaktan 2 soru (toplam 20):** kelimesi ve dilbilgisi olan kuşakta önce bir kelime (anlam, iki yönde), sonra bir dilbilgisi sorusu; yalnızca biri varsa ikisi de ondan, iki dilbilgisi sorusu iki ayrı konudan. Yalnızca şıklı ve sessiz tipler: yazma ve ses yok (onboarding sonunda klavye / ses beklemek testi uzatır), Doğru/Yanlış yok (yarı yarıya tahminle geçilir).
- **İkinci yanlışta durur.** Bir dikkatsizlik hoş görülür. Yerleştirme, ikinci yanlıştan önce bütün soruları cevaplanmış kuşakların sonuna kadardır; ikinci yanlışın geldiği kuşak geçilmez. Durum tutulmaz, cevap listesinden hesaplanır (`placementProgress`).
- **Sonuç:** geçilen son kuşağın son ünitesine kadar dersler ünite sınavındaki gibi `completeLessonsThroughUnit` ile tamamlanır. "Testle geçildi" ayrı bir ders durumu olarak SAKLANMIYOR (şema değişikliği isterdi, ünite sınavı da ayırmıyor); sonuç `settings`'te `placement.result` (`unitId`, tarih) olarak durur, Ayarlar'da gösterilecek. Test yeniden yapılınca daha düşük sonuç ilerlemeyi geri almaz.
- **Ekran oturum motorunu KULLANMAZ** (06:00 turu): `useExerciseSession` yanlışı kuyruğun sonuna ekler, can düşer, XP / kelime istatistiği / hata defteri yazar. Seviye testi hiçbirini yapmaz; `ChoiceExercise` + `CheckFooter` doğrudan kullanılır, ekran yalnızca doğru/yanlış listesini büyütür, `placementProgress` "bitti" deyince sonuç uygulanır. Geri bildirim paneli yine görünür: yanlışın doğrusu gösterilsin, test de bir şey öğretsin.
- **Onboarding girişi kalıcı değil:** tanıtımı az önce bitiren kurulumda, ana uygulamadan önce "Biraz Sırpça biliyor musun?" (Biraz Sırpça biliyorum / Baştan başla). `RootNavigator`'da `SettingsProvider`'ın içinde (Sırpça metin alfabe tercihini okur) ama `GamificationProvider`'dan önce: tamamlanan dersler sağlayıcının ilk okumasında görünür. Uygulama tam bu ekranda kapanırsa teklif kaybolur; test Ayarlar'dan yapılır (ayrı bir "teklif gösterildi" kaydı gereksiz bulundu).
- **Testi bırakmak (×) sonuç uygulamaz:** onay sorulmaz, hiçbir ders tamamlanmaz, `placement.result` yazılmaz. Yarım test bir sonuç değildir.
- **Ayarlar > Seviye testi:** satırın değeri son sonucun başlangıç ünitesi ("12. üniteden") ya da "Yapılmadı". Ekran tam ekran (`FULLSCREEN_ROUTES`, sekme çubuğu Kontrol Et'i örtmesin); sonuç uygulanınca `refresh()` ile `dataVersion` artar, Dersler sekmesi tazelenir.
- **Sonuç ekranı "N. üniteden başlıyorsun":** yerleştirilen ünitenin bir sonrası (`placementStartUnitId`); bütün test geçilirse 33. ünite (Razgovori). Hiç kuşak geçilmezse "Baştan başlıyorsun".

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
- **Örnek cümle denetimi (backlog 5. madde):** 982 kelimenin hepsinde SR/TR/EN örnek cümle var (14-16. ünitelerin isimleri dâhil; madde yazıldığında eksik sanılmıştı). Denetimde iki tür sorun çıktı ve düzeltildi: aynı cümleyi paylaşan 6 kelime çifti ("Knjiga je na stolu" hem Sto hem Na; biri öbürünün kartında cevabı veriyordu — yenisi değiştirildi, testlerin çapraz doğruladığı eski cümleler korundu) ve henüz öğretilmeyen gelecek zaman kullanan 2 cümle ("Videćemo se sutra", "Kada ćeš doći?" → "Često se vidimo", "Možeš li sutra da dođeš?"). `exampleSentences.test.ts` üçünü de sabitler. **Futur modülü (8. madde) gelince gelecek zaman denetimi kaldırılmalı ya da o üniteden sonraki kelimelerle sınırlanmalı.**
- Eşsesli tuzağı önlendi: "kada" (küvet) alınmadı, "Kada?" (ne zaman) zaten var; yerine umivaonik.
- **Çift biçim:** ünsüzle biten dişillerin instrumentali iki biçimlidir (ljubavi / ljubavlju, radosti / radošću, bolesti / bolešću, reči / rečju). Tablo jesen ve ponoć'la tutarlı olarak -i yazar; bu kelimeler instrumental kalıplarında sorulmaz.
- Hâl quizleri (akuzatif, lokativ, genitiv, instrumental, datif) yeni kategorileri henüz sormaz: kalıp türü (`accusativeKind`, `dativeKind`…) kategoriye göre seçiliyor ve "Pričamo o stresu" gibi kalıplar elle seçilmeden doğal olmayabilir. İleride meslek kişileri (inženjer, zubar) datif/instrumental kişi kalıbına eklenebilir. Kelime sayfası ve sözlük bütün hâl biçimlerini zaten gösterir/bulur.
- **Alınmayanlar:** braon, roze (çekimsiz; kural *braona üretirdi), lenj (nötr biçimi lenjo/lenje tartışmalı), skup/jeftin/vruć (mevcut skupo/jeftino/vruće ile aynı anlam).

## Rol Yapma Sahneleri (21-22 Kasım 2026)

Kafe, market, taksi, yol sorma, doktor, otel, telefon: yedi dallanan sahne. Veri `data/roleplayData.ts` (elle), tipler `types/roleplay.ts`, saf mantık `utils/roleplay.ts`, ekran `screens/RoleplayScreen.tsx` (Serbest çalışmada "Rol yapma" bölümü, route `Roleplay { sceneId, lessonId? }`) ve 33. ünite "Razgovori".

- **Karar: yanlış ya da kaba seçim ilerletmez.** Kibar geri bildirim gösterilir, öğrenci aynı soruya yeniden cevap verir; hata sayılır. Ayrı bir "düzeltme dalı" yazılmadı: her yanlış için ek düğüm ağacı ikiye katlardı ve ölü uç riski doğardı. Bu sayede ilerleme yalnızca uygun seçeneklerle olur ve yapı denetimi (döngü yok + her düğüm ulaşılabilir + sona ermeyen her düğümde uygun seçenek) her yolun bir sona varmasını garanti eder.
- **Dallanma gerçek:** her sahnede en az bir düğümde iki uygun seçenek farklı düğüme gider (Imate li čaj? → çay dalı; Jednu kafu → yiyecek dalı). Dallar sonra birleşir; sahneler 3-5 adım.
- **Yanlış seçenek yakın seçilir:** soruyu yanlış anlamak (kaç gece yerine kaç kişi), sağ / sol, sayıyı karıştırmak (dvadeset dva / dvanaest, osam / sedam), yanlış zamanda selam. **Kaba seçenek** emir kipi ve "molim"siz kısa cevaptır (Daj kafu., Vozi!, Ne. Ćao.); geri bildirim kibar biçimi Sırpça verir.
- **Yalnızca öğretilmiş dilbilgisi**, elle gözden geçirildi (otomatik denetlenemez): şimdiki zaman, olumsuzluk ve soru, tekil hâller, sayı + isim, vokativ (Milane), kalıp emirler (izvolite, idite, pijte). Yabancıyla "vi", arkadaşla "ti".
- **Tartışmalı vokativ kaçınıldı:** "Hvala, doktorka / doktorko" yerine "Hvala vam puno"; uygulamanın -a → -o kuralı "doktorko" verir, ama konuşmada "doktorka" da duyulur.
- Seçenekler veride sabit sırada; **ekran karıştırır** (uygun seçenek hep ilk sırada). `roleplayChoiceOrder` düğüme girerken bir kez çağrılır; yanlış denemeden sonra sıra DEĞİŞMEZ (yoksa öğrenci denediği seçeneği yeniden arar).
- **Ekran (21 Kasım, 08:00 turu):** sohbet `DialogueBubble` ile (diyalog dersiyle aynı görsel, balona dokununca çeviri, üstte "çevirileri göster" anahtarı, anahtar seçeneklerin çevirisini de açar). Karşı tarafın yeni repliği ses açıksa bir kez çalar. Seçenekler `LedgePressable` (basılabilir), yanlış/kaba denenen seçenek soluk + üstü çizili + devre dışı kalır. Düzeltme kartı düz (eşiksiz) yüzey: yanlışta hata renginde ikon, kabada aşı sarısı el ikonu; başlık + Sırpça örnekli kibar açıklama + "Başka bir cevap seç". Dokunsal: uygun seçimde success, yanlışta error (`answerFeedback`). Sonda ekranın tek dolu bloğu (`background.feature`): hata sayısı, "Baştan oyna", "Sahnelere dön".
- **Karar (22 Kasım gece turu, sahip uyurken verildi): ayrı ders türü `roleplay`, yeni 33. ünite "Razgovori" (7 sahne dersi + tekrar).** Mevcut diyalog derslerinin (7, 9, 27. ünite) ardına konamazdı: sahneler olumsuzluk (32), sayı + isim (31), datif/vokativ gibi sonraki ünitelerin dilbilgisini kullanıyor; "yalnızca öğretilmiş dilbilgisi" kuralı en sona koymayı zorunlu kıldı. Yeni ünite sona eklendiği için mevcut hiçbir ders id'si ve kilit sırası değişmedi; 32. üniteyi bitirmiş kullanıcıda 33. ünite açık görünür. Ders id'leri: `u33_rp_<sahne>` ve `u33_l1` (tekrar; "her ünite tekrarla biter" kuralı ve ünite atlama sınavı için). Sahibin itirazı olursa ünite kaldırılabilir; başka ders etkilenmez.
- **Tamamlama:** sahne yalnızca dersinden açıldıysa (`lessonId` parametresi) sona ulaşınca `markCompleted` çağrılır; Serbest çalışmadan oynanan sahne dersi tamamlamaz, çünkü sırası gelmemiş (kilitli) bir dersi tamamlamak kilit zincirini bozar. Okuma dersleri gibi can ve günlük ders hakkı harcamaz. Ders kelimeleri sahne metninde geçen içerik kelimeleri (elle seçildi; test metinde geçtiklerini denetler).
- **Bilinçli olarak yok: XP ve beceri istatistiği.** XP ve beceriler quiz cevap kayıtlarından (quiz_history, learning signals) türetiliyor; rol yapma seçimi bir quiz cevabı değil, sahte bir cevap kaydı yazmak istatistikleri (doğruluk, zayıf kelime) bozardı. Ayrı bir XP kaynağı şema değişikliği ister; sahip isterse ayrı madde. Satırdaki "3-4 cevap" bilgisi `roleplayReplyRange` ile yollardan hesaplanır.

## Dinleyerek Anlama (22 Kasım 2026)

Serbest çalışmada "Dinleyerek anlama" bölümü: müfredattaki 19 hikâye, metinsiz. Ekran `screens/ListeningStoryScreen.tsx` (route `ListeningStory { storyId }`), saf yardımcılar `utils/listening.ts`, sorular `generateListeningStoryQuiz` (LessonQuiz, `mode: 'listening'`).

- **Kapsam: yalnızca hikâyeler.** Backlog "25 okuma metni" diyordu (19 hikâye + 6 diyalog). Diyalogların anlama sorusu yok; "sıradaki cevap" sorusu önceki replikleri GÖSTERMEK zorunda, yani dinleme sorusu olamaz. Diyaloglar için dinleme sorusu yazmak ayrı içerik işi.
- **Ekran:** metin gizli; büyük "Dinle" düğmesi cümleleri sırayla TTS ile çalar (cümle arası 700 ms sessizlik), "Bu cümleyi tekrarla", "Yavaş" anahtarı (0.6; ayardaki oynatma hızı ne olursa olsun normalden yavaş), "Metni göster" (açılınca çalan cümle işaretli, cümleye dokununca o cümle çalar). Altta "Soruları cevapla": sonuna kadar dinlenmeden de açılır (zorlamak takılan öğrenciyi kilitlerdi) ama o zamana kadar çerçeveli, dinlenince dolu.
- **Ses yalnızca TTS** (hikâye cümlelerinin kayıt dosyası yok), `expo-speech` doğrudan; sıradaki cümleye `onDone` ile geçilir. Tuzak: durdurulan çalmanın `onDone`'u geç gelebilir; her başlatma `runRef` kuşağını artırır, bayat geri çağrı yok sayılır. Zincirlenen çalma eski render'ın kapanışından yürüdüğü için "Yavaş" bir ref'ten okunur (ref render sırasında yazılmaz: lint `react-hooks/refs`).
- **Sorular:** yeni tür `listening_comprehension`, hikâyenin anlama soruları hikâye sırasıyla; metin soruda yok, hikâyenin tamamı soru ekranında yeniden çalınabilir (`listeningText`). Kanıt cümlesi cevaptan sonra açıklamada ("metin istenirse açılır"). Çeviri adımı yok (çeviri soruları metni gösterir). Beceri: **dinleme** (`skills.ts`); XP quiz geçmişinden normal yolla.
- **Ders tamamlanmaz:** dinleme Serbest çalışmadan açılır; sırası gelmemiş hikâye dersini tamamlamak kilit zincirini bozardı (rol yapmadaki kararla aynı). Günlük ders hakkı ve can okuma alıştırması gibi uygulanır.
- **Ses kapalıyken:** "Şu an dinleyemiyorum" (bir saatlik) açıkken bölüm gösterilmez; Serbest çalışma ekranına her dönüşte yeniden okunur. `listening_comprehension` bilinçli olarak `AUDIO_TYPES`'ta değil: o kümede olsaydı oturumdaki "Şu an dinleyemiyorum" düğmesi kalan bütün soruları düşürür, oturum boşalırdı; dinleme oturumunu bilerek açan kullanıcı çıkabilir.

## Çoğul Ünitesi (22 Kasım 2026)

- **34. ünite "Ovo Su Stolovi" (`u34_pl` + `u34_l1`), rol yapma ünitesinin ARDINDA.** Önüne konsaydı ders sırası kaydığı için u33'ü bitirmiş kullanıcıda u33'ün ilk dersi yeniden kilitlenirdi (kilit, bir önceki dersin tamamlanmasına bakıyor). Rol yapma sahneleri çoğul kullanmadığı için sıra öğretim açısından da sorun değil.
- **Seviye testi u34'ü kapsamaz** (u33 gibi): kuşaklar u1-u32, toplam 20 soru sabit. Testten en yüksek sonuç "33. üniteden başla"; çoğul ünitesi herkes için açık kalır.
- Kullanıcıya "A2" denmez; ünite başlığı ve alt başlık yalnızca konuyu söyler.

## Hâl sorularında gerçekten ölçmek (24 Kasım)

Eski hâl soruları eleme ile geçilebiliyordu: çeldiriciler yalın gövdeye sabit sırayla ek yapıştırıyordu, yalın hâl hep şıktaydı (soru kökünde zaten görünüyor), gövdesi değişen kelimede (otac → oca) doğru cevap tek farklı gövdeli şıktı, talimat da hâlin adını söylüyordu.

- **Çeldiriciler** (`utils/caseDistractors.ts`): aynı kelimenin öteki hâllerdeki gerçek biçimleri + doğru cevabın kendi gövdesine başka ekler + yedekte eski naif adaylar, karıştırılmış. Yalın hâl yalnızca doğru cevapsa şıkta. Akuzatifin "-u" tuzağı (`traps`) bilinçli olarak korunur.
- **Hâlin adı söylenmez** (`QuizQuestion.hideCase`, talimat "Cümleyi tamamla: ismin hangi biçimi?"): karışık quizde her zaman; lokativ, genitiv, instrumental, datif konu testlerinde de. Bu testlerde 12 sorunun `GRAMMAR_QUIZ_EARLIER_CASES` (2) tanesi önceki hâllerden gelir. 2, çünkü datif ve instrumental testleri kalıp başına 10 soruyu garanti ediyor.
- Ders akışında (öğretim anı) ve akuzatif testinde (önceki hâl yok) hâlin adı söylenir. Seviye testi `singleTopic` ile karışımsız: konunun kendisini ölçer.
- **Üretim seviyesinde yazdırma** (`QuizQuestion.typed`, `LevelProfile.typeGrammar` seviye 4-5): karışık quizde hâl sorusu şıksız sorulur, `TypeExercise` çekim yazmanın düzeniyle (pill + boşluklu kalıp) gösterir. Puanlama `gradeConjugatedForm`: işaret eksikliği kabul, yazım hatası toleransı yok (majku ↔ majka tek harf). Yanlışta kural açıklaması not olarak görünür. Ayrı soru tipi değil: beceri, hata defteri ve konu eşlemesi hâlin kendi tipinden gelir. İki kelimelik cevap (sıfat + isim) yazdırılmaz.
- Sıradaki adım (yol haritası): çerçeve bankası (her hâl ve tür için 10-15 tam cümle).

## Sayı dinleme oyunu (24 Kasım)

Quiz sekmesinde "Sayıyı duy, yaz": 10 tur, süre yok, can harcamaz. Zorluk artar: 4 tur 1-20, 2 tur onluklar, 4 tur bileşik 21-99 (`utils/numberListening.ts`). Sesi `AudioButton` çalar (ikinci dokunuş yavaş, cihaz sesi seçimi). Cevap rakamla; yanlışta sayının Sırpçası gösterilir. XP ve istatistik henüz yok.

## Konuşma kılavuzu (24 Kasım)

Dersler > araçlar: "Konuşma kılavuzu", 6 durumda 34 hazır cümle (temel, kafe, alışveriş, yol, otel, acil). Başvuru, ders değil: XP yok. Cümleler bilerek cinsiyetsiz (`data/phrasebookData.ts` başındaki not). Ses kimliği `phrase_<id>`; Azure betiğine eklenince kayıtlı çalar.

## Kelime defteri (24 Kasım)

Kelime sayfasında yer işareti (`SaveWordButton`), Dersler > araçlar > "Kelime defterim" listesi (en son eklenen önce). Şema v6 `saved_words` (yalnızca kimlik + zaman). Sonraki adım: defterdeki kelimelerle quiz / kart.

## Soru kalitesi (26 Kasım, Ö0)

Denetim testi: `services/__tests__/questionQuality.test.ts`. Bütün üreticilerden tohumlu (sabit `Math.random`) örnek üretir: 19 konu testi × 200 × iki dil, karışık quiz ve ders akışı (her örnekte sıradaki ünitenin kelimeleri, seviye 1-5), A1 deneme sınavı ve prezent quizi (50'şer), bütün diyalog / hikâye / dinleme alıştırmaları, "Č mi, Ć mi?" turları. Sınanan kurallar: boş ya da tekrarlanan şık yok, doğru cevap şıklarda tam bir kez, Sırpça şıklarda aynı anlamlı iki kelime yok (eşanlamlı çiftlerle dolu ayrı havuzla da: Skup/Skupo, Muž/Suprug, Kapa/Šešir…), kural öğreten tiplerde açıklama dolu, yanlış önermeli Doğru/Yanlış doğrusunu söyler, boşluklu cümlede tam bir `___`, İngilizce arayüzde Türkçe harf yok, Türkçe açıklamada İngilizce sözcük yok.

Bulgular ve düzeltmeler:
- **Yapısal sorun çıkmadı**: boş / tekrar / iki doğru şık, iki boşluk, dil sızması 0.
- **Açıklamasız dilbilgisi soruları**: çekim (şıklı ve yazmalı) ve geçmiş zaman hiç "neden" söylemiyordu. Artık: düzenli fiilde sınıfın kişi ekleri (a-fiili oni -ju, e-fiili -u, i-fiili -e; verideki bütün düzenli fiillerle tutarlı olduğu denetlendi), gövde değiştiren / düzensiz fiilde verideki not, notu yoksa altı biçimin tamamı; geçmiş zamanda öznenin cinsi ve sayısı + tam biçim ("one dişil çoğul … one su uplatile"). Yazmalı çekim sorusunda yanlış cevapta açıklama panelde görünür.
- **Anlamsız sıfat + isim öbekleri**: `thing` türündeki sıfatlar bütün eşya / yer / kıyafet havuzundan isim alıyordu ("hitna olovka", "važeći ormar", "oštar grad"). Karar: yalnızca her şeye uyan 13 sıfat (veliki, mali, dobar, loš, nov, star, lep, čist, prljav, isti, drugačiji, jeftin, skup) havuzdan seçer (`GENERIC_THING_ADJECTIVES`); kalan 42 sıfatın elle seçilmiş isimleri var (`adjectiveData.THING_NOUNS`, wordId ile: hitan → zahtev, sastanak, pregled, problem). Malzeme sıfatları (drven, staklen, svilen, vunen) yalnızca dişil isimle: eril isimle doğal biçim belirli -i'dir (drveni sto, vuneni džemper), sorunun beklediği "drven sto" yapay.
- **Kişi sıfatları (27 Kasım):** 65 kişi sıfatı bütün aile isimleriyle eşleşiyordu ("zavisan brat", "velikodušna beba", "pametna beba"). Artık hepsinin elle listesi var (`adjectiveData.PERSON_NOUNS`). Gruplar: beden ve duygu hâli herkese, bebeğe de (gladna beba, pospana beba); huy ve karakter çocuğa ama bebeğe değil (tvrdoglavo dete); toplumsal hâller yetişkine (bogat, zauzet, ponosan; bogat ve srećan "porodica" da alır); mlad, zgodan, zaposlen, zaljubljen yaşlıyı (baka, deda) almaz; meslek sıfatları (stručan, profesionalan, odgovoran…) mesleklere, dişil meslek isimleriyle (konobarica, sekretarica, prodavačica, službenica). Tümleç isteyen zavisan, siguran, spreman ve dişil meslek karşılığı olmayan slavan sorulmaz (boş liste). Test her boş olmayan listede eril ve dişil isim arar; slavan bu yüzden çıktı.
- **Örnek cümle**: "Posle" kartının örneği "Uveče idem kući." idi (kelime cümlede yok) → "Posle večere gledamo film." Yeni denetim: her örnek kelimenin gövdesini içerir; gövdesi görünmeyen 47 meşru kelime (ići → idem, pas → psa, oko → oči) `exampleSentences.test.ts`'te elle listeli.
- Sırpça/Türkçe/İngilizce örnek çevirilerinde soru işareti ve rakam eşliği denetlendi, fark yok. Çevirinin anlamca aynı olup olmadığı otomatik denetlenemiyor; sabah okuması.

Bilinçli olarak yapılmadı: kelime tiplerine (anlam seçme, çeviri seçme) açıklama eklenmedi; "neden"leri doğru karşılığın kendisi, panelde zaten gösteriliyor. Örnek cümleyi panele koymak Kiril tercihinde `ScriptText` ister, ekran işi; D2 ile birlikte bakılır.

Yeni soru üreticisi eklenince: tipi `NEEDS_EXPLANATION` / `NEEDS_BLANK` kümelerine eklenir ve üretici `collect()`'e bağlanır.

## Ders girişi ve mini diyalog (26 Kasım, D1 başladı)

Sahibin geri bildirimi: kelime dersi konusunu eksiksiz öğretmeli, 7-8 kelimelik "bomboş" ders olmasın. Kararlar:
- Veri `data/lessonIntroData.ts`, ders kimliğiyle: giriş (TR/EN, 2-3 cümle), 3 örnek cümle, 4-6 replikli mini diyalog (konuşmacı etiketi iki dilde). Ders ve kelime kimlikleri değişmez; eksik kelime yeni id ile eklenir ve dersin `wordIds` listesinin sonuna girer.
- Gösterim `LessonDetailScreen`'de: giriş ve örnekler kelime listesinin üstünde, mini diyalog altında. Ders akışının (kartlar + alıştırma) içine konmadı: akış motoruna yeni aşama eklemek ayrı iş, önce içeriğin kendisi. Diyalog çevirisiyle birlikte görünür; "önce kendin oku" notu var. Ses yok (kayıtlı ses kimliği gerekmez, TTS istenirse sonra).
- Denetim `data/__tests__/lessonIntro.test.ts`: 8-12 kelime, giriş/örnek/diyalog sayıları, konuşmacı sırası, Kiril yok; Sırpça her sözcük o derse kadar (müfredat sırasıyla) öğretilmiş bir kelimenin sözlük ya da çekimli biçimi (`inflectedForms`), küçük işlev listesi (a, i, ja, ti) ya da kişi adı (Ana, Marko). Üniteler sırayla bitiyor; kural `D1_DONE_THROUGH_UNIT` sabitine kadarki ünitelere uygulanır, her tur sabiti ilerletir.
- u11: on kelime dersinin hepsi 5-7 kelimeydi (ünitenin en zayıfı); 18 kelime eklendi, 1416 kelime: borovnica, mandarina (meyve), tikvica, karfiol, cvekla, maslina, sočivo, bundeva (sebze / pazar), "Hladno je", "Grmi" (hava kalıbı, isim değil), bibliotekar, vatrogasac (meslek, canlı eril listesine), cvećara, samoposluga, trafika (dükkân), kafana, radionica, laboratorija (iş yeri). Çakışma: orah (kitchen), seljak, zubar, novinar (schoolwork), supermarket (clothing), salon (jobs), garaža (technology), pumpa (journeys) zaten vardı. Braon / brokoli / kivi gibi çekimsizler alınmadı. Bağımsız tablo kuralın *vatrogasaca ürettiğini yakaladı (kayan a): akuzatif override (wordId), öteki hâller kuraldan doğru. "Hladno je" sıfat hladan ile aynı anlamlı şık olmasın diye kalıp olarak (Hava soğuk / It is cold) girdi. Lokativ dersi (u11_loc) l8 ile l9 arasında: testte `GRAMMAR_WORDS` (Lokativ → u, na, o) bu dersten sonra edatları bilinen sayar; l9-l10 diyalogları "u pekari", "Radim u kafani" kullanıyor, öncekiler kullanmıyor. Kadın meslek adları (učiteljica, profesorka, studentkinja) sözlükte yok: diyalogda Ana kendine meslek adı söylemiyor, girişte -ica / -ka biçimi yalnızca anılıyor.
- u10: üç ders 7 kelimeydi; vrtić (places_015), bazen (places_016, plivati ile eş) ve ležati (verbs_041, sedeti / stajati üçlüsünü tamamlar) eklendi, 1398 kelime. Çakışma: restoran, biblioteka, pozorište (jobs), trg, most, centar, crkva, zgrada (city), plaža, planina, jezero (nature), pevati, plesati, leteti, šetati, odmarati se, ručati zaten vardı. Ležati gövde değiştirir (ležim, leže; stajati → stojim gibi), çekim tablosunda not ve istisna listesinde; geçmiş (ležao) ve gelecek (ležaću) kuraldan, bağımsız tablolarda. Örnek cümlesi "Mačka leži na krevetu.": gövde denetimi `STEM_NOT_IN_EXAMPLE`e gerekçeyle eklendi. Yön (u + akuzatif: "Idem u školu") lokativ dersinin Gde? / Kuda? karşılaştırmasında öğretiliyor ve "u" henüz öğretilmiş sözcük değil; u10 diyalogları yeri "Gde je...?", "tamo", "levo" ile kuruyor. "Moram da radim", "Hoću da idem" kalıpları dersin kendi fiilleri olduğu için kullanıldı.
- u9: u9_l3 7, u9_l6 (renkler) 6 kelimeydi; ništa (basics_028; sve / nešto üçlüsünü tamamlar), narandžast ve ljubičast (adjectives_025-026) eklendi, 1395 kelime. Çakışma: ponekad, retko (timewords), previše, dosta (counting), žut, siv (qualities) zaten vardı. Braon ve roze bilinçli alınmadı: çekimsiz sıfatlar, uyum kuralına istisna isterdi. Sıfat uyumu dersi (u9_adj) u9_l3 ile u9_l4 arasında: l1-l3 diyaloglarında sıfat uyumu yok, l4'ten sonra yalın hâlde var ("Stan je nov, a kuća je stara"); sıfatın akuzatifi (plavu jaknu) hâllerde sıfat dersine (43. ünite) kadar kullanılmıyor. "Nikad" ve "ništa" fiille çift olumsuzluk ister (ne + fiil, 32. ünite), bu yüzden örneklerde yalnızca tek kelimelik cevap ("Ništa.").
- u8: dört ders 7 kelimeydi; beba (u8_l1), prijateljica (u8_l2), duks (u8_l4), vikend (u8_l5) eklendi (family_015-016, body_017, calendar_017; 1392 kelime). Çakışma denetimi: ujak, tetka, unuk, devojka (life), košulja, suknja, pidžama, rukavica, bluza (clothing) zaten vardı, alınmadı. Çoğul-only giysi (čarape, patike) bilinçli seçilmedi: cipele / pantalone gibi ayrı override ve `PLURAL_FORM_IDS` isterdi. Dört kelimenin beş hâli bağımsız tablolarda elle yazıldı, kural hepsini doğru verdi (override yok). Beba ve prijateljica vokativ kümesine (`VOCATIVE_PERSON_IDS`) eklenmedi: o küme ayrı bir doğruluk tablosu istiyor, D1 kapsamı değil. Gün dersinde "u + akuzatif" (u ponedeljak) girişte anlatılıyor ama "u" sözcüğü henüz öğretilmiş kelime listesinde olmadığından örneklerde "Danas je petak" gibi edatsız cümleler var.
- u7: dört ders zaten 12'şer kelime, kelime eklenmedi. Konuşmacılar: Garson, Doktor, Satıcı, Yoldan geçen. Lokativ ve genitiv henüz yok: "u restoranu", "čaša vode" yerine "I voda, molim"; yol tarifinde "pa / onda" bilinmediği için tek adımlı cevaplar ("Hotel je levo").
- u6: fiil ünitesinde govoriti / razumeti öğretiliyor ama sözlükte hiç dil adı yoktu (srpski dâhil); srpski, engleski, turski u6_l1'e eklendi (basics_025-027, 1388 kelime). İsim kategorisine konmadı: sıfat çekimli ("na srpskom") olduklarından isim kuralı yanlış hâl biçimi üretirdi. "Može!" (olur) ve plan için şimdiki zaman ("Ja pravim kafu, a ti kupuješ tortu?") kullanıldı; "moći + da + fiil" yapısı öğretilmediği için diyalogda yok. Olumsuzluk (ne + fiil) 32. ünitede: diyaloglarda "Ne." yalnızca "hayır" cevabı olarak geçiyor.
- u5: ders sayıları 10'ar; eşya dersinin temel kalıbı "Ovo je..." hiç yoktu, u5_l1'e eklendi (basics_024, 1385 kelime). `objects` kategorisi tümüyle isim sayıldığı (nounData `NOUN_CATEGORIES`) için kalıp oraya değil `basics`e girdi: objects'e konsaydı cinsiyet ve hâl sorularına isim diye düşerdi. Akuzatif dersi ünitenin sonunda (u5_acc), bu yüzden "Imam ..." yalnızca eril cansız ve çoğul-only isimlerle (ključ, novčanik, naočare) kullanıldı.
- u4: "Meyve ve Tatlı" 7 kelimeydi; palačinka eklendi, "Sebze ve Protein"e govedina ve svinjetina (food_026-028, 1384 kelime; çakışma denetimli, öteki adaylar kitchen/produce ünitelerinde zaten var). Palačinka lokativ/datif "palačinki": kural *palačinci veriyordu, bağımsız tablo yakaladı, wordId ile override. Akuzatif 5. ünitede: u4 diyalogları sipariş kalıbıyla yalın hâlde ("Kafa, molim") ve akuzatifi yalınla aynı isimlerle (čaj, meso, povrće) kuruldu. Tuzak: sözcük denetimi akuzatif biçimlerini de (ribu, kafu) "bilinen" sayıyor, çünkü `inflectedForms` hâl dersinden bağımsız; hâl biçimi kullanmamak elle gözetiliyor. Diyalogda üçüncü konuşmacı olarak garson (Garson / Waiter) var.
- u3: ders sayıları zaten 8-12 idi; konunun en temel kalıbı "Koliko je sati?" eksikti, u3_l1'e eklendi (numbers_031, 1381 kelime). "Osam sati", "dvadeset godina" sayı + isim kuralı 31. ünitede öğretilmeden kalıp olarak kullanılıyor (u3 okuma metni de böyle); "jedna", "dve" gibi cinsiyetli biçimler kullanılmadı. Planlı yarın için şimdiki zaman ("Sutra radim") doğal Sırpça, gelecek zaman 29. ünitede.
- u2: "Tanışma Kalıpları" 6 kelimeydi; drago mi je, zovem se…, kako se zovete? eklendi (greetings_024-026, 1380 kelime). İşlev listesine özne zamirleri girdi (u2 çekim dersinde tablo hâlinde öğretiliyor). "Dersin kelimesi diyalogda geçer" denetimi çekimli biçimleri de sayar (fiil dersinde mastar diyalogda geçmez: jesti → jedem).
- u1: "Nezaket Sözleri" 6 kelimeydi; izvini, nema na čemu, izvolite eklendi (greetings_021-023, 1377 kelime). Molim "rica ederim" anlamını taşıdığı için nema na čemu İngilizcede "Don't mention it" (aynı anlamlı iki şık olmasın).

### Boşluk doldurmada zarf çeldiricisi (29 Kasım, `degree` partisi)

- **Sorun.** Zarfın boşluğuna başka bir zarf da oturur: "Danas je ___ hladno." için prilično / izuzetno / strašno / relativno hepsi doğru; "___ idem u školu." için sutra / danas da öyle. `degree` partisinde 24 tek kelimelik zarfın hemen hepsi bu durumdaydı; sorun whereandhow ve timewords zarflarında da önceden vardı (kalite ilkesi 3: tek doğru cevap).
- **Karar.** Cevap `adverb` etiketliyse çeldirici `adverb` etiketli olamaz (`fillBlankDistractorPool`). Havuzda zarf dışı kelime yoksa (u58 dersleri, ünite sınavı) soru kurulmaz, çoktan seçmeliye / sınavın öteki türlerine düşülür. Zarf derecelerini elle gruplamak (yoğunlaştırıcı / sıklık) denendi ama gruplar arası da çok çift doğru çıkıyordu (stalno hladno, toliko hladno); basit kural seçildi. Karışık quizde zarf + isim karışık havuzda soru kolaylaşıyor ama tek doğru cevaplı.
- **Test.** `fillBlankAdverb.test.ts`: elle "ikisi de doğru" çiftleri, zarf olmayan cevapta havuzun değişmediği, 200 karışık quiz ve bütün ünite sınavları; 2 mutasyon.

## Anlama soruları cevabı ele vermesin (26 Kasım, D2a, sürüyor)

Ölçüm (`utils/reading.isComprehensionGiveaway`): doğru şık hikâyenin arayüz dilindeki çevirisinde birebir geçiyor ve hiçbir çeldirici geçmiyorsa soru "ele veriyor" sayılır. Öğrenci okuma aşamasında cümleye dokunup çeviriyi görüyor; soru ekranında metin Sırpça ve dokunulamaz (`ChoiceExercise` → `StoryPassage` onPress almıyor), ama şıklar az önce okunan çeviriyle kelimesi kelimesine eşleşince metni anlamadan cevaplanıyor. 26 Kasım ölçümü: 176 soru-dil çiftinin 111'i (tr 54, en 57).

Düzeltme kuralı (backlog D2): ya doğru şık başka sözle / çıkarımla yazılır ("Saat dokuza kadar", "They watched a movie") ya da en az bir çeldirici de metinde geçer ama yanlıştır (Ana nerede çalışıyor? → "Novi Sad’da": metinde var, Marko'nun yaşadığı yer). Çeldiriciyi metinden alırken tek doğru cevap ilkesi korunur: "Belgrad’da" Ana'nın çalıştığı yer için de doğru olabileceğinden şık yapılmadı.

Test (`utils/__tests__/comprehensionGiveaway.test.ts`): gözden geçirilen hikâyelerde (`REVIEWED_STORIES`: s_ana, s_marko_day, s_grandma, s_key, s_lake_house) iki dilde de sıfır; kalanların sayısı yalnızca azalabilen bir eşikte (tr 45, en 48). Gün / renk / tek yer adı gibi metinde tek seçeneği olan sorular (s_sunday "Bugün hangi gün?", s_new_city "Mila nereye gidiyor?") soru değiştirilerek düzeltilir; s_grandma'da "Bugün hangi gün?" → "Anlatıcı bugün nerede?" yapıldı.

## Konu sınavı (Ö1, 26 Kasım)

Konu testi (12 soru) alıştırmadır; konu sınavı ölçer. 20 soru, beş beceri, kolaydan zora: tanıma 6 (hâlin adı söylenir, şıklı), bağlam 5 (hâl söylenmez, cümleden çıkarılır), doğru/yanlış önermesi 2, üretim 5 (biçim yazılır; iki kelimelik isim yazdırılmaz), hata bulma 2 (`error_spot`: dört cümleden biri aynı ismin yanlış biçimiyle). Bir kelime sınavda bir kez geçer, hata bulmanın dolgu cümleleri dahil; her açılışta yeni seçim.

Sınav sırasında hiçbir işaret yok: panel, doğru/yanlış sesi, titreşim ve "üst üste doğru" serisi kapalı, çünkü hepsi cevabı ele verir. Yanlış soru yeniden sorulmaz (oturum motorunda `retryWrong: false`). Can harcamaz, ders tamamlamaz. Öğreten kısım sonuç ekranı: beceri başına doğru/toplam ve her yanlışın doğrusu, kural açıklamasıyla. Geçme %80. Sonuçlar `topic_exam_result` tablosunda (şema v7), kural ekranındaki giriş kartı en iyi ve son sonucu gösterir.

Konular (Ö2'den sonra): akuzatif, lokativ, genitiv, instrumental, datif, vokativ, hâllerde sıfat + isim. Yeni konu için `TOPIC_EXAM_ROUTES` ve `quizService.topicExamPool`'a üretici eklenir. Sıfat + isimde üretim öbeğin tamamını yazdırır (konunun kendisi öbek); öteki konularda iki kelimelik isim yazdırılmaz. Hata bulma cümlelerinden öbek ipucu ("(lepo selo)") atılır.

### Fiil konuları (Ö3, 27 Kasım gecesi)

Şimdiki zaman (`Conjugation`), geçmiş zaman (`PastTense`) ve gelecek zaman (`Future`) sınavı. Plan fiilde farklı (`VERB_EXAM_PLAN`): tanıma 5, bağlam 4, önerme 2, **dönüştürme 3**, üretim 4, hata bulma 2 = 20. Yeni tip `transform`: tam cümle verilir, dönüştürülmüş hâlindeki boşluk şıktan seçilir. Üç yön: özne (tekil ↔ çoğul, aynı kişi: "Ja čekam autobus." → "Mi ___ autobus."), geçmiş ("Ona pije vodu." → "Ona je ___ vodu."), gelecek ("Mi jedemo večeru." → "Mi ___ večeru." = ćemo jesti; şıklardan biri kaynak cümlenin şimdiki biçimi, "zaman değişmedi" tuzağı).

Kararlar:
- **Cümleler örnek cümleden** (`utils/verbExam.ts`), kalıp uydurulmaz. Tek doğru cevap için özne açık olmalı: öznesiz 1./2. kişide zamir başa eklenir ("Ustajem…" → "Ja ustajem…"), 3. kişide özne isim olmalı ("Mama pravi ručak."), olmazsa cümle kullanılmaz. Zamir eklemek cümleyi bozuyorsa (virgül ya da yan cümle fiilden önce: "Izvini, kasnim"; fiilden sonra klitik: *"Ti nedostaješ mi") kullanılmaz. Soru cümlesi, iki kişide aynı biçim (mogu), dönüşlü fiil kullanılmaz.
- **Dönüşüm yalnız düz cümlede** (`simple`): yan cümle / ikinci fiil varsa ("Ja mrzim da čekam") özne değişince ikinci fiil eski öznede kalırdı. Geçmişte cinsiyet zamirden (on/ona/ono/oni/one) ya da fiilin hemen önündeki isimden okunur; ja / ti / mi / vi'de radio da radila da doğru olduğu için geçmişe çevrilmez. Olumsuz cümle ("Ja ne znam") geçmişe ve geleceğe çevrilmez (nisam znao, neću znati: olumsuzluk sınavının işi).
- Gelecekte durum fiilleri dönüşüme girmez (imati, voleti, znati, želeti: "Ja ću voleti kafu" tuhaf), wordId ile.
- Havuzda önce örnek cümleli sorular, sonra kısa kalıp ("ja ___", "Ona je ___", "___ sutra. (mi)"). Yazma becerisi tek kelimelik cevap ister: gelecekte çoğunlukla kaynaşık biçim (radićemo) yazdırılır.
- **Dağıtım sırası gösterim sırasından ayrı:** kıt beceriler (dönüştürme yalnız bazı cümlelerden kurulur) önce kelime alır, gösterim yine kolaydan zora. Yoksa tanıma uygun cümleleri tüketip plan dolmuyordu.
- Gelecekte hata bulma: kaynaşık kalıp girmez ("Radićeš sutra." ipucu atılınca her kişiyle doğru), yanlış cümle yalnız yanlış yardımcı fiille kurulur (şimdiki zaman şıkkı "Mi jedemo večeru." doğru bir cümle olurdu; ilk üretimde bu hata çıktı, test yakaladı).
- Konu söylenmeyen bağlam sorusunda fiil için talimat "fiilin hangi biçimi?" (`verbBlind`), yazmada "fiili çekip yaz".
- Olumsuzluk ve soru sınavı aşağıda (27 Kasım 02:00 turu).

### Olumsuzluk ve soru sınavı (Ö3 sonu, 27 Kasım gecesi)

`Negation` konusu fiil planıyla (dönüştürme 3). Havuz iki kaynaktan: `negationData`'daki 36 elle yazılmış kalıp (olumsuz, li, da li, soru kelimesi) ve fiillerin örnek cümlelerinin olumsuzu ("Ja čekam autobus na stanici." → "Ja ___ autobus na stanici." = ne čekam). Şıklar ve açıklama ikisinde de aynı kuraldan (`negationDistractors`, `explainNegation`): bitişik yazım (*nečekam), *nisam čekam, yanlış kişi; kaynaşan fiilde *ne sam.

Kararlar:
- **Birim fiil değil, fiil + kalıp türü** (`keyOf`, `negationExamKey`): konunun kendisi biti / imati / hteti'nin biçimleri; biti hem "nisam" hem "Jesi li" sorusunda geçebilir. Her (fiil, tür) en çok bir kez, bir fiil en çok dört soruda.
- **Dönüştürme olumlu → olumsuz** (`transformTo: 'negative'`) yalnız örnek cümleden; kaynağı olumlu tam cümle. Elle kalıpların olumlu hâli doğal değil ("Ne, ja sam umoran").
- **Yazdırılan yalnız olumsuz biçim** (`typeable`): soru kalıbını yazdırmak iki doğru verir (Govorite li / Da li govorite; şıklı soruda öteki biçim bilerek yok); öznesiz "Gde ___?"de si da je de doğru. Yazmada *neznam yanlış sayılır (yazım toleransı fiil biçiminde yok), başa yazılan "ja" atılır.
- **Havuz sırası:** yarısı soru kurma, yarısı olumsuz (elle kalıp ve örnek cümle sırayla). Örnek cümleler (~65) kalıplardan çok; düz karıştırınca sınavda soru kurma neredeyse hiç çıkmıyordu. Test: her sınavda en az 3 soru kurma sorusu.
- Talimat: tanımada "Olumsuz ya da soru biçimini seç", bağlamda "fiilin hangi biçimi?", yazmada "Fiilin olumsuz biçimini yaz", dönüştürmede "Cümleyi olumsuz yap".

### Çoğul ve çoğulda hâller sınavı (Ö4 ilk adım, 27 Kasım gecesi)

`Plural` (yalın + akuzatif çoğul) ve `PluralCases` (datif-lokativ / instrumental çoğul) hâl planıyla. Havuz her (kalıp, isim) çifti; her isim sınavda bir kez.

Kararlar:
- **Sınav şıkları ayrı** (`examPluralDistractors`): konu testinde yönerge "çoğul" der, tekil şık tuzaktır; sınavın bağlam / önerme / hata bulma sorusunda yönerge yok ve "Vidim sto.", "Kupujem knjigu.", "Živimo u gradu.", "Pričam sa prijateljem." doğru cümle olurdu. Akuzatif kalıbında tekil yalın / akuzatif ve çoğul genitif (kısmî genitif okunabilir), eğik kalıplarda aynı hâlin tekili çıkar. Yalın kalıbında ("Ovo su ___.") tekil kalır: çoğul fiille yanlış. Yeterli şık kalmayan çift düşer (dişil isim akuzatif kalıbında: knjige = knjige, yalnız knjigom kalıyor); dişiller yalın ve eğik kalıplarda sorulur.
- **Yazmada talimat çoğulu söyler** ("Boşluğa ismin çoğulunu doğru hâliyle yaz"): "Vidim ___." kalıbına "sto" da uyardı.
- **Çoğulda hâller 15 soru** (`PLURAL_CASES_EXAM_PLAN`: tanıma 4, bağlam 4, önerme 2, üretim 4, hata bulma 1). Kalıplarda 21 isim var; 20 soru + iki hata bulmanın dolguları 26 isim isterdi. İsim tekrarı yerine kısa sınav; giriş kartındaki sayı konudan (`topicExamLength`). Kalıplara yeni isim (kişi, yer) eklenirse plan 20'ye çıkarılır.

### Sıfat uyumu ve çoğul sıfat sınavı (Ö4 ikinci adım)

`Adjective` (tekil, "___ kuća" öbeği; sıfat isimle elle izin listesinden eşleşir) hâl planıyla, `AdjectivePlural` (25 elle çift, "Ovo su ___ telefoni.") kısa planla (`SHORT_EXAM_PLAN`, 15). Şıkların hepsi o yerde yanlış (öteki cinsler, tekil, yalın / akuzatif, *-ima), ayrı sınav şıkkı gerekmedi.

Kararlar:
- Çoğul sıfatta birim çift (kalıp cümlesi), kelime değil: "nov" hem "novi telefoni" hem "nove krevete"de; ikisi farklı kuralı sınar.
- Bağlam sorusunda talimat "sıfatın hangi biçimi?" (`adjectiveBlind`), yazmada "Boşluğa sıfatın doğru biçimini yaz"; ismi sormuyor.
- Öbek önermesinde ("zbunjeno žena" yanlış) düzeltme artık noktayla biter: noktasız öbek açıklamayla birleşip "zbunjena žena žena (…)" okunuyordu (`toTrueFalse`, bütün konularda).
- (Sonra yapıldı, aşağıda.) cinsiyet (`Gender`) sorusu cümlesiz (şıklar eril / dişil / nötr), assembleTopicExam boşluklu cümle istiyor; ayrı tasarım.

### Cinsiyet sınavı (Ö4 son adım, 27 Kasım 03:00 turu)

`Gender` hâl planıyla (20). Cinsiyet ekranı (4. ünite) on / ona / ono'yu "neden önemli" bölümünde öğretiyor; sıfat (6. ünite sonrası) ve iyelik zamiri bu noktada öğretilmemiş. O yüzden bağlam cümlesi yalnız zamirle: **"Gde je hleb? ___ je ovde / tamo."**, şıklar On / Ona / Ono (`buildGenderPronounQuestion`).

Kararlar:
- **Tanıma konunun adını sorar** (eski cinsiyet sorusu: eril / dişil / nötr, cümlesiz). `TopicExamParts.toRecognition` yeni kanca; öteki beceriler (bağlam, önerme, yazma, hata bulma) zamirli cümleden. Yazmada talimat "Boşluğa zamiri yaz: on, ona ya da ono"; zamir 3-4 harf, yazım toleransı yok (ona / ono tek harf).
- **Havuz elle sınırlı:** "Gde je ___?" somut bir şey ister. Kategoriler food, produce, objects, family, animals, places, city, home; posao, saobraćaj, put, gužva, adresa, životinja kimlikle dışarıda; çoğul-only (vrata) ve çoğul biçimli (roditelji) yok. Mutfak / giyim / ev eşyası kategorileri soyut isim taşıdığı için (ukus, moda, kvalitet, red, obaveza) bilerek alınmadı; ~230 isim yetiyor.
- **Tuzaklar kalıpta kalır:** so → Ona, auto / sto / deda / komšija → On; açıklama istisnanın notunu ekler.
- Doğallık: "On je ovde." cansız isim için Sırpçada "Ovde je." ya da "Evo ga." kadar doğal değil ama dilbilgisel ve öğretim kalıbı olarak yaygın; zamir konunun ta kendisi. Sabah dil denetimi bakabilir.
- Geri bildirimde çözüm Sırpça sayılır (`isSerbianAnswer(type, contextSentence)`): cümleli cinsiyet sorusunun cevabı zamir, Kiril tercihinde çevrilir; cümlesiz sorunun cevabı etiket, çevrilmez.


### Zamir ve sayı sınavı (Ö5 ilk adım, 27 Kasım 04:00 turu)

**Zamirler (`Pronouns`), kısa sınav (15).** Havuz kalıp × zamir (`pronounExamPool`): 9 kısa, 9 uzun, 3 sıra kalıbı, yedi zamir. Birim **kalıp cümlesi** (`pronounExamKey`): birim zamir olsaydı sınav yedi soruda tükenirdi; 21 kalıp 20 soru + 3 hata bulma dolgusunu karşılamadığı için kısa plan. Her kalıbın öndeki zamiri o ana kadar en az kullanılan izinli zamir, böylece bir sınavda en az beş farklı zamir.

Kararlar:
- **Yazma yalnız tek doğru cevaplı kalıpta** (`pronounTypeable`): edattan sonra (kod nje, sa njom, o tebi, prema vama) ve sıra kalıbı ("ti ga"). Kısa kalıp yazdırılmaz: "Volim ___." boşluğuna vurgulu "tebe" de doğru. Edattan sonra akuzatif yazdırılmaz ("za me" eski ama geçerli); "sa mnom" yazdırılmaz ("sa mnome" de standart, yazım alternatif kabul etmiyor).
- **Başka zamirin doğru biçimi şık olmaz** (`pronounDistractors`, bütün zamir sorularında): "mi" (biz) sorusunda yalın "mi" şıkkı "Oni mi pomažu." kuruyordu; bu doğru bir cümle (bana yardım ediyorlar), sınav onu "yanlış" sayıyordu. Sonuç: "mi" kısa datif kalıplarında artık sorulmuyor (geriye tek yanlış biçim "nas" kalıyor). Konu testinde de geçerli.
- Talimat "zamirin hangi biçimi" (`pronounBlind`, `pronounTyping`, sıra için `pronounOrderTyping`); eski "ismin" demesi yanlıştı.

**Sayı + isim (`Numbers`), 20 soru.** Havuz isim başına bir (kalıp, sayı) üçlüsü (`countExamPool`), biçimler sırayla dönüşür (5+, 2-4, 5+, 2-4, 1); başta bir fiyat (dinar / evro) ve bir 11-14 tuzağı, ikisi de her sınavda çıkıyor (genellikle hata bulma hedefi ve dolgusu olarak). Her sınavda üç biçim de cevap olarak geçer. Kalıplar konu testinin kalıpları (akuzatif kalıbında 1 yok, bkz. countData).

### Kiril alfabesi sınavı (Ö5 ikinci adım, 27 Kasım 04:00 turu)

`Alphabet`, 15 soru (`ALPHABET_EXAM_PLAN`). Boşluklu cümle olmadığı için `assembleTopicExam` kullanılmaz; sorular `quizService.alphabetExam`'dan, kolaydan zora:
- **Tanıma (5):** 3 Kiril → Latin, 2 Latin → Kiril harf; yalnız tuzak ve yeni harfler (А, Е, Ј, К, М, О, Т sorulmaz, bir şey ölçmez).
- **Bağlam = kelime okuma (5):** Kiril kelime, Latin yazımı seçilir. Şıklar **tipik yanlış okuma** (`CYRILLIC_MISREADINGS`, elle): В → b, Н → h, Р → p, С → c, П → n, И → n, ч ↔ ћ, ђ ↔ џ, љ ↔ њ, ж ↔ ш ("Стадион" → Stadioh, Ctadion). Eski `script_match` şıkları rastgele başka kelimeydi, ilk harfe bakıp cevaplanıyordu; sınavda bu yüzden yeni şık. İki yanlış okuması çıkmayan kelime (кућа: yalnız kuča) okumaya girmez.
- **Yazma (4):** yeni tip `script_write`: Latin kelime ve anlamı, doğru Kiril yazımı seçilir; şıklar bir harfi benzeriyle değişmiş yazım (`cyrillicBuilder.LOOKALIKES`: бода, Поклоп). **Klavyeyle yazdırılmaz:** telefonda Kiril klavye beklenmez; Kiril'le kurma oyunu (CyrillicBuilder) ayrı duruyor.
- **Hata bulma (1):** dört "voda = вода" çifti, biri bir harfi yanlış yazılmış; talimat "Hangi kelime Kiril harfleriyle yanlış yazılmış?" (`scriptSpot` bayrağı), açıklama yanlış harfi söyler ("н = n; burada и = i gerekir").
- Önerme ve dönüştürme yok. Açıklama kelimedeki tuzak / yeni harfleri sayar ("в = v, д = d").
- Kelime 4-8 harf, tek kelime, zorluk ≤ 2. Hizalama harf harf (`toLatin` birleşimi kelimeyi vermezse şık kurulmaz).
- `script_write` istatistikte okuma becerisine, hata defterinde alfabe konusuna yazılır; inceleme ve hata defteri satırında Latin yazım düz metin (SerbianText Kiril tercihinde cevabı gösterirdi).

### Klitik sırası için cümle kurma (Ö5 son adım, 27 Kasım 05:00 turu)

Zamir sınavında sıra kalıbının ("Poklon? Dajem ___ sutra.") **üretimi** artık "ti ga" yazmak değil, öznesiz bir cümleyi kutucuklarla kurmak (`sentence_order`): "Daješ li mi ga?", "Dajem ti ga sutra.", "Kupujem mu ga danas." Sekiz kalıp `pronounData.ORDER_SENTENCES`'ta (fiil, alıcı, li, zarf, TR/EN çeviri elle); küme `utils/pronouns.orderSentence` ile `orderClitics` kuralından kurulur.

Kararlar:
- **Tek doğru sıra:** kalıp öznesiz, ilk kelime fiil (büyük harfli kutucuk başlangıcı verir), klitikler ikinci yerde (li → datif → ga), zarf sonda. "Dajem sutra ti ga", "Daješ mi li ga" yanlış; başka doğru diziliş yok. Özneli kalıp ("Mama mu ga daje sutra.") bilerek yok: "Mama mu ga sutra daje" de doğru. Fazla kutucuk yok; tesadüfen doğru sırada gelen dizi yeniden karıştırılır.
- **Her sınavda en az bir tane:** havuzda bir sıra kalıbı en öne alınır ve zamirde sıra kalıbı hata bulmaya girmez (`spotable`), böylece üretim onu ilk alır. Aynı cümle bir sınavda iki kez kurulmaz (sınav başına küme); alıcının cümlesi kullanıldıysa ikinci sıra kalıbı eski yazma yoluna ("ti ga") düşer.
- `TopicExamParts.toSentenceOrder` yeni kanca: üretimde önce denenir, null ise varsayılan yazma.
- Açıklama: sıra kuralı + (soruysa) "li kümenin başına" + "kısa zamirler ilk kelimenin ardından, zarf sonra".
- Bilinen sınır: cümle kurma tipi istatistikte okuma becerisine, hata defterinde "cümleler" konusuna yazılır (tipten konu; zamir etiketi Ö7'deki konu etiketiyle). Çeviride "ga" = poklon parantezle söylenir: "(Hediye) Onu sana yarın veriyorum."
- Mutasyon: 9 mutasyonun 8'i kırıldı; alıcı eşleştirmesini kaldırmak sağ kaldı (soru yine kendi içinde tutarlı, yalnız zamir çeşitliliği bozulur; doğruluk açısından eşdeğer).

### Ünite sonu sınavı (Ö6 ilk adım, 27 Kasım 05:00 turu): saf katman + üretici

`utils/unitExam.ts` (uzunluk 15, dilbilgisi en çok 6, konu başına en çok 2, %80), `quizService.unitExamQuestions`, `services/unitExamService.generateUnitExam(unitId, language)`. Ekran, sonuç kaydı ve ünite satırındaki en iyi puan henüz yok (sonraki tur).

Kararlar:
- **Sınavı olan ünite = tekrar dersi olan ünite** (bugün 47'nin hepsi). Kelimeler ünitenin kelime + tekrar derslerinden; her kelime sınavda bir kez.
- **Dilbilgisi yalnız öğretilmiş konudan:** `taughtRoutesThrough(unitId)` ünitenin son dersine kadar (dahil) gelen dilbilgisi derslerinin konuları. Sorular kelime tabanlı dilbilgisi üreticilerinden (`GRAMMAR_BUILDERS`: çekim, geçmiş, cinsiyet, sıfat, beş hâl, vokativ), ünitenin kendi kelimeleriyle; tipin konusu `GRAMMAR_TYPE_ROUTE` ile sınanır. Hâlin adı söylenmez (A1 sınavındaki gibi). Kelime tabanlı olmayan konular (zamir, sayı, olumsuzluk, çoğul) bu adımda yok: kendi kalıpları ünitenin kelimelerini kullanmıyor; ekranla birlikte, konunun kendi ünitesinde 2 soru olarak eklenebilir.
- **Plan, kolaydan zora:** 3 tanıma (Sırpça → anlam), 2 ters tanıma, 1 doğru/yanlış, 2 boşluk (örnek cümle), en çok 6 dilbilgisi, 1 yazma. Dilbilgisi az çıkarsa (erken üniteler) yer tanıma ve ters tanımayla dolar; kıt tipler (yazma, boşluk) önce kelime alır.
- Test: konu → ünite tablosu müfredattan elle; 47 ünite × iki dil × 3 üretimde 15 soru, öğretilmemiş konu yok, kelimeler ünitenin, tekrar yok, hâl adı gizli, şıklar temiz. 7 mutasyon, hepsi kırıldı (biri ancak test sentetik tekrarsız üniteyle güçlendirilince).

### Ünite sonu sınavı (Ö6 ikinci adım, 27 Kasım 06:00 turu): kayıt, ekran, ünite satırı

- **Kayıt şemasız:** sonuç `topic_exam_result` tablosunda `route = 'unit_exam:u5'` ile (quiz kimliğiyle aynı). `topicExamService.saveExamResult(key)` / `getExamStats(key)` ortak; konu sınavı fonksiyonları bunlara sarılı. Ö7 bu tablodan konu ustalığı okurken `unit_exam:` önekli satırları ayırmalı (konu adı değiller).
- **Ekran:** `UnitExamScreen` konu sınavının sınav modunu aynen kullanır (geri bildirim, ses, titreşim, seri, can, ders hakkı yok; yanlış yeniden sorulmaz). Sonuç ekranı ortak bileşen `components/exam/ExamResultView` (konu sınavı da artık bunu kullanıyor). Ünite sınavı sorularında `examSkill` yok, bu yüzden beceri dökümü bölümü boşsa hiç gösterilmez.
- **Giriş ve durum:** ünite sayfasında derslerin altında kart (`UnitExamButton`, ortak `ExamEntryCard`). Saf karar `unitExamStatus(tekrarBitti, enIyi)`: puan varsa %80 ve üstü geçti, altı "tekrar et" (kartta ikinci satır + sonuç ekranında ilk düğme "Tekrar dersine git"); puan yoksa tekrar dersi bittiyse açık, bitmediyse kartın yerinde tek satır not ("tekrar dersini bitirince açılır"). Kilitliyken kart hiç çizilmez: basılınca bir şey olmayan kart kafa karıştırır.
- **Ünite satırı:** Dersler ekranında ünite satırının altyazısına " · Sınav %85" (en iyi puan; `getUnitExamBests` tek sorgu, `bestExamScores` saf: oran, eşitse çok sorulu, boş sınav sayılmaz).
- Bilinçli olarak yapılmadı: tekrar dersinin sonuç ekranından doğrudan sınava giriş (ünite sayfası zaten oraya dönüyor); kelime tabanlı olmayan konulardan (zamir, sayı, olumsuzluk, çoğul) 2 soru (isteğe bağlıydı, sıradaki tur alabilir).
- Test: durum için elle 10 satırlık tablo, en iyi puan için 2 test; 5 mutasyon, hepsi kırıldı.

## A1 / A2 bölümleri (27 Kasım, A2 iskeleti)

- **Sınır u48.** Backlog maddesi "44+ üniteler A2" diyordu, ama 44-47. üniteler (errands, feelings, directions, routine) sonradan A1 boşlukları olarak `level: 'A1'` kelimelerle yazıldı. Bu yüzden A2 bölümü ilk A2 kelime ünitesiyle (`work`, u48) başlar: `A2_FIRST_UNIT_ID` (lessonData). Çoğul üniteleri (u34-36, "A2 kapısı") A1 bölümünde kalır; öğrenci onları zaten A1 sırasında görüyor, bölüm başlığını ortadan bölmek sırayı bozardı.
- **Seviye sıradan türetilir**, ünite başına elle yazılmaz (`utils/cefr.levelAtIndex`): bir ünitenin seviyesi ile listedeki yeri çelişemez. Test: u1-u47 A1, A2 bölümünden sonra A1 gelmez, her kelimenin `level`'ı ilk öğretildiği ünitenin seviyesidir (A2 partileri `level: 'A2'` yazmak zorunda).
- **Ünite listesi:** `groupByLevel` ardışık bölümler; birden çok bölüm varsa her birinin üstünde başlık ("A1 · Başlangıç" / "A2 · Temel", ekran okuyucuda `header`). Yalnızca A1 varken başlık yok, liste eskisi gibi. u48 eklenince başlık kendiliğinden çıkar.
- **u48 "Na Poslu" (27 Kasım 08:00 turu):** A2'nin ilk ünitesi geldi, ünite listesinde bölüm başlığı artık görünüyor. Seviye testi u1-u32'yi kaplar; u48 da dışarıda (u37-u47 gibi). Seviye testini sonuna kadar geçen öğrencinin başlangıç ünitesi artık u48 (`placementStartUnitId('u47')` → u48); son ünite yine "başlangıç yok".
- **İlerleme panelinde A2 (27 Kasım 08:00 turu):** hâkimiyet yüzdesi A1'e göre: `levelProgress`'in kelime ve müfredat payı yalnızca A1 kelime ve derslerinden (`utils/cefr.levelCoverage`), A2 eklendikçe A1 oranı düşmesin. Dilbilgisi / dinleme / okuma / konuşma seviyeye ayrılmaz (cevaplar seviye taşımıyor), ortak kalır. Beceri çubuklarındaki kelime oranı bilerek bütün listeden (1703). A2 kutusunda "İçerik yakında" yerine "0/6 ders bitti"; A2 dersi yoksa eski yazı döner. Türkçede sayıya ek getirmemek için "N/M ders bitti" biçimi (0'ı / 6'sı ünlü uyumu yardımcı ister). Henüz yok: A1 bitince "Şu anki seviye"nin A2'ye geçmesi (A2 hâkimiyetini ölçecek yeterli içerik gelince).

## Ustalık ve tekrar döngüsü (Ö7, 28 Kasım)

### Sınav yanlışları hata defterinde (01:00 turu)

- Sınav soruları konusunu taşır: `QuizQuestion.examRoute` (generateTopicExam her soruya yazar). Defterin konusu `questionTopic(question)`: sınav sorusunda sınavın konusu (`TOPIC_OF_ROUTE`, `Record` olduğu için yeni sınav konusu eklenince tsc sorar), öteki sorularda tip. Önceden sınavın doğru/yanlış önermesi "Kelimeler"e düşüyor, hata bulma ve dönüştürme hiç yazılmıyordu; zamir sınavının cümle kurması "Cümle kurma"daydı.
- Yeni defter başlığı `case_agreement` ("Hâllerde sıfat ve zamir"): öbek soruları beş hâlin tipinde gelir ama ölçülen şey öbeğin uyumu. Çoğulda hâller "Çoğul"a, çoğul sıfat "Sıfatlar"a yazılır (ayrı başlık açmak defteri bölerdi).
- Anahtar (`mistakeKey`) değişmedi: aynı soru sınavda da alıştırmada da bir satır; eski satırlar geçerli. Kayıttaki geçersiz `examRoute` yok sayılır, konu tipten gelir.
- Ünite sınavı sorularında `examRoute` yok (karma sınav): konu tipten.

### Ustalık kuralları ve hedefli alıştırma üreticisi (01:00 turu, saf katman)

`utils/mastery.ts` + `topicExamService.getAllExamAttempts` / `generateSkillDrill`. Ekran (İlerleme satırı, Zayıf konular kartı, alıştırma ekranı) henüz yok.

- **Ustalık = en iyi puan** (`topicMastery`): konu başına en iyi ve son yüzde, deneme sayısı, `mastered` (en iyi ≥ %80, sınavın geçme eşiğiyle aynı). Ünite sınavı satırları (`unit_exam:`), 0 soruluk kayıt ve bilinmeyen anahtar elenir. Bir kez geçilen konu sonraki düşük denemeyle "zayıf"a dönmez: unutma tekrar döngüsünü hata defteri ve aralıklı tekrar yürütür, ustalık satırı "en iyi"yi söyler.
- **Zayıf konular** (`weakTopics`): en iyi puanı %80 altı, en düşük önce, eşitlikte müfredat sırası (TOPIC_EXAM_ROUTES).
- **Zayıf beceri** (`weakestSkill`): son 3 denemenin beceri dökümü toplanır (tek sınavda beceri başına 1-6 soru, tek deneme az kanıt). Yanlışı olan beceriler arasında: önce en az 2 soruda görülenler (tek hata bulma yanlışı 5/15 üretimden "zayıf" sayılmasın), sonra oran, sonra yanlış sayısı, sonra kolay beceri (önce temel). Hiç yanlış yoksa null.
- **Hedefli alıştırma** (`generateSkillDrill`): sınavın üreticisi `skillDrillPlan(skill)` planıyla (tek beceri 10 soru); alfabede sınav sabit planlı olduğu için 4 sınavdan o becerinin soruları toplanır. Ölçüm: her konu × sınavda olan beceri 10 soru verir; yalnız hata bulma küçük havuzlarda 4-8 (dört birim yer: çoğulda hâller 5, zamir 5, çoğul sıfat 6, Kiril 4). Sorular `examRoute` taşır, yanlışlar defterde konusuna gider. Alıştırma sınav değildir: geri bildirimli açılacak.
- Mutasyon: 10 mutasyonun 9'u kırıldı; konu adı süzgecini kaldırmak sağ kaldı (eşdeğer: satırlar zaten TOPIC_EXAM_ROUTES üzerinden kurulur, süzgeç tip daraltması için).

### İlerleme ekranı ve alıştırma oturumu (01:00 turu, ekran)

- **İki kart** (`components/progress/TopicMasteryCards`), beceri çubuklarının hemen altında: önce "Zayıf konular" (yalnız zayıf konu varsa çizilir; en çok 3, en düşük puan önce; satırda en iyi puan ve en zayıf beceri, "Alıştırma yap" düğmesi), sonra "Konu ustalığı" (girilen her konu müfredat sırasıyla, en iyi puan; geçilende marka renginde puan + ✓). Hiç sınav yoksa ustalık kartı sınavların kural ekranında olduğunu söyler. Bilgi kartları düz; düğmeler `Button` outlined, md (48 px; sm 38 px olduğu için alınmadı).
- **Alıştırma ayrı ekran değil:** Quiz ekranı `skill_drill:Accusative:production` kimliğiyle hata defteri gibi hazır soru alır (`parseSkillDrillQuizId`, `generateSkillDrill`). Geri bildirim açık, yanlış sona eklenir, can harcamaz, can ödülü yok; sonuç ekranında ad "Akuzatif · Yazma", kişisel quiz rengi; "Yeni quiz" aynı konu ve beceriden yeni alıştırma kurar. Quiz geçmişine bu kimlikle yazılır (hata defteri quizi gibi gerçek kategori değil).
- **Ücretsiz:** konu sınavı ücretsiz olduğu için onun alıştırması da ücretsiz (hata pratiği ve defter quizi Pro). Sahibi isterse `openPaywall` ile kapatılabilir.
- Beceri bilinmiyorsa (yanlışsız döküm ya da bozuk kayıt) düğme "Sınava gir": Dersler sekmesindeki konu sınavını açar.
- Konu adı kural ekranının başlığından (`topicTitle`, `t.nav`); `Record` olduğu için yeni sınav konusu eklenince tsc sorar.
