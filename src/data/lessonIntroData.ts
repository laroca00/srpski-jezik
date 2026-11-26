/**
 * Kelime derslerinin girişi, örnek cümleleri ve kapanış mini diyaloğu (backlog D1,
 * 26 Kasım: "ders konusunu eksiksiz öğretsin"). Ders kimliğiyle bağlanır; ders ve
 * kelime kimlikleri değişmez.
 *
 * Kurallar (testli, bkz. `data/__tests__/lessonIntro.test.ts`):
 * - giriş 2-3 cümle, Türkçe ve İngilizce;
 * - tam 3 örnek cümle, 4-6 replikli mini diyalog; hepsi Latin, gelecek zaman yok;
 * - Sırpça metindeki her sözcük o derse kadar öğretilmiş bir kelimeden (ya da onun
 *   çekim / hâl biçiminden), testteki küçük işlev sözcüğü listesinden ya da kişi
 *   adından gelir: öğrenci diyalogda görmediği kelimeyle karşılaşmaz.
 *
 * İçerik ünite ünite müfredat sırasıyla yazılıyor; tamamlanan son ünite testteki
 * `D1_DONE_THROUGH_UNIT` sabitinde.
 */

export interface LessonExample {
  serbian: string;
  turkish: string;
  english: string;
}

export interface MiniDialogueLine {
  speakerTr: string;
  speakerEn: string;
  serbian: string;
  turkish: string;
  english: string;
}

export interface LessonIntro {
  introTr: string;
  introEn: string;
  examples: LessonExample[];
  dialogue: MiniDialogueLine[];
}

const ANA = { speakerTr: 'Ana', speakerEn: 'Ana' };
const MARKO = { speakerTr: 'Marko', speakerEn: 'Marko' };
const WAITER = { speakerTr: 'Garson', speakerEn: 'Waiter' };

const LESSON_INTROS: Record<string, LessonIntro> = {
  // u1: Merhaba ve Hoşça Kal (greetings 1-8)
  u1_l2: {
    introTr:
      'Sırpçada selam, günün saatine ve karşındaki kişiye göre değişir. Arkadaşına "Zdravo" ya da "Ćao", tanımadığın birine "Dobar dan" dersin. Ayrılırken "Doviđenja" resmî, "Vidimo se" samimidir.',
    introEn:
      'In Serbian the greeting depends on the time of day and on who you are talking to. To a friend you say "Zdravo" or "Ćao", to a stranger "Dobar dan". When you leave, "Doviđenja" is formal and "Vidimo se" is casual.',
    examples: [
      { serbian: 'Dobro jutro, Ana!', turkish: 'Günaydın, Ana!', english: 'Good morning, Ana!' },
      { serbian: 'Ćao, vidimo se!', turkish: 'Hoşça kal, görüşürüz!', english: 'Bye, see you!' },
      { serbian: 'Laku noć, Marko!', turkish: 'İyi geceler, Marko!', english: 'Good night, Marko!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Zdravo, Marko!', turkish: 'Merhaba, Marko!', english: 'Hi, Marko!' },
      { ...MARKO, serbian: 'Ćao, Ana!', turkish: 'Selam, Ana!', english: 'Hi, Ana!' },
      { ...ANA, serbian: 'Laku noć!', turkish: 'İyi geceler!', english: 'Good night!' },
      { ...MARKO, serbian: 'Laku noć! Vidimo se!', turkish: 'İyi geceler! Görüşürüz!', english: 'Good night! See you!' },
    ],
  },
  // u1: Nezaket Sözleri (greetings 9-14, 21-23)
  u1_l3: {
    introTr:
      'Kibarlık sözleri günlük konuşmanın yarısıdır. "Hvala" teşekkür eder, "Molim" hem "lütfen" hem "rica ederim" demektir. "Siz" dediğin birine "Izvinite" ve "Izvolite", "sen" dediğine "Izvini" dersin: sondaki -te saygı katar.',
    introEn:
      'Polite words are half of everyday talk. "Hvala" thanks someone, and "Molim" means both "please" and "you\'re welcome". To someone you address formally you say "Izvinite" and "Izvolite", to a friend "Izvini": the final -te adds respect.',
    examples: [
      { serbian: 'Hvala, Marko! — Molim.', turkish: 'Teşekkürler, Marko! — Rica ederim.', english: 'Thanks, Marko! — You\'re welcome.' },
      { serbian: 'Kako si? — Dobro, hvala.', turkish: 'Nasılsın? — İyiyim, teşekkürler.', english: 'How are you? — Fine, thanks.' },
      { serbian: 'Izvolite! — Hvala.', turkish: 'Buyurun! — Teşekkürler.', english: 'Here you are! — Thank you.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvini!', turkish: 'Pardon!', english: 'Sorry!' },
      { ...MARKO, serbian: 'Ana! Zdravo! Kako si?', turkish: 'Ana! Merhaba! Nasılsın?', english: 'Ana! Hi! How are you?' },
      { ...ANA, serbian: 'Dobro, hvala. A ti?', turkish: 'İyiyim, teşekkürler. Ya sen?', english: 'Fine, thanks. And you?' },
      { ...MARKO, serbian: 'Dobro, hvala.', turkish: 'İyiyim, teşekkürler.', english: 'Fine, thanks.' },
      { ...ANA, serbian: 'Ćao, vidimo se!', turkish: 'Hoşça kal, görüşürüz!', english: 'Bye, see you!' },
      { ...MARKO, serbian: 'Ćao!', turkish: 'Hoşça kal!', english: 'Bye!' },
    ],
  },
  // u2: Tanışma Kalıpları (greetings 15-20, 24-26)
  u2_l1: {
    introTr:
      'Tanışırken önce adını söylersin: "Zovem se Ana" ya da "Ja sam Ana". Karşındakine "Kako se zoveš?" (sen) ya da "Kako se zovete?" (siz) diye sorarsın. Tanışma "Drago mi je" ile kapanır.',
    introEn:
      'When you meet someone, you first give your name: "Zovem se Ana" or "Ja sam Ana". You ask "Kako se zoveš?" (informal) or "Kako se zovete?" (formal). An introduction ends with "Drago mi je".',
    examples: [
      { serbian: 'Zovem se Marko. Drago mi je!', turkish: 'Benim adım Marko. Memnun oldum!', english: 'My name is Marko. Nice to meet you!' },
      { serbian: 'Odakle si? — Ja sam iz Turske.', turkish: 'Nerelisin? — Ben Türkiye\'denim.', english: 'Where are you from? — I\'m from Turkey.' },
      { serbian: 'Kako se zovete? — Ja sam Ana.', turkish: 'Adınız ne? — Ben Ana.', english: 'What is your name? — I\'m Ana.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zdravo! Ja sam Marko. Kako se zoveš?', turkish: 'Merhaba! Ben Marko. Adın ne?', english: 'Hi! I\'m Marko. What\'s your name?' },
      { ...ANA, serbian: 'Zovem se Ana. Drago mi je!', turkish: 'Benim adım Ana. Memnun oldum!', english: 'My name is Ana. Nice to meet you!' },
      { ...MARKO, serbian: 'Drago mi je. Odakle si?', turkish: 'Memnun oldum. Nerelisin?', english: 'Nice to meet you. Where are you from?' },
      { ...ANA, serbian: 'Ja sam iz Turske.', turkish: 'Ben Türkiye\'denim.', english: 'I\'m from Turkey.' },
      { ...MARKO, serbian: 'Prijatno, Ana! Vidimo se!', turkish: 'İyi günler, Ana! Görüşürüz!', english: 'Have a nice day, Ana! See you!' },
      { ...ANA, serbian: 'Prijatno!', turkish: 'İyi günler!', english: 'Have a nice day!' },
    ],
  },
  // u2: En Temel Fiiller (verbs 1-8), çekim dersinden (u2_l2) sonra
  u2_l3: {
    introTr:
      'Bu sekiz fiil Sırpçanın iskeleti: olmak, sahip olmak, gitmek, yemek, içmek, uyumak, çalışmak, yaşamak. Fiil kişiye göre ek alır: ja radim, ti radiš, mi radimo. Ek kimin yaptığını zaten söylediği için özne zamiri çoğu zaman düşer.',
    introEn:
      'These eight verbs are the backbone of Serbian: to be, to have, to go, to eat, to drink, to sleep, to work, to live. The verb takes an ending for each person: ja radim, ti radiš, mi radimo. Because the ending already says who does it, the subject pronoun is often dropped.',
    examples: [
      { serbian: 'Ja radim, a ti spavaš.', turkish: 'Ben çalışıyorum, sen ise uyuyorsun.', english: 'I\'m working, and you\'re sleeping.' },
      { serbian: 'Mi jedemo i pijemo.', turkish: 'Yiyip içiyoruz.', english: 'We are eating and drinking.' },
      { serbian: 'Mi smo iz Turske.', turkish: 'Biz Türkiye\'deniz.', english: 'We are from Turkey.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zdravo, Ana! Kako si?', turkish: 'Merhaba, Ana! Nasılsın?', english: 'Hi, Ana! How are you?' },
      { ...ANA, serbian: 'Dobro sam, hvala. Jedem i pijem. A ti?', turkish: 'İyiyim, teşekkürler. Yiyip içiyorum. Ya sen?', english: 'I\'m fine, thanks. I\'m eating and drinking. And you?' },
      { ...MARKO, serbian: 'Ja radim. Laku noć!', turkish: 'Ben çalışıyorum. İyi geceler!', english: 'I\'m working. Good night!' },
      { ...ANA, serbian: 'Laku noć! Vidimo se!', turkish: 'İyi geceler! Görüşürüz!', english: 'Good night! See you!' },
    ],
  },
  // u3: Sıfırdan Ona (numbers 1-11, 31)
  u3_l1: {
    introTr:
      'Sıfırdan ona kadar sayılar her gün lazım: telefon numarası, fiyat, saat. "Jedan" ve "dva" sonradan isme göre biçim değiştirir, şimdilik sözlük biçimlerini öğren. Saati sormanın kalıbı tek: "Koliko je sati?"',
    introEn:
      'You need zero to ten every day: phone numbers, prices, the time. "Jedan" and "dva" later change their form with the noun; for now learn the dictionary forms. There is one set phrase for asking the time: "Koliko je sati?"',
    examples: [
      { serbian: 'Jedan, dva, tri, četiri, pet!', turkish: 'Bir, iki, üç, dört, beş!', english: 'One, two, three, four, five!' },
      { serbian: 'Dva i dva su četiri.', turkish: 'İki iki daha dört eder.', english: 'Two and two make four.' },
      { serbian: 'Koliko je sati? — Osam.', turkish: 'Saat kaç? — Sekiz.', english: 'What time is it? — Eight.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvini, Marko, koliko je sati?', turkish: 'Pardon Marko, saat kaç?', english: 'Sorry, Marko, what time is it?' },
      { ...MARKO, serbian: 'Devet.', turkish: 'Dokuz.', english: 'Nine.' },
      { ...ANA, serbian: 'Devet? Hvala! Ja idem.', turkish: 'Dokuz mu? Teşekkürler! Ben gidiyorum.', english: 'Nine? Thanks! I\'m off.' },
      { ...MARKO, serbian: 'Ćao, vidimo se!', turkish: 'Hoşça kal, görüşürüz!', english: 'Bye, see you!' },
    ],
  },
  // u3: Büyük Sayılar ve Süre (numbers 12-20)
  u3_l2: {
    introTr:
      'Büyük sayılar küçüklerden kurulur: dvadeset (20), dvadeset pet (25), sto (100), hiljada (1000). Zaman birimleri sat, minut, dan, nedelja, mesec, godina; "nedelja" hem "hafta" hem "pazar" demektir. Yaş "imati" ile söylenir: "Imam dvadeset godina".',
    introEn:
      'Big numbers are built from small ones: dvadeset (20), dvadeset pet (25), sto (100), hiljada (1000). The units of time are sat, minut, dan, nedelja, mesec, godina; "nedelja" means both "week" and "Sunday". Age is told with "imati": "Imam dvadeset godina".',
    examples: [
      { serbian: 'Jedan dan, jedan sat, jedan minut.', turkish: 'Bir gün, bir saat, bir dakika.', english: 'One day, one hour, one minute.' },
      { serbian: 'Nedelja je dobar dan.', turkish: 'Pazar güzel bir gün.', english: 'Sunday is a good day.' },
      { serbian: 'Radim osam sati, a spavam sedam.', turkish: 'Sekiz saat çalışıyorum, yedi saat uyuyorum.', english: 'I work eight hours and sleep seven.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, koliko imaš godina?', turkish: 'Ana, kaç yaşındasın?', english: 'Ana, how old are you?' },
      { ...ANA, serbian: 'Imam dvadeset godina. A ti?', turkish: 'Yirmi yaşındayım. Ya sen?', english: 'I\'m twenty. And you?' },
      { ...MARKO, serbian: 'Dvadeset pet. Ja radim, a ti?', turkish: 'Yirmi beş. Ben çalışıyorum, ya sen?', english: 'Twenty-five. I work, and you?' },
      { ...ANA, serbian: 'I ja radim, osam sati.', turkish: 'Ben de çalışıyorum, sekiz saat.', english: 'I work too, eight hours.' },
    ],
  },
  // u3: Günün Bölümleri (numbers 21-30)
  u3_l3: {
    introTr:
      'Zaman sözcükleri çoğunlukla cümlenin başına gelir: "Danas radim", "Sutra spavam". Planlanmış yarın için de şimdiki zaman kullanılır, gelecek zaman sonra gelecek. "Ujutru" sabahleyin, "uveče" akşamleyin demektir.',
    introEn:
      'Time words usually open the sentence: "Danas radim", "Sutra spavam". The present tense is also used for a planned tomorrow; the future tense comes later. "Ujutru" means in the morning, "uveče" in the evening.',
    examples: [
      { serbian: 'Danas radim, a sutra spavam.', turkish: 'Bugün çalışıyorum, yarın ise uyuyorum.', english: 'Today I work, and tomorrow I sleep.' },
      { serbian: 'Ujutru radim, a uveče jedem i pijem.', turkish: 'Sabahleyin çalışıyorum, akşamleyin yiyip içiyorum.', english: 'In the morning I work, and in the evening I eat and drink.' },
      { serbian: 'Trenutak, molim!', turkish: 'Bir dakika, lütfen!', english: 'One moment, please!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako si danas?', turkish: 'Ana, bugün nasılsın?', english: 'Ana, how are you today?' },
      { ...ANA, serbian: 'Dobro, hvala. Sada radim.', turkish: 'İyiyim, teşekkürler. Şimdi çalışıyorum.', english: 'Fine, thanks. I\'m working now.' },
      { ...MARKO, serbian: 'A uveče?', turkish: 'Ya akşam?', english: 'And in the evening?' },
      { ...ANA, serbian: 'Uveče jedem i spavam. Sutra radim ujutru.', turkish: 'Akşam yemek yiyip uyuyorum. Yarın sabah çalışıyorum.', english: 'In the evening I eat and sleep. Tomorrow I work in the morning.' },
      { ...MARKO, serbian: 'Dobro. Vidimo se sutra!', turkish: 'Tamam. Yarın görüşürüz!', english: 'OK. See you tomorrow!' },
      { ...ANA, serbian: 'Vidimo se! Ćao!', turkish: 'Görüşürüz! Hoşça kal!', english: 'See you! Bye!' },
    ],
  },
  // u4: Temel Yiyecekler (food 1-9)
  u4_l2: {
    introTr:
      'Kafede ve sofrada en çok bu kelimeler lazım. Bir şey isterken ismi söyleyip "molim" eklemek yeter: "Kafa, molim." Cinsiyeti önceki dersten hatırla: hleb eril, kafa dişil, mleko nötr.',
    introEn:
      'These are the words you need most at a café or at the table. To ask for something, say the noun and add "molim": "Kafa, molim." Remember the gender from the previous lesson: hleb is masculine, kafa feminine, mleko neuter.',
    examples: [
      { serbian: 'Kafa, molim.', turkish: 'Bir kahve, lütfen.', english: 'A coffee, please.' },
      { serbian: 'Ja pijem čaj, a Marko pije sok.', turkish: 'Ben çay içiyorum, Marko ise meyve suyu içiyor.', english: 'I\'m drinking tea, and Marko is drinking juice.' },
      { serbian: 'Jedem hleb i meso.', turkish: 'Ekmek ve et yiyorum.', english: 'I\'m eating bread and meat.' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Dobar dan! Izvolite?', turkish: 'İyi günler! Buyurun?', english: 'Good afternoon! What can I get you?' },
      { ...ANA, serbian: 'Čaj, molim.', turkish: 'Bir çay, lütfen.', english: 'A tea, please.' },
      { ...MARKO, serbian: 'Kafa i voda, molim.', turkish: 'Bir kahve ve su, lütfen.', english: 'A coffee and water, please.' },
      { ...WAITER, serbian: 'Izvolite: čaj, kafa i voda.', turkish: 'Buyurun: çay, kahve ve su.', english: 'Here you are: tea, coffee and water.' },
      { ...ANA, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
    ],
  },
  // u4: Sebze ve Protein (food 10-18, 26-27)
  u4_l3: {
    introTr:
      'Bu ders sofranın asıl yemeklerini getiriyor: balık, et, sebze, peynir ve yumurta. "Meso" genel olarak et demek; govedina sığır, svinjetina domuz, piletina tavuk eti ve üçü de -ina ile biter. Sırbistan\'da domuz eti çok yaygın, menüde sık görürsün.',
    introEn:
      'This lesson brings the main dishes: fish, meat, vegetables, cheese and eggs. "Meso" is meat in general; govedina is beef, svinjetina pork, piletina chicken, and all three end in -ina. Pork is very common in Serbia, so you will see it on menus a lot.',
    examples: [
      { serbian: 'Riba i krompir, molim.', turkish: 'Balık ve patates, lütfen.', english: 'Fish and potatoes, please.' },
      { serbian: 'Paradajz i luk su povrće.', turkish: 'Domates ve soğan sebzedir.', english: 'Tomatoes and onions are vegetables.' },
      { serbian: 'Marko jede povrće, a Ana jede meso.', turkish: 'Marko sebze yiyor, Ana ise et yiyor.', english: 'Marko is eating vegetables, and Ana is eating meat.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, jedeš meso?', turkish: 'Marko, et yer misin?', english: 'Marko, do you eat meat?' },
      { ...MARKO, serbian: 'Ne. Jedem povrće, sir i jaje. A ti?', turkish: 'Hayır. Sebze, peynir ve yumurta yerim. Ya sen?', english: 'No. I eat vegetables, cheese and eggs. And you?' },
      { ...ANA, serbian: 'Ja jedem meso i krompir.', turkish: 'Ben et ve patates yiyorum.', english: 'I\'m having meat and potatoes.' },
      { ...MARKO, serbian: 'Svinjetina?', turkish: 'Domuz eti mi?', english: 'Pork?' },
      { ...ANA, serbian: 'Ne, govedina!', turkish: 'Hayır, sığır eti!', english: 'No, beef!' },
    ],
  },
  // u4: Meyve ve Tatlı (food 19-25, 28)
  u4_l4: {
    introTr:
      'Meyve ve tatlıların yanında bu ders sofradaki son eksikleri de tamamlıyor: tuz, şeker, çorba, şarap. "So" (tuz) dişildir ama -a ile bitmez, cinsiyet dersindeki tuzaklardan biri. Sırpların sevdiği tatlı "palačinka" ince bir krep.',
    introEn:
      'Besides fruit and sweets, this lesson fills the last gaps on the table: salt, sugar, soup, wine. "So" (salt) is feminine but does not end in -a, one of the traps from the gender lesson. The dessert Serbs love, "palačinka", is a thin pancake.',
    examples: [
      { serbian: 'Kafa i šećer, molim.', turkish: 'Kahve ve şeker, lütfen.', english: 'Coffee and sugar, please.' },
      { serbian: 'Jabuka i banana su voće.', turkish: 'Elma ve muz meyvedir.', english: 'Apples and bananas are fruit.' },
      { serbian: 'Ja pijem vino, a Ana pije sok.', turkish: 'Ben şarap içiyorum, Ana ise meyve suyu içiyor.', english: 'I\'m drinking wine, and Ana is drinking juice.' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Dobro veče! Izvolite?', turkish: 'İyi akşamlar! Buyurun?', english: 'Good evening! What can I get you?' },
      { ...ANA, serbian: 'Supa i vino, molim.', turkish: 'Çorba ve şarap, lütfen.', english: 'Soup and wine, please.' },
      { ...WAITER, serbian: 'A torta?', turkish: 'Ya pasta?', english: 'And cake?' },
      { ...ANA, serbian: 'Ne, hvala. Palačinka i kafa, molim.', turkish: 'Hayır, teşekkürler. Krep ve kahve, lütfen.', english: 'No, thanks. A pancake and a coffee, please.' },
      { ...WAITER, serbian: 'Izvolite!', turkish: 'Buyurun!', english: 'Here you are!' },
    ],
  },
  // u5: Evdeki Eşyalar (objects 1-10, basics 24)
  u5_l1: {
    introTr:
      'Eşyaları göstermenin en kolay yolu "Ovo je...": "Ovo je sto", "Ovo je kuća". Sırpçada "bir" ya da "the" gibi bir tanımlık yok, isim tek başına durur. "Vrata" (kapı) yalnızca çoğul kullanılır.',
    introEn:
      'The easiest way to point at things is "Ovo je...": "Ovo je sto", "Ovo je kuća". Serbian has no articles like "a" or "the"; the noun stands alone. "Vrata" (door) is only used in the plural.',
    examples: [
      { serbian: 'Ovo je kuća, a ovo je stan.', turkish: 'Bu bir ev, bu da bir daire.', english: 'This is a house, and this is an apartment.' },
      { serbian: 'Imam telefon i auto.', turkish: 'Telefonum ve arabam var.', english: 'I have a phone and a car.' },
      { serbian: 'Ovo je krevet. Laku noć!', turkish: 'Bu yatak. İyi geceler!', english: 'This is the bed. Good night!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ovo je kuća?', turkish: 'Marko, bu ev mi?', english: 'Marko, is this a house?' },
      { ...MARKO, serbian: 'Ne, ovo je stan.', turkish: 'Hayır, bu bir daire.', english: 'No, this is an apartment.' },
      { ...ANA, serbian: 'A ovo?', turkish: 'Ya bu?', english: 'And this?' },
      { ...MARKO, serbian: 'Ovo je sto, a ovo je stolica.', turkish: 'Bu masa, bu da sandalye.', english: 'This is the table, and this is the chair.' },
      { ...ANA, serbian: 'A krevet?', turkish: 'Ya yatak?', english: 'And the bed?' },
      { ...MARKO, serbian: 'Ovo je krevet. Laku noć, Ana!', turkish: 'Yatak bu. İyi geceler, Ana!', english: 'This is the bed. Good night, Ana!' },
    ],
  },
  // u5: Kişisel Eşyalar (objects 11-20)
  u5_l2: {
    introTr:
      'Çantadaki ve evdeki eşyalar: anahtar, cüzdan, para, bilgisayar. Eril cansız isimler "imati" ile değişmeden kullanılır: "Imam ključ", "Imam novčanik". Dişil isimlerin ("torba", "olovka") bu kullanımı ünitenin sonundaki akuzatif dersinde gelecek.',
    introEn:
      'Things in your bag and at home: key, wallet, money, computer. Masculine inanimate nouns stay unchanged after "imati": "Imam ključ", "Imam novčanik". The same use of feminine nouns ("torba", "olovka") comes in the accusative lesson at the end of this unit.',
    examples: [
      { serbian: 'Imam ključ i novčanik.', turkish: 'Anahtarım ve cüzdanım var.', english: 'I have a key and a wallet.' },
      { serbian: 'Ovo je olovka, a ovo je sveska.', turkish: 'Bu kalem, bu da defter.', english: 'This is a pencil, and this is a notebook.' },
      { serbian: 'Marko ima kompjuter i televizor.', turkish: 'Marko\'nun bilgisayarı ve televizyonu var.', english: 'Marko has a computer and a TV.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ključ?', turkish: 'Marko, anahtar?', english: 'Marko, the key?' },
      { ...MARKO, serbian: 'Imam ključ.', turkish: 'Anahtar bende.', english: 'I have the key.' },
      { ...ANA, serbian: 'Novčanik?', turkish: 'Cüzdan?', english: 'Wallet?' },
      { ...MARKO, serbian: 'Imam novčanik i novac.', turkish: 'Cüzdan da para da bende.', english: 'I have the wallet and the money.' },
      { ...ANA, serbian: 'Telefon?', turkish: 'Telefon?', english: 'Phone?' },
      { ...MARKO, serbian: 'Imam! Ćao, vidimo se!', turkish: 'Bende! Hoşça kal, görüşürüz!', english: 'Got it! Bye, see you!' },
    ],
  },
  // u5: Mutfak ve Dahası (objects 21-30)
  u5_l3: {
    introTr:
      'Sofra takımı ve birkaç günlük eşya: tabak, çatal, bıçak, kaşık, fincan. Restoranda eksik olanı ismiyle ve "molim" ile istersin: "Nož, molim." "Naočare" (gözlük) "vrata" gibi yalnızca çoğul kullanılır.',
    introEn:
      'Tableware and a few everyday things: plate, fork, knife, spoon, cup. In a restaurant you ask for what is missing with the noun and "molim": "Nož, molim." Like "vrata", "naočare" (glasses) is only used in the plural.',
    examples: [
      { serbian: 'Izvolite: tanjir, viljuška i nož.', turkish: 'Buyurun: tabak, çatal ve bıçak.', english: 'Here you are: a plate, a fork and a knife.' },
      { serbian: 'Imam kišobran i naočare.', turkish: 'Şemsiyem ve gözlüğüm var.', english: 'I have an umbrella and glasses.' },
      { serbian: 'Ovo je ogledalo, a ovo je lampa.', turkish: 'Bu ayna, bu da lamba.', english: 'This is a mirror, and this is a lamp.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Izvinite! Nož, molim.', turkish: 'Affedersiniz! Bir bıçak, lütfen.', english: 'Excuse me! A knife, please.' },
      { ...WAITER, serbian: 'Izvolite. A viljuška?', turkish: 'Buyurun. Ya çatal?', english: 'Here you are. And a fork?' },
      { ...MARKO, serbian: 'Da, molim. I kašika.', turkish: 'Evet, lütfen. Bir de kaşık.', english: 'Yes, please. And a spoon.' },
      { ...WAITER, serbian: 'Izvolite: viljuška i kašika.', turkish: 'Buyurun: çatal ve kaşık.', english: 'Here you are: a fork and a spoon.' },
      { ...MARKO, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
    ],
  },
  // u6: Günlük Eylemler (verbs 9-17, basics 25-27)
  u6_l1: {
    introTr:
      'Bu fiillerle kendinden söz edersin: ne seversin, ne bilirsin, hangi dili konuşursun. Dil adları küçük harfle yazılır ve "govoriti" ile değişmeden kullanılır: "Govorim turski." "Pisati" düzensizdir: pišem, pišeš, piše.',
    introEn:
      'With these verbs you can talk about yourself: what you like, what you know, which language you speak. Language names are written in lower case and stay unchanged after "govoriti": "Govorim engleski." "Pisati" is irregular: pišem, pišeš, piše.',
    examples: [
      { serbian: 'Govorim turski i engleski.', turkish: 'Türkçe ve İngilizce konuşuyorum.', english: 'I speak Turkish and English.' },
      { serbian: 'Učim srpski. Čitam i pišem.', turkish: 'Sırpça öğreniyorum. Okuyorum ve yazıyorum.', english: 'I\'m learning Serbian. I read and write.' },
      { serbian: 'Volim kafu, a Marko voli čaj.', turkish: 'Ben kahveyi severim, Marko ise çayı sever.', english: 'I like coffee, and Marko likes tea.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zdravo! Govoriš srpski?', turkish: 'Merhaba! Sırpça konuşuyor musun?', english: 'Hi! Do you speak Serbian?' },
      { ...ANA, serbian: 'Da. Učim srpski.', turkish: 'Evet. Sırpça öğreniyorum.', english: 'Yes. I\'m learning Serbian.' },
      { ...MARKO, serbian: 'Dobro! A govoriš engleski?', turkish: 'Güzel! Peki İngilizce konuşuyor musun?', english: 'Good! And do you speak English?' },
      { ...ANA, serbian: 'Da, i turski. Ja sam iz Turske.', turkish: 'Evet, Türkçe de. Ben Türkiye\'denim.', english: 'Yes, and Turkish. I\'m from Turkey.' },
      { ...MARKO, serbian: 'Ja govorim srpski i engleski. Drago mi je!', turkish: 'Ben Sırpça ve İngilizce konuşuyorum. Memnun oldum!', english: 'I speak Serbian and English. Nice to meet you!' },
    ],
  },
  // u6: Diğer Eylemler (verbs 18-25)
  u6_l2: {
    introTr:
      'Alışveriş, plan ve buluşma fiilleri. "Kupovati" -uje- ile çekilir: kupujem, kupuješ, kupuje. "Moći" düzensizdir: mogu, možeš, može; "Može!" tek başına "Olur!" demektir.',
    introEn:
      'Verbs for shopping, plans and meeting up. "Kupovati" is conjugated with -uje-: kupujem, kupuješ, kupuje. "Moći" is irregular: mogu, možeš, može; "Može!" on its own means "Sure!"',
    examples: [
      { serbian: 'Kupujem hleb i mleko.', turkish: 'Ekmek ve süt alıyorum.', english: 'I\'m buying bread and milk.' },
      { serbian: 'Pravim kafu. Želiš kafu?', turkish: 'Kahve yapıyorum. Kahve ister misin?', english: 'I\'m making coffee. Would you like coffee?' },
      { serbian: 'Možeš sutra? — Mogu!', turkish: 'Yarın olur mu? — Olur!', english: 'Can you make it tomorrow? — I can!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, možeš sutra?', turkish: 'Ana, yarın müsait misin?', english: 'Ana, are you free tomorrow?' },
      { ...ANA, serbian: 'Mogu. Uveče.', turkish: 'Müsaitim. Akşam.', english: 'I am. In the evening.' },
      { ...MARKO, serbian: 'Dobro! Ja pravim kafu, a ti kupuješ tortu?', turkish: 'Tamam! Ben kahve yapıyorum, sen de pasta alır mısın?', english: 'OK! I\'ll make coffee, and you buy a cake?' },
      { ...ANA, serbian: 'Može!', turkish: 'Olur!', english: 'Sure!' },
      { ...MARKO, serbian: 'Vidimo se sutra!', turkish: 'Yarın görüşürüz!', english: 'See you tomorrow!' },
      { ...ANA, serbian: 'Vidimo se!', turkish: 'Görüşürüz!', english: 'See you!' },
    ],
  },
};

export function getLessonIntro(lessonId: string): LessonIntro | undefined {
  return LESSON_INTROS[lessonId];
}

export const LESSON_INTRO_IDS: readonly string[] = Object.keys(LESSON_INTROS);
