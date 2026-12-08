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
const DOCTOR = { speakerTr: 'Doktor', speakerEn: 'Doctor' };
const SELLER = { speakerTr: 'Satıcı', speakerEn: 'Seller' };
const PASSERBY = { speakerTr: 'Yoldan geçen', speakerEn: 'Passer-by' };
const TAXI_DRIVER = { speakerTr: 'Taksici', speakerEn: 'Taxi driver' };
const NEIGHBOUR = { speakerTr: 'Komşu', speakerEn: 'Neighbour' };
const GRANDPA = { speakerTr: 'Dede', speakerEn: 'Grandpa' };
const BORDER_OFFICER = { speakerTr: 'Pasaport memuru', speakerEn: 'Passport officer' };
const TRAVELLER = { speakerTr: 'Yolcu', speakerEn: 'Traveller' };
const TEACHER = { speakerTr: 'Öğretmen', speakerEn: 'Teacher' };
const PHARMACIST = { speakerTr: 'Eczacı', speakerEn: 'Pharmacist' };
const AIRLINE_AGENT = { speakerTr: 'Görevli', speakerEn: 'Check-in agent' };
const RECEPTIONIST = { speakerTr: 'Resepsiyonist', speakerEn: 'Receptionist' };
const HANDYMAN = { speakerTr: 'Usta', speakerEn: 'Handyman' };
const LANDLORD = { speakerTr: 'Ev sahibi', speakerEn: 'Landlord' };
const CLERK = { speakerTr: 'Memur', speakerEn: 'Clerk' };
const POLICE_OFFICER = { speakerTr: 'Polis', speakerEn: 'Police officer' };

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
      { ...MARKO, serbian: 'Ne. Jedem povrće, sir i jaje. A ti?', turkish: 'Hayır. Sebze, peynir ve bir yumurta yiyorum. Ya sen?', english: 'No. I\'m having vegetables, cheese and an egg. And you?' },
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
  // u7: Restoranda (restaurant 1-12)
  u7_l1: {
    introTr:
      'Restoranda en çok bu kelimeler gerekir: menü, hesap, bahşiş. Garsona "Izvinite!" diye seslenir, istediğini isim ve "molim" ile söylersin: "Jelovnik, molim." Hesap için de "Račun, molim." yeter.',
    introEn:
      'At a restaurant you mostly need these words: menu, bill, tip. You call the waiter with "Izvinite!" and ask for things with the noun and "molim": "Jelovnik, molim." For the bill, "Račun, molim." is enough.',
    examples: [
      { serbian: 'Izvinite! Jelovnik, molim.', turkish: 'Affedersiniz! Menü, lütfen.', english: 'Excuse me! The menu, please.' },
      { serbian: 'Predjelo je supa, a glavno jelo riba.', turkish: 'Başlangıç çorba, ana yemek ise balık.', english: 'The starter is soup, and the main course is fish.' },
      { serbian: 'Ja sam vegetarijanac. Imate povrće?', turkish: 'Ben vejetaryenim. Sebze var mı?', english: 'I\'m a vegetarian. Do you have vegetables?' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Dobar dan! Izvolite jelovnik.', turkish: 'İyi günler! Buyurun menü.', english: 'Good afternoon! Here is the menu.' },
      { ...ANA, serbian: 'Hvala. Imate preporuku?', turkish: 'Teşekkürler. Bir tavsiyeniz var mı?', english: 'Thank you. Do you have a recommendation?' },
      { ...WAITER, serbian: 'Riba i krompir. Ukusno!', turkish: 'Balık ve patates. Çok lezzetli!', english: 'Fish and potatoes. Delicious!' },
      { ...ANA, serbian: 'Dobro, riba. I voda, molim.', turkish: 'Tamam, balık. Bir de su, lütfen.', english: 'OK, the fish. And water, please.' },
      { ...WAITER, serbian: 'Izvolite! A dezert?', turkish: 'Buyurun! Tatlı?', english: 'Here you are! And dessert?' },
      { ...ANA, serbian: 'Ne, hvala. Račun, molim.', turkish: 'Hayır, teşekkürler. Hesap, lütfen.', english: 'No, thanks. The bill, please.' },
    ],
  },
  // u7: Doktorda (health 1-12)
  u7_l2: {
    introTr:
      'Doktorda ve eczanede derdini kısa cümlelerle anlatırsın. "Boli me glava" kalıp bir sözdür: "başım ağrıyor". "Bolestan" sıfattır, erkek "Bolestan sam" der; kadının söyleyişi sıfat uyumu dersinde gelecek.',
    introEn:
      'At the doctor\'s and the pharmacy you explain the problem in short sentences. "Boli me glava" is a set phrase: "I have a headache". "Bolestan" is an adjective, a man says "Bolestan sam"; what a woman says comes in the adjective agreement lesson.',
    examples: [
      { serbian: 'Marko je bolestan.', turkish: 'Marko hasta.', english: 'Marko is sick.' },
      { serbian: 'Boli me glava. Imam temperaturu.', turkish: 'Başım ağrıyor. Ateşim var.', english: 'I have a headache. I have a fever.' },
      { serbian: 'Imate recept? — Imam.', turkish: 'Reçeteniz var mı? — Var.', english: 'Do you have a prescription? — I do.' },
    ],
    dialogue: [
      { ...DOCTOR, serbian: 'Dobar dan! Izvolite.', turkish: 'İyi günler! Buyurun.', english: 'Good afternoon! Come in.' },
      { ...MARKO, serbian: 'Dobar dan. Boli me glava.', turkish: 'İyi günler. Başım ağrıyor.', english: 'Good afternoon. I have a headache.' },
      { ...DOCTOR, serbian: 'Imate temperaturu?', turkish: 'Ateşiniz var mı?', english: 'Do you have a fever?' },
      { ...MARKO, serbian: 'Da. Bolestan sam.', turkish: 'Evet. Hastayım.', english: 'Yes. I\'m sick.' },
      { ...DOCTOR, serbian: 'Izvolite recept.', turkish: 'Buyurun reçete.', english: 'Here is the prescription.' },
      { ...MARKO, serbian: 'Hvala. Doviđenja!', turkish: 'Teşekkürler. Hoşça kalın!', english: 'Thank you. Goodbye!' },
    ],
  },
  // u7: Alışveriş (shopping 1-12)
  u7_l3: {
    introTr:
      'Fiyat sormanın en kısa yolu "Koliko košta?" sorusudur; neyi sorduğunu sona eklersin: "Koliko košta sir?" diye. "Skupo" ve "jeftino" tek başına da kullanılır, örneğin "Skupo je!" Kasada kartla ("kartica") ya da nakit ("gotovina") ödersin.',
    introEn:
      'The shortest way to ask a price is "Koliko košta?"; you add the thing at the end, as in "Koliko košta sir?" for the cheese. "Skupo" and "jeftino" also work on their own, for example "Skupo je!" At the checkout you pay by card ("kartica") or in cash ("gotovina").',
    examples: [
      { serbian: 'Koliko košta sir?', turkish: 'Peynir kaç para?', english: 'How much is the cheese?' },
      { serbian: 'Ovo je skupo! Imate popust?', turkish: 'Bu pahalı! İndirim var mı?', english: 'This is expensive! Is there a discount?' },
      { serbian: 'Imam gotovinu, a Marko ima karticu.', turkish: 'Bende nakit var, Marko\'da ise kart.', english: 'I have cash, and Marko has a card.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan! Koliko košta sir?', turkish: 'İyi günler! Peynir kaç para?', english: 'Good afternoon! How much is the cheese?' },
      { ...SELLER, serbian: 'Danas je jeftino. Imamo popust!', turkish: 'Bugün ucuz. İndirimimiz var!', english: 'It\'s cheap today. We have a discount!' },
      { ...ANA, serbian: 'Dobro. I kesa, molim.', turkish: 'Tamam. Bir de poşet, lütfen.', english: 'OK. And a bag, please.' },
      { ...SELLER, serbian: 'Izvolite. Kartica?', turkish: 'Buyurun. Kartla mı?', english: 'Here you are. By card?' },
      { ...ANA, serbian: 'Ne, gotovina. Izvolite.', turkish: 'Hayır, nakit. Buyurun.', english: 'No, cash. Here you are.' },
      { ...SELLER, serbian: 'Hvala! Prijatno!', turkish: 'Teşekkürler! İyi günler!', english: 'Thank you! Have a nice day!' },
    ],
  },
  // u7: Yol ve Ulaşım (travel 1-12)
  u7_l4: {
    introTr:
      'Yol sormak için "Gde je...?" kalıbı yeter: "Gde je stanica?" Cevapta "levo" (solda), "desno" (sağda) ve "pravo" (düz) duyarsın. Bilet "karta"dır; gişede "Karta, molim." dersin.',
    introEn:
      'To ask the way, "Gde je...?" is enough: "Gde je stanica?" In the answer you hear "levo" (on the left), "desno" (on the right) and "pravo" (straight ahead). A ticket is "karta"; at the counter you say "Karta, molim."',
    examples: [
      { serbian: 'Izvinite, gde je stanica?', turkish: 'Affedersiniz, istasyon nerede?', english: 'Excuse me, where is the station?' },
      { serbian: 'Hotel je levo, a stanica desno.', turkish: 'Otel solda, istasyon ise sağda.', english: 'The hotel is on the left, and the station on the right.' },
      { serbian: 'Imam kartu i mapu.', turkish: 'Biletim ve haritam var.', english: 'I have a ticket and a map.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite! Gde je hotel?', turkish: 'Affedersiniz! Otel nerede?', english: 'Excuse me! Where is the hotel?' },
      { ...PASSERBY, serbian: 'Hotel je levo.', turkish: 'Otel solda.', english: 'The hotel is on the left.' },
      { ...ANA, serbian: 'A gde je stanica?', turkish: 'Peki istasyon nerede?', english: 'And where is the station?' },
      { ...PASSERBY, serbian: 'Stanica je desno. Imate mapu?', turkish: 'İstasyon sağda. Haritanız var mı?', english: 'The station is on the right. Do you have a map?' },
      { ...ANA, serbian: 'Imam. Hvala!', turkish: 'Var. Teşekkürler!', english: 'I do. Thank you!' },
      { ...PASSERBY, serbian: 'Nema na čemu!', turkish: 'Bir şey değil!', english: 'You\'re welcome!' },
    ],
  },
  // u8: Ailem (family 1-7, 15)
  u8_l1: {
    introTr:
      'Aileni anlatmak için "Imam..." kalıbı yeter: "Imam brata i sestru." Canlı eril isimler akuzatifte -a alır (brat → brata, sin → sina), dişiller -u (sestra → sestru). "Roditelji" anne ile babanın ikisidir.',
    introEn:
      'To talk about your family, "Imam..." is enough: "Imam brata i sestru." Animate masculine nouns take -a in the accusative (brat → brata, sin → sina), feminine ones -u (sestra → sestru). "Roditelji" means mother and father together.',
    examples: [
      { serbian: 'Imam brata i sestru.', turkish: 'Bir erkek kardeşim ve bir kız kardeşim var.', english: 'I have a brother and a sister.' },
      { serbian: 'Ovo je majka, a ovo je otac.', turkish: 'Bu anne, bu da baba.', english: 'This is the mother, and this is the father.' },
      { serbian: 'Ana ima sina. Beba spava.', turkish: 'Ana\'nın bir oğlu var. Bebek uyuyor.', english: 'Ana has a son. The baby is sleeping.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imaš brata?', turkish: 'Ana, erkek kardeşin var mı?', english: 'Ana, do you have a brother?' },
      { ...ANA, serbian: 'Imam brata i sestru. A ti?', turkish: 'Bir erkek kardeşim ve bir kız kardeşim var. Ya senin?', english: 'I have a brother and a sister. And you?' },
      { ...MARKO, serbian: 'Ja imam sestru. Ona ima bebu!', turkish: 'Benim bir kız kardeşim var. Onun bir bebeği var!', english: 'I have a sister. She has a baby!' },
      { ...ANA, serbian: 'Dobro! Sin?', turkish: 'Ne güzel! Oğlan mı?', english: 'How nice! A boy?' },
      { ...MARKO, serbian: 'Da, sin. Beba sada spava.', turkish: 'Evet, oğlan. Bebek şimdi uyuyor.', english: 'Yes, a boy. The baby is sleeping now.' },
    ],
  },
  // u8: Aile ve Arkadaşlar (family 8-14, 16)
  u8_l2: {
    introTr:
      '"Žena" hem "kadın" hem "eş" demektir, "muž" ise "koca". Arkadaş erkekse "prijatelj", kadınsa "prijateljica" dersin. "Dete" nötrdür ve akuzatifte değişmez: "Imam dete."',
    introEn:
      '"Žena" means both "woman" and "wife", and "muž" is "husband". A male friend is "prijatelj", a female friend "prijateljica". "Dete" is neuter and stays the same in the accusative: "Imam dete."',
    examples: [
      { serbian: 'Marko ima ženu i dete.', turkish: 'Marko\'nun bir eşi ve bir çocuğu var.', english: 'Marko has a wife and a child.' },
      { serbian: 'Baka pravi kafu, a deda čita.', turkish: 'Büyükanne kahve yapıyor, büyükbaba ise okuyor.', english: 'Grandma is making coffee, and grandpa is reading.' },
      { serbian: 'Ana ima prijateljicu iz Turske.', turkish: 'Ana\'nın Türkiyeli bir arkadaşı var.', english: 'Ana has a friend from Turkey.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imaš dete?', turkish: 'Marko, çocuğun var mı?', english: 'Marko, do you have a child?' },
      { ...MARKO, serbian: 'Da, imam ćerku. A ti?', turkish: 'Evet, bir kızım var. Ya senin?', english: 'Yes, I have a daughter. And you?' },
      { ...ANA, serbian: 'Imam muža i sina.', turkish: 'Kocam ve bir oğlum var.', english: 'I have a husband and a son.' },
      { ...MARKO, serbian: 'Žena i ja imamo prijatelja iz Turske.', turkish: 'Eşimle benim Türkiyeli bir arkadaşımız var.', english: 'My wife and I have a friend from Turkey.' },
      { ...ANA, serbian: 'Iz Turske? Ja sam iz Turske!', turkish: 'Türkiye\'den mi? Ben Türkiye\'denim!', english: 'From Turkey? I\'m from Turkey!' },
      { ...MARKO, serbian: 'Znam, Ana!', turkish: 'Biliyorum, Ana!', english: 'I know, Ana!' },
    ],
  },
  // u8: Vücut (body 1-9)
  u8_l3: {
    introTr:
      'Vücut kelimeleri doktorda ve günlük konuşmada gerekir. Ağrıyan yeri "Boli me..." kalıbıyla söylersin: "Boli me glava", "Boli me ruka". "Usta" (ağız) yalnızca çoğul biçimde kullanılır.',
    introEn:
      'Body words are needed at the doctor\'s and in everyday talk. You say what hurts with "Boli me...": "Boli me glava", "Boli me ruka". "Usta" (mouth) is only used in the plural.',
    examples: [
      { serbian: 'Boli me noga.', turkish: 'Bacağım ağrıyor.', english: 'My leg hurts.' },
      { serbian: 'Ovo je oko, a ovo je uho.', turkish: 'Bu göz, bu da kulak.', english: 'This is an eye, and this is an ear.' },
      { serbian: 'Lekar gleda oko i uho.', turkish: 'Doktor gözü ve kulağı muayene ediyor.', english: 'The doctor is looking at the eye and the ear.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan. Boli me ruka.', turkish: 'İyi günler. Kolum ağrıyor.', english: 'Good afternoon. My arm hurts.' },
      { ...DOCTOR, serbian: 'Ruka? I noga?', turkish: 'Kolunuz mu? Bacağınız da mı?', english: 'Your arm? And your leg?' },
      { ...ANA, serbian: 'Ne. Boli me i glava.', turkish: 'Hayır. Başım da ağrıyor.', english: 'No. My head hurts too.' },
      { ...DOCTOR, serbian: 'Imate temperaturu?', turkish: 'Ateşiniz var mı?', english: 'Do you have a fever?' },
      { ...ANA, serbian: 'Imam.', turkish: 'Var.', english: 'I do.' },
      { ...DOCTOR, serbian: 'Izvolite recept.', turkish: 'Buyurun reçete.', english: 'Here is the prescription.' },
    ],
  },
  // u8: Kıyafetler (body 10-17)
  u8_l4: {
    introTr:
      'Kıyafet kelimeleri alışverişte ve hava durumunu konuşurken gerekir. "Pantalone" ve "cipele" çoğuldur, "Imam pantalone" dersin. Dişil isimler akuzatifte -u alır: "Kupujem jaknu."',
    introEn:
      'Clothing words come up when shopping and when talking about the weather. "Pantalone" and "cipele" are plural, so you say "Imam pantalone". Feminine nouns take -u in the accusative: "Kupujem jaknu."',
    examples: [
      { serbian: 'Kupujem jaknu i kapu.', turkish: 'Mont ve bere alıyorum.', english: 'I\'m buying a jacket and a hat.' },
      { serbian: 'Koliko košta majica?', turkish: 'Tişört kaç para?', english: 'How much is the T-shirt?' },
      { serbian: 'Imam pantalone i cipele.', turkish: 'Pantolonum ve ayakkabılarım var.', english: 'I have trousers and shoes.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan! Imate duks?', turkish: 'İyi günler! Sweatshirt var mı?', english: 'Good afternoon! Do you have sweatshirts?' },
      { ...SELLER, serbian: 'Imamo. Veličina?', turkish: 'Var. Beden?', english: 'We do. What size?' },
      { ...ANA, serbian: 'Ovo je dobro. Koliko košta?', turkish: 'Bu iyi. Kaç para?', english: 'This one is good. How much is it?' },
      { ...SELLER, serbian: 'Danas je jeftino. I majica ima popust.', turkish: 'Bugün ucuz. Tişörtte de indirim var.', english: 'It\'s cheap today. The T-shirt is discounted too.' },
      { ...ANA, serbian: 'Dobro: duks i majica, molim.', turkish: 'Tamam: sweatshirt ve tişört, lütfen.', english: 'OK: the sweatshirt and the T-shirt, please.' },
      { ...SELLER, serbian: 'Izvolite! Prijatno!', turkish: 'Buyurun! İyi günler!', english: 'Here you are! Have a nice day!' },
    ],
  },
  // u8: Haftanın Günleri (calendar 1-7, 17)
  u8_l5: {
    introTr:
      'Gün adları küçük harfle yazılır: ponedeljak, utorak, sreda... "Bir günde" demek için "u" + akuzatif kullanılır: "u ponedeljak", "u sredu", "u nedelju". Cumartesi ile pazar birlikte "vikend"dir.',
    introEn:
      'Day names are written in lower case: ponedeljak, utorak, sreda... To say "on a day" you use "u" with the accusative: "u ponedeljak", "u sredu", "u nedelju". Saturday and Sunday together are the "vikend".',
    examples: [
      { serbian: 'Danas je petak. Sutra je subota!', turkish: 'Bugün cuma. Yarın cumartesi!', english: 'Today is Friday. Tomorrow is Saturday!' },
      { serbian: 'Juče je bila nedelja.', turkish: 'Dün pazardı.', english: 'Yesterday was Sunday.' },
      { serbian: 'Volim vikend.', turkish: 'Hafta sonunu severim.', english: 'I love the weekend.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, danas je petak!', turkish: 'Ana, bugün cuma!', english: 'Ana, today is Friday!' },
      { ...ANA, serbian: 'Da! Sutra je vikend.', turkish: 'Evet! Yarın hafta sonu.', english: 'Yes! Tomorrow is the weekend.' },
      { ...MARKO, serbian: 'Možeš sutra? Pravim tortu.', turkish: 'Yarın müsait misin? Pasta yapıyorum.', english: 'Are you free tomorrow? I\'m making a cake.' },
      { ...ANA, serbian: 'Sutra radim. A nedelja?', turkish: 'Yarın çalışıyorum. Peki pazar?', english: 'I\'m working tomorrow. What about Sunday?' },
      { ...MARKO, serbian: 'Može nedelja!', turkish: 'Pazar olur!', english: 'Sunday works!' },
      { ...ANA, serbian: 'Vidimo se!', turkish: 'Görüşürüz!', english: 'See you!' },
    ],
  },
  // u8: Mevsimler ve Hava (calendar 8-16)
  u8_l6: {
    introTr:
      '"Leto" yaz, "zima" kış demektir; dört mevsim proleće, leto, jesen ve zima. Sevdiğin mevsimi "voleti" ve akuzatifle söylersin: "Volim zimu", "Volim leto". "Jesen" -a ile bitmediği hâlde dişildir.',
    introEn:
      '"Leto" is summer and "zima" is winter; the four seasons are proleće, leto, jesen and zima. You say which season you like with "voleti" and the accusative: "Volim zimu", "Volim leto". "Jesen" is feminine although it does not end in -a.',
    examples: [
      { serbian: 'Volim leto i sunce.', turkish: 'Yazı ve güneşi severim.', english: 'I love summer and the sun.' },
      { serbian: 'Ana voli sneg, a Marko voli kišu.', turkish: 'Ana karı sever, Marko ise yağmuru.', english: 'Ana likes snow, and Marko likes rain.' },
      { serbian: 'Sada je jesen. Vidim oblak.', turkish: 'Şimdi sonbahar. Bir bulut görüyorum.', english: 'It\'s autumn now. I see a cloud.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, voliš zimu?', turkish: 'Marko, kışı sever misin?', english: 'Marko, do you like winter?' },
      { ...MARKO, serbian: 'Volim sneg! A ti?', turkish: 'Karı severim! Ya sen?', english: 'I love snow! And you?' },
      { ...ANA, serbian: 'Ja volim leto i sunce.', turkish: 'Ben yazı ve güneşi severim.', english: 'I love summer and the sun.' },
      { ...MARKO, serbian: 'A proleće?', turkish: 'Peki ilkbahar?', english: 'And spring?' },
      { ...ANA, serbian: 'I proleće volim.', turkish: 'İlkbaharı da severim.', english: 'I like spring too.' },
      { ...MARKO, serbian: 'A ja volim i kišu!', turkish: 'Ben yağmuru bile severim!', english: 'And I even like rain!' },
    ],
  },
  // u9: Soru Sormak (basics 1-8)
  u9_l1: {
    introTr:
      'Soru kelimeleri cümlenin başına gelir: "Gde je stanica?", "Šta radiš?" gibi. Cevap çoğu zaman tek kelimedir: "Ko je ovo?" sorusuna "Marko" demek yeter. "Koji" bir sıfat gibi isme uyar: "koji autobus", "koja ulica".',
    introEn:
      'Question words come at the start of the sentence: "Gde je stanica?", "Šta radiš?" and so on. The answer is often one word: to "Ko je ovo?" you can simply say "Marko". "Koji" agrees with its noun like an adjective: "koji autobus", "koja ulica".',
    examples: [
      { serbian: 'Ko je ovo? — Ovo je Marko.', turkish: 'Bu kim? — Bu Marko.', english: 'Who is this? — This is Marko.' },
      { serbian: 'Šta radiš? — Čitam.', turkish: 'Ne yapıyorsun? — Okuyorum.', english: 'What are you doing? — I\'m reading.' },
      { serbian: 'Kada ideš? — Sutra.', turkish: 'Ne zaman gidiyorsun? — Yarın.', english: 'When are you going? — Tomorrow.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš danas?', turkish: 'Marko, bugün ne yapıyorsun?', english: 'Marko, what are you doing today?' },
      { ...MARKO, serbian: 'Radim. Zašto?', turkish: 'Çalışıyorum. Neden?', english: 'I\'m working. Why?' },
      { ...ANA, serbian: 'Pravim tortu. Možeš uveče?', turkish: 'Pasta yapıyorum. Akşam müsait misin?', english: 'I\'m making a cake. Are you free in the evening?' },
      { ...MARKO, serbian: 'Mogu! Koliko je sati sada?', turkish: 'Müsaitim! Şimdi saat kaç?', english: 'I am! What time is it now?' },
      { ...ANA, serbian: 'Sada je pet sati.', turkish: 'Şimdi saat beş.', english: 'It\'s five o\'clock now.' },
      { ...MARKO, serbian: 'Dobro. Vidimo se uveče!', turkish: 'Tamam. Akşam görüşürüz!', english: 'OK. See you in the evening!' },
    ],
  },
  // u9: Cümleleri Bağlamak (basics 9-16)
  u9_l2: {
    introTr:
      'Bağlaçlarla kısa cümleleri birleştirirsin: "i" (ve), "ali" (ama), "ili" (veya). Sebebi "zato što" ile söylersin: "Učim srpski zato što živim ovde" gibi. "Možda" ve "naravno" tek başına cevap olabilir.',
    introEn:
      'Conjunctions join short sentences: "i" (and), "ali" (but), "ili" (or). You give a reason with "zato što", as in "Učim srpski zato što živim ovde". "Možda" and "naravno" can be answers on their own.',
    examples: [
      { serbian: 'Kafa ili čaj? — Čaj, molim.', turkish: 'Kahve mi çay mı? — Çay, lütfen.', english: 'Coffee or tea? — Tea, please.' },
      { serbian: 'Učim srpski zato što živim ovde.', turkish: 'Sırpça öğreniyorum çünkü burada yaşıyorum.', english: 'I\'m learning Serbian because I live here.' },
      { serbian: 'Hotel je tamo, ali stanica je ovde.', turkish: 'Otel orada, ama istasyon burada.', english: 'The hotel is over there, but the station is here.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kafa ili čaj?', turkish: 'Ana, kahve mi çay mı?', english: 'Ana, coffee or tea?' },
      { ...ANA, serbian: 'Kafa, naravno!', turkish: 'Kahve, tabii ki!', english: 'Coffee, of course!' },
      { ...MARKO, serbian: 'Možeš sutra?', turkish: 'Yarın müsait misin?', english: 'Are you free tomorrow?' },
      { ...ANA, serbian: 'Možda. Sutra radim, ali uveče mogu.', turkish: 'Belki. Yarın çalışıyorum ama akşam olur.', english: 'Maybe. I\'m working tomorrow, but I can in the evening.' },
      { ...MARKO, serbian: 'Dobro! Vidimo se uveče.', turkish: 'Tamam! Akşam görüşürüz.', english: 'OK! See you in the evening.' },
    ],
  },
  // u9: Ne Kadar, Ne Sıklıkla? (basics 17-23, 28)
  u9_l3: {
    introTr:
      '"Mnogo" ve "malo" miktarı, "uvek", "često" ve "nikad" sıklığı söyler. "Nešto" bir şey, "ništa" hiçbir şey, "sve" her şeydir. Fiille kullanıldığında "nikad" ve "ništa" fiilin önüne "ne" de ister; bu kural olumsuzluk dersinde.',
    introEn:
      '"Mnogo" and "malo" tell you how much, "uvek", "često" and "nikad" how often. "Nešto" is something, "ništa" nothing, and "sve" everything. With a verb, "nikad" and "ništa" also need "ne" before the verb; that rule comes in the negation lesson.',
    examples: [
      { serbian: 'Marko mnogo radi.', turkish: 'Marko çok çalışıyor.', english: 'Marko works a lot.' },
      { serbian: 'Uvek pijem kafu ujutru.', turkish: 'Sabahları hep kahve içerim.', english: 'I always drink coffee in the morning.' },
      { serbian: 'Šta radiš? — Ništa.', turkish: 'Ne yapıyorsun? — Hiçbir şey.', english: 'What are you doing? — Nothing.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, često piješ kafu?', turkish: 'Marko, sık sık kahve içer misin?', english: 'Marko, do you often drink coffee?' },
      { ...MARKO, serbian: 'Uvek! Ujutru i uveče.', turkish: 'Her zaman! Sabah ve akşam.', english: 'Always! Morning and evening.' },
      { ...ANA, serbian: 'Mnogo je!', turkish: 'Çok fazla!', english: 'That\'s a lot!' },
      { ...MARKO, serbian: 'A ti? Piješ nešto?', turkish: 'Ya sen? Bir şey içiyor musun?', english: 'And you? Are you drinking anything?' },
      { ...ANA, serbian: 'Čaj, ali malo.', turkish: 'Çay, ama az.', english: 'Tea, but just a little.' },
    ],
  },
  // u9: Nasıl Bir Şey? (adjectives 1-9)
  u9_l4: {
    introTr:
      'Sıfat, ismin cinsiyetine uyar: eril "nov stan", dişil "nova kuća", nötr "novo ogledalo". Dişil -a, nötr -o ya da -e alır. "Star" eşya için "eski", insan için "yaşlı" demektir.',
    introEn:
      'An adjective agrees with the gender of its noun: masculine "nov stan", feminine "nova kuća", neuter "novo ogledalo". The feminine takes -a, the neuter -o or -e. "Star" means "old" both for things and for people.',
    examples: [
      { serbian: 'Stan je nov, a kuća je stara.', turkish: 'Daire yeni, ev ise eski.', english: 'The flat is new, and the house is old.' },
      { serbian: 'Marko je mlad, a deda je star.', turkish: 'Marko genç, büyükbaba ise yaşlı.', english: 'Marko is young, and grandpa is old.' },
      { serbian: 'Ovo je dobra knjiga.', turkish: 'Bu iyi bir kitap.', english: 'This is a good book.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imaš nov stan?', turkish: 'Ana, yeni bir dairen mi var?', english: 'Ana, do you have a new flat?' },
      { ...ANA, serbian: 'Da! Stan je mali, ali lep.', turkish: 'Evet! Daire küçük ama güzel.', english: 'Yes! The flat is small, but nice.' },
      { ...MARKO, serbian: 'A krevet? Veliki?', turkish: 'Ya yatak? Büyük mü?', english: 'And the bed? Is it big?' },
      { ...ANA, serbian: 'Krevet je star, ali dobar.', turkish: 'Yatak eski ama iyi.', english: 'The bed is old, but good.' },
      { ...MARKO, serbian: 'A stan je topao?', turkish: 'Peki daire sıcak mı?', english: 'And is the flat warm?' },
      { ...ANA, serbian: 'Da, topao je.', turkish: 'Evet, sıcak.', english: 'Yes, it\'s warm.' },
    ],
  },
  // u9: Nasıl Hissediyorsun? (adjectives 10-18)
  u9_l5: {
    introTr:
      'Bu sıfatlarla nasıl hissettiğini ve bir şeyin nasıl olduğunu söylersin. Kayan a dişilde düşer: umoran → umorna, gladan → gladna. Kadın "Umorna sam", erkek "Umoran sam" der.',
    introEn:
      'With these adjectives you say how you feel and what something is like. The floating a drops in the feminine: umoran → umorna, gladan → gladna. A woman says "Umorna sam", a man "Umoran sam".',
    examples: [
      { serbian: 'Gladan sam i žedan.', turkish: 'Açım ve susadım.', english: 'I\'m hungry and thirsty.' },
      { serbian: 'Ana je umorna, ali srećna.', turkish: 'Ana yorgun ama mutlu.', english: 'Ana is tired, but happy.' },
      { serbian: 'Srpski je težak, ali lep.', turkish: 'Sırpça zor ama güzel.', english: 'Serbian is difficult, but beautiful.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako si?', turkish: 'Ana, nasılsın?', english: 'Ana, how are you?' },
      { ...ANA, serbian: 'Umorna sam i gladna.', turkish: 'Yorgun ve açım.', english: 'I\'m tired and hungry.' },
      { ...MARKO, serbian: 'I ja sam gladan! Pravim supu.', turkish: 'Ben de açım! Çorba yapıyorum.', english: 'I\'m hungry too! I\'m making soup.' },
      { ...ANA, serbian: 'Topla supa? Može!', turkish: 'Sıcak çorba mı? Olur!', english: 'Hot soup? Yes, please!' },
      { ...MARKO, serbian: 'A voda? Žedna si?', turkish: 'Ya su? Susadın mı?', english: 'And water? Are you thirsty?' },
      { ...ANA, serbian: 'Malo, hvala.', turkish: 'Biraz, teşekkürler.', english: 'A little, thanks.' },
    ],
  },
  // u9: Renkler (adjectives 19-26)
  u9_l6: {
    introTr:
      'Renkler sıfattır ve isme uyar: "crvena jabuka", "zeleno voće", "crn telefon". "Beo" dişilde ve nötrde "bela", "belo" olur. Rengi sormak için "Koja boja?" dersin.',
    introEn:
      'Colours are adjectives and agree with the noun: "crvena jabuka", "zeleno voće", "crn telefon". In the feminine and neuter "beo" becomes "bela", "belo". To ask about the colour you say "Koja boja?"',
    examples: [
      { serbian: 'Jabuka je crvena ili zelena.', turkish: 'Elma kırmızı ya da yeşil olur.', english: 'An apple is red or green.' },
      { serbian: 'Telefon je crn, a torba je bela.', turkish: 'Telefon siyah, çanta ise beyaz.', english: 'The phone is black, and the bag is white.' },
      { serbian: 'Majica je ljubičasta, a jakna narandžasta.', turkish: 'Tişört mor, mont ise turuncu.', english: 'The T-shirt is purple, and the jacket orange.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Izvolite: crna jakna, nova.', turkish: 'Buyurun: siyah mont, yeni.', english: 'Here you are: a black jacket, brand new.' },
      { ...ANA, serbian: 'Lepa je! A plava ili zelena?', turkish: 'Güzel! Peki mavisi ya da yeşili var mı?', english: 'It\'s nice! And in blue or green?' },
      { ...SELLER, serbian: 'Plava, naravno. I ljubičasta.', turkish: 'Mavisi var tabii. Moru da var.', english: 'Blue, of course. And purple.' },
      { ...ANA, serbian: 'Ljubičasta je lepa boja!', turkish: 'Mor güzel bir renk!', english: 'Purple is a nice colour!' },
      { ...SELLER, serbian: 'Izvolite, ljubičasta jakna.', turkish: 'Buyurun, mor mont.', english: 'Here you are, the purple jacket.' },
      { ...ANA, serbian: 'Hvala! Koliko košta?', turkish: 'Teşekkürler! Kaç para?', english: 'Thank you! How much is it?' },
    ],
  },
  // u10: Şehir, Okul, İş (places 1-7, 15)
  u10_l1: {
    introTr:
      'Bu derste şehrin ve günlük hayatın yerleri var: okul, iş, ofis, banka. "Gde je...?" ile yerini sorar, "levo", "desno" ya da "tamo" ile cevaplarsın. "Posao" hem "iş" hem "işyeri" demektir.',
    introEn:
      'This lesson has the places of the city and of daily life: school, work, office, bank. You ask where they are with "Gde je...?" and answer with "levo", "desno" or "tamo". "Posao" means both "job" and "workplace".',
    examples: [
      { serbian: 'Gde je banka? — Tamo, levo.', turkish: 'Banka nerede? — Orada, solda.', english: 'Where is the bank? — Over there, on the left.' },
      { serbian: 'Grad je veliki, a selo je malo.', turkish: 'Şehir büyük, köy ise küçük.', english: 'The city is big, and the village is small.' },
      { serbian: 'Ovo je škola, a ovo je vrtić.', turkish: 'Bu okul, bu da anaokulu.', english: 'This is the school, and this is the kindergarten.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, gde je vrtić?', turkish: 'Affedersiniz, anaokulu nerede?', english: 'Excuse me, where is the kindergarten?' },
      { ...PASSERBY, serbian: 'Vrtić? Tamo, desno. Park je levo.', turkish: 'Anaokulu mu? Orada, sağda. Park ise solda.', english: 'The kindergarten? Over there, on the right. The park is on the left.' },
      { ...ANA, serbian: 'A banka? Banka je ovde?', turkish: 'Ya banka? Banka burada mı?', english: 'And the bank? Is the bank here?' },
      { ...PASSERBY, serbian: 'Da, banka je ovde, a škola je tamo.', turkish: 'Evet, banka burada, okul ise orada.', english: 'Yes, the bank is here, and the school is over there.' },
      { ...ANA, serbian: 'Hvala! Grad je veliki.', turkish: 'Teşekkürler! Şehir büyükmüş.', english: 'Thank you! The city is big.' },
      { ...PASSERBY, serbian: 'Nema na čemu!', turkish: 'Bir şey değil!', english: 'You\'re welcome!' },
    ],
  },
  // u10: Gezilecek Yerler (places 8-14, 16)
  u10_l2: {
    introTr:
      'Boş zamanın yerleri: kafe, sinema, müze, havuz. "More" ve "reka" sudur; Sırbistan\'ın denizi yoktur ama büyük nehirleri vardır. Bu yerlere gitmeyi ("u" + akuzatif) lokativ dersinde öğreneceksin.',
    introEn:
      'Places for free time: café, cinema, museum, pool. "More" and "reka" are water: Serbia has no sea, but it has big rivers. Going to these places ("u" + accusative) comes in the locative lesson.',
    examples: [
      { serbian: 'Kafić je mali, ali lep.', turkish: 'Kafe küçük ama güzel.', english: 'The café is small, but nice.' },
      { serbian: 'Muzej je ovde, a bioskop je tamo.', turkish: 'Müze burada, sinema ise orada.', english: 'The museum is here, and the cinema is over there.' },
      { serbian: 'Volim more, a Marko voli bazen.', turkish: 'Ben denizi severim, Marko ise havuzu.', english: 'I love the sea, and Marko loves the pool.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, voliš more?', turkish: 'Ana, denizi sever misin?', english: 'Ana, do you like the sea?' },
      { ...ANA, serbian: 'Volim more i reku.', turkish: 'Denizi de nehri de severim.', english: 'I love the sea and the river.' },
      { ...MARKO, serbian: 'Ja volim bazen. Bazen je ovde, levo.', turkish: 'Ben havuzu severim. Havuz burada, solda.', english: 'I like the pool. The pool is here, on the left.' },
      { ...ANA, serbian: 'A kafić? Gde je kafić?', turkish: 'Ya kafe? Kafe nerede?', english: 'And a café? Where is the café?' },
      { ...MARKO, serbian: 'Kafić je tamo. Kafa je dobra!', turkish: 'Kafe orada. Kahvesi güzel!', english: 'The café is over there. The coffee is good!' },
      { ...ANA, serbian: 'Može kafa!', turkish: 'Kahve olur!', english: 'Coffee it is!' },
    ],
  },
  // u10: Sık Kullanılan Fiiller (verbs 26-33)
  u10_l3: {
    introTr:
      'Bu fiiller konuşmanın iskeletidir. "Hteti" ve "morati" ikinci bir fiil alır: "Hoću da idem", "Moram da radim". "Hteti" düzensizdir: hoću, hoćeš, hoće.',
    introEn:
      'These verbs are the backbone of conversation. "Hteti" and "morati" take a second verb: "Hoću da idem", "Moram da radim". "Hteti" is irregular: hoću, hoćeš, hoće.',
    examples: [
      { serbian: 'Moram da radim danas.', turkish: 'Bugün çalışmam lazım.', english: 'I have to work today.' },
      { serbian: 'Čekam autobus.', turkish: 'Otobüsü bekliyorum.', english: 'I\'m waiting for the bus.' },
      { serbian: 'Mislim da je ovo dobro.', turkish: 'Bence bu iyi.', english: 'I think this is good.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, hoćeš kafu?', turkish: 'Marko, kahve ister misin?', english: 'Marko, do you want coffee?' },
      { ...MARKO, serbian: 'Hoću, hvala! Ali moram da idem.', turkish: 'İsterim, teşekkürler! Ama gitmem lazım.', english: 'I do, thanks! But I have to go.' },
      { ...ANA, serbian: 'Zašto?', turkish: 'Neden?', english: 'Why?' },
      { ...MARKO, serbian: 'Sestra čeka autobus, a ja imam kartu.', turkish: 'Kız kardeşim otobüs bekliyor, bilet de bende.', english: 'My sister is waiting for the bus, and I have the ticket.' },
      { ...ANA, serbian: 'Dobro! Mislim da je autobus tamo.', turkish: 'Tamam! Bence otobüs orada.', english: 'OK! I think the bus is over there.' },
      { ...MARKO, serbian: 'Hvala, Ana! Ćao!', turkish: 'Teşekkürler, Ana! Hoşça kal!', english: 'Thanks, Ana! Bye!' },
    ],
  },
  // u10: Evde ve Yolda (verbs 34-41)
  u10_l4: {
    introTr:
      '"Sedeti", "stajati" ve "ležati" bir durumu anlatır: oturmak, ayakta durmak, yatmak. "Stajati" ve "ležati" -ati ile bitse de -im sınıfı gibi çekilir: stojim, ležim. "Putovati" -uje- alır: putujem, putuješ.',
    introEn:
      '"Sedeti", "stajati" and "ležati" describe a position: sitting, standing, lying. Although "stajati" and "ležati" end in -ati, they conjugate like the -im class: stojim, ležim. "Putovati" takes -uje-: putujem, putuješ.',
    examples: [
      { serbian: 'Deda sedi, a baka stoji.', turkish: 'Büyükbaba oturuyor, büyükanne ise ayakta.', english: 'Grandpa is sitting, and grandma is standing.' },
      { serbian: 'Marko mnogo putuje.', turkish: 'Marko çok seyahat eder.', english: 'Marko travels a lot.' },
      { serbian: 'Marko je otvorio prozor.', turkish: 'Marko pencereyi açtı.', english: 'Marko opened the window.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radiš?', turkish: 'Ana, ne yapıyorsun?', english: 'Ana, what are you doing?' },
      { ...ANA, serbian: 'Ležim. Umorna sam.', turkish: 'Yatıyorum. Yorgunum.', english: 'I\'m lying down. I\'m tired.' },
      { ...MARKO, serbian: 'Ja kuvam supu. Hoćeš supu?', turkish: 'Ben çorba pişiriyorum. Çorba ister misin?', english: 'I\'m cooking soup. Do you want some soup?' },
      { ...ANA, serbian: 'Hoću! A sutra? Plivamo?', turkish: 'İsterim! Peki yarın? Yüzüyor muyuz?', english: 'Yes! And tomorrow? Are we swimming?' },
      { ...MARKO, serbian: 'Može! Ujutru plivamo, a uveče kuvam.', turkish: 'Olur! Sabah yüzeriz, akşam da ben yemek pişiririm.', english: 'Sure! We swim in the morning, and in the evening I cook.' },
    ],
  },
  // u11: Meyveler (produce 1-7, 25)
  u11_l1: {
    introTr:
      'Sırbistan meyvesiyle ünlüdür; erik (šljiva) ülkenin simgelerindendir. Meyve adlarının çoğu -a ile biten dişil isimdir ve akuzatifte -u alır: "Jedem krušku", "Kupujem breskvu". Pazarda fiyatı "Koliko košta?" ile sorarsın.',
    introEn:
      'Serbia is famous for its fruit; the plum (šljiva) is one of its symbols. Most fruit names are feminine nouns in -a and take -u in the accusative: "Jedem krušku", "Kupujem breskvu". At the market you ask the price with "Koliko košta?"',
    examples: [
      { serbian: 'Jedem krušku i breskvu.', turkish: 'Armut ve şeftali yiyorum.', english: 'I\'m eating a pear and a peach.' },
      { serbian: 'Šljiva je plava, a trešnja je crvena.', turkish: 'Erik mor, kiraz ise kırmızı.', english: 'A plum is purple, and a cherry is red.' },
      { serbian: 'Ovo je višnja, a ovo je trešnja.', turkish: 'Bu vişne, bu da kiraz.', english: 'This is a sour cherry, and this is a cherry.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Dobar dan! Šta želite?', turkish: 'İyi günler! Ne istersiniz?', english: 'Good afternoon! What would you like?' },
      { ...ANA, serbian: 'Koliko košta breskva?', turkish: 'Şeftali kaç para?', english: 'How much is the peach?' },
      { ...SELLER, serbian: 'Danas je jeftino. Breskva ima popust.', turkish: 'Bugün ucuz. Şeftalide indirim var.', english: 'It\'s cheap today. Peaches are on sale.' },
      { ...ANA, serbian: 'Dobro. Breskva i šljiva, molim.', turkish: 'Tamam. Şeftali ve erik, lütfen.', english: 'OK. A peach and a plum, please.' },
      { ...SELLER, serbian: 'Izvolite. A borovnica? Danas je dobra!', turkish: 'Buyurun. Yaban mersini de ister misiniz? Bugün çok iyi!', english: 'Here you are. And blueberries? They\'re good today!' },
      { ...ANA, serbian: 'Može, hvala!', turkish: 'Olur, teşekkürler!', english: 'Sure, thanks!' },
    ],
  },
  // u11: Yaz Meyveleri (produce 8-14, 26)
  u11_l2: {
    introTr:
      'Yazın pazarda karpuz, kavun ve üzüm bulursun; kışın portakal ve mandalina. "Grožđe" nötrdür ve tekil kullanılır: "Volim grožđe". "Lubenica" (karpuz) ile "dinja" (kavun) karıştırılmamalı.',
    introEn:
      'In summer the market has watermelon, melon and grapes; in winter oranges and tangerines. "Grožđe" is neuter and used in the singular: "Volim grožđe". Don\'t mix up "lubenica" (watermelon) and "dinja" (melon).',
    examples: [
      { serbian: 'Volim grožđe i lubenicu.', turkish: 'Üzümü ve karpuzu severim.', english: 'I love grapes and watermelon.' },
      { serbian: 'Kupujem pomorandžu i mandarinu.', turkish: 'Bir portakal ve bir mandalina alıyorum.', english: 'I\'m buying an orange and a tangerine.' },
      { serbian: 'Lubenica je velika, a dinja je mala.', turkish: 'Karpuz büyük, kavun ise küçük.', english: 'The watermelon is big, and the melon is small.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, hoćeš lubenicu?', turkish: 'Ana, karpuz ister misin?', english: 'Ana, do you want some watermelon?' },
      { ...ANA, serbian: 'Hoću! Lubenica je hladna?', turkish: 'İsterim! Karpuz soğuk mu?', english: 'Yes! Is the watermelon cold?' },
      { ...MARKO, serbian: 'Da, i grožđe je hladno.', turkish: 'Evet, üzüm de soğuk.', english: 'Yes, and the grapes are cold too.' },
      { ...ANA, serbian: 'Dobro! A malina?', turkish: 'Güzel! Ya ahududu?', english: 'Great! And raspberries?' },
      { ...MARKO, serbian: 'Malina? Skupo je, ali dobro.', turkish: 'Ahududu mu? Pahalı ama güzel.', english: 'Raspberries? Expensive, but good.' },
    ],
  },
  // u11: Sebzeler (produce 15-19, 27-29)
  u11_l3: {
    introTr:
      'Sebze adları alışverişte ve mutfakta gerekir. "Krastavac" eril ve kayan a\'lıdır: krastavac → krastavca. "Paprika" Sırpçada hem tatlı hem acı biberdir.',
    introEn:
      'Vegetable names are needed for shopping and cooking. "Krastavac" is masculine with a floating a: krastavac → krastavca. In Serbian "paprika" is both sweet and hot pepper.',
    examples: [
      { serbian: 'Kupujem papriku i šargarepu.', turkish: 'Biber ve havuç alıyorum.', english: 'I\'m buying a pepper and a carrot.' },
      { serbian: 'Kupus je veliki, a tikvica je mala.', turkish: 'Lahana büyük, kabak ise küçük.', english: 'The cabbage is big, and the courgette is small.' },
      { serbian: 'Majka kuva spanać i karfiol.', turkish: 'Annem ıspanak ve karnabahar pişiriyor.', english: 'Mother is cooking spinach and cauliflower.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kuvaš danas?', turkish: 'Marko, bugün yemek pişiriyor musun?', english: 'Marko, are you cooking today?' },
      { ...MARKO, serbian: 'Da! Kuvam supu. Imam šargarepu i krompir.', turkish: 'Evet! Çorba pişiriyorum. Havucum ve patatesim var.', english: 'Yes! I\'m making soup. I have carrots and potatoes.' },
      { ...ANA, serbian: 'A papriku?', turkish: 'Ya biber?', english: 'And a pepper?' },
      { ...MARKO, serbian: 'Paprika? Skupo je. Ali imam tikvicu.', turkish: 'Biber mi? Pahalı. Ama kabağım var.', english: 'Peppers? They\'re expensive. But I have a courgette.' },
      { ...ANA, serbian: 'Dobro! Ja kupujem karfiol.', turkish: 'Güzel! Ben de karnabahar alıyorum.', english: 'Great! I\'ll buy cauliflower.' },
    ],
  },
  // u11: Pazardan (produce 20-24, 30-32)
  u11_l4: {
    introTr:
      'Pasulj (kuru fasulye) Sırp mutfağının en sevilen yemeklerindendir. "Grašak", "pasulj" ve "kukuruz" eril sayılamayan isimlerdir ve akuzatifte değişmez: "Kuvam pasulj." "Salata" hem marul hem salata demektir.',
    introEn:
      'Pasulj (bean stew) is one of the best-loved dishes of Serbian cooking. "Grašak", "pasulj" and "kukuruz" are masculine mass nouns and stay the same in the accusative: "Kuvam pasulj." "Salata" means both lettuce and a salad.',
    examples: [
      { serbian: 'Danas kuvam pasulj.', turkish: 'Bugün kuru fasulye pişiriyorum.', english: 'Today I\'m cooking bean stew.' },
      { serbian: 'Salata je zelena, a bundeva je narandžasta.', turkish: 'Marul yeşil, balkabağı ise turuncu.', english: 'The lettuce is green, and the pumpkin is orange.' },
      { serbian: 'Kupujem grašak i kukuruz.', turkish: 'Bezelye ve mısır alıyorum.', english: 'I\'m buying peas and corn.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Dobar dan! Imate pasulj?', turkish: 'İyi günler! Kuru fasulyeniz var mı?', english: 'Good afternoon! Do you have beans?' },
      { ...SELLER, serbian: 'Imamo. I sočivo, i grašak.', turkish: 'Var. Mercimek de var, bezelye de.', english: 'We do. And lentils, and peas.' },
      { ...MARKO, serbian: 'Pasulj, molim. Koliko košta?', turkish: 'Kuru fasulye, lütfen. Kaç para?', english: 'Beans, please. How much is it?' },
      { ...SELLER, serbian: 'Jeftino je. Hoćete i bundevu?', turkish: 'Ucuz. Balkabağı da ister misiniz?', english: 'It\'s cheap. Would you like a pumpkin too?' },
      { ...MARKO, serbian: 'Bundevu? Može! Pravim supu.', turkish: 'Balkabağı mı? Olur! Çorba yapıyorum.', english: 'A pumpkin? Sure! I\'m making soup.' },
      { ...SELLER, serbian: 'Izvolite. Prijatno!', turkish: 'Buyurun. Afiyet olsun!', english: 'Here you are. Enjoy!' },
    ],
  },
  // u11: Hava Nasıl? (weather 1-7, 15)
  u11_l5: {
    introTr:
      'Hava durumunu sormak için "Kakvo je vreme?" dersin. Cevaplar çoğu zaman öznesiz kısa cümledir: "Sunčano je", "Hladno je", "Pada kiša". Sırpçada "hava" için "vreme" (zaman) kelimesi kullanılır.',
    introEn:
      'To ask about the weather you say "Kakvo je vreme?" The answers are usually short sentences without a subject: "Sunčano je", "Hladno je", "Pada kiša". Serbian uses "vreme" (time) for "weather".',
    examples: [
      { serbian: 'Kakvo je vreme? — Sunčano je.', turkish: 'Hava nasıl? — Güneşli.', english: 'What\'s the weather like? — It\'s sunny.' },
      { serbian: 'Danas pada kiša i vetrovito je.', turkish: 'Bugün yağmur yağıyor ve rüzgârlı.', english: 'It\'s raining today and it\'s windy.' },
      { serbian: 'Leto je vruće, a zima je hladna.', turkish: 'Yaz sıcak, kış ise soğuk.', english: 'Summer is hot, and winter is cold.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kakvo je vreme?', turkish: 'Ana, hava nasıl?', english: 'Ana, what\'s the weather like?' },
      { ...ANA, serbian: 'Oblačno je i hladno je.', turkish: 'Bulutlu ve soğuk.', english: 'It\'s cloudy and cold.' },
      { ...MARKO, serbian: 'Pada kiša?', turkish: 'Yağmur yağıyor mu?', english: 'Is it raining?' },
      { ...ANA, serbian: 'Ne, ali pada sneg!', turkish: 'Hayır, ama kar yağıyor!', english: 'No, but it\'s snowing!' },
      { ...MARKO, serbian: 'Sneg! Volim sneg!', turkish: 'Kar mı! Karı severim!', english: 'Snow! I love snow!' },
      { ...ANA, serbian: 'A ja volim leto.', turkish: 'Ben ise yazı severim.', english: 'And I like summer.' },
    ],
  },
  // u11: Hava Tahmini (weather 8-14, 16)
  u11_l6: {
    introTr:
      'Hava tahmininde fiilli kalıplar duyarsın: "Duva vetar" (rüzgâr esiyor), "Sija sunce" (güneş parlıyor), "Grmi" (gök gürlüyor). Sıcaklık "stepen" ile söylenir: "Danas je dvadeset stepeni." Kışın yolda "led" (buz) ve "magla" (sis) olur.',
    introEn:
      'In the forecast you hear phrases with verbs: "Duva vetar" (the wind is blowing), "Sija sunce" (the sun is shining), "Grmi" (it is thundering). Temperature is given in "stepen": "Danas je dvadeset stepeni." In winter there is "led" (ice) and "magla" (fog) on the roads.',
    examples: [
      { serbian: 'Danas sija sunce.', turkish: 'Bugün güneş parlıyor.', english: 'The sun is shining today.' },
      { serbian: 'Prognoza kaže da sutra pada kiša.', turkish: 'Hava tahmini yarın yağmur yağacağını söylüyor.', english: 'The forecast says it will rain tomorrow.' },
      { serbian: 'Grmi i duva vetar.', turkish: 'Gök gürlüyor ve rüzgâr esiyor.', english: 'It\'s thundering and the wind is blowing.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta kaže prognoza?', turkish: 'Marko, hava tahmini ne diyor?', english: 'Marko, what does the forecast say?' },
      { ...MARKO, serbian: 'Sutra je oluja. Duva vetar i grmi.', turkish: 'Yarın fırtına var. Rüzgâr esiyor, gök gürlüyor.', english: 'There\'s a storm tomorrow. Wind and thunder.' },
      { ...ANA, serbian: 'A nedelja?', turkish: 'Peki pazar?', english: 'And Sunday?' },
      { ...MARKO, serbian: 'Nedelja je dobra: sija sunce i toplo je.', turkish: 'Pazar iyi: güneş var, hava sıcak.', english: 'Sunday is good: sunshine and warm.' },
      { ...ANA, serbian: 'Dobro! A ujutru magla?', turkish: 'Güzel! Peki sabah sis var mı?', english: 'Good! And fog in the morning?' },
      { ...MARKO, serbian: 'Možda. I led, zato što je hladno.', turkish: 'Belki. Buz da olabilir, çünkü hava soğuk.', english: 'Maybe. And ice, because it\'s cold.' },
    ],
  },
  // u11: Meslekler (jobs 1-7, 25)
  u11_l7: {
    introTr:
      'Mesleğini "biti" ve meslek adıyla söylersin: "Ja sam kuvar", "Marko je pekar". Mesleği sormak için kısaca "Šta radiš?" dersin. Bu kelimeler eril biçimdir; kadın biçimleri (učiteljica, profesorka) çoğunlukla -ica ya da -ka ile kurulur.',
    introEn:
      'You say your job with "biti" and the job name: "Ja sam kuvar", "Marko je pekar". To ask about someone\'s job you simply say "Šta radiš?" These are the masculine forms; the feminine ones (učiteljica, profesorka) are mostly made with -ica or -ka.',
    examples: [
      { serbian: 'Ja sam kuvar, a Marko je pekar.', turkish: 'Ben aşçıyım, Marko ise fırıncı.', english: 'I\'m a cook, and Marko is a baker.' },
      { serbian: 'Profesor čita, a student piše.', turkish: 'Profesör okuyor, öğrenci ise yazıyor.', english: 'The professor is reading, and the student is writing.' },
      { serbian: 'Apotekar čita recept.', turkish: 'Eczacı reçeteyi okuyor.', english: 'The pharmacist is reading the prescription.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš?', turkish: 'Marko, ne iş yapıyorsun?', english: 'Marko, what do you do?' },
      { ...MARKO, serbian: 'Ja sam kuvar. A ti?', turkish: 'Ben aşçıyım. Ya sen?', english: 'I\'m a cook. And you?' },
      { ...ANA, serbian: 'Ja sam iz Turske. Brat je student, a otac je apotekar.', turkish: 'Ben Türkiye\'denim. Erkek kardeşim öğrenci, babam ise eczacı.', english: 'I\'m from Turkey. My brother is a student, and my father is a pharmacist.' },
      { ...MARKO, serbian: 'A deda?', turkish: 'Ya büyükbaban?', english: 'And your grandpa?' },
      { ...ANA, serbian: 'Deda je bio pekar.', turkish: 'Büyükbabam fırıncıydı.', english: 'My grandpa was a baker.' },
      { ...MARKO, serbian: 'Pekar! I ja volim hleb.', turkish: 'Fırıncı mı! Ben de ekmeği severim.', english: 'A baker! I love bread too.' },
    ],
  },
  // u11: Kim Ne İş Yapar? (jobs 8-14, 26)
  u11_l8: {
    introTr:
      '-ac ile biten meslek adlarında a düşer: glumac → glumca, policajac → policajca, vatrogasac → vatrogasca. Canlı eril isim oldukları için akuzatifte -a alırlar: "Vidim policajca." "Vozač" ve "radnik" düzenlidir: vozača, radnika.',
    introEn:
      'In job names ending in -ac the a drops: glumac → glumca, policajac → policajca, vatrogasac → vatrogasca. As animate masculine nouns they take -a in the accusative: "Vidim policajca." "Vozač" and "radnik" are regular: vozača, radnika.',
    examples: [
      { serbian: 'Vidim policajca i vatrogasca.', turkish: 'Bir polis ve bir itfaiyeci görüyorum.', english: 'I see a police officer and a firefighter.' },
      { serbian: 'Otac je vozač, a brat je radnik.', turkish: 'Babam şoför, erkek kardeşim ise işçi.', english: 'My father is a driver, and my brother is a worker.' },
      { serbian: 'Frizer je mlad, ali dobar.', turkish: 'Kuaför genç ama iyi.', english: 'The hairdresser is young, but good.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, vidiš? Ovo je vatrogasac!', turkish: 'Ana, görüyor musun? Bu bir itfaiyeci!', english: 'Ana, do you see? That\'s a firefighter!' },
      { ...ANA, serbian: 'Da! A ovo je policajac.', turkish: 'Evet! Bu da polis.', english: 'Yes! And that\'s a police officer.' },
      { ...MARKO, serbian: 'Brat je policajac.', turkish: 'Erkek kardeşim polis.', english: 'My brother is a police officer.' },
      { ...ANA, serbian: 'Da? A otac?', turkish: 'Öyle mi? Ya baban?', english: 'Really? And your father?' },
      { ...MARKO, serbian: 'Otac je vozač, a deda je bio mesar.', turkish: 'Babam şoför, büyükbabam ise kasaptı.', english: 'My father is a driver, and my grandpa was a butcher.' },
    ],
  },
  // u11: Alışveriş Yerleri (jobs 15-19, 27-29)
  u11_l9: {
    introTr:
      'Artık lokativi biliyorsun: bir yerde olmak "u" ya da "na" ile söylenir: "u pekari", "u knjižari", "na fakultetu", "na trafici". Dükkân adlarının çoğu -ara ile biter ve satılan şeyi gösterir: hleb → pekara, knjiga → knjižara, cveće → cvećara.',
    introEn:
      'Now you know the locative: being somewhere is said with "u" or "na": "u pekari", "u knjižari", "na fakultetu", "na trafici". Many shop names end in -ara and point to what is sold: hleb → pekara, knjiga → knjižara, cveće → cvećara.',
    examples: [
      { serbian: 'Kupujem hleb u pekari.', turkish: 'Ekmeği fırından alıyorum.', english: 'I buy bread at the bakery.' },
      { serbian: 'Ana je u biblioteci, a Marko je na fakultetu.', turkish: 'Ana kütüphanede, Marko ise fakültede.', english: 'Ana is at the library, and Marko is at the faculty.' },
      { serbian: 'Meso kupujem u mesari.', turkish: 'Eti kasaptan alırım.', english: 'I buy meat at the butcher\'s.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si?', turkish: 'Marko, neredesin?', english: 'Marko, where are you?' },
      { ...MARKO, serbian: 'U samoposluzi. Kupujem mleko.', turkish: 'Bakkaldayım. Süt alıyorum.', english: 'At the grocery shop. I\'m buying milk.' },
      { ...ANA, serbian: 'Kupuješ i hleb?', turkish: 'Ekmek de alıyor musun?', english: 'Are you buying bread too?' },
      { ...MARKO, serbian: 'Hleb kupujem u pekari. Pekara je ovde, levo.', turkish: 'Ekmeği fırından alırım. Fırın burada, solda.', english: 'I buy bread at the bakery. The bakery is right here, on the left.' },
      { ...ANA, serbian: 'Dobro. Ja sam u knjižari.', turkish: 'Tamam. Ben kitabevindeyim.', english: 'OK. I\'m at the bookshop.' },
      { ...MARKO, serbian: 'Vidimo se uveče!', turkish: 'Akşam görüşürüz!', english: 'See you in the evening!' },
    ],
  },
  // u11: İş Yerleri (jobs 20-24, 30-32)
  u11_l10: {
    introTr:
      'Kimin nerede çalıştığını "raditi u" ve lokativle söylersin: "Glumac radi u pozorištu", "Kuvar radi u restoranu". "Kafana" müzikli, geleneksel bir Sırp lokantasıdır. "Poslastičarnica" pasta ve dondurma satan yerdir.',
    introEn:
      'You say who works where with "raditi u" and the locative: "Glumac radi u pozorištu", "Kuvar radi u restoranu". A "kafana" is a traditional Serbian tavern, often with live music. A "poslastičarnica" sells cakes and ice cream.',
    examples: [
      { serbian: 'Glumac radi u pozorištu.', turkish: 'Oyuncu tiyatroda çalışır.', english: 'The actor works at the theatre.' },
      { serbian: 'Otac radi u fabrici, a brat u radionici.', turkish: 'Babam fabrikada, erkek kardeşim ise atölyede çalışıyor.', english: 'My father works at a factory, and my brother at a workshop.' },
      { serbian: 'Frizer radi u salonu.', turkish: 'Kuaför salonda çalışır.', english: 'The hairdresser works at a salon.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde radiš?', turkish: 'Ana, nerede çalışıyorsun?', english: 'Ana, where do you work?' },
      { ...ANA, serbian: 'Radim u laboratoriji. A ti?', turkish: 'Laboratuvarda çalışıyorum. Ya sen?', english: 'I work in a laboratory. And you?' },
      { ...MARKO, serbian: 'Ja sam kuvar. Radim u kafani.', turkish: 'Ben aşçıyım. Meyhanede çalışıyorum.', english: 'I\'m a cook. I work at a tavern.' },
      { ...ANA, serbian: 'U kafani? Volim kafanu!', turkish: 'Meyhanede mi? Meyhaneleri severim!', english: 'At a tavern? I love taverns!' },
      { ...MARKO, serbian: 'Možeš u petak? Kafana je ovde, desno.', turkish: 'Cuma müsait misin? Meyhane burada, sağda.', english: 'Are you free on Friday? The tavern is right here, on the right.' },
      { ...ANA, serbian: 'Može! Vidimo se u petak.', turkish: 'Olur! Cuma görüşürüz.', english: 'Sure! See you on Friday.' },
    ],
  },
  // 26 Kasım (07:00 turu): u46 yol tarifi dersleri kelime partisiyle birlikte yazıldı (D1 sırasının ötesinde; test girişi olan her dersi sınar).
  // u14: Evin Odaları (home 1-7 + toalet)
  u14_l1: {
    introTr:
      'Ev kelimeleri günlük hayatın tam ortasındadır. Sırpçada "soba" oda demektir, ısıtıcı değil. Bir yerin nerede olduğunu "Gde je...?" ile sorar, cevabı lokatifle verirsin: u kuhinji, u kupatilu, na terasi.',
    introEn:
      'Home words sit right in the middle of daily life. In Serbian "soba" means a room. You ask where a place is with "Gde je...?" and answer with the locative: u kuhinji, u kupatilu, na terasi.',
    examples: [
      { serbian: 'Gde je toalet? Tamo, levo.', turkish: 'Tuvalet nerede? Orada, solda.', english: 'Where is the toilet? Over there, on the left.' },
      { serbian: 'Ana je u kuhinji.', turkish: 'Ana mutfakta.', english: 'Ana is in the kitchen.' },
      { serbian: 'Kuća ima vrt i dvorište.', turkish: 'Evin bahçesi ve avlusu var.', english: 'The house has a garden and a yard.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si?', turkish: 'Marko, neredesin?', english: 'Marko, where are you?' },
      { ...MARKO, serbian: 'Ja sam u kupatilu.', turkish: 'Banyodayım.', english: 'I\'m in the bathroom.' },
      { ...ANA, serbian: 'A gde je baka?', turkish: 'Peki büyükannem nerede?', english: 'And where is Grandma?' },
      { ...MARKO, serbian: 'Baka je na terasi. Sedi i čita.', turkish: 'Büyükannem terasta. Oturuyor ve okuyor.', english: 'Grandma is on the terrace. She is sitting and reading.' },
      { ...ANA, serbian: 'Hvala! Ja idem u vrt.', turkish: 'Teşekkürler! Ben bahçeye gidiyorum.', english: 'Thanks! I\'m going to the garden.' },
    ],
  },
  // u14: Evde (home 8-14 + ograda)
  u14_l2: {
    introTr:
      'Bu derste evin içindeki ve çevresindeki eşyalar var: çatı, asansör, battaniye, yastık, havlu, sabun, halı ve çit. Bu isimlerin çoğu eril ya da dişildir; "ćebe" ise -e ile biten orta cins bir isimdir.',
    introEn:
      'This lesson covers things in and around the house: roof, lift, blanket, pillow, towel, soap, rug and fence. Most of these nouns are masculine or feminine; "ćebe" is a neuter noun ending in -e.',
    examples: [
      { serbian: 'Hotel ima lift.', turkish: 'Otelde asansör var.', english: 'The hotel has a lift.' },
      { serbian: 'Imam jastuk i ćebe.', turkish: 'Yastığım ve battaniyem var.', english: 'I have a pillow and a blanket.' },
      { serbian: 'Peškir je u kupatilu.', turkish: 'Havlu banyoda.', english: 'The towel is in the bathroom.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imaš peškir?', turkish: 'Marko, havlun var mı?', english: 'Marko, do you have a towel?' },
      { ...MARKO, serbian: 'Da, peškir je u kupatilu.', turkish: 'Evet, havlu banyoda.', english: 'Yes, the towel is in the bathroom.' },
      { ...ANA, serbian: 'A sapun?', turkish: 'Ya sabun?', english: 'And the soap?' },
      { ...MARKO, serbian: 'Sapun je tamo, levo.', turkish: 'Sabun orada, solda.', english: 'The soap is over there, on the left.' },
      { ...ANA, serbian: 'Hvala! Gde je ćebe?', turkish: 'Teşekkürler! Battaniye nerede?', english: 'Thanks! Where is the blanket?' },
      { ...MARKO, serbian: 'Ćebe i jastuk su na krevetu.', turkish: 'Battaniye ve yastık yatağın üstünde.', english: 'The blanket and the pillow are on the bed.' },
    ],
  },
  // u14: Salon ve Komşular (home 15-20 + ćilim, komšinica)
  u14_l3: {
    introTr:
      'Komşuluk Sırp hayatında önemlidir: kapıyı çalıp kahveye oturmak çok olağandır. Erkek komşuya "komšija", kadın komşuya "komšinica" denir. Salondaki eşyalarla lokatifi tekrar et: na kauču, na polici, na ćilimu.',
    introEn:
      'Neighbours matter in Serbian life: dropping in for a coffee is very common. A male neighbour is "komšija", a female neighbour is "komšinica". Practise the locative with the living room: na kauču, na polici, na ćilimu.',
    examples: [
      { serbian: 'Knjiga je na polici.', turkish: 'Kitap rafta.', english: 'The book is on the shelf.' },
      { serbian: 'Deda spava na kauču.', turkish: 'Dedem kanepede uyuyor.', english: 'Grandpa is sleeping on the sofa.' },
      { serbian: 'Komšija ima nov ćilim.', turkish: 'Komşunun yeni bir kilimi var.', english: 'The neighbour has a new rug.' },
    ],
    dialogue: [
      { ...NEIGHBOUR, serbian: 'Dobar dan! Ja sam komšinica.', turkish: 'İyi günler! Ben komşunuzum.', english: 'Good afternoon! I\'m your neighbour.' },
      { ...ANA, serbian: 'Drago mi je! Ja sam Ana. Izvolite!', turkish: 'Memnun oldum! Ben Ana. Buyurun!', english: 'Nice to meet you! I\'m Ana. Come in!' },
      { ...NEIGHBOUR, serbian: 'Hvala. Lep ćilim!', turkish: 'Teşekkürler. Güzel kilim!', english: 'Thank you. What a lovely rug!' },
      { ...ANA, serbian: 'Hvala, ćilim je od bake. Kafa ili čaj?', turkish: 'Teşekkürler, kilim büyükannemden. Kahve mi, çay mı?', english: 'Thanks, the rug is from my grandma. Coffee or tea?' },
      { ...NEIGHBOUR, serbian: 'Kafa, molim.', turkish: 'Kahve, lütfen.', english: 'Coffee, please.' },
    ],
  },
  // u14: Ağaçlar ve Gökyüzü (nature 1-7 + mesečina)
  u14_l4: {
    introTr:
      'Sırbistan dağ, orman ve gölle dolu bir ülke; doğa kelimeleri orada hep işine yarar. "Drvo" hem ağaç hem odun demektir. Gece gökyüzünü anlatırken "zvezda" ve "mesečina" kelimelerini kullanırsın.',
    introEn:
      'Serbia is full of mountains, forests and lakes, so nature words always come in handy there. "Drvo" means both a tree and wood. To describe the night sky you use "zvezda" and "mesečina".',
    examples: [
      { serbian: 'Kuća je u šumi.', turkish: 'Ev ormanda.', english: 'The house is in the forest.' },
      { serbian: 'Danas je nebo plavo.', turkish: 'Bugün gökyüzü mavi.', english: 'Today the sky is blue.' },
      { serbian: 'Jezero je lepo na mesečini.', turkish: 'Göl ay ışığında güzel.', english: 'The lake is beautiful in the moonlight.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si?', turkish: 'Ana, neredesin?', english: 'Ana, where are you?' },
      { ...ANA, serbian: 'Ja sam na planini, u šumi.', turkish: 'Dağdayım, ormanda.', english: 'I\'m in the mountains, in the forest.' },
      { ...MARKO, serbian: 'Kakvo je vreme?', turkish: 'Hava nasıl?', english: 'What\'s the weather like?' },
      { ...ANA, serbian: 'Sunčano. Nebo je plavo i jezero je lepo.', turkish: 'Güneşli. Gökyüzü mavi, göl de çok güzel.', english: 'Sunny. The sky is blue and the lake is beautiful.' },
      { ...MARKO, serbian: 'Lepo! Vidimo se!', turkish: 'Ne güzel! Görüşürüz!', english: 'Lovely! See you!' },
    ],
  },
  // u14: Deniz Kıyısında (nature 8-14 + uvala)
  u14_l5: {
    introTr:
      'Sırbistan\'ın denizi yok ama Sırplar yazın Karadağ ve Yunanistan kıyılarına gider. Plajda "pesak" kum, "kamen" taş demektir. "Na plaži" ve "u uvali" lokatifle kurulur.',
    introEn:
      'Serbia has no sea, but in summer Serbs head to the coasts of Montenegro and Greece. On the beach "pesak" is sand and "kamen" is stone. "Na plaži" and "u uvali" use the locative.',
    examples: [
      { serbian: 'Plivamo u uvali.', turkish: 'Koyda yüzüyoruz.', english: 'We swim in the cove.' },
      { serbian: 'Na plaži je pesak, ne kamen.', turkish: 'Plajda kum var, taş değil.', english: 'The beach has sand, not stones.' },
      { serbian: 'Ostrvo je malo.', turkish: 'Ada küçük.', english: 'The island is small.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, ideš na plažu?', turkish: 'Ana, plaja gidiyor musun?', english: 'Ana, are you going to the beach?' },
      { ...ANA, serbian: 'Da! Plaža je lepa, ima pesak.', turkish: 'Evet! Plaj güzel, kumu var.', english: 'Yes! The beach is nice, it has sand.' },
      { ...MARKO, serbian: 'Ja volim uvalu. Tamo je more toplo.', turkish: 'Ben koyu severim. Orada deniz sıcak.', english: 'I like the cove. The sea is warm there.' },
      { ...ANA, serbian: 'Dobro, idemo u uvalu!', turkish: 'Tamam, koya gidelim!', english: 'OK, let\'s go to the cove!' },
    ],
  },
  // u14: Kırda (nature 15-20 + stena, žbun)
  u14_l6: {
    introTr:
      'Kır kelimeleri köy hayatını anlatır. "Cveće" toplu bir isimdir: tek çiçek "cvet", çiçekler genel olarak "cveće". "Vazduh" soluduğumuz havadır, hava durumu ise "vreme".',
    introEn:
      'Countryside words describe village life. "Cveće" is a collective noun: one flower is "cvet", flowers in general are "cveće". "Vazduh" is the air we breathe, while the weather is "vreme".',
    examples: [
      { serbian: 'Deda radi u polju.', turkish: 'Dedem tarlada çalışıyor.', english: 'Grandpa is working in the field.' },
      { serbian: 'Na brdu je hladno.', turkish: 'Tepede hava soğuk.', english: 'It\'s cold on the hill.' },
      { serbian: 'Baka voli cveće.', turkish: 'Büyükannem çiçekleri sever.', english: 'Grandma loves flowers.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Deda, gde si?', turkish: 'Dede, neredesin?', english: 'Grandpa, where are you?' },
      { ...GRANDPA, serbian: 'Ovde sam, u polju.', turkish: 'Buradayım, tarladayım.', english: 'I\'m here, in the field.' },
      { ...ANA, serbian: 'Šta radiš?', turkish: 'Ne yapıyorsun?', english: 'What are you doing?' },
      { ...GRANDPA, serbian: 'Pravim vatru. Vazduh je hladan.', turkish: 'Ateş yakıyorum. Hava soğuk.', english: 'I\'m making a fire. The air is cold.' },
      { ...ANA, serbian: 'Ja idem u vrt, tamo je cveće.', turkish: 'Ben bahçeye gidiyorum, orada çiçekler var.', english: 'I\'m going to the garden, there are flowers there.' },
    ],
  },
  // u15: Evde ve Çiftlikte (animals 1-7 + koza)
  u15_l1: {
    introTr:
      'Çiftlik hayvanları Sırp köy hayatının bir parçasıdır. Canlı eril isimlerde akuzatif genitifle aynıdır: "Vidim psa", "Imam konja". Dişil hayvanlarda -a, -u olur: "Vidim kravu".',
    introEn:
      'Farm animals are part of village life in Serbia. With living masculine nouns the accusative looks like the genitive: "Vidim psa", "Imam konja". Feminine animals change -a to -u: "Vidim kravu".',
    examples: [
      { serbian: 'Imam psa i mačku.', turkish: 'Bir köpeğim ve bir kedim var.', english: 'I have a dog and a cat.' },
      { serbian: 'Deda ima kozu i kravu.', turkish: 'Dedemin bir keçisi ve bir ineği var.', english: 'Grandpa has a goat and a cow.' },
      { serbian: 'Ptica je na krovu.', turkish: 'Kuş çatıda.', english: 'The bird is on the roof.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Deda, imaš konja?', turkish: 'Dede, atın var mı?', english: 'Grandpa, do you have a horse?' },
      { ...GRANDPA, serbian: 'Imam. Imam i kravu i kozu.', turkish: 'Var. Bir ineğim ve bir keçim de var.', english: 'I do. I also have a cow and a goat.' },
      { ...ANA, serbian: 'A psa?', turkish: 'Ya köpek?', english: 'And a dog?' },
      { ...GRANDPA, serbian: 'Da, pas je u dvorištu.', turkish: 'Evet, köpek avluda.', english: 'Yes, the dog is in the yard.' },
      { ...ANA, serbian: 'Lepo! Idem u dvorište.', turkish: 'Ne güzel! Avluya gidiyorum.', english: 'Lovely! I\'m going to the yard.' },
    ],
  },
  // u15: Ormanda (animals 8-14 + veverica)
  u15_l2: {
    introTr:
      'Sırbistan\'ın ormanlarında ayı, kurt ve tilki hâlâ yaşar. "Miš" fare demektir; bilgisayar faresine de "miš" denir. Küçük hayvanları lokatifle yerleştir: "Pčela je na cvetu".',
    introEn:
      'Bears, wolves and foxes still live in the forests of Serbia. "Miš" is a mouse, and a computer mouse is a "miš" too. Place small animals with the locative: "Pčela je na cvetu".',
    examples: [
      { serbian: 'Lisica je u šumi.', turkish: 'Tilki ormanda.', english: 'The fox is in the forest.' },
      { serbian: 'Kokoška i patka su u dvorištu.', turkish: 'Tavuk ve ördek avluda.', english: 'The hen and the duck are in the yard.' },
      { serbian: 'Pčela je na cvetu.', turkish: 'Arı çiçeğin üstünde.', english: 'The bee is on the flower.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta vidiš?', turkish: 'Ana, ne görüyorsun?', english: 'Ana, what can you see?' },
      { ...ANA, serbian: 'Vidim vevericu!', turkish: 'Bir sincap görüyorum!', english: 'I can see a squirrel!' },
      { ...MARKO, serbian: 'Gde?', turkish: 'Nerede?', english: 'Where?' },
      { ...ANA, serbian: 'Tamo, u travi.', turkish: 'Orada, çimenlerin içinde.', english: 'Over there, in the grass.' },
      { ...MARKO, serbian: 'A ja vidim miša!', turkish: 'Ben de bir fare görüyorum!', english: 'And I can see a mouse!' },
    ],
  },
  // u15: Hayvanat Bahçesinde (animals 15-20 + tigar, žirafa)
  u15_l3: {
    introTr:
      'Hayvanat bahçesine Sırpçada "zoološki vrt" denir. "Životinja" genel olarak hayvan demektir. Büyük hayvanlarda da akuzatif kuralı geçerlidir: "Vidim slona, lava i tigra".',
    introEn:
      'A zoo is "zoološki vrt" in Serbian. "Životinja" means an animal in general. The accusative rule holds for big animals too: "Vidim slona, lava i tigra".',
    examples: [
      { serbian: 'Vidim slona i žirafu.', turkish: 'Bir fil ve bir zürafa görüyorum.', english: 'I can see an elephant and a giraffe.' },
      { serbian: 'Majmun jede bananu.', turkish: 'Maymun muz yiyor.', english: 'The monkey is eating a banana.' },
      { serbian: 'Kornjača je spora.', turkish: 'Kaplumbağa yavaştır.', english: 'The tortoise is slow.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta voliš?', turkish: 'Marko, neyi seversin?', english: 'Marko, which ones do you like?' },
      { ...MARKO, serbian: 'Volim lava i tigra.', turkish: 'Aslanı ve kaplanı severim.', english: 'I like the lion and the tiger.' },
      { ...ANA, serbian: 'Ja volim žirafu. Ona je lepa i velika.', turkish: 'Ben zürafayı severim. Güzel ve büyük.', english: 'I like the giraffe. She is beautiful and big.' },
      { ...MARKO, serbian: 'A kornjača?', turkish: 'Ya kaplumbağa?', english: 'And the tortoise?' },
      { ...ANA, serbian: 'Kornjača je mala i spora.', turkish: 'Kaplumbağa küçük ve yavaş.', english: 'The tortoise is small and slow.' },
    ],
  },
  // u15: Spor ve Müzik (freetime 1-7 + tenis)
  u15_l4: {
    introTr:
      'Sırbistan\'da basketbol ve futbol çok sevilir. Spor için "igrati" kullanılır: "Igram tenis"; çalgı için "svirati": "Sviram gitaru". Film ve şarkı için "gledati" ve "slušati" yeter.',
    introEn:
      'Basketball and football are hugely popular in Serbia. For sport you use "igrati": "Igram tenis"; for an instrument "svirati": "Sviram gitaru". For films and songs, "gledati" and "slušati" are enough.',
    examples: [
      { serbian: 'Marko igra fudbal.', turkish: 'Marko futbol oynuyor.', english: 'Marko plays football.' },
      { serbian: 'Slušam muziku.', turkish: 'Müzik dinliyorum.', english: 'I\'m listening to music.' },
      { serbian: 'Gledamo film uveče.', turkish: 'Akşam film izliyoruz.', english: 'We are watching a film in the evening.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, igraš tenis?', turkish: 'Ana, tenis oynar mısın?', english: 'Ana, do you play tennis?' },
      { ...ANA, serbian: 'Ne, ali igram košarku.', turkish: 'Hayır, ama basketbol oynarım.', english: 'No, but I play basketball.' },
      { ...MARKO, serbian: 'Ja volim fudbal i muziku.', turkish: 'Ben futbolu ve müziği severim.', english: 'I like football and music.' },
      { ...ANA, serbian: 'Imaš gitaru?', turkish: 'Gitarın var mı?', english: 'Do you have a guitar?' },
      { ...MARKO, serbian: 'Da, imam gitaru.', turkish: 'Evet, gitarım var.', english: 'Yes, I have a guitar.' },
    ],
  },
  // u15: Hafta Sonu (freetime 8-14 + piknik)
  u15_l5: {
    introTr:
      'Hafta sonu Sırplar geziyi, yürüyüşü ve maçı sever. Bir etkinliğe gitmek "ići na" ile söylenir: "idem na izlet", "idemo na piknik", "idem na utakmicu". Burada "na" + akuzatif gidilen yeri gösterir.',
    introEn:
      'At weekends Serbs love outings, walks and matches. Going to an event is "ići na": "idem na izlet", "idemo na piknik", "idem na utakmicu". Here "na" + accusative shows where you are going.',
    examples: [
      { serbian: 'U subotu idemo na piknik.', turkish: 'Cumartesi pikniğe gidiyoruz.', english: 'On Saturday we are going on a picnic.' },
      { serbian: 'Ovo je fotografija iz Turske.', turkish: 'Bu, Türkiye\'den bir fotoğraf.', english: 'This is a photo from Turkey.' },
      { serbian: 'Šetnja u parku je lepa.', turkish: 'Parkta yürüyüş güzel.', english: 'A walk in the park is nice.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš u nedelju?', turkish: 'Marko, pazar günü ne yapıyorsun?', english: 'Marko, what are you doing on Sunday?' },
      { ...MARKO, serbian: 'Idem na utakmicu. A ti?', turkish: 'Maça gidiyorum. Ya sen?', english: 'I\'m going to a match. And you?' },
      { ...ANA, serbian: 'Ja idem na izlet, na planinu.', turkish: 'Ben geziye gidiyorum, dağa.', english: 'I\'m going on a trip, to the mountains.' },
      { ...MARKO, serbian: 'Lepo! Imaš odmor?', turkish: 'Ne güzel! İznin mi var?', english: 'Nice! Are you on holiday?' },
      { ...ANA, serbian: 'Da, imam odmor do petka.', turkish: 'Evet, cumaya kadar iznim var.', english: 'Yes, I\'m off until Friday.' },
    ],
  },
  // u15: Kutlamalar (freetime 15-20 + festival, balon)
  u15_l6: {
    introTr:
      'Doğum günü Sırpçada "rođendan"dır; kutlarken "Srećan rođendan!" denir. Partiye "žurka", hediyeye "poklon" denir. Birini davet etmek için "Dođi na žurku!" dersin.',
    introEn:
      'A birthday is "rođendan" in Serbian, and you say "Srećan rođendan!" to celebrate it. A party is a "žurka" and a present is a "poklon". To invite someone you say "Dođi na žurku!".',
    examples: [
      { serbian: 'Srećan rođendan!', turkish: 'Doğum günün kutlu olsun!', english: 'Happy birthday!' },
      { serbian: 'Ovo je poklon. Izvolite!', turkish: 'Bu bir hediye. Buyurun!', english: 'This is a present. Here you are!' },
      { serbian: 'U petak je koncert.', turkish: 'Cuma günü konser var.', english: 'There is a concert on Friday.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, srećan rođendan! Ovo je poklon.', turkish: 'Ana, doğum günün kutlu olsun! Bu bir hediye.', english: 'Ana, happy birthday! This is a present.' },
      { ...ANA, serbian: 'Hvala, Marko! Uveče je žurka.', turkish: 'Teşekkürler, Marko! Akşam parti var.', english: 'Thanks, Marko! There\'s a party in the evening.' },
      { ...MARKO, serbian: 'Gde je žurka?', turkish: 'Parti nerede?', english: 'Where is the party?' },
      { ...ANA, serbian: 'U stanu, na terasi.', turkish: 'Evde, terasta.', english: 'At the flat, on the terrace.' },
      { ...MARKO, serbian: 'Dobro, vidimo se uveče!', turkish: 'Tamam, akşam görüşürüz!', english: 'Great, see you in the evening!' },
    ],
  },
  // u16: Ülkeler (countries 1-7 + Španija)
  u16_l1: {
    introTr:
      'Ülke adlarının çoğu -ska ya da -ija ile biter ve dişildir. "Nereden" sorusu genitifle cevaplanır: "iz Srbije", "iz Turske". Bir ülkede olmak lokatiftir: "u Srbiji", "u Nemačkoj".',
    introEn:
      'Most country names end in -ska or -ija and are feminine. "Where from" is answered with the genitive: "iz Srbije", "iz Turske". Being in a country takes the locative: "u Srbiji", "u Nemačkoj".',
    examples: [
      { serbian: 'Ja sam iz Turske.', turkish: 'Ben Türkiye\'denim.', english: 'I\'m from Turkey.' },
      { serbian: 'Marko živi u Srbiji.', turkish: 'Marko Sırbistan\'da yaşıyor.', english: 'Marko lives in Serbia.' },
      { serbian: 'U leto idemo u Grčku.', turkish: 'Yazın Yunanistan\'a gidiyoruz.', english: 'In summer we go to Greece.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Odakle si?', turkish: 'Nerelisin?', english: 'Where are you from?' },
      { ...ANA, serbian: 'Ja sam iz Srbije. A ti?', turkish: 'Ben Sırbistan\'danım. Ya sen?', english: 'I\'m from Serbia. And you?' },
      { ...MARKO, serbian: 'Ja sam iz Turske, ali živim u Nemačkoj.', turkish: 'Ben Türkiye\'denim ama Almanya\'da yaşıyorum.', english: 'I\'m from Turkey, but I live in Germany.' },
      { ...ANA, serbian: 'Lepo! Ja volim Španiju i Italiju.', turkish: 'Ne güzel! Ben İspanya\'yı ve İtalya\'yı severim.', english: 'Nice! I love Spain and Italy.' },
      { ...MARKO, serbian: 'I ja!', turkish: 'Ben de!', english: 'Me too!' },
    ],
  },
  // u16: Şehirler ve Sınırlar (countries 8-14 + Austrija)
  u16_l2: {
    introTr:
      'Şehir adları da öteki isimler gibi çekilir: "u Beogradu", "u Istanbulu", "iz Beograda". "Država" hem devlet hem ülke demektir. "Evropa" Sırpçada v ile yazılır.',
    introEn:
      'City names decline like other nouns: "u Beogradu", "u Istanbulu", "iz Beograda". "Država" means both a state and a country. "Evropa" is spelled with a v in Serbian.',
    examples: [
      { serbian: 'Živim u Beogradu.', turkish: 'Belgrad\'da yaşıyorum.', english: 'I live in Belgrade.' },
      { serbian: 'Istanbul je veliki grad.', turkish: 'İstanbul büyük bir şehir.', english: 'Istanbul is a big city.' },
      { serbian: 'Brat radi u Austriji.', turkish: 'Erkek kardeşim Avusturya\'da çalışıyor.', english: 'My brother works in Austria.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde živiš?', turkish: 'Marko, nerede yaşıyorsun?', english: 'Marko, where do you live?' },
      { ...MARKO, serbian: 'Živim u Istanbulu. A ti?', turkish: 'İstanbul\'da yaşıyorum. Ya sen?', english: 'I live in Istanbul. And you?' },
      { ...ANA, serbian: 'Ja živim u Beogradu.', turkish: 'Ben Belgrad\'da yaşıyorum.', english: 'I live in Belgrade.' },
      { ...MARKO, serbian: 'Beograd je lep grad!', turkish: 'Belgrad güzel bir şehir!', english: 'Belgrade is a beautiful city!' },
      { ...ANA, serbian: 'Da, i Istanbul je lep.', turkish: 'Evet, İstanbul da güzel.', english: 'Yes, and Istanbul is beautiful too.' },
    ],
  },
  // u16: Nerelisin? (countries 15-20 + Srpkinja, Turkinja)
  u16_l3: {
    introTr:
      'Milliyetler cinsiyete göre değişir: erkek "Srbin", kadın "Srpkinja"; erkek "Turčin", kadın "Turkinja". Dil adları küçük harfle yazılan sıfatlardır: srpski, turski. Sınırda senden "pasoš" istenir.',
    introEn:
      'Nationalities change with gender: a Serbian man is "Srbin", a woman "Srpkinja"; a Turkish man is "Turčin", a woman "Turkinja". Language names are lower-case adjectives: srpski, turski. At the border you are asked for your "pasoš".',
    examples: [
      { serbian: 'Ana je Srpkinja.', turkish: 'Ana Sırp.', english: 'Ana is Serbian.' },
      { serbian: 'Ja sam Turčin, a ona je Turkinja.', turkish: 'Ben Türküm, o da Türk.', english: 'I\'m a Turkish man, and she is a Turkish woman.' },
      { serbian: 'Govorite srpski?', turkish: 'Sırpça konuşuyor musunuz?', english: 'Do you speak Serbian?' },
    ],
    dialogue: [
      { ...BORDER_OFFICER, serbian: 'Dobar dan. Pasoš, molim.', turkish: 'İyi günler. Pasaport, lütfen.', english: 'Good afternoon. Passport, please.' },
      { ...TRAVELLER, serbian: 'Izvolite.', turkish: 'Buyurun.', english: 'Here you are.' },
      { ...BORDER_OFFICER, serbian: 'Vi ste Turčin?', turkish: 'Türk müsünüz?', english: 'Are you Turkish?' },
      { ...TRAVELLER, serbian: 'Da, ja sam Turčin. Ali govorim srpski.', turkish: 'Evet, Türküm. Ama Sırpça konuşuyorum.', english: 'Yes, I\'m Turkish. But I speak Serbian.' },
      { ...BORDER_OFFICER, serbian: 'Dobro. Hvala, prijatno!', turkish: 'Peki. Teşekkürler, iyi günler!', english: 'Fine. Thank you, have a nice day!' },
    ],
  },
  // u16: Ulaşım (city 1-7 + čamac)
  u16_l4: {
    introTr:
      'Taşıtla gitmek instrumentalle anlatılır: "idem tramvajem", "idem biciklom", "putujem avionom". Belgrad\'da tramvay ve otobüs şehrin her yerine gider. "Most" köprü, "trg" meydandır.',
    introEn:
      'Travelling by a vehicle uses the instrumental: "idem tramvajem", "idem biciklom", "putujem avionom". In Belgrade trams and buses go all over the city. "Most" is a bridge and "trg" is a square.',
    examples: [
      { serbian: 'Idem na posao biciklom.', turkish: 'İşe bisikletle gidiyorum.', english: 'I go to work by bike.' },
      { serbian: 'Putujemo u Grčku avionom.', turkish: 'Yunanistan\'a uçakla gidiyoruz.', english: 'We are flying to Greece.' },
      { serbian: 'Na reci je čamac.', turkish: 'Nehirde bir kayık var.', english: 'There is a boat on the river.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako ideš u grad?', turkish: 'Ana, şehre nasıl gidiyorsun?', english: 'Ana, how do you get into town?' },
      { ...ANA, serbian: 'Idem tramvajem. A ti?', turkish: 'Tramvayla gidiyorum. Ya sen?', english: 'I take the tram. And you?' },
      { ...MARKO, serbian: 'Ja idem biciklom.', turkish: 'Ben bisikletle gidiyorum.', english: 'I go by bike.' },
      { ...ANA, serbian: 'Gde se vidimo?', turkish: 'Nerede buluşuyoruz?', english: 'Where shall we meet?' },
      { ...MARKO, serbian: 'Na trgu, kod mosta.', turkish: 'Meydanda, köprünün yanında.', english: 'On the square, by the bridge.' },
    ],
  },
  // u16: Şehir Merkezinde (city 8-14 + stadion)
  u16_l5: {
    introTr:
      'Şehir merkezinde yol tarif ederken bu kelimeler çok işe yarar. Bir yerin yanını "kod" + genitifle söylersin: "kod crkve", "kod stadiona". Trafiğe "saobraćaj" denir.',
    introEn:
      'These words help a lot when giving directions in the city centre. To say "next to" a place you use "kod" + genitive: "kod crkve", "kod stadiona". Traffic is "saobraćaj".',
    examples: [
      { serbian: 'Banka je u centru.', turkish: 'Banka merkezde.', english: 'The bank is in the centre.' },
      { serbian: 'Čekam kod crkve.', turkish: 'Kilisenin yanında bekliyorum.', english: 'I\'m waiting by the church.' },
      { serbian: 'Na raskrsnici je semafor.', turkish: 'Kavşakta trafik lambası var.', english: 'There are traffic lights at the crossroads.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, gde je stadion?', turkish: 'Affedersiniz, stadyum nerede?', english: 'Excuse me, where is the stadium?' },
      { ...PASSERBY, serbian: 'Pravo, i levo kod semafora.', turkish: 'Düz gidin, trafik lambasında sola dönün.', english: 'Straight on, then left at the traffic lights.' },
      { ...ANA, serbian: 'Ima parking?', turkish: 'Otopark var mı?', english: 'Is there a car park?' },
      { ...PASSERBY, serbian: 'Ima, kod zgrade.', turkish: 'Var, binanın yanında.', english: 'Yes, next to the building.' },
      { ...ANA, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
    ],
  },
  // u16: Yol Tarifi (city 15-20 + kiosk, fontana)
  u16_l6: {
    introTr:
      '"Ulaz" giriş, "izlaz" çıkış demektir; ikisini de kapıların üstündeki tabelalarda görürsün. "Gužva" kalabalık ya da trafik sıkışıklığıdır. Buluşma yeri için "kod" + genitif kullanılır: "kod kioska", "kod fontane".',
    introEn:
      '"Ulaz" means entrance and "izlaz" means exit; you will see both on signs above doors. "Gužva" is a crowd or a traffic jam. For a meeting point use "kod" + genitive: "kod kioska", "kod fontane".',
    examples: [
      { serbian: 'Gde je izlaz?', turkish: 'Çıkış nerede?', english: 'Where is the exit?' },
      { serbian: 'Na putu je gužva.', turkish: 'Yolda trafik var.', english: 'There is a traffic jam on the road.' },
      { serbian: 'Čekam kod fontane.', turkish: 'Fıskiyenin yanında bekliyorum.', english: 'I\'m waiting by the fountain.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si?', turkish: 'Ana, neredesin?', english: 'Ana, where are you?' },
      { ...ANA, serbian: 'Ja sam kod kioska, na trotoaru.', turkish: 'Büfenin yanındayım, kaldırımda.', english: 'I\'m by the kiosk, on the pavement.' },
      { ...MARKO, serbian: 'A gde je kiosk?', turkish: 'Peki büfe nerede?', english: 'And where is the kiosk?' },
      { ...ANA, serbian: 'Kod ulaza, levo. Tamo je i fontana.', turkish: 'Girişin yanında, solda. Fıskiye de orada.', english: 'By the entrance, on the left. The fountain is there too.' },
      { ...MARKO, serbian: 'Dobro, idem!', turkish: 'Tamam, geliyorum!', english: 'OK, I\'m coming!' },
    ],
  },
  // u18: On Bir - On Yedi (counting 1-7 + broj telefona)
  u18_l1: {
    introTr:
      '11\'den 19\'a kadar sayılar "-naest" ile biter: jedanaest, dvanaest, trinaest. Bu ek "onun üstünde" demektir. Yaş sorarken "Koliko imaš godina?" denir.',
    introEn:
      'Numbers from 11 to 19 end in "-naest": jedanaest, dvanaest, trinaest. The ending means "on top of ten". To ask someone\'s age you say "Koliko imaš godina?".',
    examples: [
      { serbian: 'Imam jedanaest godina.', turkish: 'On bir yaşındayım.', english: 'I am eleven years old.' },
      { serbian: 'Koji je broj telefona?', turkish: 'Telefon numarası ne?', english: 'What is the phone number?' },
      { serbian: 'Sada je četrnaest sati.', turkish: 'Saat şu an on dört.', english: 'It is two p.m. now.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, koliko imaš godina?', turkish: 'Marko, kaç yaşındasın?', english: 'Marko, how old are you?' },
      { ...MARKO, serbian: 'Imam šesnaest. A ti?', turkish: 'On altı. Ya sen?', english: 'I\'m sixteen. And you?' },
      { ...ANA, serbian: 'Ja imam sedamnaest.', turkish: 'Ben on yedi yaşındayım.', english: 'I\'m seventeen.' },
      { ...MARKO, serbian: 'Imaš broj telefona?', turkish: 'Telefon numaran var mı?', english: 'Do you have a phone number?' },
      { ...ANA, serbian: 'Imam. Jedanaest, dvanaest, četrnaest.', turkish: 'Var. On bir, on iki, on dört.', english: 'I do. Eleven, twelve, fourteen.' },
    ],
  },
  // u18: On Sekizden Altmışa (counting 8-13 + 21, 45)
  u18_l2: {
    introTr:
      'Onluklar "-deset" ile kurulur: trideset, četrdeset, pedeset. Bileşik sayılarda önce onluk gelir, araya bir şey girmez: dvadeset jedan, četrdeset pet. Türkçedeki gibi soldan sağa okunur.',
    introEn:
      'Tens are built with "-deset": trideset, četrdeset, pedeset. In compound numbers the tens come first with nothing in between: dvadeset jedan, četrdeset pet. They read left to right, just like in English.',
    examples: [
      { serbian: 'Deda ima šezdeset godina.', turkish: 'Dedem altmış yaşında.', english: 'Grandpa is sixty.' },
      { serbian: 'Koliko košta? Pedeset.', turkish: 'Ne kadar? Elli.', english: 'How much is it? Fifty.' },
      { serbian: 'Sada je osamnaest sati.', turkish: 'Saat şu an on sekiz.', english: 'It is six p.m. now.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan! Koliko košta sir?', turkish: 'İyi günler! Peynir ne kadar?', english: 'Good afternoon! How much is the cheese?' },
      { ...SELLER, serbian: 'Šezdeset.', turkish: 'Altmış.', english: 'Sixty.' },
      { ...ANA, serbian: 'A hleb?', turkish: 'Ya ekmek?', english: 'And the bread?' },
      { ...SELLER, serbian: 'Hleb je trideset.', turkish: 'Ekmek otuz.', english: 'The bread is thirty.' },
      { ...ANA, serbian: 'Dobro, sir i hleb, molim.', turkish: 'Tamam, peynir ve ekmek lütfen.', english: 'Fine, the cheese and the bread, please.' },
    ],
  },
  // u18: Yetmişten Milyona (counting 14-20 + četiristo)
  u18_l3: {
    introTr:
      'Yüzler "-sto" ya da "-sta" ile biter: dvesta, trista, četiristo, petsto. Bin "hiljada", milyon "milion"dur. Fiyat sorarken "Koliko košta?" dersin.',
    introEn:
      'Hundreds end in "-sto" or "-sta": dvesta, trista, četiristo, petsto. A thousand is "hiljada" and a million is "milion". To ask a price you say "Koliko košta?".',
    examples: [
      { serbian: 'Deda ima osamdeset godina.', turkish: 'Dedem seksen yaşında.', english: 'Grandpa is eighty.' },
      { serbian: 'Kompjuter košta milion!', turkish: 'Bilgisayar bir milyon!', english: 'The computer costs a million!' },
      { serbian: 'Hotel ima dvesta soba.', turkish: 'Otelin iki yüz odası var.', english: 'The hotel has two hundred rooms.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, koliko košta jakna?', turkish: 'Affedersiniz, mont ne kadar?', english: 'Excuse me, how much is the jacket?' },
      { ...SELLER, serbian: 'Jakna je četiristo.', turkish: 'Mont dört yüz.', english: 'The jacket is four hundred.' },
      { ...ANA, serbian: 'Skupo! A majica?', turkish: 'Pahalı! Ya tişört?', english: 'That\'s expensive! And the T-shirt?' },
      { ...SELLER, serbian: 'Majica je devedeset.', turkish: 'Tişört doksan.', english: 'The T-shirt is ninety.' },
      { ...ANA, serbian: 'Dobro, majica, molim.', turkish: 'Tamam, tişört lütfen.', english: 'OK, the T-shirt, please.' },
    ],
  },
  // u18: Birinci, İkinci (counting 21-25 + prvi put, trećina, četvrtina)
  u18_l4: {
    introTr:
      'Sıra sayıları sıfat gibi davranır ve isme uyar: prvi dan, prva nedelja, prvo jutro. Kesirler sıra sayısından türer: treći → trećina, četvrti → četvrtina. "Prvi put" ilk kez demektir.',
    introEn:
      'Ordinal numbers behave like adjectives and agree with the noun: prvi dan, prva nedelja, prvo jutro. Fractions come from the ordinals: treći → trećina, četvrti → četvrtina. "Prvi put" means for the first time.',
    examples: [
      { serbian: 'Ponedeljak je prvi dan.', turkish: 'Pazartesi ilk gün.', english: 'Monday is the first day.' },
      { serbian: 'Prvi put sam u Beogradu.', turkish: 'Belgrad\'da ilk kez bulunuyorum.', english: 'I\'m in Belgrade for the first time.' },
      { serbian: 'Četvrtina torte, molim.', turkish: 'Pastanın dörtte biri, lütfen.', english: 'A quarter of the cake, please.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, prvi put si u Srbiji?', turkish: 'Marko, Sırbistan\'a ilk kez mi geliyorsun?', english: 'Marko, is this your first time in Serbia?' },
      { ...MARKO, serbian: 'Da, prvi put. Ovo je treći dan.', turkish: 'Evet, ilk kez. Bugün üçüncü gün.', english: 'Yes, the first time. This is the third day.' },
      { ...ANA, serbian: 'Lepo! Kako je?', turkish: 'Ne güzel! Nasıl gidiyor?', english: 'Nice! How is it?' },
      { ...MARKO, serbian: 'Dobro! Danas sam drugi put u muzeju.', turkish: 'İyi! Bugün müzeye ikinci kez geldim.', english: 'Good! Today is my second time at the museum.' },
      { ...ANA, serbian: 'Lepo! Vidimo se!', turkish: 'Harika! Görüşürüz!', english: 'Great! See you!' },
    ],
  },
  // u18: Altıncıdan Onuncuya (counting 26-30 + 11., 20., 100.)
  u18_l5: {
    introTr:
      'Sıra sayıları tarih söylerken çok kullanılır: "Danas je dvadeseti" ayın yirmisi demektir. Çoğu sıra sayısı sayıya -i eklenerek yapılır: šest → šesti, deset → deseti. Yedi ve sekizde ses düşer: sedam → sedmi, osam → osmi.',
    introEn:
      'Ordinals are used a lot for dates: "Danas je dvadeseti" means today is the twentieth. Most ordinals add -i to the number: šest → šesti, deset → deseti. Seven and eight lose a vowel: sedam → sedmi, osam → osmi.',
    examples: [
      { serbian: 'Danas je dvadeseti.', turkish: 'Bugün ayın yirmisi.', english: 'Today is the twentieth.' },
      { serbian: 'Ovo je deseti put!', turkish: 'Bu onuncu kez!', english: 'This is the tenth time!' },
      { serbian: 'Nedelja je sedmi dan.', turkish: 'Pazar yedinci gün.', english: 'Sunday is the seventh day.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Koji je danas dan?', turkish: 'Bugün ayın kaçı?', english: 'What\'s the date today?' },
      { ...ANA, serbian: 'Danas je jedanaesti.', turkish: 'Bugün ayın on biri.', english: 'Today is the eleventh.' },
      { ...MARKO, serbian: 'Jedanaesti? Sutra je rođendan!', turkish: 'On biri mi? Yarın doğum günüm!', english: 'The eleventh? Tomorrow is my birthday!' },
      { ...ANA, serbian: 'Srećan rođendan, Marko!', turkish: 'Doğum günün kutlu olsun, Marko!', english: 'Happy birthday, Marko!' },
      { ...MARKO, serbian: 'Hvala! Ovo je dvadeseti rođendan.', turkish: 'Teşekkürler! Bu yirminci doğum günüm.', english: 'Thanks! It\'s my twentieth birthday.' },
    ],
  },
  // u18: Ne Kadar? (counting 31-40)
  u18_l6: {
    introTr:
      'Miktar kelimeleri sayı söylemeden ne kadar olduğunu anlatır. "Pola" yarım demektir: "pola sata" yarım saattir. "Previše" çok fazla, "dosta" yeterince ya da epey demektir.',
    introEn:
      'Quantity words tell you how much without a number. "Pola" means half: "pola sata" is half an hour. "Previše" means too much, and "dosta" means enough or quite a lot.',
    examples: [
      { serbian: 'Imam samo pola sata.', turkish: 'Sadece yarım saatim var.', english: 'I only have half an hour.' },
      { serbian: 'Jedem manje mesa.', turkish: 'Daha az et yiyorum.', english: 'I eat less meat.' },
      { serbian: 'Dosta je!', turkish: 'Yeter!', english: 'That\'s enough!' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Izvolite! Koliko sira?', turkish: 'Buyurun! Ne kadar peynir?', english: 'Here you go! How much cheese?' },
      { ...ANA, serbian: 'Samo malo, molim.', turkish: 'Sadece biraz, lütfen.', english: 'Just a little, please.' },
      { ...SELLER, serbian: 'Ovo je dosta?', turkish: 'Bu yeterli mi?', english: 'Is this enough?' },
      { ...ANA, serbian: 'Previše! Manje, molim.', turkish: 'Çok fazla! Daha az, lütfen.', english: 'Too much! Less, please.' },
      { ...SELLER, serbian: 'Izvolite.', turkish: 'Buyurun.', english: 'Here you are.' },
    ],
  },
  // u19: Dün, Bugün, Yarın (timewords 1-8)
  u19_l1: {
    introTr:
      'Sırpçada "bu sabah", "bu akşam" gibi zamanlar tek kelimedir: jutros, večeras, noćas. "Pre-" daha öncesini, "preko-" daha sonrasını gösterir: prekjuče evvelsi gün, prekosutra öbür gündür.',
    introEn:
      'In Serbian "this morning" and "this evening" are single words: jutros, večeras, noćas. "Pre-" points further back and "preko-" further ahead: prekjuče is the day before yesterday and prekosutra the day after tomorrow.',
    examples: [
      { serbian: 'Večeras idemo u bioskop.', turkish: 'Bu akşam sinemaya gidiyoruz.', english: 'We are going to the cinema this evening.' },
      { serbian: 'Jutros sam pio kafu.', turkish: 'Bu sabah kahve içtim.', english: 'I had coffee this morning.' },
      { serbian: 'Noću spavam, danju radim.', turkish: 'Geceleri uyurum, gündüzleri çalışırım.', english: 'At night I sleep, by day I work.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš večeras?', turkish: 'Marko, bu akşam ne yapıyorsun?', english: 'Marko, what are you doing this evening?' },
      { ...MARKO, serbian: 'Popodne radim, ali večeras ništa. Zašto?', turkish: 'Öğleden sonra çalışıyorum ama bu akşam boşum. Neden?', english: 'I work in the afternoon, but nothing this evening. Why?' },
      { ...ANA, serbian: 'Idemo u bioskop?', turkish: 'Sinemaya gidelim mi?', english: 'Shall we go to the cinema?' },
      { ...MARKO, serbian: 'Može! Vidimo se večeras.', turkish: 'Olur! Bu akşam görüşürüz.', english: 'Sure! See you this evening.' },
    ],
  },
  // u19: Erken, Geç, Hemen (timewords 9-15 + zauvek)
  u19_l2: {
    introTr:
      '"Rano" erken, "kasno" geç demektir; karşılaştırırken -ije eklenir: ranije, kasnije. "Odmah" hemen, "uskoro" yakında demektir. "Već" hem "zaten" hem "artık" anlamına gelir.',
    introEn:
      '"Rano" means early and "kasno" means late; to compare you add -ije: ranije, kasnije. "Odmah" means right away and "uskoro" means soon. "Već" means both "already" and "by now".',
    examples: [
      { serbian: 'Kasno je, idem kući.', turkish: 'Geç oldu, eve gidiyorum.', english: 'It\'s late, I\'m going home.' },
      { serbian: 'Idem odmah!', turkish: 'Hemen gidiyorum!', english: 'I\'m going right away!' },
      { serbian: 'Već je deset sati.', turkish: 'Saat zaten on.', english: 'It\'s already ten o\'clock.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si? Već je kasno!', turkish: 'Ana, neredesin? Geç oldu bile!', english: 'Ana, where are you? It\'s already late!' },
      { ...ANA, serbian: 'Izvini! Ja sam u autobusu.', turkish: 'Kusura bakma! Otobüsteyim.', english: 'Sorry! I\'m on the bus.' },
      { ...MARKO, serbian: 'Ideš odmah ovde?', turkish: 'Hemen buraya mı geliyorsun?', english: 'Are you coming straight here?' },
      { ...ANA, serbian: 'Da, uskoro sam tamo.', turkish: 'Evet, yakında oradayım.', english: 'Yes, I\'ll be there soon.' },
      { ...MARKO, serbian: 'Dobro, čekam.', turkish: 'Tamam, bekliyorum.', english: 'OK, I\'m waiting.' },
    ],
  },
  // u19: Ne Sıklıkla? (timewords 16-23)
  u19_l3: {
    introTr:
      'Sıklık zarfları genellikle fiilden önce gelir: "Obično pijem kafu", "Retko gledam televizor". "Još" hem hâlâ hem daha demektir: "Još spavam" hâlâ uyuyorum, "još malo" biraz daha. "Onda" sonra ya da o zaman anlamındadır.',
    introEn:
      'Frequency words usually come before the verb: "Obično pijem kafu", "Retko gledam televizor". "Još" means both still and more: "Još spavam" is I\'m still sleeping, "još malo" a little more. "Onda" means then.',
    examples: [
      { serbian: 'Obično pijem kafu ujutru.', turkish: 'Genelde sabahları kahve içerim.', english: 'I usually drink coffee in the morning.' },
      { serbian: 'Ponekad idem u bioskop.', turkish: 'Bazen sinemaya giderim.', english: 'Sometimes I go to the cinema.' },
      { serbian: 'Svaki dan učim srpski.', turkish: 'Her gün Sırpça çalışırım.', english: 'I study Serbian every day.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, još spavaš?', turkish: 'Marko, hâlâ uyuyor musun?', english: 'Marko, are you still asleep?' },
      { ...MARKO, serbian: 'Ne! Obično radim ujutru.', turkish: 'Hayır! Genelde sabahları çalışırım.', english: 'No! I usually work in the morning.' },
      { ...ANA, serbian: 'I ja. Ali ponekad spavam do podne.', turkish: 'Ben de. Ama bazen öğlene kadar uyurum.', english: 'Me too. But sometimes I sleep until noon.' },
      { ...MARKO, serbian: 'Onda idemo na kafu?', turkish: 'O zaman kahveye gidelim mi?', english: 'Shall we go for a coffee then?' },
      { ...ANA, serbian: 'Može!', turkish: 'Olur!', english: 'Sure!' },
    ],
  },
  // u19: Geçen Hafta, Gelecek Yıl (timewords 24-30 + prošle godine)
  u19_l4: {
    introTr:
      'Geçmiş ve gelecek zaman kalıpları genitifle kurulur: prošle nedelje, prošle godine, sledeće godine. "Za vikend" hafta sonu demektir. "Na vreme" zamanında, "najzad" sonunda anlamındadır.',
    introEn:
      'Phrases for past and future time use the genitive: prošle nedelje, prošle godine, sledeće godine. "Za vikend" means at the weekend. "Na vreme" is on time and "najzad" is at last.',
    examples: [
      { serbian: 'Prošle godine sam bio u Grčkoj.', turkish: 'Geçen yıl Yunanistan\'daydım.', english: 'Last year I was in Greece.' },
      { serbian: 'Autobus je na vreme.', turkish: 'Otobüs zamanında.', english: 'The bus is on time.' },
      { serbian: 'Za vikend idemo na izlet.', turkish: 'Hafta sonu geziye gidiyoruz.', english: 'We are going on a trip at the weekend.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, najzad! Gde si bila?', turkish: 'Ana, sonunda! Neredeydin?', english: 'Ana, at last! Where were you?' },
      { ...ANA, serbian: 'Izvini! Bila je gužva.', turkish: 'Kusura bakma! Trafik vardı.', english: 'Sorry! There was a traffic jam.' },
      { ...MARKO, serbian: 'Dobro. Šta radiš za vikend?', turkish: 'Peki. Hafta sonu ne yapıyorsun?', english: 'OK. What are you doing at the weekend?' },
      { ...ANA, serbian: 'Idem na planinu. Prošle godine sam bila tamo.', turkish: 'Dağa gidiyorum. Geçen yıl da oradaydım.', english: 'I\'m going to the mountains. I was there last year.' },
      { ...MARKO, serbian: 'Lepo!', turkish: 'Ne güzel!', english: 'Lovely!' },
    ],
  },
  // u19: İçinde, Üstünde, -den (connectors 1-8)
  u19_l5: {
    introTr:
      'Her edat belirli bir hâl ister. "U" ve "na" yer için lokatif, yön için akuzatif alır; "iz", "od", "do", "bez" genitif, "sa" instrumental alır. "Za" için demektir ve akuzatifle kullanılır: "za baku".',
    introEn:
      'Every preposition takes a particular case. "U" and "na" take the locative for place and the accusative for direction; "iz", "od", "do" and "bez" take the genitive, "sa" the instrumental. "Za" means for and takes the accusative: "za baku".',
    examples: [
      { serbian: 'Kafa sa mlekom, molim.', turkish: 'Sütlü kahve, lütfen.', english: 'Coffee with milk, please.' },
      { serbian: 'Čaj bez šećera.', turkish: 'Şekersiz çay.', english: 'Tea without sugar.' },
      { serbian: 'Ovo je za baku.', turkish: 'Bu büyükannem için.', english: 'This is for Grandma.' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Izvolite?', turkish: 'Buyurun?', english: 'What can I get you?' },
      { ...ANA, serbian: 'Kafu sa mlekom, molim.', turkish: 'Sütlü bir kahve, lütfen.', english: 'A coffee with milk, please.' },
      { ...WAITER, serbian: 'Sa šećerom?', turkish: 'Şekerli mi?', english: 'With sugar?' },
      { ...ANA, serbian: 'Ne, bez šećera. I čaj za baku.', turkish: 'Hayır, şekersiz. Bir de büyükannem için çay.', english: 'No, without sugar. And a tea for Grandma.' },
      { ...WAITER, serbian: 'Odmah!', turkish: 'Hemen!', english: 'Right away!' },
    ],
  },
  // u19: Önce, Sonra, Arasında (connectors 9-15 + umesto)
  u19_l6: {
    introTr:
      '"Pre" ve "posle" genitif alır: pre posla, posle posla. "Ispred" önünde, "iza" arkasında, "između" arasında demektir. "Umesto" bir şeyin yerine geçeni gösterir: "čaj umesto kafe".',
    introEn:
      '"Pre" and "posle" take the genitive: pre posla, posle posla. "Ispred" means in front of, "iza" behind and "između" between. "Umesto" shows what replaces something: "čaj umesto kafe".',
    examples: [
      { serbian: 'Posle posla idem kući.', turkish: 'İşten sonra eve gidiyorum.', english: 'After work I go home.' },
      { serbian: 'Auto je ispred kuće.', turkish: 'Araba evin önünde.', english: 'The car is in front of the house.' },
      { serbian: 'Pijem čaj umesto kafe.', turkish: 'Kahve yerine çay içiyorum.', english: 'I drink tea instead of coffee.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je pošta?', turkish: 'Marko, postane nerede?', english: 'Marko, where is the post office?' },
      { ...MARKO, serbian: 'Pošta je između banke i kafića.', turkish: 'Postane bankayla kafenin arasında.', english: 'The post office is between the bank and the café.' },
      { ...ANA, serbian: 'A gde je parking?', turkish: 'Peki otopark nerede?', english: 'And where is the car park?' },
      { ...MARKO, serbian: 'Iza pošte.', turkish: 'Postanenin arkasında.', english: 'Behind the post office.' },
      { ...ANA, serbian: 'Hvala! Vidimo se posle posla.', turkish: 'Teşekkürler! İşten sonra görüşürüz.', english: 'Thanks! See you after work.' },
    ],
  },
  // u19: Altında, Üstünde, Doğru (connectors 16-21 + osim, protiv)
  u19_l7: {
    introTr:
      'Bu edatların çoğu genitif alır: pored kuće, ispod stola, iznad grada. "Kroz" ve "preko" bir yerin içinden ya da üstünden geçmeyi anlatır. "Osim" hariç, "protiv" karşı demektir.',
    introEn:
      'Most of these prepositions take the genitive: pored kuće, ispod stola, iznad grada. "Kroz" and "preko" describe going through or across a place. "Osim" means except and "protiv" means against.',
    examples: [
      { serbian: 'Mačka je ispod stola.', turkish: 'Kedi masanın altında.', english: 'The cat is under the table.' },
      { serbian: 'Idemo kroz park.', turkish: 'Parkın içinden gidiyoruz.', english: 'We go through the park.' },
      { serbian: 'Volim sve osim ribe.', turkish: 'Balık hariç her şeyi severim.', english: 'I like everything except fish.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Izvinite, gde je hotel?', turkish: 'Affedersiniz, otel nerede?', english: 'Excuse me, where is the hotel?' },
      { ...PASSERBY, serbian: 'Preko mosta, pored reke.', turkish: 'Köprünün karşısında, nehrin yanında.', english: 'Across the bridge, next to the river.' },
      { ...MARKO, serbian: 'Idem kroz park?', turkish: 'Parkın içinden mi gideyim?', english: 'Do I go through the park?' },
      { ...PASSERBY, serbian: 'Da, kroz park, prema centru.', turkish: 'Evet, parkın içinden, merkeze doğru.', english: 'Yes, through the park, towards the centre.' },
      { ...MARKO, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
    ],
  },
  // u19: Çünkü, Eğer, Yine de (connectors 22-30)
  u19_l8: {
    introTr:
      'Bağlaçlar cümleleri birbirine bağlar. "Jer" çünkü, "ako" eğer, "zato" bu yüzden demektir. "Ipak" yine de anlamına gelir: "Umoran sam, ali ipak idem".',
    introEn:
      'Conjunctions link sentences together. "Jer" means because, "ako" means if and "zato" means that is why. "Ipak" means still or anyway: "Umoran sam, ali ipak idem".',
    examples: [
      { serbian: 'Ne idem, jer sam umoran.', turkish: 'Gitmiyorum, çünkü yorgunum.', english: 'I\'m not going, because I\'m tired.' },
      { serbian: 'Ako pada kiša, gledamo film.', turkish: 'Yağmur yağarsa film izleriz.', english: 'If it rains, we\'ll watch a film.' },
      { serbian: 'Umoran sam, ali ipak idem.', turkish: 'Yorgunum ama yine de gidiyorum.', english: 'I\'m tired, but I\'m going anyway.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Ideš na žurku?', turkish: 'Partiye gidiyor musun?', english: 'Are you going to the party?' },
      { ...MARKO, serbian: 'Ne znam. Umoran sam.', turkish: 'Bilmiyorum. Yorgunum.', english: 'I don\'t know. I\'m tired.' },
      { ...ANA, serbian: 'Ako ideš, i ja idem.', turkish: 'Sen gidersen ben de giderim.', english: 'If you go, I\'ll go too.' },
      { ...MARKO, serbian: 'Dobro, ipak idem!', turkish: 'Tamam, yine de gidiyorum!', english: 'OK, I\'m going anyway!' },
    ],
  },
  // u20: Sabahtan Yola (actions 1-8)
  u20_l1: {
    introTr:
      'Bu derste sabahtan yola kadar hareket fiilleri var. "Se" alan fiiller dönüşlüdür, kişi işi kendine yapar: oblačim se giyiniyorum, tuširam se duş alıyorum. Şimdiki zamanda "se" çoğu zaman fiilden sonra gelir.',
    introEn:
      'This lesson has movement verbs, from getting up to going out. Verbs with "se" are reflexive, you do the action to yourself: oblačim se is I get dressed, tuširam se is I have a shower. In the present, "se" usually comes after the verb.',
    examples: [
      { serbian: 'Ustajem u sedam.', turkish: 'Yedide kalkarım.', english: 'I get up at seven.' },
      { serbian: 'Tuširam se i oblačim se.', turkish: 'Duş alıp giyiniyorum.', english: 'I have a shower and get dressed.' },
      { serbian: 'Ne vozim, hodam na posao.', turkish: 'Araba kullanmıyorum, işe yürüyorum.', english: 'I don\'t drive, I walk to work.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kako ideš na posao?', turkish: 'Marko, işe nasıl gidiyorsun?', english: 'Marko, how do you get to work?' },
      { ...MARKO, serbian: 'Obično hodam. Ponekad trčim!', turkish: 'Genelde yürürüm. Bazen koşarım!', english: 'I usually walk. Sometimes I run!' },
      { ...ANA, serbian: 'Trčiš? Ujutru?', turkish: 'Koşuyor musun? Sabahları mı?', english: 'You run? In the morning?' },
      { ...MARKO, serbian: 'Da! Ustajem rano, trčim, pa se tuširam.', turkish: 'Evet! Erken kalkıyorum, koşuyorum, sonra duş alıyorum.', english: 'Yes! I get up early, run, then have a shower.' },
      { ...ANA, serbian: 'Ja ne! Ja vozim.', turkish: 'Ben öyle yapmam! Ben araba kullanırım.', english: 'Not me! I drive.' },
    ],
  },
  // u20: Evde ve Çarşıda (actions 9-15 + birati)
  u20_l2: {
    introTr:
      'Ev işi ve alışveriş fiillerinin çoğu düzenli çekilir: čistim, plaćam, tražim, biram. "Prati" düzensizdir: perem, pereš. "Nositi" hem taşımak hem giymek demektir: "Nosim torbu", "Nosim jaknu".',
    introEn:
      'Most verbs for housework and shopping are regular: čistim, plaćam, tražim, biram. "Prati" is irregular: perem, pereš. "Nositi" means both to carry and to wear: "Nosim torbu", "Nosim jaknu".',
    examples: [
      { serbian: 'U subotu čistim stan.', turkish: 'Cumartesi evi temizliyorum.', english: 'On Saturday I clean the flat.' },
      { serbian: 'Plaćam karticom.', turkish: 'Kartla ödüyorum.', english: 'I pay by card.' },
      { serbian: 'Nosim torbu i jaknu.', turkish: 'Çantayı ve montu taşıyorum.', english: 'I\'m carrying the bag and the jacket.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Izvolite, šta tražite?', turkish: 'Buyurun, ne arıyorsunuz?', english: 'Hello, what are you looking for?' },
      { ...ANA, serbian: 'Tražim sir.', turkish: 'Peynir arıyorum.', english: 'I\'m looking for cheese.' },
      { ...SELLER, serbian: 'Imamo sir iz sela.', turkish: 'Köy peynirimiz var.', english: 'We have cheese from the village.' },
      { ...ANA, serbian: 'Dobro. Plaćam karticom?', turkish: 'Tamam. Kartla ödeyebilir miyim?', english: 'Good. Can I pay by card?' },
      { ...SELLER, serbian: 'Može, izvolite.', turkish: 'Olur, buyurun.', english: 'Sure, here you go.' },
    ],
  },
  // u20: Bulmak, Cevap Vermek, Bitirmek (actions 16-22 + doneti)
  u20_l3: {
    introTr:
      'Bu fiillerin çoğu bitmiş bir işi anlatır ve geçmiş zamanda sık geçer: "Našao sam ključ" anahtarı buldum demektir. "Početi" başlamak, "završiti" bitirmektir. "Doneti" getirmektir: "Doneo sam hleb".',
    introEn:
      'Most of these verbs describe a finished action and often appear in the past: "Našao sam ključ" means I found the key. "Početi" is to begin and "završiti" is to finish. "Doneti" is to bring: "Doneo sam hleb".',
    examples: [
      { serbian: 'Izgubio sam ključ!', turkish: 'Anahtarı kaybettim!', english: 'I\'ve lost the key!' },
      { serbian: 'Ana je završila posao.', turkish: 'Ana işi bitirdi.', english: 'Ana has finished work.' },
      { serbian: 'Doneo sam hleb.', turkish: 'Ekmek getirdim.', english: 'I\'ve brought bread.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, našao si ključ?', turkish: 'Marko, anahtarı buldun mu?', english: 'Marko, did you find the key?' },
      { ...MARKO, serbian: 'Ne, izgubio sam ključ!', turkish: 'Hayır, anahtarı kaybettim!', english: 'No, I\'ve lost the key!' },
      { ...ANA, serbian: 'Opet? Zvao si baku?', turkish: 'Yine mi? Büyükannemi aradın mı?', english: 'Again? Did you call Grandma?' },
      { ...MARKO, serbian: 'Da. Baka je našla ključ!', turkish: 'Evet. Büyükannem anahtarı buldu!', english: 'Yes. Grandma found the key!' },
      { ...ANA, serbian: 'Lepo!', turkish: 'Ne güzel!', english: 'Great!' },
    ],
  },
  // u20: Boş Zaman ve Dinlenme (actions 23-30)
  u20_l4: {
    introTr:
      '"Svirati" çalgı çalmaktır: "Sviram gitaru". "Plesati" düzensizdir: plešem, plešeš. "Vratiti se" geri dönmek, "ostati" kalmak demektir.',
    introEn:
      '"Svirati" means to play an instrument: "Sviram gitaru". "Plesati" is irregular: plešem, plešeš. "Vratiti se" means to come back and "ostati" means to stay.',
    examples: [
      { serbian: 'Ana peva i pleše.', turkish: 'Ana şarkı söylüyor ve dans ediyor.', english: 'Ana sings and dances.' },
      { serbian: 'Sviram gitaru uveče.', turkish: 'Akşamları gitar çalarım.', english: 'I play the guitar in the evening.' },
      { serbian: 'U nedelju se odmaram.', turkish: 'Pazar günü dinlenirim.', english: 'On Sunday I rest.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radiš za vikend?', turkish: 'Ana, hafta sonu ne yapıyorsun?', english: 'Ana, what are you doing at the weekend?' },
      { ...ANA, serbian: 'Odmaram se. Crtam i sviram gitaru.', turkish: 'Dinleniyorum. Resim yapıyorum, gitar çalıyorum.', english: 'I\'m resting. I draw and play the guitar.' },
      { ...MARKO, serbian: 'A u nedelju? Idemo da plešemo?', turkish: 'Ya pazar günü? Dansa gidelim mi?', english: 'And on Sunday? Shall we go dancing?' },
      { ...ANA, serbian: 'Može! Volim da plešem.', turkish: 'Olur! Dans etmeyi severim.', english: 'Sure! I love dancing.' },
    ],
  },
  // u20: Girmek, Çıkmak, Göndermek (actions 31-38)
  u20_l5: {
    introTr:
      '"Ući" içeri girmek, "izaći" dışarı çıkmak, "otići" ayrılıp gitmek demektir; üçü de "ići" fiilinden türer. Bu fiiller düzensizdir: uđem, izađem, odem. Geçmişte "ušao", "izašao", "otišao" olur.',
    introEn:
      '"Ući" means to go in, "izaći" to go out and "otići" to leave; all three come from "ići". They are irregular: uđem, izađem, odem. In the past they become "ušao", "izašao", "otišao".',
    examples: [
      { serbian: 'Ušao sam u kuću.', turkish: 'Eve girdim.', english: 'I went into the house.' },
      { serbian: 'Ana je dobila poklon.', turkish: 'Ana bir hediye aldı.', english: 'Ana got a present.' },
      { serbian: 'Zaboravio sam ključ!', turkish: 'Anahtarı unuttum!', english: 'I forgot the key!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si?', turkish: 'Marko, neredesin?', english: 'Marko, where are you?' },
      { ...MARKO, serbian: 'Izašao sam iz zgrade.', turkish: 'Binadan çıktım.', english: 'I\'ve come out of the building.' },
      { ...ANA, serbian: 'Zaboravio si telefon!', turkish: 'Telefonunu unuttun!', english: 'You forgot your phone!' },
      { ...MARKO, serbian: 'Ne, koristim telefon sada.', turkish: 'Hayır, şu an telefonu kullanıyorum.', english: 'No, I\'m using the phone right now.' },
      { ...ANA, serbian: 'Dobro, vidimo se!', turkish: 'Tamam, görüşürüz!', english: 'OK, see you!' },
    ],
  },
  // u20: Duygular ve İnsanlar (actions 39-45 + brinuti se)
  u20_l6: {
    introTr:
      'Duygu fiillerinin çoğu "se" ile kullanılır: osećam se dobro, sećam se, nadam se. "Kako se osećaš?" nasıl hissediyorsun demektir. "Ne brini se!" ise merak etme anlamındadır.',
    introEn:
      'Most feeling verbs are used with "se": osećam se dobro, sećam se, nadam se. "Kako se osećaš?" means how do you feel. "Ne brini se!" means don\'t worry.',
    examples: [
      { serbian: 'Kako se osećaš?', turkish: 'Kendini nasıl hissediyorsun?', english: 'How do you feel?' },
      { serbian: 'Sećam se bake.', turkish: 'Büyükannemi hatırlıyorum.', english: 'I remember Grandma.' },
      { serbian: 'Brinem se za baku.', turkish: 'Büyükannem için endişeleniyorum.', english: 'I\'m worried about Grandma.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako se osećaš?', turkish: 'Ana, nasıl hissediyorsun?', english: 'Ana, how do you feel?' },
      { ...ANA, serbian: 'Ne znam. Malo sam umorna.', turkish: 'Bilmiyorum. Biraz yorgunum.', english: 'I don\'t know. I\'m a bit tired.' },
      { ...MARKO, serbian: 'Sve je dobro, verujem.', turkish: 'Her şey yolunda, inanıyorum.', english: 'Everything is fine, I believe.' },
      { ...ANA, serbian: 'Nadam se.', turkish: 'Umarım.', english: 'I hope so.' },
    ],
  },
  // u20: Ders ve Yemek Saatleri (actions 46-50 + ponavljati, prevoditi, užinati)
  u20_l7: {
    introTr:
      'Yemek fiilleri öğünlerden türer: doručak → doručkovati, ručak → ručati, večera → večerati. "-ovati" fiillerinde gövde "-uj-" olur: doručkujem. Ders için "studirati" üniversitede okumak, "vežbati" alıştırma yapmaktır.',
    introEn:
      'Meal verbs come from the meals: doručak → doručkovati, ručak → ručati, večera → večerati. In "-ovati" verbs the stem becomes "-uj-": doručkujem. For study, "studirati" is to study at university and "vežbati" is to practise.',
    examples: [
      { serbian: 'Doručkujem u sedam.', turkish: 'Yedide kahvaltı ederim.', english: 'I have breakfast at seven.' },
      { serbian: 'Studiram srpski u Beogradu.', turkish: 'Belgrad\'da Sırpça okuyorum.', english: 'I study Serbian in Belgrade.' },
      { serbian: 'Svaki dan ponavljam i prevodim.', turkish: 'Her gün tekrar ediyor ve çeviri yapıyorum.', english: 'Every day I revise and translate.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde ručaš?', turkish: 'Marko, öğle yemeğini nerede yiyorsun?', english: 'Marko, where do you have lunch?' },
      { ...MARKO, serbian: 'Ručam kod kuće. A ti?', turkish: 'Evde yiyorum. Ya sen?', english: 'I have lunch at home. And you?' },
      { ...ANA, serbian: 'Ja ručam u restoranu, pa vežbam.', turkish: 'Ben restoranda yiyorum, sonra spor yapıyorum.', english: 'I have lunch at a restaurant, then I work out.' },
      { ...MARKO, serbian: 'Ja posle posla studiram.', turkish: 'Ben işten sonra ders çalışıyorum.', english: 'After work I study.' },
      { ...ANA, serbian: 'Šta studiraš?', turkish: 'Ne okuyorsun?', english: 'What are you studying?' },
      { ...MARKO, serbian: 'Srpski! Svaki dan prevodim i ponavljam.', turkish: 'Sırpça! Her gün çeviri yapıp tekrar ediyorum.', english: 'Serbian! Every day I translate and revise.' },
    ],
  },
  // u21: Uzun, Kısa, Geniş, Dar (qualities 1-8)
  u21_l1: {
    introTr:
      'Sıfatlar isimle cinsiyette uyar: visok brat, visoka sestra, visoko drvo. Bazı sıfatlarda dişilde kayan a düşer: kratak → kratka, tanak → tanka. "Visok" kişi için uzun boylu, şey için yüksek demektir.',
    introEn:
      'Adjectives agree with the noun in gender: visok brat, visoka sestra, visoko drvo. In some adjectives the fleeting a drops in the feminine: kratak → kratka, tanak → tanka. "Visok" means tall for people and high for things.',
    examples: [
      { serbian: 'Marko je visok, a Ana je niska.', turkish: 'Marko uzun boylu, Ana ise kısa.', english: 'Marko is tall, and Ana is short.' },
      { serbian: 'Ulica je duga i uska.', turkish: 'Sokak uzun ve dar.', english: 'The street is long and narrow.' },
      { serbian: 'Kosa je kratka.', turkish: 'Saç kısa.', english: 'The hair is short.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, brat je visok?', turkish: 'Marko, kardeşin uzun boylu mu?', english: 'Marko, is your brother tall?' },
      { ...MARKO, serbian: 'Da, visok je, i kosa je duga.', turkish: 'Evet, uzun boylu, saçları da uzun.', english: 'Yes, he\'s tall, and his hair is long.' },
      { ...ANA, serbian: 'A sestra?', turkish: 'Ya kız kardeşin?', english: 'And your sister?' },
      { ...MARKO, serbian: 'Sestra je niska, kosa je kratka.', turkish: 'Kız kardeşim kısa, saçları kısa.', english: 'My sister is short, with short hair.' },
    ],
  },
  // u21: Güçlü, Zengin, Fakir (qualities 9-13 + zgodan, pošten, sposoban)
  u21_l2: {
    introTr:
      'Bu sıfatlar insanları anlatır. "Jak" güçlü demektir, içecek için sert anlamına gelir: "jaka kafa". Sıfat ismin önünde de olabilir yüklemde de: "pošten brat", "Brat je pošten".',
    introEn:
      'These adjectives describe people. "Jak" means strong, and for drinks it means strong in taste: "jaka kafa". An adjective can stand before the noun or after "biti": "pošten brat", "Brat je pošten".',
    examples: [
      { serbian: 'Deda je star, ali jak.', turkish: 'Dedem yaşlı ama güçlü.', english: 'Grandpa is old, but strong.' },
      { serbian: 'Ana je sposobna i poštena.', turkish: 'Ana yetenekli ve dürüst.', english: 'Ana is capable and honest.' },
      { serbian: 'Kafa je jaka.', turkish: 'Kahve sert.', english: 'The coffee is strong.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Ko je on?', turkish: 'O kim?', english: 'Who is he?' },
      { ...MARKO, serbian: 'On je brat od prijateljice.', turkish: 'Arkadaşımın erkek kardeşi.', english: 'He is my friend\'s brother.' },
      { ...ANA, serbian: 'Zgodan je!', turkish: 'Yakışıklıymış!', english: 'He\'s good-looking!' },
      { ...MARKO, serbian: 'Da, i pošten i sposoban.', turkish: 'Evet, hem dürüst hem yetenekli.', english: 'Yes, and honest and capable.' },
      { ...ANA, serbian: 'A bogat?', turkish: 'Peki zengin mi?', english: 'And rich?' },
      { ...MARKO, serbian: 'Ne, ali jak!', turkish: 'Hayır, ama güçlü!', english: 'No, but strong!' },
    ],
  },
  // u21: Temiz, Dolu, Açık, İlginç (qualities 14-22)
  u21_l3: {
    introTr:
      'Karşıt sıfatları çift olarak öğrenmek kolaydır: čist / prljav, pun / prazan, otvoren / zatvoren. Kayan a burada da düşer: prazan → prazna, dosadan → dosadna. Bir şeyin ilginç olduğunu "Zanimljivo!" diyerek söylersin.',
    introEn:
      'Opposite adjectives are easy to learn in pairs: čist / prljav, pun / prazan, otvoren / zatvoren. The fleeting a drops here too: prazan → prazna, dosadan → dosadna. To say something is interesting you say "Zanimljivo!".',
    examples: [
      { serbian: 'Prodavnica je zatvorena.', turkish: 'Dükkân kapalı.', english: 'The shop is closed.' },
      { serbian: 'Čaša je prazna.', turkish: 'Bardak boş.', english: 'The glass is empty.' },
      { serbian: 'Film je zanimljiv.', turkish: 'Film ilginç.', english: 'The film is interesting.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Muzej je otvoren?', turkish: 'Müze açık mı?', english: 'Is the museum open?' },
      { ...MARKO, serbian: 'Ne, danas je zatvoren.', turkish: 'Hayır, bugün kapalı.', english: 'No, it\'s closed today.' },
      { ...ANA, serbian: 'A bioskop?', turkish: 'Ya sinema?', english: 'And the cinema?' },
      { ...MARKO, serbian: 'Bioskop je otvoren. Film je zanimljiv!', turkish: 'Sinema açık. Film de ilginç!', english: 'The cinema is open. The film is interesting!' },
      { ...ANA, serbian: 'Idemo!', turkish: 'Gidelim!', english: 'Let\'s go!' },
    ],
  },
  // u21: Ruh Hâli ve Karakter (qualities 23-32)
  u21_l4: {
    introTr:
      'Ruh hâli "biti" ve sıfatla söylenir: "Tužan sam", "Ona je ljuta". "Zauzet" meşgul, "slobodan" boş ya da serbest demektir; telefonda "Zauzet sam" çok duyulur. "Ljut" yemek için acı anlamına da gelir.',
    introEn:
      'Moods use "biti" with an adjective: "Tužan sam", "Ona je ljuta". "Zauzet" means busy and "slobodan" means free; you often hear "Zauzet sam" on the phone. "Ljut" also means spicy for food.',
    examples: [
      { serbian: 'Danas sam zauzet.', turkish: 'Bugün meşgulüm.', english: 'I\'m busy today.' },
      { serbian: 'Ana je pametna i vredna.', turkish: 'Ana akıllı ve çalışkan.', english: 'Ana is clever and hard-working.' },
      { serbian: 'Supa je ljuta.', turkish: 'Çorba acı.', english: 'The soup is spicy.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, slobodna si večeras?', turkish: 'Ana, bu akşam boş musun?', english: 'Ana, are you free this evening?' },
      { ...ANA, serbian: 'Ne, zauzeta sam. Zašto?', turkish: 'Hayır, meşgulüm. Neden?', english: 'No, I\'m busy. Why?' },
      { ...MARKO, serbian: 'Ništa. Idem u bioskop.', turkish: 'Hiç. Sinemaya gidiyorum.', english: 'Nothing. I\'m going to the cinema.' },
      { ...ANA, serbian: 'Sutra sam slobodna!', turkish: 'Yarın boşum!', english: 'I\'m free tomorrow!' },
      { ...MARKO, serbian: 'Dobro, sutra!', turkish: 'Tamam, yarın!', english: 'Great, tomorrow then!' },
    ],
  },
  // u21: Ses, Dokunuş, Tat (qualities 33-41)
  u21_l5: {
    introTr:
      'Tat sıfatları yemek için çok kullanılır: sladak tatlı, kiseo ekşi, gorak acı, slan tuzlu. "Kiseo" ve "gorak"ta ses değişir: kisela, gorka. "Glasan" gürültülü, "tih" sessiz demektir.',
    introEn:
      'Taste adjectives are used a lot with food: sladak is sweet, kiseo sour, gorak bitter, slan salty. "Kiseo" and "gorak" change their sound: kisela, gorka. "Glasan" means loud and "tih" means quiet.',
    examples: [
      { serbian: 'Torta je slatka.', turkish: 'Pasta tatlı.', english: 'The cake is sweet.' },
      { serbian: 'Limun je kiseo.', turkish: 'Limon ekşi.', english: 'The lemon is sour.' },
      { serbian: 'Hleb je svež.', turkish: 'Ekmek taze.', english: 'The bread is fresh.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Kako je supa?', turkish: 'Çorba nasıl?', english: 'How is the soup?' },
      { ...MARKO, serbian: 'Malo slana. A torta?', turkish: 'Biraz tuzlu. Ya pasta?', english: 'A bit salty. And the cake?' },
      { ...ANA, serbian: 'Torta je slatka i sveža.', turkish: 'Pasta tatlı ve taze.', english: 'The cake is sweet and fresh.' },
      { ...MARKO, serbian: 'Restoran je glasan.', turkish: 'Restoran gürültülü.', english: 'The restaurant is loud.' },
      { ...ANA, serbian: 'Da, idemo na terasu, tamo je tiho.', turkish: 'Evet, terasa geçelim, orası sessiz.', english: 'Yes, let\'s go to the terrace, it\'s quiet there.' },
    ],
  },
  // u21: Aynı, Farklı, Yeni Renkler (qualities 42-50)
  u21_l6: {
    introTr:
      '"Isti" aynı, "drugačiji" farklı demektir. "Svetao" ve "taman" renkleri açık ve koyu yapar: svetloplav, tamnoplav. "Svetao"da eril o, öteki biçimlerde l olur: svetla, svetlo.',
    introEn:
      '"Isti" means the same and "drugačiji" means different. "Svetao" and "taman" make colours light and dark: svetloplav, tamnoplav. In "svetao" the masculine o becomes l in the other forms: svetla, svetlo.',
    examples: [
      { serbian: 'Majica je ista.', turkish: 'Tişört aynı.', english: 'The T-shirt is the same.' },
      { serbian: 'Kuća je žuta.', turkish: 'Ev sarı.', english: 'The house is yellow.' },
      { serbian: 'Nebo je sivo.', turkish: 'Gökyüzü gri.', english: 'The sky is grey.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, jakna je nova?', turkish: 'Marko, mont yeni mi?', english: 'Marko, is that jacket new?' },
      { ...MARKO, serbian: 'Da! Siva je, moderna.', turkish: 'Evet! Gri, modern.', english: 'Yes! It\'s grey and modern.' },
      { ...ANA, serbian: 'Lepa! Ali je mokra.', turkish: 'Güzel! Ama ıslak.', english: 'Nice! But it\'s wet.' },
      { ...MARKO, serbian: 'Da, pada kiša.', turkish: 'Evet, yağmur yağıyor.', english: 'Yes, it\'s raining.' },
    ],
  },
  // u22: Sınıfta (schoolwork 1-9)
  u22_l1: {
    introTr:
      '"Čas" ders saatidir, "lekcija" ise dersin konusudur. Sırp okullarında notlar 1 ile 5 arasındadır ve 5 en iyi nottur. "Razred" hem sınıf (öğrenci grubu) hem de sınıf düzeyi demektir.',
    introEn:
      '"Čas" is a lesson period, while "lekcija" is the topic of a lesson. In Serbian schools marks go from 1 to 5, and 5 is the best. "Razred" means both a class (a group of pupils) and a school year.',
    examples: [
      { serbian: 'Učenik je u učionici.', turkish: 'Öğrenci derslikte.', english: 'The pupil is in the classroom.' },
      { serbian: 'Imam ispit u petak.', turkish: 'Cuma günü sınavım var.', english: 'I have an exam on Friday.' },
      { serbian: 'Ocena je pet.', turkish: 'Not beş.', english: 'The mark is five.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kada je ispit?', turkish: 'Marko, sınav ne zaman?', english: 'Marko, when is the exam?' },
      { ...MARKO, serbian: 'U petak. Imaš zadatak?', turkish: 'Cuma. Ödevin var mı?', english: 'On Friday. Do you have the homework?' },
      { ...ANA, serbian: 'Imam. Lekcija je teška.', turkish: 'Var. Konu zor.', english: 'I do. The lesson is hard.' },
      { ...MARKO, serbian: 'Da, ali čas je zanimljiv.', turkish: 'Evet, ama ders ilginç.', english: 'Yes, but the class is interesting.' },
    ],
  },
  // u22: Soru ve Cevap (schoolwork 10-15 + tekst, strana)
  u22_l2: {
    introTr:
      '"Reč" kelime, "rečenica" cümle, "rečnik" sözlük demektir; üçü de aynı kökten gelir. Sınıfta sık duyacağın cümleler: "Imam pitanje", "Otvorite knjigu na strani deset". "Tekst" okuma parçasıdır.',
    introEn:
      '"Reč" is a word, "rečenica" a sentence and "rečnik" a dictionary; all three share a root. Sentences you will often hear in class: "Imam pitanje", "Otvorite knjigu na strani deset". "Tekst" is a reading text.',
    examples: [
      { serbian: 'Imam pitanje.', turkish: 'Bir sorum var.', english: 'I have a question.' },
      { serbian: 'Rečnik je na stolu.', turkish: 'Sözlük masada.', english: 'The dictionary is on the table.' },
      { serbian: 'Čitam tekst na strani pet.', turkish: 'Beşinci sayfadaki metni okuyorum.', english: 'I\'m reading the text on page five.' },
    ],
    dialogue: [
      { ...TEACHER, serbian: 'Imate pitanje?', turkish: 'Sorunuz var mı?', english: 'Do you have a question?' },
      { ...ANA, serbian: 'Da. Gde je odgovor?', turkish: 'Evet. Cevap nerede?', english: 'Yes. Where is the answer?' },
      { ...TEACHER, serbian: 'Odgovor je u tekstu, na strani deset.', turkish: 'Cevap metinde, onuncu sayfada.', english: 'The answer is in the text, on page ten.' },
      { ...ANA, serbian: 'Hvala! Gramatika je teška.', turkish: 'Teşekkürler! Dilbilgisi zor.', english: 'Thank you! Grammar is hard.' },
      { ...TEACHER, serbian: 'Rečnik pomaže.', turkish: 'Sözlük yardımcı olur.', english: 'The dictionary helps.' },
    ],
  },
  // u22: Kalem Kutusu (schoolwork 16-21 + bojica, kalkulator)
  u22_l3: {
    introTr:
      'Okul çantası Sırpçada "ranac"tır. "Raspust" okul tatilidir: zimski raspust kış tatili, letnji raspust yaz tatilidir. Kalem kutusundaki eşyaların çoğu dişildir: gumica, bojica.',
    introEn:
      'A school backpack is a "ranac" in Serbian. "Raspust" is the school holiday: zimski raspust is the winter break and letnji raspust the summer holiday. Most things in a pencil case are feminine: gumica, bojica.',
    examples: [
      { serbian: 'Gumica je u rancu.', turkish: 'Silgi çantada.', english: 'The rubber is in the backpack.' },
      { serbian: 'Pišem na tabli.', turkish: 'Tahtaya yazıyorum.', english: 'I\'m writing on the board.' },
      { serbian: 'Imaš kalkulator?', turkish: 'Hesap makinen var mı?', english: 'Do you have a calculator?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imaš gumicu?', turkish: 'Ana, silgin var mı?', english: 'Ana, do you have a rubber?' },
      { ...ANA, serbian: 'Imam, u rancu je.', turkish: 'Var, çantada.', english: 'I do, it\'s in my backpack.' },
      { ...MARKO, serbian: 'I papir, molim.', turkish: 'Bir de kâğıt, lütfen.', english: 'And some paper, please.' },
      { ...ANA, serbian: 'Papir je na stolu.', turkish: 'Kâğıt masada.', english: 'The paper is on the table.' },
      { ...MARKO, serbian: 'Hvala! Uskoro je raspust!', turkish: 'Teşekkürler! Yakında tatil!', english: 'Thanks! The holidays are soon!' },
    ],
  },
  // u22: Dersler (schoolwork 22-28 + biologija)
  u22_l4: {
    introTr:
      'Ders adlarının çoğu Türkçeye benzer: matematika, fizika, hemija, biologija. Tek bir ders "predmet"tir; aynı kelime "nesne" demektir. Sevdiğin dersi "Volim istoriju" diye söylersin.',
    introEn:
      'Most school subjects look like their English names: matematika, fizika, hemija, biologija. A single subject is a "predmet"; the same word also means an object. To say which subject you like: "Volim istoriju".',
    examples: [
      { serbian: 'Volim istoriju.', turkish: 'Tarihi severim.', english: 'I like history.' },
      { serbian: 'Matematika je teška.', turkish: 'Matematik zor.', english: 'Maths is hard.' },
      { serbian: 'Imam diplomu.', turkish: 'Diplomam var.', english: 'I have a degree.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Koji predmet voliš?', turkish: 'Hangi dersi seversin?', english: 'Which subject do you like?' },
      { ...MARKO, serbian: 'Volim fiziku i hemiju. A ti?', turkish: 'Fiziği ve kimyayı severim. Ya sen?', english: 'I like physics and chemistry. And you?' },
      { ...ANA, serbian: 'Ja volim biologiju i geografiju.', turkish: 'Ben biyolojiyi ve coğrafyayı severim.', english: 'I like biology and geography.' },
      { ...MARKO, serbian: 'A matematiku?', turkish: 'Ya matematiği?', english: 'And maths?' },
      { ...ANA, serbian: 'Ne, matematika je dosadna!', turkish: 'Hayır, matematik sıkıcı!', english: 'No, maths is boring!' },
    ],
  },
  // u22: Ofiste (schoolwork 29-39)
  u22_l5: {
    introTr:
      'İş hayatı kelimelerinin çoğu Avrupa dillerindeki gibidir: direktor, firma, projekat. "Sastanak" toplantı, "pauza" moladır. Emekli biri için "On je u penziji" denir.',
    introEn:
      'Many office words look like other European languages: direktor, firma, projekat. "Sastanak" is a meeting and "pauza" a break. A retired person "je u penziji".',
    examples: [
      { serbian: 'Imam sastanak u deset.', turkish: 'Saat onda toplantım var.', english: 'I have a meeting at ten.' },
      { serbian: 'Šef je na pauzi.', turkish: 'Şef molada.', english: 'The boss is on a break.' },
      { serbian: 'Deda je u penziji.', turkish: 'Dedem emekli.', english: 'Grandpa is retired.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je šef?', turkish: 'Marko, şef nerede?', english: 'Marko, where is the boss?' },
      { ...MARKO, serbian: 'Na sastanku sa direktorom.', turkish: 'Müdürle toplantıda.', english: 'In a meeting with the director.' },
      { ...ANA, serbian: 'Kada je pauza?', turkish: 'Mola ne zaman?', english: 'When is the break?' },
      { ...MARKO, serbian: 'U podne. Zašto?', turkish: 'Öğlen. Neden?', english: 'At noon. Why?' },
      { ...ANA, serbian: 'Imam pitanje o ugovoru.', turkish: 'Sözleşmeyle ilgili bir sorum var.', english: 'I have a question about the contract.' },
    ],
  },
  // u22: Meslekler (schoolwork 40-50)
  u22_l6: {
    introTr:
      'Meslek söylerken "biti" yeter: "Ja sam inženjer". Çoğu meslekte kadınlar için ayrı bir biçim vardır: konobar → konobarica, sekretar → sekretarica. "Pisac" yazar, "novinar" gazetecidir.',
    introEn:
      'To say your job, "biti" is enough: "Ja sam inženjer". Most jobs have a separate form for women: konobar → konobarica, sekretar → sekretarica. "Pisac" is a writer and "novinar" a journalist.',
    examples: [
      { serbian: 'Ja sam programer.', turkish: 'Ben yazılımcıyım.', english: 'I\'m a programmer.' },
      { serbian: 'Brat je advokat.', turkish: 'Erkek kardeşim avukat.', english: 'My brother is a lawyer.' },
      { serbian: 'Konobarica nosi kafu.', turkish: 'Garson kahve getiriyor.', english: 'The waitress is bringing the coffee.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Šta radi otac?', turkish: 'Baban ne iş yapıyor?', english: 'What does your father do?' },
      { ...MARKO, serbian: 'Otac je pilot, a majka je zubar.', turkish: 'Babam pilot, annem diş hekimi.', english: 'My father is a pilot, and my mother is a dentist.' },
      { ...ANA, serbian: 'A ti?', turkish: 'Ya sen?', english: 'And you?' },
      { ...MARKO, serbian: 'Ja sam programer. A ti?', turkish: 'Ben yazılımcıyım. Ya sen?', english: 'I\'m a programmer. And you?' },
      { ...ANA, serbian: 'Ja sam sekretarica.', turkish: 'Ben sekreterim.', english: 'I\'m a secretary.' },
    ],
  },
  // u23: Hasta Oldum (wellbeing 1-6 + mučnina, upala)
  u23_l1: {
    introTr:
      'Hastalığını anlatmak için "imati" kullanılır: "Imam grip", "Imam kašalj". Ağrıyı "Boli me..." kalıbı anlatır: "Boli me glava". Doktor genelde "Morate da ležite" der.',
    introEn:
      'To describe an illness you use "imati": "Imam grip", "Imam kašalj". Pain uses "Boli me...": "Boli me glava". The doctor will often say "Morate da ležite".',
    examples: [
      { serbian: 'Imam grip i kašalj.', turkish: 'Grip oldum, öksürüyorum.', english: 'I have flu and a cough.' },
      { serbian: 'Boli me glava.', turkish: 'Başım ağrıyor.', english: 'I have a headache.' },
      { serbian: 'Dete ima groznicu.', turkish: 'Çocuğun ateşi var.', english: 'The child has a fever.' },
    ],
    dialogue: [
      { ...DOCTOR, serbian: 'Dobar dan. Kako ste?', turkish: 'İyi günler. Nasılsınız?', english: 'Good afternoon. How are you?' },
      { ...ANA, serbian: 'Loše. Imam kašalj i groznicu.', turkish: 'Kötü. Öksürüğüm ve ateşim var.', english: 'Bad. I have a cough and a fever.' },
      { ...DOCTOR, serbian: 'Imate i mučninu?', turkish: 'Bulantınız da var mı?', english: 'Do you feel sick too?' },
      { ...ANA, serbian: 'Da, malo.', turkish: 'Evet, biraz.', english: 'Yes, a little.' },
      { ...DOCTOR, serbian: 'Imate grip. Morate da ležite.', turkish: 'Grip olmuşsunuz. Yatmanız gerekiyor.', english: 'You have flu. You need to stay in bed.' },
    ],
  },
  // u23: Eczanede ve Doktorda (wellbeing 7-17)
  u23_l2: {
    introTr:
      'Eczanede "tableta" hap, "sirup" şuruptur; küçük bir yara için "flaster" istersin. Doktorun muayenehanesine "ordinacija", randevu saatine "termin" denir. "Pacijent" hastadır.',
    introEn:
      'At the chemist\'s "tableta" is a pill and "sirup" is syrup; for a small cut you ask for a "flaster". A doctor\'s surgery is an "ordinacija" and an appointment slot is a "termin". "Pacijent" means patient.',
    examples: [
      { serbian: 'Pijem tabletu posle jela.', turkish: 'Hapı yemekten sonra içiyorum.', english: 'I take the pill after meals.' },
      { serbian: 'Imam termin u devet.', turkish: 'Saat dokuzda randevum var.', english: 'I have an appointment at nine.' },
      { serbian: 'Imate flaster?', turkish: 'Yara bandınız var mı?', english: 'Do you have a plaster?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan. Imate sirup za kašalj?', turkish: 'İyi günler. Öksürük şurubunuz var mı?', english: 'Good afternoon. Do you have cough syrup?' },
      { ...PHARMACIST, serbian: 'Imamo. Imate i temperaturu?', turkish: 'Var. Ateşiniz de var mı?', english: 'We do. Do you have a temperature too?' },
      { ...ANA, serbian: 'Ne, ali imam ranu na ruci.', turkish: 'Hayır, ama elimde bir yara var.', english: 'No, but I have a cut on my hand.' },
      { ...PHARMACIST, serbian: 'Izvolite flaster i sirup.', turkish: 'Buyurun, yara bandı ve şurup.', english: 'Here is a plaster and the syrup.' },
    ],
  },
  // u23: Neren Ağrıyor? (wellbeing 18-26)
  u23_l3: {
    introTr:
      '"Boli me" kalıbında ağrıyan yer öznedir: "Boli me stomak", "Boli me grlo". Ağrıyan yer çoğulsa fiil de çoğul olur: "Bole me leđa". "Leđa" her zaman çoğuldur.',
    introEn:
      'In "Boli me" the part that hurts is the subject: "Boli me stomak", "Boli me grlo". If it is plural, the verb is plural too: "Bole me leđa". "Leđa" (back) is always plural.',
    examples: [
      { serbian: 'Boli me stomak.', turkish: 'Midem ağrıyor.', english: 'My stomach hurts.' },
      { serbian: 'Boli me grlo.', turkish: 'Boğazım ağrıyor.', english: 'My throat hurts.' },
      { serbian: 'Imam ranu na kolenu.', turkish: 'Dizimde bir yara var.', english: 'I have a cut on my knee.' },
    ],
    dialogue: [
      { ...DOCTOR, serbian: 'Kako ste? Šta boli?', turkish: 'Nasılsınız? Neresi ağrıyor?', english: 'How are you? What hurts?' },
      { ...ANA, serbian: 'Boli me grlo i vrat.', turkish: 'Boğazım ve boynum ağrıyor.', english: 'My throat and neck hurt.' },
      { ...DOCTOR, serbian: 'A stomak?', turkish: 'Ya mideniz?', english: 'And your stomach?' },
      { ...ANA, serbian: 'Stomak ne boli.', turkish: 'Midem ağrımıyor.', english: 'My stomach doesn\'t hurt.' },
    ],
  },
  // u23: Duygular (wellbeing 27-35)
  u23_l4: {
    introTr:
      'Duygu isimlerinin çoğu sıfatlardan türer: tužan → tuga, ljut → ljutnja. "Sreća" hem mutluluk hem şans demektir; "Srećno!" iyi şanslar dilemektir. Sevgi ve aşk için tek kelime vardır: "ljubav".',
    introEn:
      'Many feeling nouns come from adjectives: tužan → tuga, ljut → ljutnja. "Sreća" means both happiness and luck; "Srećno!" means good luck. Love of every kind is one word: "ljubav".',
    examples: [
      { serbian: 'Ljubav je lepa.', turkish: 'Aşk güzeldir.', english: 'Love is beautiful.' },
      { serbian: 'Imam strah od psa.', turkish: 'Köpekten korkuyorum.', english: 'I\'m afraid of the dog.' },
      { serbian: 'Sreća je važna.', turkish: 'Mutluluk önemlidir.', english: 'Happiness matters.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, zašto plačeš?', turkish: 'Ana, neden ağlıyorsun?', english: 'Ana, why are you crying?' },
      { ...ANA, serbian: 'Plačem od radosti!', turkish: 'Sevinçten ağlıyorum!', english: 'I\'m crying with joy!' },
      { ...MARKO, serbian: 'Zašto?', turkish: 'Neden?', english: 'Why?' },
      { ...ANA, serbian: 'Dobila sam posao!', turkish: 'İşi aldım!', english: 'I got the job!' },
      { ...MARKO, serbian: 'Ovo je velika radost i sreća!', turkish: 'Bu büyük bir sevinç ve mutluluk!', english: 'That\'s wonderful, what luck!' },
    ],
  },
  // u23: Endişe, Umut, Huzur (wellbeing 36-42 + tišina)
  u23_l5: {
    introTr:
      '"San" hem uyku hem rüya demektir; yatarken "Lepo sanjaj!" denir. "Briga" endişe demektir, "Nije moja briga" ise beni ilgilendirmez anlamına gelir. Sakinlik için "mir" ve "tišina" kullanılır.',
    introEn:
      '"San" means both sleep and a dream; at bedtime people say "Lepo sanjaj!". "Briga" is worry, and "Nije moja briga" means it\'s not my business. For calm you use "mir" and "tišina".',
    examples: [
      { serbian: 'Imam mnogo stresa na poslu.', turkish: 'İşte çok stresim var.', english: 'I have a lot of stress at work.' },
      { serbian: 'U parku je tišina.', turkish: 'Parkta sessizlik var.', english: 'It\'s quiet in the park.' },
      { serbian: 'Raspoloženje je dobro.', turkish: 'Ruh hâli iyi.', english: 'The mood is good.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kako si?', turkish: 'Marko, nasılsın?', english: 'Marko, how are you?' },
      { ...MARKO, serbian: 'Umoran sam. Imam mnogo stresa.', turkish: 'Yorgunum. Çok stresim var.', english: 'I\'m tired. I have a lot of stress.' },
      { ...ANA, serbian: 'Idemo na planinu? Tamo je tišina.', turkish: 'Dağa gidelim mi? Orası sessiz.', english: 'Shall we go to the mountains? It\'s quiet there.' },
      { ...MARKO, serbian: 'Može!', turkish: 'Olur!', english: 'Sure!' },
    ],
  },
  // u23: Formda Kalmak (wellbeing 43-50)
  u23_l6: {
    introTr:
      '"Teretana" spor salonudur; "Idem u teretanu" spor salonuna gidiyorum demektir. "Visina" boy, "težina" kilodur. "Glavobolja" baş ağrısıdır, "glava" ve "bol" kelimelerinden gelir.',
    introEn:
      '"Teretana" is a gym; "Idem u teretanu" means I\'m going to the gym. "Visina" is height and "težina" is weight. "Glavobolja" is a headache, made from "glava" and "bol".',
    examples: [
      { serbian: 'Idem u teretanu svaki dan.', turkish: 'Her gün spor salonuna gidiyorum.', english: 'I go to the gym every day.' },
      { serbian: 'Pijem vitamin ujutru.', turkish: 'Sabahları vitamin içiyorum.', english: 'I take a vitamin in the morning.' },
      { serbian: 'Imam glavobolju.', turkish: 'Başım ağrıyor.', english: 'I have a headache.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, ideš u teretanu?', turkish: 'Ana, spor salonuna mı gidiyorsun?', english: 'Ana, are you going to the gym?' },
      { ...ANA, serbian: 'Da, i na dijeti sam.', turkish: 'Evet, diyetteyim de.', english: 'Yes, and I\'m on a diet.' },
      { ...MARKO, serbian: 'Zašto?', turkish: 'Neden?', english: 'Why?' },
      { ...ANA, serbian: 'Želim da vežbam više.', turkish: 'Daha çok spor yapmak istiyorum.', english: 'I want to exercise more.' },
      { ...MARKO, serbian: 'I ja! Posle vežbe idemo na masažu?', turkish: 'Ben de! Egzersizden sonra masaja gidelim mi?', english: 'Me too! Shall we get a massage after the workout?' },
    ],
  },
  // u24: Tencere, Tava (kitchen 1-9)
  u24_l1: {
    introTr:
      'Mutfakta "lonac" büyük tencere, "šerpa" kulplu küçük tencere, "tiganj" tavadır. Bir şeyin içinde olduğunu lokatifle söylersin: "u loncu", "u flaši", "u kutiji". "Flaša vode" bir şişe sudur; içerik genitifle gelir.',
    introEn:
      'In the kitchen a "lonac" is a big pot, a "šerpa" a smaller pot with handles and a "tiganj" a frying pan. To say something is inside, use the locative: "u loncu", "u flaši", "u kutiji". "Flaša vode" is a bottle of water; the contents take the genitive.',
    examples: [
      { serbian: 'Supa je u loncu.', turkish: 'Çorba tencerede.', english: 'The soup is in the pot.' },
      { serbian: 'Flaša vode, molim.', turkish: 'Bir şişe su, lütfen.', english: 'A bottle of water, please.' },
      { serbian: 'Šećer je u kutiji.', turkish: 'Şeker kutuda.', english: 'The sugar is in the box.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je tiganj?', turkish: 'Marko, tava nerede?', english: 'Marko, where is the frying pan?' },
      { ...MARKO, serbian: 'Tiganj je u ormaru.', turkish: 'Tava dolapta.', english: 'The pan is in the cupboard.' },
      { ...ANA, serbian: 'A činija?', turkish: 'Ya kase?', english: 'And the bowl?' },
      { ...MARKO, serbian: 'Na stolu, pored flaše.', turkish: 'Masada, şişenin yanında.', english: 'On the table, next to the bottle.' },
      { ...ANA, serbian: 'Hvala! Kuvam supu.', turkish: 'Teşekkürler! Çorba pişiriyorum.', english: 'Thanks! I\'m making soup.' },
    ],
  },
  // u24: Mutfakta (kitchen 10-17)
  u24_l2: {
    introTr:
      '"Rerna" fırındır, "šporet" ise ocaklı fırının tamamıdır. Salata için "ulje i sirće", hamur işi için "brašno i maslac" gerekir. "So i biber" tuz ve karabiberdir.',
    introEn:
      '"Rerna" is the oven, while "šporet" is the whole cooker. Salad needs "ulje i sirće", baking needs "brašno i maslac". "So i biber" is salt and pepper.',
    examples: [
      { serbian: 'Hleb je u rerni.', turkish: 'Ekmek fırında.', english: 'The bread is in the oven.' },
      { serbian: 'Salata sa uljem i sirćetom.', turkish: 'Zeytinyağlı ve sirkeli salata.', english: 'Salad with oil and vinegar.' },
      { serbian: 'Kupujem brašno i maslac.', turkish: 'Un ve tereyağı alıyorum.', english: 'I\'m buying flour and butter.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imamo ulje?', turkish: 'Marko, yağımız var mı?', english: 'Marko, do we have any oil?' },
      { ...MARKO, serbian: 'Imamo. Ulje je pored česme.', turkish: 'Var. Yağ musluğun yanında.', english: 'We do. The oil is next to the tap.' },
      { ...ANA, serbian: 'A so i biber?', turkish: 'Ya tuz ve karabiber?', english: 'And salt and pepper?' },
      { ...MARKO, serbian: 'Na stolu.', turkish: 'Masada.', english: 'On the table.' },
      { ...ANA, serbian: 'Dobro, pravim salatu.', turkish: 'Tamam, salata yapıyorum.', english: 'Good, I\'m making a salad.' },
    ],
  },
  // u24: Kahvaltılıklar (kitchen 18-29)
  u24_l3: {
    introTr:
      'Sırbistan\'da yoğurt kaşıkla değil bardakla içilir. "Kolač" kek ya da tatlı demektir, "torta" ise yaş pastadır. Ekmeğe sürülenler: med, džem, maslac.',
    introEn:
      'In Serbia yoghurt is drunk from a glass rather than eaten with a spoon. "Kolač" means a cake or sweet, while "torta" is a layered gateau. Things you spread on bread: med, džem, maslac.',
    examples: [
      { serbian: 'Ujutru jedem hleb sa medom.', turkish: 'Sabahları ballı ekmek yerim.', english: 'In the morning I eat bread with honey.' },
      { serbian: 'Pijem jogurt.', turkish: 'Yoğurt içiyorum.', english: 'I\'m drinking yoghurt.' },
      { serbian: 'Volim čokoladu i keks.', turkish: 'Çikolatayı ve bisküviyi severim.', english: 'I love chocolate and biscuits.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Šta jedeš?', turkish: 'Ne yiyorsun?', english: 'What are you eating?' },
      { ...ANA, serbian: 'Sendvič sa sirom. A ti?', turkish: 'Peynirli sandviç. Ya sen?', english: 'A cheese sandwich. And you?' },
      { ...MARKO, serbian: 'Picu!', turkish: 'Pizza!', english: 'Pizza!' },
      { ...ANA, serbian: 'Opet? Ja volim kolač i džem.', turkish: 'Yine mi? Ben kek ve reçel severim.', english: 'Again? I like cake and jam.' },
      { ...MARKO, serbian: 'Imamo i čokoladu!', turkish: 'Çikolatamız da var!', english: 'We have chocolate too!' },
    ],
  },
  // u24: Sırp Mutfağı (kitchen 30-37)
  u24_l4: {
    introTr:
      'Sırp mutfağının yıldızları pljeskavica, ajvar, kajmak ve burektir. "Čorba" koyu çorbadır, "supa" ise duru çorba. Burek sabahları yoğurtla yenir.',
    introEn:
      'The stars of Serbian cooking are pljeskavica, ajvar, kajmak and burek. "Čorba" is a thick soup, while "supa" is a clear one. Burek is eaten in the morning with yoghurt.',
    examples: [
      { serbian: 'Burek i jogurt, molim.', turkish: 'Börek ve yoğurt, lütfen.', english: 'Burek and yoghurt, please.' },
      { serbian: 'Pljeskavica sa kajmakom.', turkish: 'Kaymaklı pljeskavica.', english: 'Pljeskavica with kajmak.' },
      { serbian: 'Čorba je topla.', turkish: 'Çorba sıcak.', english: 'The soup is hot.' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Izvolite?', turkish: 'Buyurun?', english: 'What would you like?' },
      { ...MARKO, serbian: 'Pljeskavicu sa kajmakom, molim.', turkish: 'Kaymaklı bir pljeskavica, lütfen.', english: 'A pljeskavica with kajmak, please.' },
      { ...WAITER, serbian: 'I ajvar?', turkish: 'Ajvar da ister misiniz?', english: 'And ajvar?' },
      { ...MARKO, serbian: 'Da, i ajvar. I čorbu.', turkish: 'Evet, ajvar da. Bir de çorba.', english: 'Yes, and ajvar. And a soup.' },
      { ...WAITER, serbian: 'Odmah!', turkish: 'Hemen!', english: 'Right away!' },
    ],
  },
  // u24: Öğünler (kitchen 38-42 + porcija, apetit, zalogaj)
  u24_l5: {
    introTr:
      'Öğün adları fiillerle bağlantılıdır: doručak → doručkovati, ručak → ručati, večera → večerati. Sofraya oturunca "Prijatno!" ya da "Dobar apetit!" denir. Lokantada "porcija" porsiyon demektir.',
    introEn:
      'Meal names go with verbs: doručak → doručkovati, ručak → ručati, večera → večerati. When you sit down to eat you say "Prijatno!" or "Dobar apetit!". In a restaurant "porcija" means a portion.',
    examples: [
      { serbian: 'Ručak je u dva.', turkish: 'Öğle yemeği saat ikide.', english: 'Lunch is at two.' },
      { serbian: 'Dobar apetit!', turkish: 'Afiyet olsun!', english: 'Bon appétit!' },
      { serbian: 'Samo jedan zalogaj!', turkish: 'Sadece bir lokma!', english: 'Just one bite!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Šta je za večeru?', turkish: 'Akşam yemeğinde ne var?', english: 'What\'s for dinner?' },
      { ...MARKO, serbian: 'Pasulj. Velika porcija!', turkish: 'Kuru fasulye. Büyük porsiyon!', english: 'Beans. A big portion!' },
      { ...ANA, serbian: 'Dobro! Imam veliki apetit.', turkish: 'Güzel! İştahım yerinde.', english: 'Good! I\'m really hungry.' },
      { ...MARKO, serbian: 'Prijatno!', turkish: 'Afiyet olsun!', english: 'Enjoy!' },
    ],
  },
  // u24: İçecekler ve Tatlılar (kitchen 43-50)
  u24_l6: {
    introTr:
      '"Hrana" genel olarak yiyecektir, "jelo" ise bir tabak yemek. "Piće" içecek demektir; garson "Šta pijete?" diye sorar. Rakija meyveden yapılan sert bir içkidir ve misafire ikram edilir.',
    introEn:
      '"Hrana" is food in general, while "jelo" is a dish. "Piće" means a drink; the waiter asks "Šta pijete?". Rakija is a strong fruit brandy offered to guests.',
    examples: [
      { serbian: 'Pivo, molim.', turkish: 'Bira, lütfen.', english: 'A beer, please.' },
      { serbian: 'Volim sladoled.', turkish: 'Dondurmayı severim.', english: 'I love ice cream.' },
      { serbian: 'Hrana je ovde dobra.', turkish: 'Burada yemekler güzel.', english: 'The food is good here.' },
    ],
    dialogue: [
      { ...WAITER, serbian: 'Šta pijete?', turkish: 'Ne içersiniz?', english: 'What would you like to drink?' },
      { ...ANA, serbian: 'Limunadu, molim. A Marko pivo.', turkish: 'Limonata, lütfen. Marko da bira.', english: 'A lemonade, please. And a beer for Marko.' },
      { ...WAITER, serbian: 'A jelo?', turkish: 'Ya yemek?', english: 'And to eat?' },
      { ...ANA, serbian: 'Posle, hvala.', turkish: 'Sonra, teşekkürler.', english: 'Later, thanks.' },
    ],
  },
  // u25: Giysiler (clothing 1-10)
  u25_l1: {
    introTr:
      'Giymek için "nositi", giyinmek için "oblačiti se" kullanılır: "Nosim kaput", "Oblačim se". Eldiven ve çorap çift olduğu için çoğu zaman çoğuldur: rukavice, čarape. "Odelo" takım elbisedir.',
    introEn:
      'To wear is "nositi" and to get dressed is "oblačiti se": "Nosim kaput", "Oblačim se". Gloves and socks come in pairs, so they are usually plural: rukavice, čarape. "Odelo" is a suit.',
    examples: [
      { serbian: 'Nosim košulju i kravatu.', turkish: 'Gömlek ve kravat giyiyorum.', english: 'I\'m wearing a shirt and a tie.' },
      { serbian: 'Kaput je topao.', turkish: 'Palto sıcak tutuyor.', english: 'The coat is warm.' },
      { serbian: 'Suknja je kratka.', turkish: 'Etek kısa.', english: 'The skirt is short.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Izvolite, šta tražite?', turkish: 'Buyurun, ne arıyorsunuz?', english: 'Hello, what are you looking for?' },
      { ...ANA, serbian: 'Tražim džemper.', turkish: 'Kazak arıyorum.', english: 'I\'m looking for a jumper.' },
      { ...SELLER, serbian: 'Imamo plav i crven.', turkish: 'Mavi ve kırmızı var.', english: 'We have blue and red.' },
      { ...ANA, serbian: 'Plav, molim. I šal.', turkish: 'Mavi, lütfen. Bir de atkı.', english: 'Blue, please. And a scarf.' },
    ],
  },
  // u25: Takılar ve Çantalar (clothing 11-18)
  u25_l2: {
    introTr:
      'Takıların çoğu dişildir: ogrlica kolye, minđuša küpedir. "Tašna" el çantası, "kofer" bavuldur. Bir şeyin cepte olduğunu "u džepu" diye söylersin.',
    introEn:
      'Most jewellery words are feminine: ogrlica is a necklace and minđuša an earring. "Tašna" is a handbag and "kofer" a suitcase. To say something is in a pocket: "u džepu".',
    examples: [
      { serbian: 'Ključ je u džepu.', turkish: 'Anahtar cepte.', english: 'The key is in the pocket.' },
      { serbian: 'Kofer je težak.', turkish: 'Bavul ağır.', english: 'The suitcase is heavy.' },
      { serbian: 'Ana ima lep prsten.', turkish: 'Ana\'nın güzel bir yüzüğü var.', english: 'Ana has a beautiful ring.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je pasoš?', turkish: 'Ana, pasaport nerede?', english: 'Ana, where is the passport?' },
      { ...ANA, serbian: 'U tašni.', turkish: 'Çantada.', english: 'In my handbag.' },
      { ...MARKO, serbian: 'A ključ?', turkish: 'Ya anahtar?', english: 'And the key?' },
      { ...ANA, serbian: 'Ključ je u džepu, u mantilu.', turkish: 'Anahtar pardösünün cebinde.', english: 'The key is in the pocket of my raincoat.' },
    ],
  },
  // u25: Kumaş ve Ayakkabı (clothing 19-28)
  u25_l3: {
    introTr:
      'Kumaşı söylerken "od" + genitif kullanılır: od pamuka, od vune, od svile. "Patike" spor ayakkabıdır ve çoğunlukla çoğul kullanılır. "Rukav" giysinin koludur.',
    introEn:
      'For the material you use "od" + genitive: od pamuka, od vune, od svile. "Patike" are trainers and are usually plural. "Rukav" is the sleeve of a garment.',
    examples: [
      { serbian: 'Džemper je od vune.', turkish: 'Kazak yünden.', english: 'The jumper is made of wool.' },
      { serbian: 'Bluza je od svile.', turkish: 'Bluz ipekten.', english: 'The blouse is made of silk.' },
      { serbian: 'Rukav je dug.', turkish: 'Kolu uzun.', english: 'The sleeve is long.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Bluza je od pamuka?', turkish: 'Bluz pamuklu mu?', english: 'Is the blouse cotton?' },
      { ...SELLER, serbian: 'Da, od pamuka.', turkish: 'Evet, pamuklu.', english: 'Yes, cotton.' },
      { ...ANA, serbian: 'A šešir?', turkish: 'Ya şapka?', english: 'And the hat?' },
      { ...SELLER, serbian: 'Šešir je od vune.', turkish: 'Şapka yünden.', english: 'The hat is made of wool.' },
      { ...ANA, serbian: 'Dobro, kupujem bluzu.', turkish: 'Tamam, bluzu alıyorum.', english: 'Good, I\'ll take the blouse.' },
    ],
  },
  // u25: Para ve Kasa (clothing 29-35 + cenovnik)
  u25_l4: {
    introTr:
      'Mağazada denemek için "kabina"ya girersin. Para üstü "kusur"dur; satıcı "Izvolite kusur" der. Bozuk paraya "kovanica", kâğıt paraya "novčanica" denir.',
    introEn:
      'In a shop you try things on in the "kabina". Change is "kusur"; the cashier says "Izvolite kusur". A coin is a "kovanica" and a banknote a "novčanica".',
    examples: [
      { serbian: 'Gde je kabina?', turkish: 'Deneme kabini nerede?', english: 'Where is the fitting room?' },
      { serbian: 'Izvolite kusur.', turkish: 'Para üstünüz, buyurun.', english: 'Here is your change.' },
      { serbian: 'Bankomat je pored banke.', turkish: 'Bankamatik bankanın yanında.', english: 'The cash machine is next to the bank.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Koliko košta jakna u izlogu?', turkish: 'Vitrindeki mont ne kadar?', english: 'How much is the jacket in the window?' },
      { ...SELLER, serbian: 'Cenovnik je tamo, kod kase.', turkish: 'Fiyat listesi orada, kasanın yanında.', english: 'The price list is over there, by the till.' },
      { ...ANA, serbian: 'Dobro. Plaćam gotovinom.', turkish: 'Tamam. Nakit ödüyorum.', english: 'OK. I\'m paying cash.' },
      { ...SELLER, serbian: 'Hvala. Izvolite kusur.', turkish: 'Teşekkürler. Para üstünüz.', english: 'Thank you. Here is your change.' },
    ],
  },
  // u25: Mağazada (clothing 36-43)
  u25_l5: {
    introTr:
      '"Rasprodaja" sezon sonu indirimidir; vitrinlerde büyük harflerle görürsün. "Idem u kupovinu" alışverişe gidiyorum demektir. Süpermarkette ürünleri "korpa"ya koyarsın.',
    introEn:
      '"Rasprodaja" is the end-of-season sale; you see it in big letters in shop windows. "Idem u kupovinu" means I\'m going shopping. In the supermarket you put things in a "korpa".',
    examples: [
      { serbian: 'Idem u kupovinu.', turkish: 'Alışverişe gidiyorum.', english: 'I\'m going shopping.' },
      { serbian: 'U butiku je rasprodaja.', turkish: 'Butikte indirim var.', english: 'There is a sale at the boutique.' },
      { serbian: 'Korpa je puna.', turkish: 'Sepet dolu.', english: 'The basket is full.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ideš u supermarket?', turkish: 'Marko, süpermarkete mi gidiyorsun?', english: 'Marko, are you going to the supermarket?' },
      { ...MARKO, serbian: 'Da. Šta kupujem?', turkish: 'Evet. Ne alayım?', english: 'Yes. What should I buy?' },
      { ...ANA, serbian: 'Mleko i hleb. Danas je i rasprodaja!', turkish: 'Süt ve ekmek. Bugün indirim de var!', english: 'Milk and bread. There\'s a sale today too!' },
      { ...MARKO, serbian: 'Dobro, idem.', turkish: 'Tamam, gidiyorum.', english: 'OK, I\'m off.' },
    ],
  },
  // u25: Sipariş ve Moda (clothing 44-50 + model)
  u25_l6: {
    introTr:
      'Ayakkabı numarası sorulurken "Koji broj nosite?" denir. İnternet alışverişinde "narudžbina" sipariş, "dostava" teslimattır. "Stil" ve "moda" Türkçedeki gibidir.',
    introEn:
      'To ask your shoe size, people say "Koji broj nosite?". When shopping online "narudžbina" is the order and "dostava" the delivery. "Stil" and "moda" are the same as in English.',
    examples: [
      { serbian: 'Koji broj nosite?', turkish: 'Kaç numara giyiyorsunuz?', english: 'What size do you take?' },
      { serbian: 'Dostava je sutra.', turkish: 'Teslimat yarın.', english: 'Delivery is tomorrow.' },
      { serbian: 'Model je nov.', turkish: 'Model yeni.', english: 'The model is new.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Koji broj nosite?', turkish: 'Kaç numara giyiyorsunuz?', english: 'What size do you take?' },
      { ...ANA, serbian: 'Trideset osam.', turkish: 'Otuz sekiz.', english: 'Thirty-eight.' },
      { ...SELLER, serbian: 'Imamo nov model, crn.', turkish: 'Yeni bir modelimiz var, siyah.', english: 'We have a new model, in black.' },
      { ...ANA, serbian: 'Kvalitet je dobar?', turkish: 'Kalitesi iyi mi?', english: 'Is the quality good?' },
      { ...SELLER, serbian: 'Da, dobar.', turkish: 'Evet, iyi.', english: 'Yes, it\'s good.' },
    ],
  },
  // u26: Cihazlar (technology 1-7 + monitor)
  u26_l1: {
    introTr:
      'Teknoloji kelimelerinin çoğu uluslararasıdır: laptop, tablet, monitor. Şarj aleti "punjač"tır, "puniti" (doldurmak) fiilinden gelir. Pil bittiğinde "Baterija je prazna" dersin.',
    introEn:
      'Most technology words are international: laptop, tablet, monitor. A charger is a "punjač", from "puniti" (to fill). When the battery is flat you say "Baterija je prazna".',
    examples: [
      { serbian: 'Baterija je prazna.', turkish: 'Pil bitti.', english: 'The battery is flat.' },
      { serbian: 'Gde je punjač?', turkish: 'Şarj aleti nerede?', english: 'Where is the charger?' },
      { serbian: 'Radim na laptopu.', turkish: 'Dizüstü bilgisayarda çalışıyorum.', english: 'I work on a laptop.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imaš punjač?', turkish: 'Ana, şarj aletin var mı?', english: 'Ana, do you have a charger?' },
      { ...ANA, serbian: 'Imam. Baterija je prazna?', turkish: 'Var. Pilin mi bitti?', english: 'I do. Is your battery flat?' },
      { ...MARKO, serbian: 'Da, i kabl ne radi.', turkish: 'Evet, kablo da çalışmıyor.', english: 'Yes, and the cable doesn\'t work.' },
      { ...ANA, serbian: 'Punjač je u tašni.', turkish: 'Şarj aleti çantamda.', english: 'The charger is in my bag.' },
    ],
  },
  // u26: İnternette (technology 8-15)
  u26_l2: {
    introTr:
      '"Šifra" parola demektir; kafede internet şifresini "Imate šifru?" diye sorarsın. "Poruka" mesajdır: "Poslao sam poruku". E-posta Sırpçada okunduğu gibi "imejl" yazılır.',
    introEn:
      '"Šifra" means a password; in a café you ask "Imate šifru?". "Poruka" is a message: "Poslao sam poruku". Email is spelled as it sounds in Serbian: "imejl".',
    examples: [
      { serbian: 'Imate šifru?', turkish: 'Şifreniz var mı?', english: 'Do you have the password?' },
      { serbian: 'Poslao sam poruku.', turkish: 'Mesaj gönderdim.', english: 'I sent a message.' },
      { serbian: 'Imaš internet?', turkish: 'İnternetin var mı?', english: 'Do you have internet?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, imate internet?', turkish: 'Affedersiniz, internetiniz var mı?', english: 'Excuse me, do you have internet?' },
      { ...WAITER, serbian: 'Imamo. Mreža je Kafić.', turkish: 'Var. Ağın adı Kafić.', english: 'We do. The network is called Kafić.' },
      { ...ANA, serbian: 'A šifru?', turkish: 'Peki şifre?', english: 'And the password?' },
      { ...WAITER, serbian: 'Šifra je na računu.', turkish: 'Şifre fişte yazıyor.', english: 'The password is on the receipt.' },
    ],
  },
  // u26: Ses ve Görüntü (technology 16-21 + mikrofon, kanal)
  u26_l3: {
    introTr:
      '"Poziv" telefon aramasıdır; görüntülü arama "video poziv"dur. "Štampač" yazıcıdır, "štampati" (basmak) fiilinden gelir. Televizyonda bir program "kanal"da yayınlanır.',
    introEn:
      '"Poziv" is a phone call; a video call is a "video poziv". "Štampač" is a printer, from "štampati" (to print). On TV a programme is on a "kanal".',
    examples: [
      { serbian: 'Kamera i mikrofon ne rade.', turkish: 'Kamera ve mikrofon çalışmıyor.', english: 'The camera and the microphone aren\'t working.' },
      { serbian: 'Film je na kanalu pet.', turkish: 'Film beşinci kanalda.', english: 'The film is on channel five.' },
      { serbian: 'Štampač je u kancelariji.', turkish: 'Yazıcı ofiste.', english: 'The printer is in the office.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kamera ne radi!', turkish: 'Marko, kamera çalışmıyor!', english: 'Marko, the camera isn\'t working!' },
      { ...MARKO, serbian: 'A mikrofon?', turkish: 'Ya mikrofon?', english: 'And the microphone?' },
      { ...ANA, serbian: 'Mikrofon radi.', turkish: 'Mikrofon çalışıyor.', english: 'The microphone works.' },
      { ...MARKO, serbian: 'Dobro, zovem opet.', turkish: 'Tamam, tekrar arıyorum.', english: 'OK, I\'ll call again.' },
    ],
  },
  // u26: Elektrik ve Aletler (technology 22-29)
  u26_l4: {
    introTr:
      '"Struja" elektriktir; elektrik kesilince "Nema struje" denir. "Mašina za veš" çamaşır makinesi, "mašina za sudove" bulaşık makinesidir. "Usisivač" elektrikli süpürgedir.',
    introEn:
      '"Struja" is electricity; when there is a power cut people say "Nema struje". "Mašina za veš" is a washing machine and "mašina za sudove" a dishwasher. "Usisivač" is a vacuum cleaner.',
    examples: [
      { serbian: 'Nema struje!', turkish: 'Elektrik yok!', english: 'There\'s no power!' },
      { serbian: 'Sijalica ne radi.', turkish: 'Ampul yanmıyor.', english: 'The light bulb isn\'t working.' },
      { serbian: 'Pegla je u ormaru.', turkish: 'Ütü dolapta.', english: 'The iron is in the cupboard.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, fen ne radi!', turkish: 'Marko, saç kurutma makinesi çalışmıyor!', english: 'Marko, the hairdryer isn\'t working!' },
      { ...MARKO, serbian: 'Možda utičnica ne radi.', turkish: 'Belki priz çalışmıyordur.', english: 'Maybe the socket isn\'t working.' },
      { ...ANA, serbian: 'I sijalica ne radi!', turkish: 'Ampul de yanmıyor!', english: 'The light isn\'t working either!' },
      { ...MARKO, serbian: 'Onda nema struje.', turkish: 'O zaman elektrik yok.', english: 'Then there\'s a power cut.' },
    ],
  },
  // u26: Evin Bölümleri (technology 30-38)
  u26_l5: {
    introTr:
      '"Podrum" bodrum, "tavan" çatı arasıdır; eski eşyalar genelde orada durur. "Fioka" çekmecedir ve lokatifte "u fioci" olur. Araba "garaža"da durur.',
    introEn:
      '"Podrum" is the cellar and "tavan" the attic; old things usually live there. "Fioka" is a drawer, and in the locative it is "u fioci". The car is kept in the "garaža".',
    examples: [
      { serbian: 'Auto je u garaži.', turkish: 'Araba garajda.', english: 'The car is in the garage.' },
      { serbian: 'Ključ je u fioci.', turkish: 'Anahtar çekmecede.', english: 'The key is in the drawer.' },
      { serbian: 'Sedim u fotelji.', turkish: 'Koltukta oturuyorum.', english: 'I\'m sitting in the armchair.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je bicikl?', turkish: 'Ana, bisiklet nerede?', english: 'Ana, where is the bike?' },
      { ...ANA, serbian: 'U podrumu.', turkish: 'Bodrumda.', english: 'In the cellar.' },
      { ...MARKO, serbian: 'A kofer?', turkish: 'Ya bavul?', english: 'And the suitcase?' },
      { ...ANA, serbian: 'Kofer je na tavanu.', turkish: 'Bavul çatı arasında.', english: 'The suitcase is in the attic.' },
    ],
  },
  // u26: Ev İşleri (technology 39-50)
  u26_l6: {
    introTr:
      '"Smeće" çöp, "kanta" çöp kovasıdır; çöpü atmak "baciti smeće" diye söylenir. Kışın "grejanje", yazın "klima" açılır. Tamir için "alat" gerekir: čekić, ekser.',
    introEn:
      '"Smeće" is rubbish and "kanta" the bin; taking out the rubbish is "baciti smeće". In winter the "grejanje" is on, in summer the "klima". For repairs you need "alat": čekić, ekser.',
    examples: [
      { serbian: 'Zvono ne radi.', turkish: 'Zil çalışmıyor.', english: 'The doorbell doesn\'t work.' },
      { serbian: 'Smeće je u kanti.', turkish: 'Çöp kovada.', english: 'The rubbish is in the bin.' },
      { serbian: 'Klima je nova.', turkish: 'Klima yeni.', english: 'The air conditioner is new.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, nema signala.', turkish: 'Marko, sinyal yok.', english: 'Marko, there\'s no signal.' },
      { ...MARKO, serbian: 'Na balkonu ima signal.', turkish: 'Balkonda sinyal var.', english: 'There\'s a signal on the balcony.' },
      { ...ANA, serbian: 'Hvala. A gde je čekić?', turkish: 'Teşekkürler. Peki çekiç nerede?', english: 'Thanks. And where is the hammer?' },
      { ...MARKO, serbian: 'U kofi, sa alatom.', turkish: 'Kovada, aletlerle birlikte.', english: 'In the bucket, with the tools.' },
    ],
  },
  // u27: Havalimanında (journeys 1-6 + terminal, stjuardesa)
  u27_l1: {
    introTr:
      'Havalimanında "let" uçuş, "kapija" biniş kapısıdır. Bagaja "prtljag" denir; "ručni prtljag" el bagajıdır. Yolculuğa çıkan birine "Srećan put!" denir.',
    introEn:
      'At the airport "let" is the flight and "kapija" the gate. Luggage is "prtljag"; "ručni prtljag" is hand luggage. You wish a traveller "Srećan put!".',
    examples: [
      { serbian: 'Let je u deset.', turkish: 'Uçuş saat onda.', english: 'The flight is at ten.' },
      { serbian: 'Srećan put!', turkish: 'İyi yolculuklar!', english: 'Have a good trip!' },
      { serbian: 'Gde je terminal dva?', turkish: 'İkinci terminal nerede?', english: 'Where is terminal two?' },
    ],
    dialogue: [
      { ...AIRLINE_AGENT, serbian: 'Dobar dan. Pasoš, molim. Imate prtljag?', turkish: 'İyi günler. Pasaport, lütfen. Bagajınız var mı?', english: 'Good afternoon. Passport, please. Do you have luggage?' },
      { ...ANA, serbian: 'Da, kofer. Gde je kapija?', turkish: 'Evet, bir bavul. Kapı nerede?', english: 'Yes, a suitcase. Where is the gate?' },
      { ...AIRLINE_AGENT, serbian: 'Kapija pet, levo. Srećan put!', turkish: 'Beş numaralı kapı, solda. İyi yolculuklar!', english: 'Gate five, on the left. Have a good trip!' },
      { ...ANA, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
    ],
  },
  // u27: Konaklama (journeys 7-14)
  u27_l2: {
    introTr:
      '"Smeštaj" konaklamadır: otel, hostel ya da kamp. Döviz bürosuna "menjačnica" denir; kelime "menjati" (değiştirmek) fiilinden gelir. Tatilden dostlara "razglednica" gönderilir.',
    introEn:
      '"Smeštaj" is accommodation: a hotel, a hostel or a campsite. A bureau de change is a "menjačnica", from "menjati" (to change). From a holiday you send friends a "razglednica".',
    examples: [
      { serbian: 'Spavamo u šatoru.', turkish: 'Çadırda uyuyoruz.', english: 'We are sleeping in a tent.' },
      { serbian: 'Recepcija je otvorena.', turkish: 'Resepsiyon açık.', english: 'Reception is open.' },
      { serbian: 'Kupujem suvenir.', turkish: 'Hediyelik eşya alıyorum.', english: 'I\'m buying a souvenir.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan. Imate sobu?', turkish: 'İyi günler. Boş odanız var mı?', english: 'Good afternoon. Do you have a room?' },
      { ...RECEPTIONIST, serbian: 'Imamo. Za koliko dana?', turkish: 'Var. Kaç gün için?', english: 'We do. For how many days?' },
      { ...ANA, serbian: 'Tri dana. Gde je menjačnica?', turkish: 'Üç gün. Döviz bürosu nerede?', english: 'Three days. Where is the bureau de change?' },
      { ...RECEPTIONIST, serbian: 'Pored recepcije.', turkish: 'Resepsiyonun yanında.', english: 'Next to reception.' },
    ],
  },
  // u27: Yolda (journeys 15-22)
  u27_l3: {
    introTr:
      '"Polazak" kalkış, "dolazak" varıştır; istasyon tabelalarında ikisini yan yana görürsün. "Kašnjenje" gecikmedir. Arabayla yolda "pumpa" benzin istasyonudur.',
    introEn:
      '"Polazak" is departure and "dolazak" arrival; you see them side by side on station boards. "Kašnjenje" is a delay. On the road a "pumpa" is a petrol station.',
    examples: [
      { serbian: 'Voz je na peronu tri.', turkish: 'Tren üçüncü peronda.', english: 'The train is at platform three.' },
      { serbian: 'Imamo kašnjenje.', turkish: 'Gecikmemiz var.', english: 'We have a delay.' },
      { serbian: 'Idemo na pumpu.', turkish: 'Benzin istasyonuna gidiyoruz.', english: 'We are going to the petrol station.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imamo benzin?', turkish: 'Ana, benzinimiz var mı?', english: 'Ana, do we have petrol?' },
      { ...ANA, serbian: 'Malo. Pumpa je na autoputu.', turkish: 'Biraz. Benzin istasyonu otoyolda.', english: 'A little. There\'s a petrol station on the motorway.' },
      { ...MARKO, serbian: 'Dobro. I guma je prazna.', turkish: 'Tamam. Lastik de inik.', english: 'OK. And a tyre is flat.' },
      { ...ANA, serbian: 'Onda idemo na pumpu odmah!', turkish: 'O zaman hemen benzin istasyonuna gidelim!', english: 'Then let\'s go to the petrol station right away!' },
    ],
  },
  // u27: Araçlar ve Yönler (journeys 23-33)
  u27_l4: {
    introTr:
      'Yönler: sever kuzey, jug güney, istok doğu, zapad batıdır. Bir yerin nerede olduğunu "na severu", "na jugu" diye söylersin. "Pravac" yöndür: "u pravcu Beograda" Belgrad yönünde demektir.',
    introEn:
      'The directions are sever (north), jug (south), istok (east) and zapad (west). To say where a place is you use "na severu", "na jugu". "Pravac" is a direction: "u pravcu Beograda" means towards Belgrade.',
    examples: [
      { serbian: 'Beograd je na severu Srbije.', turkish: 'Belgrad Sırbistan\'ın kuzeyinde.', english: 'Belgrade is in the north of Serbia.' },
      { serbian: 'Kamion je u tunelu.', turkish: 'Kamyon tünelde.', english: 'The lorry is in the tunnel.' },
      { serbian: 'Brod je u luci.', turkish: 'Gemi limanda.', english: 'The ship is in the harbour.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, idemo na jug?', turkish: 'Marko, güneye mi gidiyoruz?', english: 'Marko, are we going south?' },
      { ...MARKO, serbian: 'Ne, na zapad. Tamo je more.', turkish: 'Hayır, batıya. Deniz orada.', english: 'No, west. The sea is there.' },
      { ...ANA, serbian: 'Motorom?', turkish: 'Motosikletle mi?', english: 'By motorbike?' },
      { ...MARKO, serbian: 'Ne, autom. Motor je mali.', turkish: 'Hayır, arabayla. Motosiklet küçük.', english: 'No, by car. The motorbike is small.' },
    ],
  },
  // u27: Doğada (journeys 34-42)
  u27_l5: {
    introTr:
      'Dağ yürüyüşünde "staza" patika, "vrh" zirvedir. "Pećina" mağara, "vodopad" şelaledir; Sırbistan\'da ikisinden de çok vardır. Denizde "talas" dalga demektir.',
    introEn:
      'On a mountain walk "staza" is the trail and "vrh" the summit. "Pećina" is a cave and "vodopad" a waterfall; Serbia has plenty of both. At sea "talas" means a wave.',
    examples: [
      { serbian: 'Idemo stazom do vrha.', turkish: 'Patikadan zirveye çıkıyoruz.', english: 'We take the trail to the top.' },
      { serbian: 'U dolini je potok.', turkish: 'Vadide bir dere var.', english: 'There is a stream in the valley.' },
      { serbian: 'Pećina je hladna.', turkish: 'Mağara soğuk.', english: 'The cave is cold.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je vodopad?', turkish: 'Ana, şelale nerede?', english: 'Ana, where is the waterfall?' },
      { ...ANA, serbian: 'Na kraju staze, u dolini.', turkish: 'Patikanın sonunda, vadide.', english: 'At the end of the trail, in the valley.' },
      { ...MARKO, serbian: 'A pećina?', turkish: 'Ya mağara?', english: 'And the cave?' },
      { ...ANA, serbian: 'Pećina je pored vodopada.', turkish: 'Mağara şelalenin yanında.', english: 'The cave is next to the waterfall.' },
    ],
  },
  // u27: Manzara (journeys 43-50)
  u27_l6: {
    introTr:
      '"Lišće" yaprakların toplu adıdır; tek yaprak "list"tir. "Pogled" hem bakış hem manzaradır: "Lep pogled!". Sıcakta "u senci" yani gölgede oturulur.',
    introEn:
      '"Lišće" is the collective word for leaves; a single leaf is a "list". "Pogled" means both a look and a view: "Lep pogled!". When it\'s hot you sit "u senci", in the shade.',
    examples: [
      { serbian: 'Lep pogled!', turkish: 'Güzel manzara!', english: 'What a view!' },
      { serbian: 'Sedimo u senci.', turkish: 'Gölgede oturuyoruz.', english: 'We are sitting in the shade.' },
      { serbian: 'Volim prirodu.', turkish: 'Doğayı severim.', english: 'I love nature.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Lep pogled, Marko!', turkish: 'Güzel manzara, Marko!', english: 'What a view, Marko!' },
      { ...MARKO, serbian: 'Da! Priroda je ovde lepa.', turkish: 'Evet! Burada doğa çok güzel.', english: 'Yes! Nature is beautiful here.' },
      { ...ANA, serbian: 'Sedimo u senci?', turkish: 'Gölgede oturalım mı?', english: 'Shall we sit in the shade?' },
      { ...MARKO, serbian: 'Može, ispod grane.', turkish: 'Olur, dalın altında.', english: 'Sure, under the branch.' },
    ],
  },
  // u37: Sobe (furniture 1-7 + potkrovlje)
  u37_l1: {
    introTr:
      'Oda adlarının çoğu iki kelimedir: dnevna soba oturma odası, spavaća soba yatak odasıdır. Kat "sprat", zemin kat "prizemlje"dir. Çatı katına "potkrovlje" denir.',
    introEn:
      'Many room names are two words: dnevna soba is the living room and spavaća soba the bedroom. A floor is a "sprat" and the ground floor is "prizemlje". A loft flat is a "potkrovlje".',
    examples: [
      { serbian: 'Kuhinja je u prizemlju.', turkish: 'Mutfak zemin katta.', english: 'The kitchen is on the ground floor.' },
      { serbian: 'Ručamo u trpezariji.', turkish: 'Yemek odasında öğle yemeği yiyoruz.', english: 'We have lunch in the dining room.' },
      { serbian: 'Spavaća soba je u potkrovlju.', turkish: 'Yatak odası çatı katında.', english: 'The bedroom is in the loft.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Ovo je dnevna soba.', turkish: 'Burası oturma odası.', english: 'This is the living room.' },
      { ...MARKO, serbian: 'Lepo! A spavaća soba?', turkish: 'Güzel! Ya yatak odası?', english: 'Nice! And the bedroom?' },
      { ...ANA, serbian: 'Na spratu, u potkrovlju.', turkish: 'Üst katta, çatı katında.', english: 'Upstairs, in the loft.' },
      { ...MARKO, serbian: 'A trpezarija?', turkish: 'Ya yemek odası?', english: 'And the dining room?' },
      { ...ANA, serbian: 'Pored kuhinje, u prizemlju.', turkish: 'Mutfağın yanında, zemin katta.', english: 'Next to the kitchen, on the ground floor.' },
    ],
  },
  // u37: Nameštaj (furniture 8-14 + garderober)
  u37_l2: {
    introTr:
      '"Nameštaj" mobilyanın toplu adıdır ve tekil kullanılır. Kanepeler kişi sayısına göre adlanır: dvosed iki kişilik, trosed üç kişiliktir. "-ić" eki küçültür: sto → stočić, ormar → ormarić.',
    introEn:
      '"Nameštaj" is the collective word for furniture and is singular. Sofas are named by size: a dvosed seats two and a trosed seats three. The ending "-ić" makes things small: sto → stočić, ormar → ormarić.',
    examples: [
      { serbian: 'Kupujemo nov nameštaj.', turkish: 'Yeni mobilya alıyoruz.', english: 'We are buying new furniture.' },
      { serbian: 'Televizor je na regalu.', turkish: 'Televizyon duvar ünitesinde.', english: 'The TV is on the wall unit.' },
      { serbian: 'Knjiga je na stočiću.', turkish: 'Kitap sehpanın üstünde.', english: 'The book is on the coffee table.' },
    ],
    dialogue: [
      { ...SELLER, serbian: 'Izvolite, šta tražite?', turkish: 'Buyurun, ne arıyorsunuz?', english: 'Hello, what are you looking for?' },
      { ...ANA, serbian: 'Tražim trosed i stočić.', turkish: 'Üçlü koltuk ve sehpa arıyorum.', english: 'I\'m looking for a three-seater and a coffee table.' },
      { ...SELLER, serbian: 'Trosed imamo, stočić ne.', turkish: 'Üçlü koltuk var, sehpa yok.', english: 'We have a three-seater, but no coffee table.' },
      { ...ANA, serbian: 'A garderober?', turkish: 'Ya gardırop?', english: 'And a wardrobe?' },
      { ...SELLER, serbian: 'Garderober je tamo, pored komode.', turkish: 'Gardırop orada, şifonyerin yanında.', english: 'The wardrobe is over there, next to the chest of drawers.' },
    ],
  },
  // u37: Kamin i Radijator (furniture 15-21 + utikač)
  u37_l3: {
    introTr:
      '"Čiviluk" giriş holündeki askılıktır; misafir montunu oraya asar. Işığı "prekidač" ile açıp kapatırsın. Kışın odayı "radijator" ya da "kamin" ısıtır.',
    introEn:
      'A "čiviluk" is the coat stand in the hall, where guests hang their coats. You switch the light on and off with the "prekidač". In winter the room is heated by a "radijator" or a "kamin".',
    examples: [
      { serbian: 'Jakna je na čiviluku.', turkish: 'Mont askılıkta.', english: 'The jacket is on the coat stand.' },
      { serbian: 'Gde je prekidač?', turkish: 'Elektrik düğmesi nerede?', english: 'Where is the light switch?' },
      { serbian: 'Pored kamina je toplo.', turkish: 'Şöminenin yanı sıcak.', english: 'It\'s warm by the fireplace.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Hladno je!', turkish: 'Hava soğuk!', english: 'It\'s cold!' },
      { ...ANA, serbian: 'Radijator ne radi.', turkish: 'Kalorifer çalışmıyor.', english: 'The radiator isn\'t working.' },
      { ...MARKO, serbian: 'A kamin?', turkish: 'Ya şömine?', english: 'And the fireplace?' },
      { ...ANA, serbian: 'Kamin radi. Sedimo pored kamina.', turkish: 'Şömine yanıyor. Şöminenin yanında oturalım.', english: 'The fireplace works. Let\'s sit by it.' },
    ],
  },
  // u37: Pod i Plafon (furniture 22-28 + pločica)
  u37_l4: {
    introTr:
      '"Pod" odanın zemini, "plafon" ise odanın tavanıdır; çatı arası "tavan"dır. Kapıyı "kvaka" ile açar, "brava" ile kilitlersin. Binadaki merdivene "stepenice" denir ve çoğuldur.',
    introEn:
      '"Pod" is the floor and "plafon" the ceiling of a room; the attic is the "tavan". You open a door with the "kvaka" and lock it with the "brava". The stairs in a building are "stepenice", always plural.',
    examples: [
      { serbian: 'Parket je nov.', turkish: 'Parke yeni.', english: 'The parquet is new.' },
      { serbian: 'Pločica je bela.', turkish: 'Fayans beyaz.', english: 'The tile is white.' },
      { serbian: 'Brava ne radi.', turkish: 'Kilit çalışmıyor.', english: 'The lock doesn\'t work.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan! Brava ne radi.', turkish: 'İyi günler! Kilit çalışmıyor.', english: 'Hello! The lock doesn\'t work.' },
      { ...HANDYMAN, serbian: 'A kvaka?', turkish: 'Ya kapı kolu?', english: 'And the handle?' },
      { ...ANA, serbian: 'Kvaka je dobra, samo brava.', turkish: 'Kol sağlam, sadece kilit.', english: 'The handle is fine, just the lock.' },
      { ...HANDYMAN, serbian: 'Dobro, gledam.', turkish: 'Tamam, bakıyorum.', english: 'OK, let me have a look.' },
    ],
  },
  // u37: Ram i Biljka (furniture 29-35 + ukras)
  u37_l5: {
    introTr:
      'Evi süsleyen eşyalar: "ram" çerçeve, "vaza" vazo, "saksija" saksıdır. "Svetlo" ışıktır; "Upali svetlo" ışığı aç demektir. Kapının önündeki paspasa "otirač" denir.',
    introEn:
      'Things that decorate a home: "ram" is a frame, "vaza" a vase and "saksija" a flowerpot. "Svetlo" is the light; "Upali svetlo" means turn the light on. The mat in front of the door is the "otirač".',
    examples: [
      { serbian: 'Cveće je u vazi.', turkish: 'Çiçekler vazoda.', english: 'The flowers are in the vase.' },
      { serbian: 'Biljka je u saksiji.', turkish: 'Bitki saksıda.', english: 'The plant is in the pot.' },
      { serbian: 'Slika je u ramu.', turkish: 'Resim çerçevede.', english: 'The picture is in a frame.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je vaza?', turkish: 'Marko, vazo nerede?', english: 'Marko, where is the vase?' },
      { ...MARKO, serbian: 'Na stolu. Zašto?', turkish: 'Masada. Neden?', english: 'On the table. Why?' },
      { ...ANA, serbian: 'Imam cveće od bake.', turkish: 'Büyükannemden çiçek getirdim.', english: 'I have flowers from Grandma.' },
      { ...MARKO, serbian: 'Lepo! I biljka je lepa.', turkish: 'Ne güzel! Bitki de güzel.', english: 'Lovely! And the plant is nice too.' },
    ],
  },
  // u37: Jorgan i Posteljina (furniture 36-41 + navlaka, uzglavlje)
  u37_l6: {
    introTr:
      'Nevresim takımına "posteljina" denir: čaršav çarşaf, jastučnica yastık kılıfıdır. "Jorgan" yorgandır ve Türkçeden geçmiştir. Yatağın başlığına "uzglavlje" denir.',
    introEn:
      'Bed linen is "posteljina": čaršav is a sheet and jastučnica a pillowcase. "Jorgan" is a quilt, a word borrowed from Turkish. The headboard of a bed is the "uzglavlje".',
    examples: [
      { serbian: 'Čaršav je beo.', turkish: 'Çarşaf beyaz.', english: 'The sheet is white.' },
      { serbian: 'Jorgan je topao.', turkish: 'Yorgan sıcak tutuyor.', english: 'The quilt is warm.' },
      { serbian: 'Dušek je mek.', turkish: 'Şilte yumuşak.', english: 'The mattress is soft.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Gde je nova posteljina?', turkish: 'Yeni nevresim takımı nerede?', english: 'Where is the new bed linen?' },
      { ...MARKO, serbian: 'U ormaru. Čaršav i jastučnica.', turkish: 'Dolapta. Çarşaf ve yastık kılıfı.', english: 'In the wardrobe. A sheet and a pillowcase.' },
      { ...ANA, serbian: 'A jorgan?', turkish: 'Ya yorgan?', english: 'And the quilt?' },
      { ...MARKO, serbian: 'Jorgan je na krevetu.', turkish: 'Yorgan yatağın üstünde.', english: 'The quilt is on the bed.' },
    ],
  },
  // u37: Igračke (furniture 42-45 + slagalica, autić, klackalica, tobogan)
  u37_l7: {
    introTr:
      'Çocuk dünyasının kelimeleri: "igračka" oyuncak, "lutka" oyuncak bebektir. "-ić" eki küçültür: auto → autić oyuncak araba. Parkta "tobogan" kaydırak, "klackalica" tahterevallidir.',
    introEn:
      'Words from a child\'s world: "igračka" is a toy and "lutka" a doll. The ending "-ić" makes things small: auto → autić, a toy car. In the park "tobogan" is the slide and "klackalica" the seesaw.',
    examples: [
      { serbian: 'Lutka je nova.', turkish: 'Oyuncak bebek yeni.', english: 'The doll is new.' },
      { serbian: 'Dete je na toboganu.', turkish: 'Çocuk kaydırakta.', english: 'The child is on the slide.' },
      { serbian: 'Gde je lopta?', turkish: 'Top nerede?', english: 'Where is the ball?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Gde je dete?', turkish: 'Çocuk nerede?', english: 'Where is the child?' },
      { ...MARKO, serbian: 'U parku, na klackalici.', turkish: 'Parkta, tahterevallide.', english: 'In the park, on the seesaw.' },
      { ...ANA, serbian: 'A lopta?', turkish: 'Ya top?', english: 'And the ball?' },
      { ...MARKO, serbian: 'Lopta je kod tobogana.', turkish: 'Top kaydırağın yanında.', english: 'The ball is by the slide.' },
    ],
  },
  // u37: Kirija (furniture 46-50 + depozit, oglas, cimer)
  u37_l8: {
    introTr:
      'Kirada oturan kişiye "stanar", ev sahibine "stanodavac" denir. Aylık kiraya "kirija", ilk ödenen güvenceye "depozit" denir. Evi paylaştığın kişi "cimer"dir.',
    introEn:
      'A tenant is a "stanar" and a landlord a "stanodavac". The monthly rent is "kirija", and the money paid upfront as security is the "depozit". Someone you share a flat with is your "cimer".',
    examples: [
      { serbian: 'Stanar plaća kiriju.', turkish: 'Kiracı kirayı ödüyor.', english: 'The tenant pays the rent.' },
      { serbian: 'Našao sam stan preko oglasa.', turkish: 'Evi bir ilan sayesinde buldum.', english: 'I found the flat through an advert.' },
      { serbian: 'Cimer je student.', turkish: 'Ev arkadaşım öğrenci.', english: 'My flatmate is a student.' },
    ],
    dialogue: [
      { ...LANDLORD, serbian: 'Dobar dan! Vi ste za stan?', turkish: 'İyi günler! Daire için mi geldiniz?', english: 'Good afternoon! Are you here about the flat?' },
      { ...ANA, serbian: 'Da, videla sam oglas.', turkish: 'Evet, ilanı gördüm.', english: 'Yes, I saw the advert.' },
      { ...LANDLORD, serbian: 'Kirija je trista, i depozit.', turkish: 'Kira üç yüz, bir de depozito.', english: 'The rent is three hundred, plus a deposit.' },
      { ...ANA, serbian: 'Dobro. Komšiluk je miran?', turkish: 'Tamam. Mahalle sakin mi?', english: 'OK. Is the neighbourhood quiet?' },
      { ...LANDLORD, serbian: 'Da, miran je.', turkish: 'Evet, sakin.', english: 'Yes, it\'s quiet.' },
    ],
  },
  // u38: Veš (household 1-7 + omekšivač)
  u38_l1: {
    introTr:
      '"Veš" çamaşırdır; "prati veš" çamaşır yıkamaktır. Makineye "prašak" ve "omekšivač" konur. "Pranje" ve "peglanje" fiillerden türeyen isimlerdir: prati → pranje, peglati → peglanje.',
    introEn:
      '"Veš" is laundry; "prati veš" means to do the washing. Into the machine go "prašak" (powder) and "omekšivač" (softener). "Pranje" and "peglanje" are nouns made from verbs: prati → pranje, peglati → peglanje.',
    examples: [
      { serbian: 'Perem veš u subotu.', turkish: 'Cumartesi çamaşır yıkarım.', english: 'I do the washing on Saturday.' },
      { serbian: 'Na majici je mrlja.', turkish: 'Tişörtte leke var.', english: 'There is a stain on the T-shirt.' },
      { serbian: 'Veš je u sušilici.', turkish: 'Çamaşırlar kurutma makinesinde.', english: 'The washing is in the dryer.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je prašak?', turkish: 'Ana, deterjan nerede?', english: 'Ana, where is the washing powder?' },
      { ...ANA, serbian: 'Pored veš-mašine.', turkish: 'Çamaşır makinesinin yanında.', english: 'Next to the washing machine.' },
      { ...MARKO, serbian: 'I omekšivač?', turkish: 'Yumuşatıcı da mı?', english: 'And the softener?' },
      { ...ANA, serbian: 'Da, isto tamo.', turkish: 'Evet, o da orada.', english: 'Yes, it\'s there too.' },
    ],
  },
  // u38: Ringla i Zamrzivač (household 8-14 + blender)
  u38_l2: {
    introTr:
      'Mutfak aletlerinin çoğu uluslararası adlar taşır: toster, mikser, blender. Ocağın gözüne "ringla" denir. Dondurucu "zamrzivač"tır, "zamrznuti" (dondurmak) fiilinden gelir.',
    introEn:
      'Most kitchen appliances have international names: toster, mikser, blender. A hob ring is a "ringla". The freezer is the "zamrzivač", from "zamrznuti" (to freeze).',
    examples: [
      { serbian: 'Meso je u zamrzivaču.', turkish: 'Et dondurucuda.', english: 'The meat is in the freezer.' },
      { serbian: 'Čajnik je na ringli.', turkish: 'Çaydanlık ocağın üstünde.', english: 'The kettle is on the hob.' },
      { serbian: 'Pravim sok u blenderu.', turkish: 'Blenderde meyve suyu yapıyorum.', english: 'I make juice in the blender.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imamo toster?', turkish: 'Marko, ekmek kızartma makinemiz var mı?', english: 'Marko, do we have a toaster?' },
      { ...MARKO, serbian: 'Ne, ali imamo blender.', turkish: 'Hayır, ama blenderimiz var.', english: 'No, but we have a blender.' },
      { ...ANA, serbian: 'Dobro, pravim sok.', turkish: 'Tamam, meyve suyu yapıyorum.', english: 'OK, I\'ll make juice.' },
      { ...MARKO, serbian: 'I čaj? Čajnik je na ringli.', turkish: 'Çay da mı? Çaydanlık ocakta.', english: 'And tea? The kettle is on the hob.' },
    ],
  },
  // u38: Bojler i Drva (household 15-21 + gorivo)
  u38_l3: {
    introTr:
      'Sırbistan\'da çoğu evde sıcak suyu "bojler" ısıtır. Köyde soba "drva" (odun) ya da "ugalj" (kömür) ile yanar. Ateşi "šibica" ya da "upaljač" ile yakarsın.',
    introEn:
      'In most Serbian homes hot water comes from a "bojler" (water heater). In villages the stove burns "drva" (firewood) or "ugalj" (coal). You light a fire with a "šibica" or an "upaljač".',
    examples: [
      { serbian: 'Bojler je u kupatilu.', turkish: 'Termosifon banyoda.', english: 'The water heater is in the bathroom.' },
      { serbian: 'Deda nosi drva.', turkish: 'Dedem odun taşıyor.', english: 'Grandpa is carrying firewood.' },
      { serbian: 'Imaš upaljač?', turkish: 'Çakmağın var mı?', english: 'Do you have a lighter?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Deda, hladno je!', turkish: 'Dede, hava soğuk!', english: 'Grandpa, it\'s cold!' },
      { ...GRANDPA, serbian: 'Imamo drva. Gde je šibica?', turkish: 'Odunumuz var. Kibrit nerede?', english: 'We have firewood. Where are the matches?' },
      { ...ANA, serbian: 'Šibica je pored kamina.', turkish: 'Kibrit şöminenin yanında.', english: 'The matches are by the fireplace.' },
      { ...GRANDPA, serbian: 'Dobro, pravim vatru.', turkish: 'Tamam, ateş yakıyorum.', english: 'Good, I\'ll make a fire.' },
    ],
  },
  // u38: Krpa i Sunđer (household 22-28 + pajalica)
  u38_l4: {
    introTr:
      'Temizlikte "krpa" bez, "sunđer" süngerdir. "Prašina" tozdur; "brisati prašinu" toz almaktır. "Sredstvo za čišćenje" temizlik malzemesidir.',
    introEn:
      'For cleaning, "krpa" is a cloth and "sunđer" a sponge. "Prašina" is dust; "brisati prašinu" means to dust. "Sredstvo za čišćenje" is a cleaning product.',
    examples: [
      { serbian: 'Pajalica je za prašinu.', turkish: 'Toz alıcı toz içindir.', english: 'A feather duster is for dust.' },
      { serbian: 'Sunđer je u sudoperi.', turkish: 'Sünger evyede.', english: 'The sponge is in the sink.' },
      { serbian: 'Đubre je u kanti.', turkish: 'Çöp kovada.', english: 'The rubbish is in the bin.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je krpa?', turkish: 'Marko, bez nerede?', english: 'Marko, where is the cloth?' },
      { ...MARKO, serbian: 'U lavoru.', turkish: 'Leğende.', english: 'In the basin.' },
      { ...ANA, serbian: 'A deterdžent?', turkish: 'Ya deterjan?', english: 'And the detergent?' },
      { ...MARKO, serbian: 'Pored sunđera.', turkish: 'Süngerin yanında.', english: 'Next to the sponge.' },
    ],
  },
  // u38: Igla i Makaze (household 29-34 + šraf, lepak)
  u38_l5: {
    introTr:
      '"Igla i konac" iğne ve iplik demektir. "Makaze" ve "merdevine" her zaman çoğuldur: "Gde su makaze?". Tamirde "šrafciger" tornavida, "šraf" vidadır.',
    introEn:
      '"Igla i konac" means needle and thread. "Makaze" (scissors) and "merdevine" (ladder) are always plural: "Gde su makaze?". For repairs "šrafciger" is a screwdriver and "šraf" a screw.',
    examples: [
      { serbian: 'Gde su makaze?', turkish: 'Makas nerede?', english: 'Where are the scissors?' },
      { serbian: 'Imaš iglu i konac?', turkish: 'İğne ipliğin var mı?', english: 'Do you have a needle and thread?' },
      { serbian: 'Imam šraf i šrafciger.', turkish: 'Vidam ve tornavidam var.', english: 'I have a screw and a screwdriver.' },
    ],
    dialogue: [
      { ...HANDYMAN, serbian: 'Dobar dan! Šta ne radi?', turkish: 'İyi günler! Ne çalışmıyor?', english: 'Good afternoon! What\'s not working?' },
      { ...ANA, serbian: 'Odvod u kupatilu.', turkish: 'Banyodaki gider.', english: 'The drain in the bathroom.' },
      { ...HANDYMAN, serbian: 'Dobro. Imate merdevine?', turkish: 'Tamam. El merdiveniniz var mı?', english: 'OK. Do you have a ladder?' },
      { ...ANA, serbian: 'Imamo, na tavanu.', turkish: 'Var, çatı arasında.', english: 'We do, in the attic.' },
    ],
  },
  // u38: Posuđe (household 35-40 + kutlača, pribor)
  u38_l6: {
    introTr:
      '"Posuđe" tabak çanağın toplu adıdır; "prati posuđe" bulaşık yıkamaktır. Tencerenin kapağı "poklopac"tır. Hamur açmak için "oklagija" (oklava) gerekir.',
    introEn:
      '"Posuđe" is the collective word for dishes; "prati posuđe" means to do the washing-up. A pot lid is a "poklopac". To roll out dough you need an "oklagija" (rolling pin).',
    examples: [
      { serbian: 'Perem posuđe posle ručka.', turkish: 'Öğle yemeğinden sonra bulaşık yıkarım.', english: 'I do the washing-up after lunch.' },
      { serbian: 'Poklopac je na loncu.', turkish: 'Kapak tencerenin üstünde.', english: 'The lid is on the pot.' },
      { serbian: 'Pribor za jelo je u fioci.', turkish: 'Çatal bıçak takımı çekmecede.', english: 'The cutlery is in the drawer.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta kuvaš?', turkish: 'Ana, ne pişiriyorsun?', english: 'Ana, what are you cooking?' },
      { ...ANA, serbian: 'Supu. Gde je kutlača?', turkish: 'Çorba. Kepçe nerede?', english: 'Soup. Where is the ladle?' },
      { ...MARKO, serbian: 'U fioci, sa priborom.', turkish: 'Çekmecede, çatal bıçakla birlikte.', english: 'In the drawer, with the cutlery.' },
      { ...ANA, serbian: 'Hvala. A poklopac?', turkish: 'Teşekkürler. Ya kapak?', english: 'Thanks. And the lid?' },
      { ...MARKO, serbian: 'Na stolu.', turkish: 'Masada.', english: 'On the table.' },
    ],
  },
  // u38: Red i Nered (household 41-50)
  u38_l7: {
    introTr:
      '"Red" düzen, "nered" dağınıklıktır; "U sobi je nered" oda dağınık demektir. Bir şey bozulunca "kvar" olur ve "majstor" çağırırsın. Misafiri ağırlayan kişi "domaćin" ya da "domaćica"dır.',
    introEn:
      '"Red" means order and "nered" mess; "U sobi je nered" means the room is a mess. When something breaks down there is a "kvar" and you call a "majstor". The person hosting guests is the "domaćin" or "domaćica".',
    examples: [
      { serbian: 'U sobi je nered.', turkish: 'Oda dağınık.', english: 'The room is a mess.' },
      { serbian: 'Imamo kvar na bojleru.', turkish: 'Termosifonda arıza var.', english: 'The water heater has broken down.' },
      { serbian: 'Domaćica nosi kafu.', turkish: 'Ev sahibesi kahve getiriyor.', english: 'The hostess is bringing coffee.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, sutra imamo gosta!', turkish: 'Marko, yarın misafirimiz var!', english: 'Marko, we have a guest tomorrow!' },
      { ...MARKO, serbian: 'A u stanu je nered!', turkish: 'Ama ev dağınık!', english: 'But the flat is a mess!' },
      { ...ANA, serbian: 'Da. Danas je spremanje!', turkish: 'Evet. Bugün temizlik var!', english: 'Yes. Today we tidy up!' },
      { ...MARKO, serbian: 'I bojler ima kvar. Zovem majstora.', turkish: 'Termosifon da bozuk. Ustayı arıyorum.', english: 'And the water heater is broken. I\'ll call a repairman.' },
    ],
  },
  // u39: Praznici (life 1-8)
  u39_l1: {
    introTr:
      'Sırp Ortodoks Noeli "Božić" 7 Ocak\'ta kutlanır. "Slava" her ailenin koruyucu azizinin günüdür ve en önemli aile bayramıdır. "Venčanje" nikâh töreni, "svadba" ise düğün eğlencesidir.',
    introEn:
      'Serbian Orthodox Christmas, "Božić", is celebrated on 7 January. "Slava" is the day of each family\'s patron saint and the most important family feast. "Venčanje" is the wedding ceremony and "svadba" the wedding party.',
    examples: [
      { serbian: 'Srećan Božić!', turkish: 'Mutlu Noeller!', english: 'Merry Christmas!' },
      { serbian: 'Svadba je u subotu.', turkish: 'Düğün cumartesi.', english: 'The wedding is on Saturday.' },
      { serbian: 'Slava je veliki praznik.', turkish: 'Slava büyük bir bayram.', english: 'Slava is a big feast.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si za Božić?', turkish: 'Ana, Noel\'de nerede olacaksın?', english: 'Ana, where are you for Christmas?' },
      { ...ANA, serbian: 'Kod bake, na selu.', turkish: 'Büyükannemde, köyde.', english: 'At Grandma\'s, in the village.' },
      { ...MARKO, serbian: 'A slava?', turkish: 'Ya slava?', english: 'And the slava?' },
      { ...ANA, serbian: 'Slava je isto kod bake.', turkish: 'Slava da büyükannemde.', english: 'The slava is at Grandma\'s too.' },
    ],
  },
  // u39: Tradicija (life 9-13 + kolo, nošnja, zdravica)
  u39_l2: {
    introTr:
      '"Kolo" el ele tutuşup halka hâlinde oynanan halk dansıdır. Bayramlarda bazıları "narodna nošnja", yani yöresel kıyafet giyer. Sofrada ev sahibi "zdravica" ile kadeh kaldırır.',
    introEn:
      '"Kolo" is a folk dance where people hold hands in a circle. On holidays some people wear "narodna nošnja", folk costume. At the table the host raises a glass with a "zdravica".',
    examples: [
      { serbian: 'Na svadbi igramo kolo.', turkish: 'Düğünde kolo oynuyoruz.', english: 'We dance the kolo at the wedding.' },
      { serbian: 'Zdravica je duga.', turkish: 'Kadeh kaldırma konuşması uzun.', english: 'The toast is long.' },
      { serbian: 'Ovo je star običaj.', turkish: 'Bu eski bir âdet.', english: 'This is an old custom.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta je kolo?', turkish: 'Ana, kolo ne?', english: 'Ana, what is kolo?' },
      { ...ANA, serbian: 'Kolo je ples. Tradicija!', turkish: 'Kolo bir dans. Gelenek!', english: 'Kolo is a dance. A tradition!' },
      { ...MARKO, serbian: 'A nošnja?', turkish: 'Ya nošnja?', english: 'And nošnja?' },
      { ...ANA, serbian: 'Nošnja je stara odeća, za kolo.', turkish: 'Nošnja eski bir kıyafet, kolo için.', english: 'Nošnja is old-style clothing, for the kolo.' },
    ],
  },
  // u39: Detinjstvo i Mladost (life 14-20 + odrastanje)
  u39_l3: {
    introTr:
      'Hayatın dönemleri: "detinjstvo" çocukluk, "mladost" gençlik, "starost" yaşlılıktır. "-ost" ile biten isimler dişildir: mladost, starost, budućnost. "Sećanje" anı, hatıra demektir.',
    introEn:
      'The stages of life: "detinjstvo" is childhood, "mladost" youth and "starost" old age. Nouns ending in "-ost" are feminine: mladost, starost, budućnost. "Sećanje" means a memory.',
    examples: [
      { serbian: 'Detinjstvo je bilo lepo.', turkish: 'Çocukluk güzeldi.', english: 'Childhood was lovely.' },
      { serbian: 'Život je lep.', turkish: 'Hayat güzel.', english: 'Life is beautiful.' },
      { serbian: 'Imam lepo sećanje.', turkish: 'Güzel bir anım var.', english: 'I have a lovely memory.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Deda, kakvo je bilo detinjstvo?', turkish: 'Dede, çocukluğun nasıldı?', english: 'Grandpa, what was your childhood like?' },
      { ...GRANDPA, serbian: 'Lepo! Odrastanje na selu je lepo.', turkish: 'Güzel! Köyde büyümek güzeldir.', english: 'Lovely! Growing up in the village is lovely.' },
      { ...ANA, serbian: 'A mladost?', turkish: 'Ya gençliğin?', english: 'And your youth?' },
      { ...GRANDPA, serbian: 'I mladost. Imam mnogo sećanja.', turkish: 'Gençliğim de. Bir sürü anım var.', english: 'That too. I have lots of memories.' },
    ],
  },
  // u39: Momak i Devojka (life 21-27 + verenik)
  u39_l4: {
    introTr:
      '"Devojka" hem genç kız hem kız arkadaştır, "momak" da erkek arkadaştır. Evli çiftler için "suprug" ve "supruga" resmîdir; günlük dilde "muž" ve "žena" denir. Nişanlı erkeğe "verenik" denir.',
    introEn:
      '"Devojka" means both a young woman and a girlfriend, and "momak" a boyfriend. For married couples "suprug" and "supruga" are formal; in everyday speech people say "muž" and "žena". A fiancé is a "verenik".',
    examples: [
      { serbian: 'Ana ima momka.', turkish: 'Ana\'nın erkek arkadaşı var.', english: 'Ana has a boyfriend.' },
      { serbian: 'Brak je važan.', turkish: 'Evlilik önemlidir.', english: 'Marriage is important.' },
      { serbian: 'Marko je verenik.', turkish: 'Marko nişanlı.', english: 'Marko is engaged.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, ko je mladić?', turkish: 'Ana, o genç adam kim?', english: 'Ana, who is the young man?' },
      { ...ANA, serbian: 'Verenik od sestre!', turkish: 'Kız kardeşimin nişanlısı!', english: 'My sister\'s fiancé!' },
      { ...MARKO, serbian: 'Venčanje je uskoro?', turkish: 'Düğün yakında mı?', english: 'Is the wedding soon?' },
      { ...ANA, serbian: 'Da, u leto.', turkish: 'Evet, yazın.', english: 'Yes, in the summer.' },
    ],
  },
  // u39: Rodbina (life 28-33 + snaja, zet)
  u39_l5: {
    introTr:
      'Sırpçada akrabalık adları ayrıntılıdır: "ujak" annenin erkek kardeşi (dayı), "stric" babanın erkek kardeşidir (amca). "Tetka" hem teyze hem hala olabilir. Kızın kocası "zet", oğlun karısı "snaja"dır.',
    introEn:
      'Serbian kinship words are detailed: "ujak" is your mother\'s brother and "stric" your father\'s brother. "Tetka" can be an aunt on either side. A daughter\'s husband is a "zet" and a son\'s wife a "snaja".',
    examples: [
      { serbian: 'Ujak živi na selu.', turkish: 'Dayım köyde yaşıyor.', english: 'My uncle lives in the village.' },
      { serbian: 'Baka ima unuka i unuku.', turkish: 'Büyükannemin bir erkek ve bir kız torunu var.', english: 'Grandma has a grandson and a granddaughter.' },
      { serbian: 'Zet je inženjer.', turkish: 'Damat mühendis.', english: 'The son-in-law is an engineer.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ko je on?', turkish: 'Marko, o kim?', english: 'Marko, who is he?' },
      { ...MARKO, serbian: 'On je stric, brat od oca.', turkish: 'O amcam, babamın kardeşi.', english: 'He\'s my uncle, my father\'s brother.' },
      { ...ANA, serbian: 'A ona?', turkish: 'Ya o (kadın)?', english: 'And her?' },
      { ...MARKO, serbian: 'Ona je snaja.', turkish: 'O gelinimiz.', english: 'She\'s my sister-in-law.' },
    ],
  },
  // u39: Odluka (life 34-40 + namera)
  u39_l6: {
    introTr:
      'Karar vermek "doneti odluku" diye söylenir. "Cilj" hedef, "razlog" sebeptir: "Koji je razlog?". "Šansa" ve "prilika" fırsat demektir; "prilika" daha yaygındır.',
    introEn:
      'To make a decision is "doneti odluku". "Cilj" is a goal and "razlog" a reason: "Koji je razlog?". "Šansa" and "prilika" both mean a chance; "prilika" is more common.',
    examples: [
      { serbian: 'Imam plan za vikend.', turkish: 'Hafta sonu için bir planım var.', english: 'I have a plan for the weekend.' },
      { serbian: 'Cilj je da učim svaki dan.', turkish: 'Hedefim her gün çalışmak.', english: 'The goal is to study every day.' },
      { serbian: 'Doneo sam odluku.', turkish: 'Bir karar verdim.', english: 'I\'ve made a decision.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta je plan?', turkish: 'Ana, plan ne?', english: 'Ana, what\'s the plan?' },
      { ...ANA, serbian: 'Imam nameru da učim srpski.', turkish: 'Sırpça öğrenmeye niyetliyim.', english: 'I intend to learn Serbian.' },
      { ...MARKO, serbian: 'Zašto? Koji je razlog?', turkish: 'Neden? Sebebi ne?', english: 'Why? What\'s the reason?' },
      { ...ANA, serbian: 'Posao u Beogradu. Ovo je velika prilika!', turkish: 'Belgrad\'da bir iş. Bu büyük bir fırsat!', english: 'A job in Belgrade. This is a big chance!' },
    ],
  },
  // u39: Uspeh i Greška (life 41-50)
  u39_l7: {
    introTr:
      '"Problem" ve "rešenje" (sorun ve çözüm) çoğu zaman birlikte geçer. "Greška" hatadır; "Nema problema!" ise sorun değil demektir. "Početak" başlangıçtır: "na početku".',
    introEn:
      '"Problem" and "rešenje" (solution) often go together. "Greška" is a mistake, and "Nema problema!" means no problem. "Početak" is the beginning: "na početku".',
    examples: [
      { serbian: 'Nema problema!', turkish: 'Sorun değil!', english: 'No problem!' },
      { serbian: 'Imam rešenje.', turkish: 'Bir çözümüm var.', english: 'I have a solution.' },
      { serbian: 'Ovo je dobar početak.', turkish: 'Bu iyi bir başlangıç.', english: 'This is a good start.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imam problem.', turkish: 'Marko, bir sorunum var.', english: 'Marko, I have a problem.' },
      { ...MARKO, serbian: 'Koji problem?', turkish: 'Ne sorunu?', english: 'What problem?' },
      { ...ANA, serbian: 'Greška u tekstu.', turkish: 'Metinde bir hata.', english: 'A mistake in the text.' },
      { ...MARKO, serbian: 'Lako, imam rešenje.', turkish: 'Kolay, çözümüm var.', english: 'Easy, I have a solution.' },
    ],
  },
  // u40: Gde? (whereandhow 1-6 + okolo, tu)
  u40_l1: {
    introTr:
      'Bu zarflar yer bildirir: gore yukarıda, dole aşağıda, unutra içeride, napolju dışarıdadır. "Blizu" yakın, "daleko" uzaktır. "Tu" burada demektir ve "ovde"ye yakındır.',
    introEn:
      'These adverbs tell you where: gore is up, dole down, unutra inside and napolju outside. "Blizu" means near and "daleko" far. "Tu" means here, close to "ovde".',
    examples: [
      { serbian: 'Ana je napolju.', turkish: 'Ana dışarıda.', english: 'Ana is outside.' },
      { serbian: 'Pošta je blizu.', turkish: 'Postane yakın.', english: 'The post office is near.' },
      { serbian: 'Ključ je tu, na stolu.', turkish: 'Anahtar burada, masanın üstünde.', english: 'The key is here, on the table.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si? Unutra?', turkish: 'Ana, neredesin? İçeride mi?', english: 'Ana, where are you? Inside?' },
      { ...ANA, serbian: 'Ne, napolju, u dvorištu.', turkish: 'Hayır, dışarıda, avludayım.', english: 'No, outside, in the yard.' },
      { ...MARKO, serbian: 'A deda?', turkish: 'Ya dede?', english: 'And Grandpa?' },
      { ...ANA, serbian: 'Deda je gore, u sobi.', turkish: 'Dede yukarıda, odasında.', english: 'Grandpa is upstairs, in his room.' },
    ],
  },
  // u40: Kuda? (whereandhow 7-15)
  u40_l2: {
    introTr:
      '"Gde?" bulunulan yeri, "Kuda?" gidilen yönü sorar: "Kod kuće sam" evdeyim, "Idem kući" eve gidiyorum demektir. "Odavde" buradan, "odande" oradan demektir. "Ovamo" buraya doğrudur.',
    introEn:
      '"Gde?" asks where something is, "Kuda?" where it is going: "Kod kuće sam" is I\'m at home, "Idem kući" I\'m going home. "Odavde" means from here and "odande" from there. "Ovamo" means over here, towards the speaker.',
    examples: [
      { serbian: 'Idem kući.', turkish: 'Eve gidiyorum.', english: 'I\'m going home.' },
      { serbian: 'Ja sam kod kuće.', turkish: 'Evdeyim.', english: 'I\'m at home.' },
      { serbian: 'Odavde je centar blizu.', turkish: 'Merkez buraya yakın.', english: 'The centre is near here.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si?', turkish: 'Marko, neredesin?', english: 'Marko, where are you?' },
      { ...MARKO, serbian: 'Kod kuće. A ti?', turkish: 'Evde. Ya sen?', english: 'At home. And you?' },
      { ...ANA, serbian: 'Idem kući, odavde je blizu.', turkish: 'Eve gidiyorum, buradan yakın.', english: 'I\'m going home, it\'s close from here.' },
      { ...MARKO, serbian: 'Dobro, vidimo se!', turkish: 'Tamam, görüşürüz!', english: 'OK, see you!' },
    ],
  },
  // u40: Svuda i Nigde (whereandhow 16-21 + bilo gde, nikako)
  u40_l3: {
    introTr:
      '"Svuda" her yerde, "negde" bir yerde, "nigde" hiçbir yerde demektir. Sırpçada olumsuz kelimeyle fiil de olumsuz olur: "Ne vidim ključ nigde". "Bilo gde" herhangi bir yerde demektir.',
    introEn:
      '"Svuda" means everywhere, "negde" somewhere and "nigde" nowhere. In Serbian a negative word goes with a negative verb: "Ne vidim ključ nigde". "Bilo gde" means anywhere.',
    examples: [
      { serbian: 'Ne vidim ključ nigde.', turkish: 'Anahtarı hiçbir yerde göremiyorum.', english: 'I can\'t see the key anywhere.' },
      { serbian: 'Možemo da sedimo bilo gde.', turkish: 'Herhangi bir yere oturabiliriz.', english: 'We can sit anywhere.' },
      { serbian: 'Imam dovoljno vremena.', turkish: 'Yeterince vaktim var.', english: 'I have enough time.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je telefon?', turkish: 'Marko, telefon nerede?', english: 'Marko, where is the phone?' },
      { ...MARKO, serbian: 'Negde u stanu.', turkish: 'Evde bir yerde.', english: 'Somewhere in the flat.' },
      { ...ANA, serbian: 'Tražim svuda!', turkish: 'Her yere baktım!', english: 'I\'m looking everywhere!' },
      { ...MARKO, serbian: 'Možda je u torbi.', turkish: 'Belki çantadadır.', english: 'Maybe it\'s in your bag.' },
    ],
  },
  // u40: Polako i Brzo (whereandhow 22-27 + pažljivo, naglas)
  u40_l4: {
    introTr:
      '"Polako" yavaş yavaş, "brzo" çabuk demektir; acele eden birine "Polako!" denir. "Jedva" zar zor demektir: "Jedva hodam". Okurken "naglas" sesli, araba sürerken "pažljivo" dikkatli olunur.',
    introEn:
      '"Polako" means slowly and "brzo" quickly; you tell someone in a rush "Polako!". "Jedva" means barely: "Jedva hodam". You read "naglas" (aloud) and drive "pažljivo" (carefully).',
    examples: [
      { serbian: 'Polako, molim!', turkish: 'Yavaş, lütfen!', english: 'Slowly, please!' },
      { serbian: 'Idemo zajedno.', turkish: 'Birlikte gidiyoruz.', english: 'We are going together.' },
      { serbian: 'Čitam naglas.', turkish: 'Sesli okuyorum.', english: 'I\'m reading aloud.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, brzo! Autobus!', turkish: 'Ana, çabuk! Otobüs!', english: 'Ana, quick! The bus!' },
      { ...ANA, serbian: 'Polako, jedva hodam!', turkish: 'Yavaş, zor yürüyorum!', english: 'Slow down, I can barely walk!' },
      { ...MARKO, serbian: 'Idemo zajedno.', turkish: 'Birlikte gidelim.', english: 'Let\'s go together.' },
      { ...ANA, serbian: 'Dobro, ali pažljivo.', turkish: 'Tamam, ama dikkatli.', english: 'OK, but carefully.' },
    ],
  },
  // u40: Zapravo (whereandhow 28-34 + svakako)
  u40_l5: {
    introTr:
      'Bu zarflar konuşanın ne kadar emin olduğunu gösterir: sigurno kesin, verovatno muhtemelen, možda belki. "Zapravo" aslında, "stvarno" gerçekten demektir. "Svakako" elbette, mutlaka anlamına gelir.',
    introEn:
      'These adverbs show how sure the speaker is: sigurno is certainly, verovatno probably and možda maybe. "Zapravo" means actually and "stvarno" really. "Svakako" means certainly, by all means.',
    examples: [
      { serbian: 'Verovatno pada kiša.', turkish: 'Muhtemelen yağmur yağıyor.', english: 'It\'s probably raining.' },
      { serbian: 'Stvarno?', turkish: 'Gerçekten mi?', english: 'Really?' },
      { serbian: 'Upravo sam došao.', turkish: 'Az önce geldim.', english: 'I\'ve just arrived.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ideš na žurku?', turkish: 'Marko, partiye gidiyor musun?', english: 'Marko, are you going to the party?' },
      { ...MARKO, serbian: 'Verovatno. Zapravo, sigurno!', turkish: 'Muhtemelen. Aslında, kesin!', english: 'Probably. Actually, definitely!' },
      { ...ANA, serbian: 'Stvarno?', turkish: 'Gerçekten mi?', english: 'Really?' },
      { ...MARKO, serbian: 'Svakako!', turkish: 'Elbette!', english: 'Of course!' },
    ],
  },
  // u40: Na Primer (whereandhow 35-40 + uopšte, ukratko)
  u40_l6: {
    introTr:
      '"Na primer" örneğin demektir ve konuşmada çok geçer. "Uglavnom" çoğunlukla, "naročito" özellikle anlamındadır. "Učiti napamet" ezberlemektir.',
    introEn:
      '"Na primer" means for example and comes up a lot in speech. "Uglavnom" means mostly and "naročito" especially. "Učiti napamet" means to learn by heart.',
    examples: [
      { serbian: 'Uglavnom radim kod kuće.', turkish: 'Çoğunlukla evden çalışırım.', english: 'I mostly work from home.' },
      { serbian: 'Učim reči napamet.', turkish: 'Kelimeleri ezberliyorum.', english: 'I learn words by heart.' },
      { serbian: 'Ukratko, sve je dobro.', turkish: 'Kısacası, her şey yolunda.', english: 'In short, everything is fine.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta voliš da jedeš?', turkish: 'Ana, ne yemeyi seversin?', english: 'Ana, what do you like to eat?' },
      { ...ANA, serbian: 'Uglavnom povrće, naročito papriku.', turkish: 'Çoğunlukla sebze, özellikle biber.', english: 'Mostly vegetables, especially peppers.' },
      { ...MARKO, serbian: 'A meso?', turkish: 'Ya et?', english: 'And meat?' },
      { ...ANA, serbian: 'Uopšte ne jedem meso.', turkish: 'Hiç et yemem.', english: 'I don\'t eat meat at all.' },
    ],
  },
  // u41: Odlučiti i Uspeti (moreverbs 1-7 + odustati)
  u41_l1: {
    introTr:
      'Bu fiiller karar ve hedefleri anlatır: odlučiti karar vermek, uspeti başarmak, odustati vazgeçmektir. "Zavisi" bağlıdır demektir: "Zavisi od vremena" havaya bağlı. Çoğu "da" ve şimdiki zamanla kullanılır: "Odlučio sam da učim srpski".',
    introEn:
      'These verbs are about decisions and goals: odlučiti is to decide, uspeti to succeed and odustati to give up. "Zavisi" means it depends: "Zavisi od vremena". Most take "da" with the present: "Odlučio sam da učim srpski".',
    examples: [
      { serbian: 'Zavisi od vremena.', turkish: 'Havaya bağlı.', english: 'It depends on the weather.' },
      { serbian: 'Odlučio sam da učim srpski.', turkish: 'Sırpça öğrenmeye karar verdim.', english: 'I\'ve decided to learn Serbian.' },
      { serbian: 'Uspela je!', turkish: 'Başardı!', english: 'She did it!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta planiraš?', turkish: 'Ana, ne planlıyorsun?', english: 'Ana, what are you planning?' },
      { ...ANA, serbian: 'Odlučila sam da učim srpski.', turkish: 'Sırpça öğrenmeye karar verdim.', english: 'I\'ve decided to learn Serbian.' },
      { ...MARKO, serbian: 'Lepo! Ti možeš da uspeš.', turkish: 'Harika! Başarabilirsin.', english: 'Great! You can do it.' },
      { ...ANA, serbian: 'Hvala! Želim da nastavim.', turkish: 'Teşekkürler! Devam etmek istiyorum.', english: 'Thanks! I want to keep going.' },
    ],
  },
  // u41: Slaviti (moreverbs 8-13 + pozvati, dočekati)
  u41_l2: {
    introTr:
      'Kutlama fiilleri: slaviti kutlamak, čestitati tebrik etmek, pozvati davet etmektir. "Čestitam!" tek başına tebrikler demektir. "Seliti se" taşınmak, "iznajmiti" kiralamaktır.',
    introEn:
      'Verbs for celebrating: slaviti is to celebrate, čestitati to congratulate and pozvati to invite. "Čestitam!" on its own means congratulations. "Seliti se" is to move house and "iznajmiti" to rent.',
    examples: [
      { serbian: 'Čestitam!', turkish: 'Tebrikler!', english: 'Congratulations!' },
      { serbian: 'Slavimo rođendan u subotu.', turkish: 'Doğum gününü cumartesi kutluyoruz.', english: 'We are celebrating the birthday on Saturday.' },
      { serbian: 'Selimo se u Beograd.', turkish: 'Belgrad\'a taşınıyoruz.', english: 'We are moving to Belgrade.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, u leto imam venčanje!', turkish: 'Marko, yazın düğünüm var!', english: 'Marko, I\'m getting married in the summer!' },
      { ...MARKO, serbian: 'Čestitam! Slavimo?', turkish: 'Tebrikler! Kutlayalım mı?', english: 'Congratulations! Shall we celebrate?' },
      { ...ANA, serbian: 'Da! Svadba je na selu.', turkish: 'Evet! Düğün köyde.', english: 'Yes! The wedding is in the village.' },
      { ...MARKO, serbian: 'Lepo! Idem i ja.', turkish: 'Harika! Ben de geliyorum.', english: 'Lovely! I\'m coming too.' },
    ],
  },
  // u41: Kućni Poslovi (moreverbs 14-21)
  u41_l3: {
    introTr:
      'Ev işi fiillerinin çoğu düzenli -ati fiilidir: spremam, peglam, usisavam. "Brisati" düzensizdir: brišem, brišeš. "Zalivati cveće" çiçekleri sulamaktır.',
    introEn:
      'Most housework verbs are regular -ati verbs: spremam, peglam, usisavam. "Brisati" is irregular: brišem, brišeš. "Zalivati cveće" means to water the flowers.',
    examples: [
      { serbian: 'U subotu usisavam stan.', turkish: 'Cumartesi evi süpürüyorum.', english: 'On Saturday I vacuum the flat.' },
      { serbian: 'Brišem prašinu.', turkish: 'Toz alıyorum.', english: 'I\'m dusting.' },
      { serbian: 'Zalivam cveće.', turkish: 'Çiçekleri suluyorum.', english: 'I\'m watering the flowers.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ti peglaš, ja usisavam?', turkish: 'Marko, sen ütüle, ben süpüreyim mi?', english: 'Marko, you iron and I vacuum?' },
      { ...MARKO, serbian: 'Dobro. A ko zaliva cveće?', turkish: 'Tamam. Peki çiçekleri kim sulayacak?', english: 'OK. And who waters the flowers?' },
      { ...ANA, serbian: 'Baka. Ona voli cveće.', turkish: 'Büyükannem. O çiçekleri sever.', english: 'Grandma. She loves flowers.' },
      { ...MARKO, serbian: 'Gde da stavim košulju?', turkish: 'Gömleği nereye koyayım?', english: 'Where should I put the shirt?' },
      { ...ANA, serbian: 'U ormar, molim.', turkish: 'Dolaba, lütfen.', english: 'In the wardrobe, please.' },
    ],
  },
  // u41: Upali Svetlo (moreverbs 22-31)
  u41_l4: {
    introTr:
      'Işık için "upaliti" ve "ugasiti", cihaz için "uključiti" ve "isključiti" kullanılır. "Ložiti" sobayı ya da şömineyi yakmaktır. Kapıda biri "zvoni" ya da "kuca".',
    introEn:
      'For lights you use "upaliti" and "ugasiti", for devices "uključiti" and "isključiti". "Ložiti" means to light a stove or fireplace. At the door someone "zvoni" (rings) or "kuca" (knocks).',
    examples: [
      { serbian: 'Upali svetlo, molim.', turkish: 'Işığı aç, lütfen.', english: 'Turn the light on, please.' },
      { serbian: 'Komšija kuca.', turkish: 'Komşu kapıyı çalıyor.', english: 'The neighbour is knocking.' },
      { serbian: 'Isključi televizor.', turkish: 'Televizyonu kapat.', english: 'Turn the TV off.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, hladno je!', turkish: 'Ana, hava soğuk!', english: 'Ana, it\'s cold!' },
      { ...ANA, serbian: 'Deda loži kamin.', turkish: 'Dedem şömineyi yakıyor.', english: 'Grandpa is lighting the fire.' },
      { ...MARKO, serbian: 'I telefon zvoni!', turkish: 'Telefon da çalıyor!', english: 'And the phone is ringing!' },
      { ...ANA, serbian: 'Isključi telefon!', turkish: 'Telefonu kapat!', english: 'Switch the phone off!' },
    ],
  },
  // u41: Pokušati Ponovo (moreverbs 32-41)
  u41_l5: {
    introTr:
      '"Pokušati" denemek, "probati" hem denemek hem tadına bakmaktır: "Probam supu". "Pogrešiti" hata yapmaktır; "Izvini, pogrešio sam" özür dilemenin bir yoludur. "Šta se desilo?" ne oldu demektir.',
    introEn:
      '"Pokušati" means to try, and "probati" both to try and to taste: "Probam supu". "Pogrešiti" is to make a mistake; "Izvini, pogrešio sam" is one way to apologise. "Šta se desilo?" means what happened.',
    examples: [
      { serbian: 'Šta se desilo?', turkish: 'Ne oldu?', english: 'What happened?' },
      { serbian: 'Pogrešio sam.', turkish: 'Hata yaptım.', english: 'I made a mistake.' },
      { serbian: 'Probam supu.', turkish: 'Çorbanın tadına bakıyorum.', english: 'I\'m tasting the soup.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta se desilo?', turkish: 'Ana, ne oldu?', english: 'Ana, what happened?' },
      { ...ANA, serbian: 'Pogrešila sam na ispitu.', turkish: 'Sınavda hata yaptım.', english: 'I made a mistake in the exam.' },
      { ...MARKO, serbian: 'Nema problema. Možeš da pokušaš opet.', turkish: 'Sorun değil. Tekrar deneyebilirsin.', english: 'No problem. You can try again.' },
      { ...ANA, serbian: 'Hvala! Sanjam ispit noću!', turkish: 'Teşekkürler! Geceleri sınavı rüyamda görüyorum!', english: 'Thanks! I dream about the exam at night!' },
    ],
  },
  // u41: Sviđa Mi Se (moreverbs 42-50)
  u41_l6: {
    introTr:
      '"Sviđa mi se" hoşuma gidiyor demektir; sevilen şey cümlenin öznesidir: "Sviđa mi se grad". "Nedostaješ mi" seni özledim anlamına gelir. "Treba mi" ihtiyacım var demektir.',
    introEn:
      '"Sviđa mi se" means I like it; the thing you like is the subject: "Sviđa mi se grad". "Nedostaješ mi" means I miss you. "Treba mi" means I need.',
    examples: [
      { serbian: 'Sviđa mi se Beograd.', turkish: 'Belgrad hoşuma gidiyor.', english: 'I like Belgrade.' },
      { serbian: 'Treba mi kafa.', turkish: 'Kahveye ihtiyacım var.', english: 'I need a coffee.' },
      { serbian: 'Kasnim, žurim!', turkish: 'Geç kalıyorum, acelem var!', english: 'I\'m late, I\'m in a hurry!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako ti se sviđa Beograd?', turkish: 'Ana, Belgrad hoşuna gidiyor mu?', english: 'Ana, how do you like Belgrade?' },
      { ...ANA, serbian: 'Mnogo mi se sviđa! Ali nedostaje mi porodica.', turkish: 'Çok hoşuma gidiyor! Ama ailemi özlüyorum.', english: 'I like it a lot! But I miss my family.' },
      { ...MARKO, serbian: 'Razumem.', turkish: 'Anlıyorum.', english: 'I understand.' },
      { ...ANA, serbian: 'Moram da žurim, kasnim!', turkish: 'Acele etmem lazım, geç kalıyorum!', english: 'I have to hurry, I\'m late!' },
    ],
  },
  // u42: Udoban i Prostran (descriptions 1-9)
  u42_l1: {
    introTr:
      'Malzeme sıfatları -en ile kurulur: drvo → drven, staklo → staklen, vuna → vunen. "Udoban" rahat, "prostran" ferah demektir. "Dečji" ve "kućni" bir şeyin kime ya da nereye ait olduğunu söyler: dečja soba, kućni posao.',
    introEn:
      'Material adjectives end in -en: drvo → drven, staklo → staklen, vuna → vunen. "Udoban" means comfortable and "prostran" spacious. "Dečji" and "kućni" say who or what something belongs to: dečja soba, kućni posao.',
    examples: [
      { serbian: 'Kauč je udoban.', turkish: 'Kanepe rahat.', english: 'The sofa is comfortable.' },
      { serbian: 'Stan je prostran.', turkish: 'Daire ferah.', english: 'The flat is spacious.' },
      { serbian: 'Sto je drven.', turkish: 'Masa ahşap.', english: 'The table is wooden.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Kako je nov stan?', turkish: 'Yeni ev nasıl?', english: 'How is the new flat?' },
      { ...MARKO, serbian: 'Prostran i udoban!', turkish: 'Ferah ve rahat!', english: 'Spacious and comfortable!' },
      { ...ANA, serbian: 'A dečja soba?', turkish: 'Ya çocuk odası?', english: 'And the children\'s room?' },
      { ...MARKO, serbian: 'Malo mračna, ali lepa.', turkish: 'Biraz karanlık ama güzel.', english: 'A bit dark, but nice.' },
    ],
  },
  // u42: Uredan i Lenj (descriptions 10-17)
  u42_l2: {
    introTr:
      '"Uredan" düzenli, "neuredan" dağınıktır; "ne-" eki sıfatı olumsuz yapar. "Spreman" hazır demektir: "Spreman sam!". "Siguran" hem emin hem güvenli anlamına gelir.',
    introEn:
      '"Uredan" means tidy and "neuredan" untidy; the prefix "ne-" makes an adjective negative. "Spreman" means ready: "Spreman sam!". "Siguran" means both sure and safe.',
    examples: [
      { serbian: 'Spremna sam!', turkish: 'Hazırım!', english: 'I\'m ready!' },
      { serbian: 'Brat je lenj.', turkish: 'Erkek kardeşim tembel.', english: 'My brother is lazy.' },
      { serbian: 'Sigurna sam.', turkish: 'Eminim.', english: 'I\'m sure.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, spremna si?', turkish: 'Ana, hazır mısın?', english: 'Ana, are you ready?' },
      { ...ANA, serbian: 'Skoro! Soba je neuredna.', turkish: 'Neredeyse! Oda dağınık.', english: 'Almost! The room is untidy.' },
      { ...MARKO, serbian: 'Ti si uvek uredna.', turkish: 'Sen hep düzenlisindir.', english: 'You\'re always tidy.' },
      { ...ANA, serbian: 'Danas sam lenja!', turkish: 'Bugün tembelim!', english: 'Today I\'m lazy!' },
    ],
  },
  // u42: Ponosan i Veseo (descriptions 18-26)
  u42_l3: {
    introTr:
      'Bu sıfatlar duyguyu ve başarıyı anlatır: zadovoljan memnun, ponosan gururlu, zaljubljen âşıktır. "Veseo" neşelidir; dişilde o, l olur: vesela. "Uspešan" başarılı demektir.',
    introEn:
      'These adjectives describe feelings and success: zadovoljan is pleased, ponosan proud and zaljubljen in love. "Veseo" means cheerful; in the feminine the o turns into l: vesela. "Uspešan" means successful.',
    examples: [
      { serbian: 'Zadovoljan sam.', turkish: 'Memnunum.', english: 'I\'m pleased.' },
      { serbian: 'Ana je zaljubljena.', turkish: 'Ana âşık.', english: 'Ana is in love.' },
      { serbian: 'Deda je ponosan.', turkish: 'Dedem gururlu.', english: 'Grandpa is proud.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, zašto si vesela?', turkish: 'Ana, neden neşelisin?', english: 'Ana, why are you so cheerful?' },
      { ...ANA, serbian: 'Zaljubljena sam!', turkish: 'Âşığım!', english: 'I\'m in love!' },
      { ...MARKO, serbian: 'Stvarno? Čestitam!', turkish: 'Gerçekten mi? Tebrikler!', english: 'Really? Congratulations!' },
      { ...ANA, serbian: 'Hvala, srećna sam.', turkish: 'Teşekkürler, mutluyum.', english: 'Thanks, I\'m happy.' },
    ],
  },
  // u42: Poseban Dan (descriptions 27-35)
  u42_l4: {
    introTr:
      '"Divan" harika, "strašan" korkunç demektir; konuşmada ikisi de abartmak için kullanılır. "Poseban" özel, "običan" sıradandır. "Prijatan" hoş, keyifli demektir: "Prijatan dan!".',
    introEn:
      '"Divan" means wonderful and "strašan" terrible; in speech both are used for emphasis. "Poseban" means special and "običan" ordinary. "Prijatan" means pleasant: "Prijatan dan!".',
    examples: [
      { serbian: 'Ovo je poseban dan.', turkish: 'Bu özel bir gün.', english: 'This is a special day.' },
      { serbian: 'Vreme je divno.', turkish: 'Hava harika.', english: 'The weather is wonderful.' },
      { serbian: 'Film je strašan.', turkish: 'Film berbat.', english: 'The film is terrible.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Kako je bilo na odmoru?', turkish: 'Tatil nasıldı?', english: 'How was the holiday?' },
      { ...MARKO, serbian: 'Divno! Jednostavno i prijatno.', turkish: 'Harika! Sade ve keyifli.', english: 'Wonderful! Simple and pleasant.' },
      { ...ANA, serbian: 'A hotel?', turkish: 'Ya otel?', english: 'And the hotel?' },
      { ...MARKO, serbian: 'Čudan, ali šaren i lep.', turkish: 'Tuhaf ama rengârenk ve güzel.', english: 'Strange, but colourful and nice.' },
    ],
  },
  // u42: Tačno ili Pogrešno (descriptions 36-42 + lažan)
  u42_l5: {
    introTr:
      '"Tačan" doğru, "pogrešan" yanlıştır: "Odgovor je tačan". "Opasan" tehlikeli, "bezbedan" güvenlidir. "Lažan" sahte demektir: lažan novac.',
    introEn:
      '"Tačan" means correct and "pogrešan" wrong: "Odgovor je tačan". "Opasan" means dangerous and "bezbedan" safe. "Lažan" means fake: lažan novac.',
    examples: [
      { serbian: 'Odgovor je tačan.', turkish: 'Cevap doğru.', english: 'The answer is correct.' },
      { serbian: 'Put je opasan.', turkish: 'Yol tehlikeli.', english: 'The road is dangerous.' },
      { serbian: 'Novac je lažan!', turkish: 'Para sahte!', english: 'The money is fake!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Sat je jeftin!', turkish: 'Saat ucuz!', english: 'The watch is cheap!' },
      { ...ANA, serbian: 'Previše jeftin. Možda je lažan.', turkish: 'Fazla ucuz. Belki sahtedir.', english: 'Too cheap. Maybe it\'s fake.' },
      { ...MARKO, serbian: 'Stvarno? Ali je koristan.', turkish: 'Gerçekten mi? Ama işe yarar.', english: 'Really? But it\'s useful.' },
      { ...ANA, serbian: 'Dobar sat je skup.', turkish: 'İyi saat pahalıdır.', english: 'A good watch is expensive.' },
    ],
  },
  // u42: Poslednji Autobus (descriptions 43-50)
  u42_l6: {
    introTr:
      '"Poslednji" son, "sledeći" sonraki, "prošli" geçen demektir: poslednji autobus, sledeća stanica, prošle godine. "Ceo" bütün demektir: ceo dan. "Ukusan" lezzetlidir: "Ručak je ukusan".',
    introEn:
      '"Poslednji" means last, "sledeći" next and "prošli" past: poslednji autobus, sledeća stanica, prošle godine. "Ceo" means whole: ceo dan. "Ukusan" means tasty: "Ručak je ukusan".',
    examples: [
      { serbian: 'Ovo je poslednji autobus.', turkish: 'Bu son otobüs.', english: 'This is the last bus.' },
      { serbian: 'Radim ceo dan.', turkish: 'Bütün gün çalışıyorum.', english: 'I work all day.' },
      { serbian: 'Ručak je ukusan.', turkish: 'Öğle yemeği lezzetli.', english: 'Lunch is tasty.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, kada je sledeći autobus?', turkish: 'Affedersiniz, sonraki otobüs ne zaman?', english: 'Excuse me, when is the next bus?' },
      { ...PASSERBY, serbian: 'Sledeći je u deset. Poslednji je u ponoć.', turkish: 'Sonraki onda. Sonuncusu gece yarısı.', english: 'The next one is at ten. The last one is at midnight.' },
      { ...ANA, serbian: 'Hvala! Čekam ceo sat.', turkish: 'Teşekkürler! Bir saattir bekliyorum.', english: 'Thanks! I\'ve been waiting a whole hour.' },
      { ...PASSERBY, serbian: 'Prijatno!', turkish: 'İyi günler!', english: 'Have a nice day!' },
    ],
  },
  // u44: Na Šalteru (errands 1-7 + radno vreme)
  u44_l1: {
    introTr:
      '"Opština" belediyedir; kimlik ve belge işleri orada yapılır. Gişe "šalter", bekleme salonu "čekaonica"dır. Resmî dairede başvuru sahibine "stranka" denir.',
    introEn:
      '"Opština" is the municipality office, where ID and paperwork are handled. A counter is a "šalter" and the waiting room a "čekaonica". In an office, a member of the public is a "stranka".',
    examples: [
      { serbian: 'Čekam na šalteru.', turkish: 'Gişede bekliyorum.', english: 'I\'m waiting at the counter.' },
      { serbian: 'Radno vreme je od osam.', turkish: 'Çalışma saatleri sekizde başlıyor.', english: 'Opening hours start at eight.' },
      { serbian: 'Službenica je ljubazna.', turkish: 'Memure nazik.', english: 'The clerk is kind.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan. Gde je šalter tri?', turkish: 'İyi günler. Üç numaralı gişe nerede?', english: 'Good afternoon. Where is counter three?' },
      { ...CLERK, serbian: 'Levo, pored blagajne.', turkish: 'Solda, veznenin yanında.', english: 'On the left, next to the cash desk.' },
      { ...ANA, serbian: 'Do kada radite?', turkish: 'Saat kaça kadar açıksınız?', english: 'Until when are you open?' },
      { ...CLERK, serbian: 'Do četiri.', turkish: 'Dörde kadar.', english: 'Until four.' },
    ],
  },
  // u44: Lična Karta (errands 8-13 + državljanstvo, datum rođenja)
  u44_l2: {
    introTr:
      'Resmî işlerde en çok istenen belge "lična karta"dır, yani kimlik kartı. Formu doldurup altına "potpis" (imza) atarsın. Formda "datum rođenja" (doğum tarihi) ve "državljanstvo" (vatandaşlık) yazılır.',
    introEn:
      'The document you are asked for most is the "lična karta", the ID card. You fill in the form and add your "potpis" (signature). Forms ask for your "datum rođenja" (date of birth) and "državljanstvo" (citizenship).',
    examples: [
      { serbian: 'Lična karta, molim.', turkish: 'Kimlik kartı, lütfen.', english: 'Your ID card, please.' },
      { serbian: 'Treba mi kopija.', turkish: 'Bir fotokopiye ihtiyacım var.', english: 'I need a copy.' },
      { serbian: 'Potpis je ovde.', turkish: 'İmza burada.', english: 'The signature goes here.' },
    ],
    dialogue: [
      { ...CLERK, serbian: 'Dobar dan. Lična karta, molim.', turkish: 'İyi günler. Kimlik kartı, lütfen.', english: 'Good afternoon. Your ID card, please.' },
      { ...ANA, serbian: 'Izvolite. Imam i kopiju.', turkish: 'Buyurun. Fotokopisi de var.', english: 'Here you are. I have a copy too.' },
      { ...CLERK, serbian: 'Dobro. Formular i potpis, molim.', turkish: 'Tamam. Form ve imza, lütfen.', english: 'Good. The form and your signature, please.' },
      { ...ANA, serbian: 'Šta je ovde? Datum rođenja?', turkish: 'Buraya ne yazılıyor? Doğum tarihi mi?', english: 'What goes here? Date of birth?' },
      { ...CLERK, serbian: 'Da, i državljanstvo.', turkish: 'Evet, bir de vatandaşlık.', english: 'Yes, and citizenship.' },
    ],
  },
  // u44: Predajem Zahtev (errands 14-20 + prijava)
  u44_l3: {
    introTr:
      'İşlemler genelde şöyle ilerler: formu "popuniti" (doldurmak), "potpisati" (imzalamak) ve "predati" (teslim etmek). Bazı belgeleri "overiti" (tasdik ettirmek) gerekir; tasdikte "pečat" (mühür) vurulur. Yabancılar ikametlerini "prijava" ile bildirir.',
    introEn:
      'Paperwork usually goes like this: "popuniti" (fill in) the form, "potpisati" (sign) it and "predati" (hand it in). Some documents must be "overiti" (certified) with a "pečat" (stamp). Foreigners register their address with a "prijava".',
    examples: [
      { serbian: 'Popunite formular.', turkish: 'Formu doldurun.', english: 'Fill in the form.' },
      { serbian: 'Moram da predam zahtev.', turkish: 'Başvuruyu teslim etmem gerekiyor.', english: 'I have to hand in the application.' },
      { serbian: 'Treba mi pečat.', turkish: 'Mühüre ihtiyacım var.', english: 'I need a stamp.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan, želim da predam zahtev.', turkish: 'İyi günler, başvuru teslim etmek istiyorum.', english: 'Good afternoon, I\'d like to hand in an application.' },
      { ...CLERK, serbian: 'Popunili ste formular?', turkish: 'Formu doldurdunuz mu?', english: 'Have you filled in the form?' },
      { ...ANA, serbian: 'Da, i potpisala sam.', turkish: 'Evet, imzaladım da.', english: 'Yes, and I\'ve signed it.' },
      { ...CLERK, serbian: 'Dobro. Treba i overa.', turkish: 'Tamam. Tasdik de gerekiyor.', english: 'Good. It also needs certifying.' },
    ],
  },
  // u44: Na Pošti (errands 21-26 + preporučeno, pakovanje)
  u44_l4: {
    introTr:
      'Postanede "pismo" mektup, "koverta" zarf, "pošiljka" gönderidir. Önemli belgeyi "preporučeno" yani taahhütlü gönderirsin. Kapıya paket getiren kişi "kurir"dir.',
    introEn:
      'At the post office "pismo" is a letter, "koverta" an envelope and "pošiljka" a parcel or item. Important papers go "preporučeno", by registered post. The person who brings a parcel to your door is the "kurir".',
    examples: [
      { serbian: 'Pismo je u koverti.', turkish: 'Mektup zarfın içinde.', english: 'The letter is in the envelope.' },
      { serbian: 'Pismo ide preporučeno.', turkish: 'Mektup taahhütlü gidiyor.', english: 'The letter is going by registered post.' },
      { serbian: 'Kurir je tu.', turkish: 'Kurye burada.', english: 'The courier is here.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan, ovo pismo preporučeno, molim.', turkish: 'İyi günler, bu mektup taahhütlü olsun, lütfen.', english: 'Good afternoon, this letter by registered post, please.' },
      { ...CLERK, serbian: 'Dobro. A paket?', turkish: 'Tamam. Ya paket?', english: 'OK. And the parcel?' },
      { ...ANA, serbian: 'Paket je za Tursku.', turkish: 'Paket Türkiye\'ye.', english: 'The parcel is for Turkey.' },
      { ...CLERK, serbian: 'Pakovanje je dobro. Izvolite račun.', turkish: 'Ambalaj sağlam. Fişiniz, buyurun.', english: 'The packaging is fine. Here is your receipt.' },
    ],
  },
  // u44: U Banci (errands 27-33 + kamata)
  u44_l5: {
    introTr:
      'Sırbistan\'da faturalar çoğu zaman "uplatnica" (ödeme fişi) ile postanede ya da bankada ödenir. "Iznos" tutar, "provizija" komisyondur. Kredi alırken "kamata" (faiz) sorulur.',
    introEn:
      'In Serbia bills are often paid with an "uplatnica" (payment slip) at the post office or the bank. "Iznos" is the amount and "provizija" the fee. When taking a loan you ask about the "kamata" (interest).',
    examples: [
      { serbian: 'Plaćam račun.', turkish: 'Faturayı ödüyorum.', english: 'I\'m paying the bill.' },
      { serbian: 'Iznos je pet hiljada.', turkish: 'Tutar beş bin.', english: 'The amount is five thousand.' },
      { serbian: 'Kamata je visoka.', turkish: 'Faiz yüksek.', english: 'The interest is high.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan, želim da uplatim novac.', turkish: 'İyi günler, para yatırmak istiyorum.', english: 'Good afternoon, I\'d like to pay in some money.' },
      { ...CLERK, serbian: 'Imate uplatnicu?', turkish: 'Ödeme fişiniz var mı?', english: 'Do you have a payment slip?' },
      { ...ANA, serbian: 'Imam. Koliko je provizija?', turkish: 'Var. Komisyon ne kadar?', english: 'I do. How much is the fee?' },
      { ...CLERK, serbian: 'Mala je.', turkish: 'Az.', english: 'It\'s small.' },
    ],
  },
  // u44: Porez i Kazna (errands 34-39 + sud, pravilo)
  u44_l6: {
    introTr:
      'Devletle ilgili kelimeler: "porez" vergi, "taksa" harç, "kazna" cezadır. Bir şey ücretsizse "besplatan"dır: "Ulaz je besplatan". "Zakon" kanun, "pravilo" kuraldır.',
    introEn:
      'Words for dealing with the state: "porez" is tax, "taksa" a fee and "kazna" a fine. Something free of charge is "besplatan": "Ulaz je besplatan". "Zakon" is a law and "pravilo" a rule.',
    examples: [
      { serbian: 'Ulaz je besplatan.', turkish: 'Giriş ücretsiz.', english: 'Entry is free.' },
      { serbian: 'Plaćam porez.', turkish: 'Vergi ödüyorum.', english: 'I pay tax.' },
      { serbian: 'Pravilo je pravilo.', turkish: 'Kural kuraldır.', english: 'Rules are rules.' },
    ],
    dialogue: [
      { ...POLICE_OFFICER, serbian: 'Dobar dan. Ovde nema parkinga.', turkish: 'İyi günler. Burada park etmek yasak.', english: 'Good afternoon. There\'s no parking here.' },
      { ...ANA, serbian: 'Izvinite, ne znam pravilo.', turkish: 'Affedersiniz, kuralı bilmiyordum.', english: 'Sorry, I didn\'t know the rule.' },
      { ...POLICE_OFFICER, serbian: 'Kazna je pet hiljada.', turkish: 'Cezası beş bin.', english: 'The fine is five thousand.' },
      { ...ANA, serbian: 'Dobro, plaćam.', turkish: 'Tamam, ödüyorum.', english: 'OK, I\'ll pay.' },
    ],
  },
  // u44: Hitan Termin (errands 40-45 + konzulat, produžiti)
  u44_l7: {
    introTr:
      'Randevu almak "zakazati termin" diye söylenir. "Rok" son tarihtir: "Rok je petak". Vize ya da çalışma izni ("dozvola") için ambasadaya ya da konsolosluğa gidilir.',
    introEn:
      'To book an appointment is "zakazati termin". "Rok" is a deadline: "Rok je petak". For a visa or a work permit ("dozvola") you go to the embassy or the consulate.',
    examples: [
      { serbian: 'Moram da zakažem termin.', turkish: 'Randevu almam gerekiyor.', english: 'I have to book an appointment.' },
      { serbian: 'Rok je u petak.', turkish: 'Son tarih cuma.', english: 'The deadline is Friday.' },
      { serbian: 'Moram da produžim vizu.', turkish: 'Vizemi uzatmam gerekiyor.', english: 'I have to extend my visa.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Dobar dan, moram da produžim vizu.', turkish: 'İyi günler, vizemi uzatmam gerekiyor.', english: 'Good afternoon, I need to extend my visa.' },
      { ...CLERK, serbian: 'Imate osiguranje?', turkish: 'Sigortanız var mı?', english: 'Do you have insurance?' },
      { ...ANA, serbian: 'Imam. Rok je sutra!', turkish: 'Var. Son tarih yarın!', english: 'I do. The deadline is tomorrow!' },
      { ...CLERK, serbian: 'Onda je hitno. Termin je sutra u devet.', turkish: 'O zaman acil. Randevunuz yarın saat dokuzda.', english: 'Then it\'s urgent. Your appointment is tomorrow at nine.' },
    ],
  },
  // u44: Štampam i Kopiram (errands 46-50 + skenirati, prilog, original)
  u44_l8: {
    introTr:
      '"Štampati" çıktı almak, "kopirati" fotokopi çekmek, "skenirati" taramaktır. Görevli genelde "original" ister, "kopija" yetmez. E-postadaki eke "prilog" denir: "u prilogu".',
    introEn:
      '"Štampati" means to print, "kopirati" to photocopy and "skenirati" to scan. Officials usually want the "original"; a "kopija" is not enough. An email attachment is a "prilog": "u prilogu".',
    examples: [
      { serbian: 'Kopiram dokument.', turkish: 'Belgenin fotokopisini çekiyorum.', english: 'I\'m copying the document.' },
      { serbian: 'Pasoš je važeći.', turkish: 'Pasaport geçerli.', english: 'The passport is valid.' },
      { serbian: 'Kopija je u prilogu.', turkish: 'Fotokopi ekte.', english: 'The copy is attached.' },
    ],
    dialogue: [
      { ...CLERK, serbian: 'Ovo je kopija. Treba original.', turkish: 'Bu fotokopi. Asıl belge lazım.', english: 'This is a copy. I need the original.' },
      { ...ANA, serbian: 'Original je kod kuće. Mogu da skeniram?', turkish: 'Aslı evde. Tarayabilir miyim?', english: 'The original is at home. Can I scan it?' },
      { ...CLERK, serbian: 'Ne, original, molim.', turkish: 'Hayır, asıl belge lütfen.', english: 'No, the original, please.' },
      { ...ANA, serbian: 'Dobro, sutra.', turkish: 'Tamam, yarın.', english: 'OK, tomorrow then.' },
    ],
  },
  // u45: Zabrinut i Uplašen (feelings + uznemiren, povređen)
  u45_l1: {
    introTr:
      'Bu sıfatlar bir şey olduktan sonraki hâli anlatır ve çoğu -en ya da -an ile biter: iznenađen şaşırmış, razočaran hayal kırıklığına uğramış demektir. "Jako" çok demektir: "jako zabrinut". Kadın konuşurken -a eklenir: zabrinuta, zbunjena.',
    introEn:
      'These adjectives describe how you feel after something happens, and most end in -en or -an: iznenađen is surprised and razočaran disappointed. "Jako" means very: "jako zabrinut". A woman adds -a: zabrinuta, zbunjena.',
    examples: [
      { serbian: 'Jako sam zabrinut.', turkish: 'Çok endişeliyim.', english: 'I\'m very worried.' },
      { serbian: 'Ana je iznenađena.', turkish: 'Ana şaşırdı.', english: 'Ana is surprised.' },
      { serbian: 'Zbunjen sam.', turkish: 'Kafam karıştı.', english: 'I\'m confused.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta je bilo?', turkish: 'Ana, ne oldu?', english: 'Ana, what happened?' },
      { ...ANA, serbian: 'Razočarana sam i povređena.', turkish: 'Hayal kırıklığına uğradım ve kırgınım.', english: 'I\'m disappointed and hurt.' },
      { ...MARKO, serbian: 'Zašto?', turkish: 'Neden?', english: 'Why?' },
      { ...ANA, serbian: 'Prijateljica je zaboravila rođendan.', turkish: 'Arkadaşım doğum günümü unuttu.', english: 'My friend forgot my birthday.' },
    ],
  },
  // u45: Opušten i Pospan (feelings + odmoran, strpljiv)
  u45_l2: {
    introTr:
      '"Uzbuđen" heyecanlı, "nestrpljiv" sabırsızdır; "ne-" eki sıfatı olumsuz yapar: strpljiv → nestrpljiv. "Pospan" uykulu demektir. "Veoma" da "jako" gibi çok anlamına gelir.',
    introEn:
      '"Uzbuđen" means excited and "nestrpljiv" impatient; the prefix "ne-" makes an adjective negative: strpljiv → nestrpljiv. "Pospan" means sleepy. "Veoma", like "jako", means very.',
    examples: [
      { serbian: 'Veoma sam pospan.', turkish: 'Çok uykum var.', english: 'I\'m very sleepy.' },
      { serbian: 'Posle odmora sam odmoran.', turkish: 'Tatilden sonra dinlenmiş hissediyorum.', english: 'After the holiday I feel rested.' },
      { serbian: 'Dete je nestrpljivo.', turkish: 'Çocuk sabırsız.', english: 'The child is impatient.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, uzbuđen si?', turkish: 'Marko, heyecanlı mısın?', english: 'Marko, are you excited?' },
      { ...MARKO, serbian: 'Jako! Sutra putujemo!', turkish: 'Çok! Yarın yola çıkıyoruz!', english: 'Very! We travel tomorrow!' },
      { ...ANA, serbian: 'Ja sam opuštena. I odmorna.', turkish: 'Ben rahatım. Dinlenmişim de.', english: 'I\'m relaxed. And rested.' },
      { ...MARKO, serbian: 'Ti si uvek strpljiva.', turkish: 'Sen hep sabırlısın.', english: 'You\'re always patient.' },
    ],
  },
  // u45: Iskren i Stidljiv (feelings + druželjubiv, tvrdoglav, velikodušan)
  u45_l3: {
    introTr:
      'Bu sıfatlar karakteri anlatır: stidljiv utangaç, druželjubiv arkadaş canlısı, tvrdoglav inatçıdır. "Srdačan" içten, sıcak demektir; mektuplar "Srdačan pozdrav" ile biter. "Velikodušan" cömerttir.',
    introEn:
      'These adjectives describe character: stidljiv is shy, druželjubiv sociable and tvrdoglav stubborn. "Srdačan" means warm, heartfelt; letters end with "Srdačan pozdrav". "Velikodušan" means generous.',
    examples: [
      { serbian: 'Marko je stidljiv.', turkish: 'Marko utangaç.', english: 'Marko is shy.' },
      { serbian: 'Baka je velikodušna.', turkish: 'Büyükannem cömert.', english: 'Grandma is generous.' },
      { serbian: 'Deda je tvrdoglav.', turkish: 'Dedem inatçı.', english: 'Grandpa is stubborn.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, brat je druželjubiv?', turkish: 'Marko, kardeşin sosyal mi?', english: 'Marko, is your brother sociable?' },
      { ...MARKO, serbian: 'Ne, on je stidljiv. Ali iskren.', turkish: 'Hayır, utangaçtır. Ama dürüsttür.', english: 'No, he\'s shy. But honest.' },
      { ...ANA, serbian: 'A sestra?', turkish: 'Ya kız kardeşin?', english: 'And your sister?' },
      { ...MARKO, serbian: 'Ozbiljna i malo tvrdoglava.', turkish: 'Ciddi ve biraz inatçı.', english: 'Serious and a bit stubborn.' },
    ],
  },
  // u45: Bes i Želja (feelings + kajanje, panika)
  u45_l4: {
    introTr:
      'Duygu isimlerinin bazıları sıfatlardan gelir: dosadan → dosada, ljut → ljutnja. "Želja" istek, dilektir: "Imam želju". Birini sakinleştirmek için "Bez panike!" denir.',
    introEn:
      'Some feeling nouns come from adjectives: dosadan → dosada, ljut → ljutnja. "Želja" is a wish: "Imam želju". To calm someone down you say "Bez panike!".',
    examples: [
      { serbian: 'Bez panike!', turkish: 'Panik yok!', english: 'Don\'t panic!' },
      { serbian: 'Imam želju.', turkish: 'Bir dileğim var.', english: 'I have a wish.' },
      { serbian: 'Dosada je velika.', turkish: 'Can sıkıntısı büyük.', english: 'It\'s really boring.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta osećaš?', turkish: 'Ana, ne hissediyorsun?', english: 'Ana, how do you feel?' },
      { ...ANA, serbian: 'Bes! Izgubila sam bicikl.', turkish: 'Öfke! Bisikletimi kaybettim.', english: 'Angry! I\'ve lost my bike.' },
      { ...MARKO, serbian: 'Bez panike! Bicikl je u podrumu.', turkish: 'Panik yok! Bisiklet bodrumda.', english: 'Don\'t panic! The bike is in the cellar.' },
      { ...ANA, serbian: 'Stvarno? Hvala!', turkish: 'Gerçekten mi? Teşekkürler!', english: 'Really? Thanks!' },
    ],
  },
  // u45: Smeh i Šala (feelings + humor)
  u45_l5: {
    introTr:
      '"Vic" fıkradır; "Ispričaj vic!" bir fıkra anlat demektir. "Šala" şakadır: "Samo šala!". "Srećno!" iyi şanslar dilemektir.',
    introEn:
      '"Vic" is a joke you tell; "Ispričaj vic!" means tell a joke. "Šala" is a joke or jest: "Samo šala!". "Srećno!" means good luck.',
    examples: [
      { serbian: 'Samo šala!', turkish: 'Sadece şaka!', english: 'Just kidding!' },
      { serbian: 'Srećno na ispitu!', turkish: 'Sınavda bol şans!', english: 'Good luck in the exam!' },
      { serbian: 'Volim humor.', turkish: 'Mizahı severim.', english: 'I love humour.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, znaš vic?', turkish: 'Marko, fıkra biliyor musun?', english: 'Marko, do you know a joke?' },
      { ...MARKO, serbian: 'Znam! Ali sutra.', turkish: 'Biliyorum! Ama yarın.', english: 'I do! But tomorrow.' },
      { ...ANA, serbian: 'Imaš dobar humor.', turkish: 'Mizah anlayışın iyi.', english: 'You have a good sense of humour.' },
      { ...MARKO, serbian: 'Hvala! Smeh je zdrav.', turkish: 'Teşekkürler! Gülmek sağlıklıdır.', english: 'Thanks! Laughter is healthy.' },
    ],
  },
  // u45: Poljubac i Zagrljaj (feelings + maziti)
  u45_l6: {
    introTr:
      'Sevgi gösteren kelimeler: "zagrljaj" sarılma, "poljubac" öpücüktür. Mektup sonunda "Veliki pozdrav i zagrljaj" yazılır. "Radujem se!" sevindim ya da dört gözle bekliyorum demektir.',
    introEn:
      'Words of affection: "zagrljaj" is a hug and "poljubac" a kiss. Letters often end with "Veliki pozdrav i zagrljaj". "Radujem se!" means I\'m glad or I\'m looking forward to it.',
    examples: [
      { serbian: 'Radujem se!', turkish: 'Sevindim!', english: 'I\'m so glad!' },
      { serbian: 'Baka grli unuku.', turkish: 'Büyükanne torununa sarılıyor.', english: 'Grandma hugs her granddaughter.' },
      { serbian: 'Ana mazi mačku.', turkish: 'Ana kediyi okşuyor.', english: 'Ana is stroking the cat.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, baka je ovde sutra!', turkish: 'Marko, büyükannem yarın burada!', english: 'Marko, Grandma is here tomorrow!' },
      { ...MARKO, serbian: 'Radujem se! Veliki zagrljaj za baku.', turkish: 'Sevindim! Büyükanneye kocaman sarılırım.', english: 'I\'m so glad! A big hug for Grandma.' },
      { ...ANA, serbian: 'I poljubac!', turkish: 'Bir de öpücük!', english: 'And a kiss!' },
      { ...MARKO, serbian: 'Naravno!', turkish: 'Tabii ki!', english: 'Of course!' },
    ],
  },
  // u45: Ponos i Hrabrost (feelings + poverenje, samopouzdanje)
  u45_l7: {
    introTr:
      '"Sramota!" ayıp, rezalet demektir ve kızgınlıkla söylenir. "Strpljenje" sabırdır: "Treba mi strpljenja". "Poverenje" güven, "samopouzdanje" özgüvendir.',
    introEn:
      '"Sramota!" means shame on you, said in anger. "Strpljenje" is patience: "Treba mi strpljenja". "Poverenje" is trust and "samopouzdanje" self-confidence.',
    examples: [
      { serbian: 'Sramota!', turkish: 'Ayıp!', english: 'Shame on you!' },
      { serbian: 'Treba mi strpljenja.', turkish: 'Sabra ihtiyacım var.', english: 'I need patience.' },
      { serbian: 'Imam poverenje u prijatelja.', turkish: 'Arkadaşıma güveniyorum.', english: 'I trust my friend.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, sutra imam ispit.', turkish: 'Ana, yarın sınavım var.', english: 'Ana, I have an exam tomorrow.' },
      { ...ANA, serbian: 'Imaš samopouzdanje?', turkish: 'Kendine güveniyor musun?', english: 'Do you feel confident?' },
      { ...MARKO, serbian: 'Malo. Treba mi hrabrost.', turkish: 'Biraz. Cesarete ihtiyacım var.', english: 'A little. I need courage.' },
      { ...ANA, serbian: 'Ja verujem da možeš!', turkish: 'Yapabileceğine inanıyorum!', english: 'I believe you can do it!' },
    ],
  },
  // u45: Izvini! (feelings + zahvaliti se)
  u45_l8: {
    introTr:
      'Özür dilemek "izviniti se", affetmek "oprostiti"dir: "Izvini!", "Oprosti!". "Plašim se" korkuyorum, "stidim se" utanıyorum demektir. Teşekkür etmek "zahvaliti se"dir.',
    introEn:
      'To apologise is "izviniti se" and to forgive "oprostiti": "Izvini!", "Oprosti!". "Plašim se" means I\'m afraid and "stidim se" I\'m ashamed. To thank someone is "zahvaliti se".',
    examples: [
      { serbian: 'Izvini, kasnim!', turkish: 'Kusura bakma, geç kalıyorum!', english: 'Sorry, I\'m late!' },
      { serbian: 'Plašim se psa.', turkish: 'Köpekten korkuyorum.', english: 'I\'m afraid of the dog.' },
      { serbian: 'Stidim se.', turkish: 'Utanıyorum.', english: 'I\'m embarrassed.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, izvini za juče.', turkish: 'Ana, dün için özür dilerim.', english: 'Ana, sorry about yesterday.' },
      { ...ANA, serbian: 'Nema problema.', turkish: 'Sorun değil.', english: 'No problem.' },
      { ...MARKO, serbian: 'Hvala. Želim da se zahvalim.', turkish: 'Teşekkürler. Sana teşekkür etmek istiyorum.', english: 'Thanks. I want to thank you.' },
      { ...ANA, serbian: 'Smiri se, sve je dobro!', turkish: 'Sakin ol, her şey yolunda!', english: 'Relax, everything is fine!' },
    ],
  },
  // u46: Sola, Sağa, Düz (directions: dönmek, geçmek, tabela)
  u46_l1: {
    introTr:
      'Yol tarifinde fiiller çoğu zaman siz biçimindedir: skrenete (dönersiniz), pređete (geçersiniz), prođete (yanından geçersiniz). Kibar emir de aynı sese yakındır: Skrenite levo, Pređite ulicu. Yer için kod ve preko puta genitif ister: kod semafora, preko puta pošte.',
    introEn:
      'In directions the verbs are usually in the polite you form: skrenete (you turn), pređete (you cross), prođete (you go past). The polite command sounds almost the same: Skrenite levo, Pređite ulicu. For places, kod and preko puta take the genitive: kod semafora, preko puta pošte.',
    examples: [
      { serbian: 'Morate da skrenete levo kod semafora.', turkish: 'Işıklarda sola dönmeniz gerekiyor.', english: 'You have to turn left at the traffic lights.' },
      { serbian: 'Banka je preko puta pošte.', turkish: 'Banka postanenin karşısında.', english: 'The bank is opposite the post office.' },
      { serbian: 'Pratite znak za centar.', turkish: 'Merkez tabelasını takip edin.', english: 'Follow the sign for the centre.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Izvinite, gde je muzej?', turkish: 'Affedersiniz, müze nerede?', english: 'Excuse me, where is the museum?' },
      { ...PASSERBY, serbian: 'Pređete ulicu kod semafora i skrenete levo.', turkish: 'Işıklardan karşıya geçip sola dönüyorsunuz.', english: 'You cross the street at the traffic lights and turn left.' },
      { ...ANA, serbian: 'Levo? Pa onda pravo?', turkish: 'Sola mı? Sonra da düz mü?', english: 'Left? And then straight on?' },
      { ...PASSERBY, serbian: 'Da. Pratite znak za muzej. Muzej je preko puta crkve.', turkish: 'Evet. Müze tabelasını takip edin. Müze kilisenin karşısında.', english: 'Yes. Follow the sign for the museum. The museum is opposite the church.' },
      { ...ANA, serbian: 'Hvala!', turkish: 'Teşekkürler!', english: 'Thank you!' },
      { ...PASSERBY, serbian: 'Nema na čemu.', turkish: 'Bir şey değil.', english: 'You\'re welcome.' },
    ],
  },
  // u46: Nasıl Giderim? (directions: yol sormak, mesafe)
  u46_l2: {
    introTr:
      'Yol sormanın en kolay yolu Kako da stignem do...? kalıbıdır. Do edatı genitif ister: do stanice, do muzeja, do centra. Mesafeyi Da li je daleko? diye sorarsın; cevap metre, kilometre ya da peške (yürüyerek) kaç dakika olarak gelir.',
    introEn:
      'The easiest way to ask the way is Kako da stignem do...? The preposition do takes the genitive: do stanice, do muzeja, do centra. You ask about the distance with Da li je daleko?, and the answer comes in metres, kilometres or minutes peške (on foot).',
    examples: [
      { serbian: 'Kako da stignem do stanice?', turkish: 'İstasyona nasıl giderim?', english: 'How do I get to the station?' },
      { serbian: 'Do centra ima otprilike dva kilometra.', turkish: 'Merkeze yaklaşık iki kilometre var.', english: 'It is about two kilometres to the centre.' },
      { serbian: 'Gde se nalazi muzej?', turkish: 'Müze nerede bulunuyor?', english: 'Where is the museum located?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Izvinite, kako da stignem do muzeja?', turkish: 'Affedersiniz, müzeye nasıl giderim?', english: 'Excuse me, how do I get to the museum?' },
      { ...PASSERBY, serbian: 'Idete pravo, pa levo.', turkish: 'Düz gidiyorsunuz, sonra sola.', english: 'You go straight on, then left.' },
      { ...MARKO, serbian: 'Da li je daleko?', turkish: 'Uzak mı?', english: 'Is it far?' },
      { ...PASSERBY, serbian: 'Ne, blizu je. Otprilike deset minuta peške.', turkish: 'Hayır, yakın. Yürüyerek yaklaşık on dakika.', english: 'No, it is close. About ten minutes on foot.' },
      { ...MARKO, serbian: 'Dobro, volim da pešačim.', turkish: 'İyi, yürümeyi severim.', english: 'Good, I like walking.' },
      { ...PASSERBY, serbian: 'Ulica ide uzbrdo, ali je blizu.', turkish: 'Cadde yokuş yukarı çıkıyor ama yakın.', english: 'The street goes uphill, but it is close.' },
    ],
  },
  // u46: Durakta (directions: toplu taşıma)
  u46_l3: {
    introTr:
      'Beograd\'da otobüs, tramvay ve troleybüs var; hepsinin bir hat numarası (linija) vardır. Durakta sefer saatleri (red vožnje) asılıdır. Aktarma yapmak presesti, araçtan inmek sići, otobüsü kaçırmak propustiti demektir.',
    introEn:
      'Belgrade has buses, trams and trolleybuses, and each has a line number (linija). The timetable (red vožnje) hangs at the stop. To change is presesti, to get off is sići, and to miss the bus is propustiti.',
    examples: [
      { serbian: 'Linija broj dva ide do centra.', turkish: 'İki numaralı hat merkeze gidiyor.', english: 'Line number two goes to the centre.' },
      { serbian: 'Red vožnje je na stajalištu.', turkish: 'Sefer saatleri durakta.', english: 'The timetable is at the stop.' },
      { serbian: 'Treba da presednem na trgu.', turkish: 'Meydanda aktarma yapmam lazım.', english: 'I need to change at the square.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kako da stignem do stanice?', turkish: 'Marko, istasyona nasıl giderim?', english: 'Marko, how do I get to the station?' },
      { ...MARKO, serbian: 'Trolejbus broj dva. Stajalište je preko puta.', turkish: 'İki numaralı troleybüs. Durak karşıda.', english: 'Trolleybus number two. The stop is across the road.' },
      { ...ANA, serbian: 'Moram da presednem?', turkish: 'Aktarma yapmam gerekiyor mu?', english: 'Do I have to change?' },
      { ...MARKO, serbian: 'Ne, nema presedanja. Siđeš kod mosta.', turkish: 'Hayır, aktarma yok. Köprünün orada inersin.', english: 'No, there is no change. You get off by the bridge.' },
      { ...ANA, serbian: 'Brzo, trolejbus je ovde! Ne želim da propustim trolejbus.', turkish: 'Çabuk, troleybüs burada! Troleybüsü kaçırmak istemiyorum.', english: 'Quick, the trolleybus is here! I don\'t want to miss the trolleybus.' },
      { ...MARKO, serbian: 'Imaš kartu? Kontrolor je u trolejbusu.', turkish: 'Biletin var mı? Kontrolör troleybüste.', english: 'Do you have a ticket? The inspector is on the trolleybus.' },
    ],
  },
  // u46: Yolcular ve Yayalar (directions: taksi, varış)
  u46_l4: {
    introTr:
      'Taksiye binince şoför önce nereye gittiğini sorar. Odvesti birini bir yere götürmek, stići bir yere varmak demektir. İkisi de bitmiş fiildir ve çoğu zaman da ile gelir: Možete li da me odvedete do hotela?',
    introEn:
      'When you get into a taxi, the driver first asks where you are going. Odvesti means to take someone somewhere, and stići means to arrive. Both are completed verbs and usually come after da: Možete li da me odvedete do hotela?',
    examples: [
      { serbian: 'Možete li da stanete ovde?', turkish: 'Burada durabilir misiniz?', english: 'Can you stop here?' },
      { serbian: 'U autobusu ima mnogo putnika.', turkish: 'Otobüste çok yolcu var.', english: 'There are many passengers on the bus.' },
      { serbian: 'Usput kupujem hleb.', turkish: 'Yolda ekmek alıyorum.', english: 'I buy bread on the way.' },
    ],
    dialogue: [
      { ...TAXI_DRIVER, serbian: 'Dobar dan, izvolite!', turkish: 'İyi günler, buyurun!', english: 'Good afternoon, go ahead!' },
      { ...ANA, serbian: 'Do aerodroma, molim. Možete li da stanete usput kod banke?', turkish: 'Havalimanına, lütfen. Yolda bankanın önünde durabilir misiniz?', english: 'To the airport, please. Can you stop at the bank on the way?' },
      { ...TAXI_DRIVER, serbian: 'Može. Danas nema gužve.', turkish: 'Olur. Bugün trafik yok.', english: 'Sure. There is no traffic today.' },
      { ...ANA, serbian: 'Dobro. Plaćam karticom.', turkish: 'İyi. Kartla ödüyorum.', english: 'Good. I am paying by card.' },
      { ...TAXI_DRIVER, serbian: 'Nema problema.', turkish: 'Sorun değil.', english: 'No problem.' },
    ],
  },
  // u46: Ana Cadde (directions: şehir, semt)
  u46_l5: {
    introTr:
      'Şehir merkezden, semtlerden (naselje) ve banliyöden (predgrađe) oluşur. Glavni ve gradski -i ile biten sıfatlardır: glavna ulica, gradski prevoz. Direktan autobus aktarmasız gider.',
    introEn:
      'A city is made of the centre, neighbourhoods (naselje) and the suburbs (predgrađe). Glavni and gradski are adjectives in -i: glavna ulica, gradski prevoz. A direktan autobus goes without a change.',
    examples: [
      { serbian: 'Živim u naselju blizu centra.', turkish: 'Merkeze yakın bir semtte yaşıyorum.', english: 'I live in a neighbourhood near the centre.' },
      { serbian: 'Glavna ulica je veoma prometna.', turkish: 'Ana cadde çok işlek.', english: 'The main street is very busy.' },
      { serbian: 'Gradski autobus ide do predgrađa.', turkish: 'Şehir otobüsü banliyöye kadar gidiyor.', english: 'The city bus goes to the suburbs.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde živiš?', turkish: 'Ana, nerede yaşıyorsun?', english: 'Ana, where do you live?' },
      { ...ANA, serbian: 'U predgrađu. Ima direktan autobus do centra.', turkish: 'Banliyöde. Merkeze direkt otobüs var.', english: 'In the suburbs. There is a direct bus to the centre.' },
      { ...MARKO, serbian: 'A gde je naselje?', turkish: 'Peki semt nerede?', english: 'And where is the neighbourhood?' },
      { ...ANA, serbian: 'Blizu bulevara. Kod spomenika je stajalište.', turkish: 'Bulvarın yakınında. Anıtın yanında durak var.', english: 'Near the boulevard. There is a stop by the monument.' },
      { ...MARKO, serbian: 'Znam, bulevar je prometan!', turkish: 'Biliyorum, bulvar işlek!', english: 'I know, the boulevard is busy!' },
      { ...ANA, serbian: 'Da, ali naselje je lepo.', turkish: 'Evet, ama semt güzel.', english: 'Yes, but the neighbourhood is nice.' },
    ],
  },
  // 26 Kasım (08:00 turu): u47 gün düzeni dersleri kelime partisiyle birlikte yazıldı (D1 sırasının ötesinde; test girişi olan her dersi sınar).
  // u47: Günaydın! (routine: uyanmak, çalar saat, sıralama)
  u47_l1: {
    introTr:
      'Sabah şu ayrım karışmasın: se ile kendin uyanırsın (budim se, probudim se), se olmadan birini uyandırırsın (Probudi me u sedam). Sırayı prvo (önce), pa / onda (sonra) ve čim (... yapar yapmaz) kurar: Čim se probudim, umivam se. Tačno saatin tam olduğunu söyler: tačno u sedam.',
    introEn:
      'Keep one morning difference apart: with se you wake up yourself (budim se, probudim se), without se you wake someone else (Probudi me u sedam). The order of things comes with prvo (first), pa / onda (then) and čim (as soon as): Čim se probudim, umivam se. Tačno says the time is sharp: tačno u sedam.',
    examples: [
      { serbian: 'Budilnik zvoni tačno u sedam.', turkish: 'Çalar saat tam yedide çalıyor.', english: 'The alarm clock rings at seven sharp.' },
      { serbian: 'Čim se probudim, umivam se.', turkish: 'Uyanır uyanmaz yüzümü yıkarım.', english: 'As soon as I wake up, I wash my face.' },
      { serbian: 'Prvo nameštam krevet, pa pijem kafu.', turkish: 'Önce yatağımı toplarım, sonra kahve içerim.', english: 'First I make the bed, then I drink coffee.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, budilnik zvoni!', turkish: 'Marko, çalar saat çalıyor!', english: 'Marko, the alarm clock is ringing!' },
      { ...MARKO, serbian: 'Koliko je sati?', turkish: 'Saat kaç?', english: 'What time is it?' },
      { ...ANA, serbian: 'Tačno sedam. Ti si podesio budilnik.', turkish: 'Tam yedi. Çalar saati sen kurdun.', english: 'Seven sharp. You set the alarm.' },
      { ...MARKO, serbian: 'Probudi me za deset minuta!', turkish: 'Beni on dakika sonra uyandır!', english: 'Wake me up in ten minutes!' },
      { ...ANA, serbian: 'Ne može. Prepodne idemo kod bake.', turkish: 'Olmaz. Öğleden önce büyükanneye gidiyoruz.', english: 'No way. Before noon we are going to Grandma\'s.' },
      { ...MARKO, serbian: 'Dobro, dobro. Prvo kafa!', turkish: 'Tamam, tamam. Önce kahve!', english: 'All right, all right. Coffee first!' },
    ],
  },
  // u47: Banyoda (routine: banyo eşyaları, dönüşlü fiiller)
  u47_l2: {
    introTr:
      'Banyo fiillerinin çoğu dönüşlüdür: se, işi kişinin kendine yaptığını gösterir (češljam se, brijem se, šminkam se). Se olmadan iş başkasına yapılır: Mama češlja sestru. Brijati, piti gibi -ati ile bitse de -em alır: brijem, briješ.',
    introEn:
      'Most bathroom verbs are reflexive: se shows you do it to yourself (češljam se, brijem se, šminkam se). Without se you do it to someone else: Mama češlja sestru. Brijati ends in -ati but, like piti, takes -em: brijem, briješ.',
    examples: [
      { serbian: 'Marko se brije ujutru.', turkish: 'Marko sabahları tıraş olur.', english: 'Marko shaves in the morning.' },
      { serbian: 'Majka češlja sestru ispred ogledala.', turkish: 'Annem aynanın önünde kız kardeşimin saçını tarıyor.', english: 'Mother is combing my sister\'s hair in front of the mirror.' },
      { serbian: 'Nema više šampona.', turkish: 'Şampuanımız kalmadı.', english: 'We have run out of shampoo.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je brijač?', turkish: 'Ana, tıraş makinesi nerede?', english: 'Ana, where is the razor?' },
      { ...ANA, serbian: 'U kupatilu, pored šampona.', turkish: 'Banyoda, şampuanın yanında.', english: 'In the bathroom, next to the shampoo.' },
      { ...MARKO, serbian: 'A češalj?', turkish: 'Ya tarak?', english: 'And the comb?' },
      { ...ANA, serbian: 'I češalj je tamo. Zašto pitaš?', turkish: 'Tarak da orada. Neden soruyorsun?', english: 'The comb is there too. Why do you ask?' },
      { ...MARKO, serbian: 'Imam sastanak. Brijem se i češljam se.', turkish: 'Toplantım var. Tıraş olup saçımı tarıyorum.', english: 'I have a meeting. I am shaving and combing my hair.' },
      { ...ANA, serbian: 'Lepa frizura! I malo parfema!', turkish: 'Güzel saç! Biraz da parfüm!', english: 'Nice hairstyle! And a little perfume!' },
    ],
  },
  // u47: Hazırlanıyorum (routine: hazırlanmak, kilitlemek, sabah ve iş sıfatları)
  u47_l3: {
    introTr:
      'Hafta içi sabahları acele geçer: spremam se (hazırlanırım), obujem se (ayakkabımı giyerim), zaključam vrata (kapıyı kilitlerim). Radni ve jutarnji sıfattır, ismin cinsine uyar: radni dan, jutarnja kafa, radno vreme.',
    introEn:
      'Weekday mornings are a rush: spremam se (I get ready), obujem se (I put on my shoes), zaključam vrata (I lock the door). Radni and jutarnji are adjectives and follow the gender of the noun: radni dan, jutarnja kafa, radno vreme.',
    examples: [
      { serbian: 'Spremam se za posao pola sata.', turkish: 'İşe yarım saat hazırlanırım.', english: 'I spend half an hour getting ready for work.' },
      { serbian: 'Pre posla hranim mačku i zaključam vrata.', turkish: 'İşten önce kediyi besler, kapıyı kilitlerim.', english: 'Before work I feed the cat and lock the door.' },
      { serbian: 'Doručak je važan obrok.', turkish: 'Kahvaltı önemli bir öğündür.', english: 'Breakfast is an important meal.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li se spremaš?', turkish: 'Marko, hazırlanıyor musun?', english: 'Marko, are you getting ready?' },
      { ...MARKO, serbian: 'Da, samo da se obujem.', turkish: 'Evet, bir ayakkabılarımı giyeyim.', english: 'Yes, just let me put on my shoes.' },
      { ...ANA, serbian: 'Da li si hranio mačku?', turkish: 'Kediyi besledin mi?', english: 'Did you feed the cat?' },
      { ...MARKO, serbian: 'Da. I zaključao sam prozor.', turkish: 'Evet. Pencereyi de kilitledim.', english: 'Yes. And I locked the window.' },
      { ...ANA, serbian: 'Dobro. A raspored danas?', turkish: 'İyi. Peki bugünkü program?', english: 'Good. And today\'s schedule?' },
      { ...MARKO, serbian: 'Pun. Imam sastanak u devet.', turkish: 'Dolu. Dokuzda toplantım var.', english: 'Full. I have a meeting at nine.' },
    ],
  },
  // u47: Saat Kaçta? (routine: buçuk, çeyrek, sıklık)
  u47_l4: {
    introTr:
      'Dikkat: pola osam "sekizin yarısı", yani yedi buçuktur (sekiz buçuk değil!). Çeyrekte i (geçe) ve do (var) kullanılır: osam i četvrt (sekizi çeyrek geçe), četvrt do devet (dokuza çeyrek var). Sıklığı jednom / dvaput nedeljno (haftada bir / iki kez) söyler.',
    introEn:
      'Careful: pola osam is "half of eight", so it means half past seven (not half past eight!). Quarters use i (past) and do (to): osam i četvrt (a quarter past eight), četvrt do devet (a quarter to nine). How often is jednom / dvaput nedeljno (once / twice a week).',
    examples: [
      { serbian: 'Čas je u pola osam.', turkish: 'Ders yedi buçukta.', english: 'The lesson is at half past seven.' },
      { serbian: 'Ručak traje pola sata.', turkish: 'Öğle yemeği yarım saat sürüyor.', english: 'Lunch lasts half an hour.' },
      { serbian: 'Dvaput nedeljno idem na bazen.', turkish: 'Haftada iki kez yüzme havuzuna giderim.', english: 'I go to the swimming pool twice a week.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'U koliko sati je film?', turkish: 'Film saat kaçta?', english: 'What time is the film?' },
      { ...ANA, serbian: 'U pola osam.', turkish: 'Yedi buçukta.', english: 'At half past seven.' },
      { ...MARKO, serbian: 'Pola osam? Ali sada je već sedam!', turkish: 'Yedi buçuk mu? Ama şimdi saat zaten yedi!', english: 'Half past seven? But it is already seven now!' },
      { ...ANA, serbian: 'Znam. Imam podsetnik u kalendaru.', turkish: 'Biliyorum. Takvimde hatırlatıcım var.', english: 'I know. I have a reminder in my calendar.' },
      { ...MARKO, serbian: 'Koliko traje film?', turkish: 'Film ne kadar sürüyor?', english: 'How long is the film?' },
      { ...ANA, serbian: 'Dva sata. Kod kuće smo u pola deset.', turkish: 'İki saat. Dokuz buçukta evdeyiz.', english: 'Two hours. We will be home at half past nine.' },
    ],
  },
  // u47: Akşam ve Hafta Sonu (routine: dışarı çıkmak, yatmak, uykuya dalmak)
  u47_l5: {
    introTr:
      'Vikendom "hafta sonları" demektir: düzenli olarak her hafta sonu. Leći (yatmak) ve zaspati (uykuya dalmak) bir anı anlatır, ama alışkanlıkta da şimdiki zamanla söylenir: Uveče legnem u deset i odmah zaspim. Zaspati -ati ile bitse de -im alır: zaspim, zaspiš.',
    introEn:
      'Vikendom means "at weekends": every weekend, as a habit. Leći (to go to bed) and zaspati (to fall asleep) describe a moment, but for habits they are still used in the present: Uveče legnem u deset i odmah zaspim. Zaspati ends in -ati but takes -im: zaspim, zaspiš.',
    examples: [
      { serbian: 'Vikendom izlazimo u grad.', turkish: 'Hafta sonları şehre çıkarız.', english: 'At weekends we go out into town.' },
      { serbian: 'Posle ručka beba odspava.', turkish: 'Öğle yemeğinden sonra bebek biraz kestirir.', english: 'After lunch the baby has a nap.' },
      { serbian: 'Uveče legnem u deset i odmah zaspim.', turkish: 'Akşam onda yatarım ve hemen uykuya dalarım.', english: 'In the evening I go to bed at ten and fall asleep straight away.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Kako provodiš slobodno vreme?', turkish: 'Boş zamanını nasıl geçiriyorsun?', english: 'How do you spend your free time?' },
      { ...MARKO, serbian: 'Vikendom izlazim u grad. A ti?', turkish: 'Hafta sonları şehre çıkıyorum. Ya sen?', english: 'At weekends I go out into town. And you?' },
      { ...ANA, serbian: 'Ja uveče volim šetnju pored reke.', turkish: 'Ben akşamları nehir kenarında yürüyüşü severim.', english: 'In the evening I love a walk by the river.' },
      { ...MARKO, serbian: 'A posle šetnje?', turkish: 'Peki yürüyüşten sonra?', english: 'And after the walk?' },
      { ...ANA, serbian: 'Gledam film i brzo zaspim.', turkish: 'Film izlerim ve çabucak uykuya dalarım.', english: 'I watch a film and soon fall asleep.' },
      { ...MARKO, serbian: 'I ja! Uvek zaspim pre kraja filma.', turkish: 'Ben de! Hep film bitmeden uyuyakalırım.', english: 'Me too! I always fall asleep before the end of the film.' },
    ],
  },
  // 27 Kasım (08:00 turu): u48 iş hayatı dersleri, A2'nin ilk ünitesi, kelime partisiyle birlikte yazıldı.
  // u48: İş Arıyorum (work: başvuru, mülakat)
  u48_l1: {
    introTr:
      'A2 bölümünün ilk ünitesi iş hayatı. İş ararken bir konkurs (açık pozisyon) bulursun, biografija (özgeçmiş) gönderirsin, sonra intervju (mülakat) olursun. Başvurmak ve işe girmek dönüşlüdür: prijaviti se na konkurs, zaposliti se u banci; geçmişte se yerinde kalır: Prijavio sam se.',
    introEn:
      'The first unit of the A2 section is about working life. Looking for a job, you find a konkurs (job opening), send your biografija (CV) and then go to an intervju (interview). Applying and getting a job are reflexive: prijaviti se na konkurs, zaposliti se u banci; in the past the se stays: Prijavio sam se.',
    examples: [
      { serbian: 'Prijavio sam se na konkurs.', turkish: 'Açık pozisyona başvurdum.', english: 'I applied for the job opening.' },
      { serbian: 'Sutra imam intervju u banci.', turkish: 'Yarın bankada mülakatım var.', english: 'Tomorrow I have an interview at the bank.' },
      { serbian: 'Tražim stalan posao, ne privremen.', turkish: 'Geçici değil, kalıcı bir iş arıyorum.', english: 'I am looking for a permanent job, not a temporary one.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li tražiš posao?', turkish: 'Marko, iş arıyor musun?', english: 'Marko, are you looking for a job?' },
      { ...MARKO, serbian: 'Da. Imam intervju u petak.', turkish: 'Evet. Cuma günü mülakatım var.', english: 'Yes. I have an interview on Friday.' },
      { ...ANA, serbian: 'Lepo! Koliko ima kandidata?', turkish: 'Güzel! Kaç aday var?', english: 'Nice! How many candidates are there?' },
      { ...MARKO, serbian: 'Pet. Poslao sam biografiju prošle nedelje.', turkish: 'Beş. Özgeçmişimi geçen hafta gönderdim.', english: 'Five. I sent my CV last week.' },
      { ...ANA, serbian: 'Da li je posao stalan?', turkish: 'İş kalıcı mı?', english: 'Is the job permanent?' },
      { ...MARKO, serbian: 'Da. I radno mesto je u centru.', turkish: 'Evet. Üstelik iş yeri merkezde.', english: 'Yes. And the workplace is in the centre.' },
    ],
  },
  // u48: Ofiste (work: iş arkadaşı, rapor, sunum)
  u48_l2: {
    introTr:
      'Kolega (iş arkadaşı) -a ile bitse de eril bir isimdir: moj kolega, dobar kolega. Çekimde -a isimleri gibi davranır: sa kolegom, pomažem kolegi (*kolezi değil); kadın iş arkadaşı koleginica. Organizovati, kupovati gibi -uj- alır: organizujem sastanak.',
    introEn:
      'Kolega (colleague) ends in -a but is a masculine noun: moj kolega, dobar kolega. It declines like -a nouns: sa kolegom, pomažem kolegi (not *kolezi); a female colleague is koleginica. Organizovati takes -uj-, like kupovati: organizujem sastanak.',
    examples: [
      { serbian: 'Kolega piše izveštaj.', turkish: 'İş arkadaşım rapor yazıyor.', english: 'My colleague is writing a report.' },
      { serbian: 'Izveštaj je u fascikli na stolu.', turkish: 'Rapor masanın üstündeki dosyada.', english: 'The report is in the folder on the desk.' },
      { serbian: 'Ko organizuje sastanak u ponedeljak?', turkish: 'Pazartesi toplantıyı kim düzenliyor?', english: 'Who is organising the meeting on Monday?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je izveštaj?', turkish: 'Ana, rapor nerede?', english: 'Ana, where is the report?' },
      { ...ANA, serbian: 'U fascikli, na stolu.', turkish: 'Dosyada, masanın üstünde.', english: 'In the folder, on the desk.' },
      { ...MARKO, serbian: 'Hvala. Danas moram da predstavim projekat.', turkish: 'Teşekkürler. Bugün projeyi sunmam gerek.', english: 'Thanks. Today I have to present the project.' },
      { ...ANA, serbian: 'Koliko traje prezentacija?', turkish: 'Sunum ne kadar sürüyor?', english: 'How long is the presentation?' },
      { ...MARKO, serbian: 'Deset minuta. Da li pišeš beleške?', turkish: 'On dakika. Not alır mısın?', english: 'Ten minutes. Will you take notes?' },
      { ...ANA, serbian: 'Naravno. I ceo tim.', turkish: 'Tabii. Bütün ekip de.', english: 'Of course. So will the whole team.' },
    ],
  },
  // u48: Patron ve Şirket (work: yönetmek, iş birliği, müzakere)
  u48_l3: {
    introTr:
      'Upravljati (yönetmek) yönetilen şeyi instrumentalde ister: upravljam firmom, *firmu değil. Sarađivati -ivati → -uj- alır ve "kiminle?" sorusuna sa + instrumental cevap verir: sarađujem sa kolegom. Poslovni sıfattır (poslovni ručak), poslovno zarftır: putujem poslovno.',
    introEn:
      'Upravljati (to run, to manage) puts what you run in the instrumental: upravljam firmom, not *firmu. Sarađivati changes -ivati to -uj- and answers "with whom?" with sa + instrumental: sarađujem sa kolegom. Poslovni is an adjective (poslovni ručak), poslovno an adverb: putujem poslovno.',
    examples: [
      { serbian: 'Vlasnik upravlja firmom dvadeset godina.', turkish: 'Sahip şirketi yirmi yıldır yönetiyor.', english: 'The owner has been running the company for twenty years.' },
      { serbian: 'Menadžer ide na službeni put.', turkish: 'Yönetici iş seyahatine gidiyor.', english: 'The manager is going on a business trip.' },
      { serbian: 'Šef je odobrio ugovor.', turkish: 'Patron sözleşmeyi onayladı.', english: 'The boss approved the contract.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Gde je menadžer danas?', turkish: 'Yönetici bugün nerede?', english: 'Where is the manager today?' },
      { ...MARKO, serbian: 'Putuje poslovno, u Nemačku.', turkish: 'İş için Almanya\'ya gidiyor.', english: 'He is travelling to Germany on business.' },
      { ...ANA, serbian: 'Opet? Šta radi tamo?', turkish: 'Yine mi? Orada ne yapıyor?', english: 'Again? What is he doing there?' },
      { ...MARKO, serbian: 'Pregovara o novom ugovoru.', turkish: 'Yeni sözleşmeyi müzakere ediyor.', english: 'He is negotiating a new contract.' },
      { ...ANA, serbian: 'Obavesti me kada se vrati.', turkish: 'Döndüğünde bana haber ver.', english: 'Let me know when he gets back.' },
      { ...MARKO, serbian: 'Dobro, nema problema.', turkish: 'Tamam, sorun değil.', english: 'All right, no problem.' },
    ],
  },
  // u48: Maaş ve Kariyer (work: zam, terfi, tam zamanlı)
  u48_l4: {
    introTr:
      'Maaş artışına povišica, terfiye unapređenje denir. Napredovati (yükselmek) ve zarađivati (kazanmak) yine -uj- alır: napredujem, zarađujem. Puno radno vreme tam zamanlı çalışmaktır; honorarno ise ek iş ya da serbest çalışmayı anlatır: radim honorarno.',
    introEn:
      'A pay rise is povišica and a promotion is unapređenje. Napredovati (to move up) and zarađivati (to earn) also take -uj-: napredujem, zarađujem. Puno radno vreme means working full time; honorarno describes extra or freelance work: radim honorarno.',
    examples: [
      { serbian: 'Posle godinu dana dobio sam povišicu.', turkish: 'Bir yıl sonra zam aldım.', english: 'After a year I got a pay rise.' },
      { serbian: 'Radim puno radno vreme, a uveče honorarno.', turkish: 'Tam zamanlı çalışıyorum, akşamları da ek iş yapıyorum.', english: 'I work full time, and part-time in the evenings.' },
      { serbian: 'Ona brzo napreduje i dobro zarađuje.', turkish: 'Hızla yükseliyor ve iyi kazanıyor.', english: 'She is moving up fast and earns well.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, dobila sam unapređenje!', turkish: 'Marko, terfi aldım!', english: 'Marko, I got a promotion!' },
      { ...MARKO, serbian: 'Lepo! A povišicu?', turkish: 'Güzel! Peki zam?', english: 'Nice! And a pay rise?' },
      { ...ANA, serbian: 'I povišicu. Rezultat je bio dobar.', turkish: 'Zam da. Sonuç iyiydi.', english: 'A pay rise too. The result was good.' },
      { ...MARKO, serbian: 'Ja još radim honorarno.', turkish: 'Ben hâlâ ek iş olarak çalışıyorum.', english: 'I still work part-time.' },
      { ...ANA, serbian: 'Zašto ne radiš puno radno vreme?', turkish: 'Neden tam zamanlı çalışmıyorsun?', english: 'Why don\'t you work full time?' },
      { ...MARKO, serbian: 'Volim slobodno vreme!', turkish: 'Boş zamanımı seviyorum!', english: 'I love my free time!' },
    ],
  },
  // u48: İyi Bir Çalışan (work: hastalık izni, istifa, sıfatlar)
  u48_l5: {
    introTr:
      'Dati otkaz kendi isteğinle işten ayrılmaktır (Dala je otkaz); patron birini çıkarırsa otpustiti kullanılır (Firma je otpustila deset radnika). Hasta olan bolovanje\'ye çıkar: na bolovanju sam (lokativ). Odgovoran, stručan, zahtevan ve profesionalan dişilde a\'yı düşürür: odgovorna, stručna.',
    introEn:
      'Dati otkaz means leaving a job of your own will (Dala je otkaz); when the boss lets someone go, the verb is otpustiti (Firma je otpustila deset radnika). When you are ill you go on bolovanje: na bolovanju sam (locative). Odgovoran, stručan, zahtevan and profesionalan drop the a in the feminine: odgovorna, stručna.',
    examples: [
      { serbian: 'Kolega je na bolovanju ceo mesec.', turkish: 'İş arkadaşım bütün ay hastalık izninde.', english: 'My colleague is on sick leave for the whole month.' },
      { serbian: 'Dobar radnik je stručan i odgovoran.', turkish: 'İyi bir çalışan işinin ehli ve sorumludur.', english: 'A good worker is skilled and responsible.' },
      { serbian: 'Posle prakse imamo obuku.', turkish: 'Stajdan sonra eğitimimiz var.', english: 'After the internship we have training.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, zašto si dao otkaz?', turkish: 'Marko, neden istifa ettin?', english: 'Marko, why did you quit?' },
      { ...MARKO, serbian: 'Posao je bio previše zahtevan.', turkish: 'İş çok fazla emek istiyordu.', english: 'The job was too demanding.' },
      { ...ANA, serbian: 'A šef?', turkish: 'Ya patron?', english: 'And the boss?' },
      { ...MARKO, serbian: 'Bio je loš šef. Otpustio je dva kolege.', turkish: 'Kötü bir patrondu. İki iş arkadaşımı işten çıkardı.', english: 'He was a bad boss. He fired two colleagues.' },
      { ...ANA, serbian: 'Da li si sada nezaposlen?', turkish: 'Şimdi işsiz misin?', english: 'Are you unemployed now?' },
      { ...MARKO, serbian: 'Ne, od ponedeljka sam na praksi u banci.', turkish: 'Hayır, pazartesiden itibaren bankada stajdayım.', english: 'No, from Monday I am on an internship at a bank.' },
    ],
  },
  // 28 Kasım (02:00 turu): u49 okul ve üniversite dersleri, A2'nin ikinci ünitesi, kelime partisiyle birlikte yazıldı.
  // u49: Fakülteye Kayıt (education: giriş sınavı, kayıt, burs)
  u49_l1: {
    introTr:
      'A2 bölümünün ikinci ünitesi okul ve üniversite. Fakülteye girmek için önce prijemni ispit (giriş sınavı) olunur, sonra fakülteye kaydolunur: upisati fakultet (upišem, pisati → pišem gibi). Birinci sınıf öğrencisine brucoš denir; dönem semestar, harç školarina, burs stipendija.',
    introEn:
      'The second unit of the A2 section is about school and university. To get in you first sit the prijemni ispit (entrance exam), then you enrol: upisati fakultet (upišem, like pisati → pišem). A first-year student is a brucoš; the term is a semestar, the fee is školarina and a grant is a stipendija.',
    examples: [
      { serbian: 'Sestra želi da upiše fakultet.', turkish: 'Kız kardeşim bir fakülteye kaydolmak istiyor.', english: 'My sister wants to enrol at a university.' },
      { serbian: 'Prijemni ispit je težak, ali važan.', turkish: 'Giriş sınavı zor ama önemli.', english: 'The entrance exam is hard but important.' },
      { serbian: 'Svaki semestar plaćam školarinu.', turkish: 'Her dönem harç ödüyorum.', english: 'I pay the tuition fee every semester.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, koji smer studiraš?', turkish: 'Marko, hangi bölümde okuyorsun?', english: 'Marko, what are you studying?' },
      { ...MARKO, serbian: 'Hemiju. Ja sam brucoš.', turkish: 'Kimya. Birinci sınıftayım.', english: 'Chemistry. I am a fresher.' },
      { ...ANA, serbian: 'Da li je školarina skupa?', turkish: 'Harç pahalı mı?', english: 'Is the tuition fee expensive?' },
      { ...MARKO, serbian: 'Da, ali imam stipendiju. A ti, na kojoj si godini?', turkish: 'Evet, ama bursum var. Ya sen, kaçıncı sınıftasın?', english: 'It is, but I have a scholarship. And you, what year are you in?' },
      { ...ANA, serbian: 'Ja studiram engleski. Imam još dva semestra.', turkish: 'Ben İngilizce okuyorum. İki dönemim daha var.', english: 'I study English. I have two more semesters.' },
    ],
  },
  // u49: Derste (education: amfi, zorunlu / seçmeli, devamsızlık)
  u49_l2: {
    introTr:
      'Üniversitede ders predavanje\'dir ve çoğu zaman amfiteatar\'da (amfi) olur. Dersi veren predaje: predavati → predajem (davati → dajem gibi). Bir ders obavezan (zorunlu) ya da izborni (seçmeli) olur; gelmediğin her ders bir izostanak (devamsızlık).',
    introEn:
      'At university a lecture is a predavanje, usually held in the amfiteatar (lecture hall). The lecturer predaje: predavati → predajem (like davati → dajem). A course is obavezan (compulsory) or izborni (elective); every class you miss is an izostanak (absence).',
    examples: [
      { serbian: 'Profesor predaje istoriju.', turkish: 'Profesör tarih dersi veriyor.', english: 'The professor teaches history.' },
      { serbian: 'Predavanje je u amfiteatru.', turkish: 'Ders amfide.', english: 'The lecture is in the lecture hall.' },
      { serbian: 'Ovo predavanje je obavezno.', turkish: 'Bu ders zorunlu.', english: 'This lecture is compulsory.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li je hemija obavezan predmet?', turkish: 'Ana, kimya zorunlu ders mi?', english: 'Ana, is chemistry a compulsory subject?' },
      { ...ANA, serbian: 'Ne, izborni je. Ali ja uvek pohađam predavanja.', turkish: 'Hayır, seçmeli. Ama ben derslere hep devam ediyorum.', english: 'No, it is an elective. But I always attend the lectures.' },
      { ...MARKO, serbian: 'Ja imam dva izostanka.', turkish: 'Benim iki devamsızlığım var.', english: 'I have two absences.' },
      { ...ANA, serbian: 'Onda moraš da čitaš udžbenik.', turkish: 'O zaman ders kitabını okuman lazım.', english: 'Then you have to read the textbook.' },
      { ...MARKO, serbian: 'Znam. Gradivo je teško.', turkish: 'Biliyorum. Konular zor.', english: 'I know. The material is hard.' },
    ],
  },
  // u49: Sınavlar (education: polagati / položiti / pasti, yazılı / sözlü)
  u49_l3: {
    introTr:
      'Sınava girmek polagati (polažem), sınavı geçmek položiti, sınavda kalmak pasti na ispitu (padnem; geçmişte pao sam). Sınav pismeni (yazılı) ya da usmeni (sözlü) olur, ara sınava kolokvijum denir.',
    introEn:
      'To take an exam is polagati (polažem), to pass it is položiti, to fail it is pasti na ispitu (padnem; in the past pao sam). An exam is pismeni (written) or usmeni (oral), and a midterm is a kolokvijum.',
    examples: [
      { serbian: 'Sutra polažem usmeni ispit.', turkish: 'Yarın sözlü sınava giriyorum.', english: 'Tomorrow I am taking an oral exam.' },
      { serbian: 'Položila je ispit iz hemije.', turkish: 'Kimya sınavını geçti.', english: 'She passed the chemistry exam.' },
      { serbian: 'Marko je pao na kolokvijumu.', turkish: 'Marko ara sınavda kaldı.', english: 'Marko failed the midterm.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Sutra polažem pismeni ispit iz hemije.', turkish: 'Yarın kimyadan yazılı sınava giriyorum.', english: 'Tomorrow I am taking a written chemistry exam.' },
      { ...MARKO, serbian: 'Srećno na ispitu! Ja sam položio ispit prošle nedelje.', turkish: 'Sınavda başarılar! Ben sınavı geçen hafta geçtim.', english: 'Good luck in the exam! I passed the exam last week.' },
      { ...ANA, serbian: 'Lepo! A ocena?', turkish: 'Güzel! Ya not?', english: 'Nice! And the grade?' },
      { ...MARKO, serbian: 'Pet! Sada imam dobar prosek.', turkish: 'Beş! Şimdi ortalamam iyi.', english: 'A five! Now I have a good average.' },
      { ...ANA, serbian: 'Da li ti prepisuješ?', turkish: 'Sen kopya çekiyor musun?', english: 'Do you cheat?' },
      { ...MARKO, serbian: 'Ne! Profesor sve vidi.', turkish: 'Hayır! Profesör her şeyi görüyor.', english: 'No! The professor sees everything.' },
    ],
  },
  // u49: Lisede (education: gimnazija, matura, lektira)
  u49_l4: {
    introTr:
      'Sırbistan\'da genel liseye gimnazija denir; dört yılın sonunda matura (bitirme sınavı) vardır. Derste lektira (zorunlu okuma kitabı) okunur ve onun hakkında esej yazılır.',
    introEn:
      'In Serbia a general secondary school is a gimnazija, and after four years comes the matura (leaving exam). In class you read the lektira (set book) and write an esej about it.',
    examples: [
      { serbian: 'Pišem esej o lektiri.', turkish: 'Okuma kitabı hakkında kompozisyon yazıyorum.', english: 'I am writing an essay about the set book.' },
      { serbian: 'Učitelj nema kredu.', turkish: 'Öğretmenin tebeşiri yok.', english: 'The teacher has no chalk.' },
      { serbian: 'Pernica je u torbi.', turkish: 'Kalem kutusu çantada.', english: 'The pencil case is in the bag.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radiš?', turkish: 'Ana, ne yapıyorsun?', english: 'Ana, what are you doing?' },
      { ...ANA, serbian: 'Čitam lektiru. Sutra pišemo esej.', turkish: 'Okuma kitabını okuyorum. Yarın kompozisyon yazıyoruz.', english: 'I am reading the set book. Tomorrow we are writing an essay.' },
      { ...MARKO, serbian: 'Kada je matura?', turkish: 'Bitirme sınavı ne zaman?', english: 'When is the leaving exam?' },
      { ...ANA, serbian: 'Za dva meseca. Ali prvo idemo na ekskurziju.', turkish: 'İki ay sonra. Ama önce okul gezisine gidiyoruz.', english: 'In two months. But first we are going on a school trip.' },
      { ...MARKO, serbian: 'Lepo! Gde idete?', turkish: 'Güzel! Nereye gidiyorsunuz?', english: 'Nice! Where are you going?' },
      { ...ANA, serbian: 'Na more.', turkish: 'Denize.', english: 'To the seaside.' },
    ],
  },
  // u49: Öğrenci Hayatı (education: yurt, yemekhane, okuma salonu, mezun olmak)
  u49_l5: {
    introTr:
      'Pek çok öğrenci studentski dom\'da (öğrenci yurdu) kalır, menza\'da yemek yer, čitaonica\'da ders çalışır. Mezun olmak diplomirati: Diplomirala sam prošle godine.',
    introEn:
      'Many students live in a studentski dom (student hall), eat in the menza and study in the čitaonica (reading room). To graduate is diplomirati: Diplomirala sam prošle godine.',
    examples: [
      { serbian: 'Studentski dom je blizu fakulteta.', turkish: 'Öğrenci yurdu fakülteye yakın.', english: 'The student hall is near the faculty.' },
      { serbian: 'Hrana u menzi je jeftina.', turkish: 'Yemekhanede yemek ucuz.', english: 'The food in the canteen is cheap.' },
      { serbian: 'Dobila je nagradu na takmičenju.', turkish: 'Yarışmada ödül kazandı.', english: 'She won a prize in the competition.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li je studentski dom daleko?', turkish: 'Marko, öğrenci yurdu uzak mı?', english: 'Marko, is the student hall far?' },
      { ...MARKO, serbian: 'Ne, blizu je. Ručam u menzi.', turkish: 'Hayır, yakın. Öğle yemeğini yemekhanede yiyorum.', english: 'No, it is close. I have lunch in the canteen.' },
      { ...ANA, serbian: 'A gde učiš?', turkish: 'Peki nerede ders çalışıyorsun?', english: 'And where do you study?' },
      { ...MARKO, serbian: 'U čitaonici. Tamo je tiho.', turkish: 'Okuma salonunda. Orası sessiz.', english: 'In the reading room. It is quiet there.' },
      { ...ANA, serbian: 'Kada diplomiraš?', turkish: 'Ne zaman mezun oluyorsun?', english: 'When do you graduate?' },
      { ...MARKO, serbian: 'Sledeće godine.', turkish: 'Gelecek yıl.', english: 'Next year.' },
    ],
  },
  // 28 Kasım (03:00 turu): u50 medya dersleri, A2'nin üçüncü ünitesi, kelime partisiyle birlikte yazıldı.
  // u50: Haberler ve Gazeteler (media: vest, novine, časopis, članak)
  u50_l1: {
    introTr:
      'A2 bölümünün üçüncü ünitesi medya: haber vest\'tir ve ünsüzle bitse de dişildir (dobra vest, reč gibi). Gazete novine yalnızca çoğuldur; tek bir gazete de "novine" (Ove novine su nove). Dergi časopis, makale članak (kayan a: članka), başlık naslov.',
    introEn:
      'The third unit of the A2 section is about the media: a piece of news is a vest, and although it ends in a consonant it is feminine (dobra vest, like reč). A newspaper, novine, is plural only; one newspaper is still "novine" (Ove novine su nove). A magazine is a časopis, an article a članak (fleeting a: članka), a headline a naslov.',
    examples: [
      { serbian: 'Deda čita novine.', turkish: 'Dedem gazete okuyor.', english: 'Grandpa is reading the newspaper.' },
      { serbian: 'Članak ima dobar naslov.', turkish: 'Makalenin başlığı iyi.', english: 'The article has a good headline.' },
      { serbian: 'Pretplatila sam se na časopis.', turkish: 'Dergiye abone oldum.', english: 'I subscribed to the magazine.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li čitaš novine?', turkish: 'Marko, gazete okuyor musun?', english: 'Marko, do you read the newspaper?' },
      { ...MARKO, serbian: 'Ne, ali imam pretplatu na časopis.', turkish: 'Hayır, ama bir dergiye aboneliğim var.', english: 'No, but I have a magazine subscription.' },
      { ...ANA, serbian: 'Koji časopis?', turkish: 'Hangi dergi?', english: 'Which magazine?' },
      { ...MARKO, serbian: 'Časopis o istoriji. Svaki članak je zanimljiv.', turkish: 'Tarih dergisi. Her makale ilginç.', english: 'A history magazine. Every article is interesting.' },
      { ...ANA, serbian: 'I ja!', turkish: 'Ben de!', english: 'Me too!' },
    ],
  },
  // u50: Televizyonda (media: emisija, serija, voditelj, gledalac, radio)
  u50_l2: {
    introTr:
      'Televizyon ya da radyo programı emisija, dizi serija, reklam reklama; sunucu voditelj, izleyici gledalac, dinleyici slušalac. -lac ile bitenlerde l çekimde o olur: gledalac → gledaoca, slušaocu; radio da erildir: na radiju. Yayınlamak emitovati → emitujem, canlı uživo.',
    introEn:
      'A TV or radio programme is an emisija, a series a serija, a commercial a reklama; the host is the voditelj, a viewer a gledalac, a listener a slušalac. In nouns in -lac the l turns into o in the cases: gledalac → gledaoca, slušaocu; radio is masculine too: na radiju. To broadcast is emitovati → emitujem, and live is uživo.',
    examples: [
      { serbian: 'Gledalac zove voditelja.', turkish: 'İzleyici sunucuyu arıyor.', english: 'A viewer is calling the host.' },
      { serbian: 'Emisija ide uživo.', turkish: 'Program canlı yayınlanıyor.', english: 'The show goes out live.' },
      { serbian: 'Uvek slušam radio.', turkish: 'Hep radyo dinlerim.', english: 'I always listen to the radio.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta gledaš?', turkish: 'Ana, ne izliyorsun?', english: 'Ana, what are you watching?' },
      { ...ANA, serbian: 'Kviz. Voditelj je jako zanimljiv.', turkish: 'Bilgi yarışması. Sunucu çok ilginç.', english: 'A quiz show. The host is really interesting.' },
      { ...MARKO, serbian: 'Da li je emisija uživo?', turkish: 'Program canlı mı?', english: 'Is the show live?' },
      { ...ANA, serbian: 'Da, i gledalac može da zove.', turkish: 'Evet, izleyici de arayabiliyor.', english: 'Yes, and a viewer can call in.' },
      { ...MARKO, serbian: 'Opet reklame! Idem da slušam radio.', turkish: 'Yine reklamlar! Gidip radyo dinleyeceğim.', english: 'Commercials again! I am off to listen to the radio.' },
    ],
  },
  // u50: Filmler ve Kayıtlar (media: dokumentarac, snimak, kritika, čuti)
  u50_l3: {
    introTr:
      'Belgesel dokumentarac (kayan a: dokumentarca), çizgi film crtani film, kayıt snimak (snimka); kaydetmek snimiti: snimim. Duymak čuti → čujem (piti → pijem gibi), geçmişte čuo. Bir arkadaşa ilk soru: Šta ima novo? (Ne var ne yok?)',
    introEn:
      'A documentary is a dokumentarac (fleeting a: dokumentarca), a cartoon a crtani film, a recording a snimak (snimka); to record is snimiti: snimim. To hear is čuti → čujem (like piti → pijem), past čuo. The first question to a friend: Šta ima novo? (What\'s new?)',
    examples: [
      { serbian: 'Gledamo crtani film.', turkish: 'Çizgi film izliyoruz.', english: 'We are watching a cartoon.' },
      { serbian: 'Snimio sam koncert telefonom.', turkish: 'Konseri telefonla kaydettim.', english: 'I filmed the concert on my phone.' },
      { serbian: 'Da li čuješ muziku?', turkish: 'Müziği duyuyor musun?', english: 'Can you hear the music?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Ćao, Marko! Šta ima novo?', turkish: 'Selam Marko! Ne var ne yok?', english: 'Hi, Marko! What\'s new?' },
      { ...MARKO, serbian: 'Gledao sam dokumentarac o Beogradu.', turkish: 'Belgrad hakkında bir belgesel izledim.', english: 'I watched a documentary about Belgrade.' },
      { ...ANA, serbian: 'Čula sam da je jako popularan.', turkish: 'Çok popüler olduğunu duydum.', english: 'I heard it is very popular.' },
      { ...MARKO, serbian: 'Da, i kritika je dobra.', turkish: 'Evet, eleştiriler de iyi.', english: 'Yes, and the reviews are good.' },
      { ...ANA, serbian: 'Imaš li snimak?', turkish: 'Kaydı var mı sende?', english: 'Do you have a recording?' },
    ],
  },
  // u50: Sosyal Medyada (media: društvene mreže, objava, komentar, podeliti)
  u50_l4: {
    introTr:
      'Sosyal medya društvene mreže; bir gönderi objava, yorum komentar. Yorum yapmak komentarisati → komentarišem (pisati → pišem gibi). Paylaşmak podeliti, duyurmak objaviti, haberleşmek javiti se: Javi se kad stigneš!',
    introEn:
      'Social media is društvene mreže; a post is an objava, a comment a komentar. To comment is komentarisati → komentarišem (like pisati → pišem). To share is podeliti, to publish objaviti, to get in touch javiti se: Javi se kad stigneš!',
    examples: [
      { serbian: 'Podelila sam objavu.', turkish: 'Gönderiyi paylaştım.', english: 'I shared the post.' },
      { serbian: 'Ne komentarišem slike.', turkish: 'Fotoğraflara yorum yapmam.', english: 'I do not comment on pictures.' },
      { serbian: 'Lokalni radio ima anketu.', turkish: 'Yerel radyonun bir anketi var.', english: 'The local radio station has a survey.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li si videla objavu?', turkish: 'Ana, gönderiyi gördün mü?', english: 'Ana, did you see the post?' },
      { ...ANA, serbian: 'Da, i komentarisala sam.', turkish: 'Evet, yorum da yaptım.', english: 'Yes, and I commented on it.' },
      { ...MARKO, serbian: 'Hvala! Možeš li da je podeliš?', turkish: 'Teşekkürler! Paylaşabilir misin?', english: 'Thanks! Can you share it?' },
      { ...ANA, serbian: 'Mogu. Javi se sutra!', turkish: 'Olur. Yarın haber ver!', english: 'Sure. Get in touch tomorrow!' },
    ],
  },
  // u50: Gerçek ve Yalan (media: istina, glasina, lagati, zvaničan)
  u50_l5: {
    introTr:
      'Gerçek istina, sır tajna, söylenti glasina, kaynak izvor. Yalan söylemek lagati → lažem (polagati → polažem gibi); bunu ležati (yatmak) ile karıştırma, uydurmak da izmisliti. Resmi zvaničan (zvanična vest), kamu javni (javni park).',
    introEn:
      'The truth is istina, a secret a tajna, a rumour a glasina, a source an izvor. To lie is lagati → lažem (like polagati → polažem); do not mix it up with ležati (to lie down), and to make up is izmisliti. Official is zvaničan (zvanična vest), public is javni (javni park).',
    examples: [
      { serbian: 'Istina? Ne, samo glasina.', turkish: 'Gerçek mi? Hayır, sadece söylenti.', english: 'The truth? No, just a rumour.' },
      { serbian: 'On nikad ne laže.', turkish: 'O asla yalan söylemez.', english: 'He never lies.' },
      { serbian: 'Ovo je zvaničan sajt grada.', turkish: 'Bu, şehrin resmi sitesi.', english: 'This is the official website of the city.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li je vest istina?', turkish: 'Marko, haber doğru mu?', english: 'Marko, is the news true?' },
      { ...MARKO, serbian: 'Ne znam. Čuo sam samo glasinu.', turkish: 'Bilmiyorum. Sadece bir söylenti duydum.', english: 'I do not know. I only heard a rumour.' },
      { ...ANA, serbian: 'Ko je izvor?', turkish: 'Kaynak kim?', english: 'Who is the source?' },
      { ...MARKO, serbian: 'Možda je novinar izmislio vest.', turkish: 'Belki haberi gazeteci uydurdu.', english: 'Maybe the journalist made the news up.' },
      { ...ANA, serbian: 'Zvaničan izvor je važan.', turkish: 'Resmi kaynak önemli.', english: 'An official source is what counts.' },
    ],
  },
  // 28 Kasım (06:00 turu): u51 ilişki dersleri, A2'nin dördüncü ünitesi, kelime partisiyle birlikte yazıldı.
  // u51: Arkadaşlar ve Tanıdıklar (relationships: poznanik, prijateljstvo, družiti se, sresti)
  u51_l1: {
    introTr:
      'A2 bölümünün dördüncü ünitesi ilişkiler: tanıdık poznanik, arkadaşlık prijateljstvo, arkadaşlarla vakit geçirmek družiti se (družim se). Tesadüfen rastlamak sresti → sretnem, geçmişte sreo / srela; selamlamak pozdraviti, ortak zajednički (zajednički prijatelj). Bekâr samac çekimde a\'yı düşürür: samca, samcu.',
    introEn:
      'The fourth unit of the A2 section is about relationships: an acquaintance is a poznanik, friendship is prijateljstvo, and to hang out with friends is družiti se (družim se). To run into someone is sresti → sretnem, past sreo / srela; to greet is pozdraviti, and shared is zajednički (zajednički prijatelj). A single person, samac, loses the a in the cases: samca, samcu.',
    examples: [
      { serbian: 'Juče sam sreo poznanika.', turkish: 'Dün bir tanıdığa rastladım.', english: 'Yesterday I ran into an acquaintance.' },
      { serbian: 'Volimo da se družimo vikendom.', turkish: 'Hafta sonları birlikte vakit geçirmeyi severiz.', english: 'We like hanging out at weekends.' },
      { serbian: 'Marko je zajednički prijatelj.', turkish: 'Marko ortak bir arkadaş.', english: 'Marko is a mutual friend.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta ima novo?', turkish: 'Marko, ne var ne yok?', english: 'Marko, what\'s new?' },
      { ...MARKO, serbian: 'Juče sam sreo poznanika iz škole.', turkish: 'Dün okuldan bir tanıdığa rastladım.', english: 'Yesterday I ran into an acquaintance from school.' },
      { ...ANA, serbian: 'Da li je samac?', turkish: 'Bekâr mı?', english: 'Is he single?' },
      { ...MARKO, serbian: 'Ne, ima partnera i dete.', turkish: 'Hayır, partneri ve bir çocuğu var.', english: 'No, he has a partner and a child.' },
      { ...ANA, serbian: 'Lepo! Pozdravi poznanika!', turkish: 'Ne güzel! Tanıdığına selam söyle!', english: 'Nice! Say hello to him!' },
    ],
  },
  // u51: Aşk (relationships: simpatija, izlazak, zabavljati se, zaljubiti se)
  u51_l2: {
    introTr:
      'Hoşlanılan kişi simpatija, buluşma izlazak (kayan a: izlaska); biriyle çıkmak zabavljati se, âşık olmak zaljubiti se: zaljubio se u nju. İlk görüşte aşk ljubav na prvi pogled; bir çifte ilk soru Kako ste se upoznali? (Nasıl tanıştınız?). Sadık veran (verna), sadakat vernost (dişil, -ost), şefkatli nežan (nežna).',
    introEn:
      'A crush is a simpatija, a date an izlazak (fleeting a: izlaska); to be dating someone is zabavljati se, to fall in love zaljubiti se: zaljubio se u nju. Love at first sight is ljubav na prvi pogled; the first question to a couple is Kako ste se upoznali? (How did you meet?). Loyal is veran (verna), loyalty vernost (feminine, -ost), tender nežan (nežna).',
    examples: [
      { serbian: 'Zaljubila sam se na prvi pogled.', turkish: 'İlk görüşte âşık oldum.', english: 'I fell in love at first sight.' },
      { serbian: 'Zabavljaju se godinu dana.', turkish: 'Bir yıldır çıkıyorlar.', english: 'They have been dating for a year.' },
      { serbian: 'Gledamo ljubavni film.', turkish: 'Bir aşk filmi izliyoruz.', english: 'We are watching a romantic film.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako ste se upoznali?', turkish: 'Ana, nasıl tanıştınız?', english: 'Ana, how did you meet?' },
      { ...ANA, serbian: 'Na fakultetu. On mi je bio simpatija.', turkish: 'Üniversitede. Hoşlandığım kişiydi.', english: 'At university. He was my crush.' },
      { ...MARKO, serbian: 'Ljubav na prvi pogled?', turkish: 'İlk görüşte aşk mı?', english: 'Love at first sight?' },
      { ...ANA, serbian: 'Da! Prvi izlazak je bio u parku.', turkish: 'Evet! İlk buluşma parktaydı.', english: 'Yes! The first date was in the park.' },
      { ...MARKO, serbian: 'Lepo! On je nežan i veran.', turkish: 'Ne güzel! O şefkatli ve sadık.', english: 'Lovely! He is tender and loyal.' },
    ],
  },
  // u51: Nişan ve Düğün (relationships: veridba, mladoženja, kum, svekrva)
  u51_l3: {
    introTr:
      'Nişan veridba, nişanlanmak veriti se (verimo se); güvey mladoženja -a ile biter ama ERİLDİR (kolega gibi): mladoženja je srećan. Sağdıç kum, tanık svedok; kocanın annesi svekrva, babası svekar (kayan a: svekra, kod svekra). Yıldönümü godišnjica, tebrik ederken Sve najbolje!',
    introEn:
      'An engagement is a veridba, to get engaged veriti se (verimo se); the groom, mladoženja, ends in -a but is MASCULINE (like kolega): mladoženja je srećan. The best man is the kum, a witness a svedok; the husband\'s mother is the svekrva, his father the svekar (fleeting a: svekra, kod svekra). An anniversary is a godišnjica, and to wish someone well you say Sve najbolje!',
    examples: [
      { serbian: 'Mladoženja je srećan.', turkish: 'Güvey mutlu.', english: 'The groom is happy.' },
      { serbian: 'Marko je kum.', turkish: 'Marko sağdıç.', english: 'Marko is the best man.' },
      { serbian: 'Ručamo kod svekra.', turkish: 'Kayınpederimde öğle yemeği yiyoruz.', english: 'We are having lunch at my father-in-law\'s.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, verili smo se!', turkish: 'Marko, nişanlandık!', english: 'Marko, we got engaged!' },
      { ...MARKO, serbian: 'Sve najbolje! Kada je veridba?', turkish: 'Her şeyin en iyisi! Nişan ne zaman?', english: 'All the best! When is the engagement party?' },
      { ...ANA, serbian: 'U subotu. Marko, ti si kum!', turkish: 'Cumartesi. Marko, sağdıç sensin!', english: 'On Saturday. Marko, you are the best man!' },
      { ...MARKO, serbian: 'Hvala! Da li ide i svekrva?', turkish: 'Teşekkürler! Kayınvalide de gidiyor mu?', english: 'Thanks! Is your mother-in-law going too?' },
      { ...ANA, serbian: 'Da, i svekar. Mladoženja je srećan!', turkish: 'Evet, kayınpeder de. Güvey mutlu!', english: 'Yes, and the father-in-law. The groom is happy!' },
    ],
  },
  // u51: Kavga ve Barışma (relationships: svađa, nesporazum, izvinjenje, pomiriti se)
  u51_l4: {
    introTr:
      'Kavga svađa, kavga etmek svađati se (svađamo se); çatışma sukob, yanlış anlaşılma nesporazum, hakaret uvreda. Özür izvinjenje, barışmak pomiriti se (pomirimo se); susmak ćutati -ati ile bitse de ćutim diye çekilir. Kaba grub, bencil sebičan (sebična).',
    introEn:
      'A quarrel is a svađa, to quarrel svađati se (svađamo se); a conflict is a sukob, a misunderstanding a nesporazum, an insult an uvreda. An apology is an izvinjenje, to make peace pomiriti se (pomirimo se); to keep quiet, ćutati, ends in -ati but goes ćutim. Rude is grub, selfish sebičan (sebična).',
    examples: [
      { serbian: 'Brat i sestra se svađaju.', turkish: 'Kardeşler kavga ediyor.', english: 'The brother and sister are arguing.' },
      { serbian: 'Imali smo nesporazum.', turkish: 'Bir yanlış anlaşılma yaşadık.', english: 'We had a misunderstanding.' },
      { serbian: 'Zašto ćutiš?', turkish: 'Neden susuyorsun?', english: 'Why are you so quiet?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, zašto ćutiš?', turkish: 'Ana, neden susuyorsun?', english: 'Ana, why are you so quiet?' },
      { ...ANA, serbian: 'Svađala sam se sa sestrom.', turkish: 'Kız kardeşimle kavga ettim.', english: 'I had a row with my sister.' },
      { ...MARKO, serbian: 'Zašto? Da li je sestra sebična?', turkish: 'Neden? Kız kardeşin bencil mi?', english: 'Why? Is your sister selfish?' },
      { ...ANA, serbian: 'Ne, imali smo nesporazum. Ja sam bila gruba.', turkish: 'Hayır, bir yanlış anlaşılma oldu. Ben kaba davrandım.', english: 'No, we had a misunderstanding. I was rude.' },
      { ...MARKO, serbian: 'Izvinjenje je važno. Pomirite se!', turkish: 'Özür önemli. Barışın!', english: 'An apology matters. Make up!' },
    ],
  },
  // u51: Son ve Yeni Başlangıç (relationships: razvod, raskinuti, poštovanje, podrška)
  u51_l5: {
    introTr:
      'Boşanma razvod, boşanmak razvesti se (razvedem se), geçmişte razveo se / razvela se; boşanmış razveden, sevgiliden ayrılmak raskinuti: raskinula je sa momkom. Dul kadın udovica, dul erkek udovac (kayan a: udovca). Her ilişkide saygı poštovanje, destek podrška (k → c: podršci), anlaşma dogovor; iyi geçinmek slagati se: slažem se.',
    introEn:
      'A divorce is a razvod, to get divorced razvesti se (razvedem se), past razveo se / razvela se; divorced is razveden, and to break up with someone raskinuti: raskinula je sa momkom. A widow is an udovica, a widower an udovac (fleeting a: udovca). Every relationship needs respect, poštovanje, support, podrška (k → c: podršci), and agreement, dogovor; to get on is slagati se: slažem se.',
    examples: [
      { serbian: 'Razveli su se prošle godine.', turkish: 'Geçen yıl boşandılar.', english: 'They got divorced last year.' },
      { serbian: 'Hvala na podršci.', turkish: 'Desteğin için teşekkürler.', english: 'Thanks for the support.' },
      { serbian: 'Slažem se sa svekrvom.', turkish: 'Kayınvalidemle iyi geçinirim.', english: 'I get on with my mother-in-law.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, čula sam da si raskinuo sa devojkom.', turkish: 'Marko, kız arkadaşından ayrıldığını duydum.', english: 'Marko, I heard you broke up with your girlfriend.' },
      { ...MARKO, serbian: 'Da. Svađali smo se.', turkish: 'Evet. Kavga ediyorduk.', english: 'Yes. We kept arguing.' },
      { ...ANA, serbian: 'Šta? Izdaja?', turkish: 'Ne? İhanet mi?', english: 'What? A betrayal?' },
      { ...MARKO, serbian: 'Ne, imali smo dogovor. Ostalo je poštovanje.', turkish: 'Hayır, anlaştık. Saygı kaldı.', english: 'No, we agreed. The respect is still there.' },
      { ...ANA, serbian: 'Uvek imaš podršku!', turkish: 'Desteğim hep seninle!', english: 'You always have support here!' },
    ],
  },
  // 28 Kasım (07:00 turu): u52 spor dersleri, A2'nin beşinci ünitesi, kelime partisiyle birlikte yazıldı.
  // u52: Antrenman ve Kondisyon (sport: trening, trenirati, zagrejati se, kondicija, snaga)
  u52_l1: {
    introTr:
      'A2 bölümünün beşinci ünitesi spor: antrenman trening, antrenman yapmak trenirati (treniram), koşu trčanje. Antrenmandan önce ısınmak zagrejati se -em sınıfındadır: zagrejem se, zagreju se. Kondisyon kondicija, kas mišić, güç snaga (datif ve lokativ snazi: g → z); aktif aktivan (aktivna), dayanıklı izdržljiv, fiziksel fizički.',
    introEn:
      'The fifth unit of the A2 section is about sport: a training session is a trening, to train is trenirati (treniram), and running is trčanje. To warm up before training is zagrejati se, which belongs to the -em class: zagrejem se, zagreju se. Fitness is kondicija, a muscle mišić, strength snaga (dative and locative snazi: g → z); active is aktivan (aktivna), tough izdržljiv, physical fizički.',
    examples: [
      { serbian: 'Treniram svaki dan.', turkish: 'Her gün antrenman yapıyorum.', english: 'I train every day.' },
      { serbian: 'Pre trčanja se zagrejem.', turkish: 'Koşudan önce ısınırım.', english: 'I warm up before running.' },
      { serbian: 'Deda je aktivan i izdržljiv.', turkish: 'Dedem aktif ve dayanıklı.', english: 'Grandpa is active and tough.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li treniraš?', turkish: 'Marko, antrenman yapıyor musun?', english: 'Marko, do you train?' },
      { ...MARKO, serbian: 'Da, imam trening svaki dan.', turkish: 'Evet, her gün antrenmanım var.', english: 'Yes, I have training every day.' },
      { ...ANA, serbian: 'Ti si veoma aktivan!', turkish: 'Çok aktifsin!', english: 'You are very active!' },
      { ...MARKO, serbian: 'Pre trčanja se uvek zagrejem.', turkish: 'Koşudan önce hep ısınırım.', english: 'I always warm up before running.' },
      { ...ANA, serbian: 'Ja treniram samo vikendom.', turkish: 'Ben sadece hafta sonları antrenman yapıyorum.', english: 'I only train at weekends.' },
    ],
  },
  // u52: Maç (sport: gol, teren, poluvreme, sudija, nerešen, Ko vodi?)
  u52_l2: {
    introTr:
      'Maçta gol gol, saha teren (na terenu), devre poluvreme; poluvreme, vreme gibi gövdeye -en- alır: u drugom poluvremenu. Hakem sudija -a ile biter ama eril: dobar sudija; galibiyet pobeda, yenilgi poraz, berabere nerešen (nerešen rezultat). Maçı izlerken Ko vodi? (Kim önde?) ve Koji je rezultat? (Skor ne?) diye sorulur, takıma Idemo! (Hadi!) diye bağırılır.',
    introEn:
      'In a match there are goals (gol), the pitch (teren, na terenu) and halves (poluvreme); like vreme, poluvreme adds -en- to the stem: u drugom poluvremenu. The referee, sudija, ends in -a but is masculine: dobar sudija; a win is pobeda, a defeat poraz, and drawn is nerešen (nerešen rezultat). While watching you ask Ko vodi? (Who is leading?) and Koji je rezultat? (What is the score?), and you shout Idemo! (Come on!) to your team.',
    examples: [
      { serbian: 'Marko šutira loptu.', turkish: 'Marko topa şut çekiyor.', english: 'Marko shoots the ball.' },
      { serbian: 'Rezultat je nerešen.', turkish: 'Skor berabere.', english: 'The score is level.' },
      { serbian: 'Sudija je dobar.', turkish: 'Hakem iyi.', english: 'The referee is good.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, koji je rezultat?', turkish: 'Marko, skor ne?', english: 'Marko, what is the score?' },
      { ...MARKO, serbian: 'Nerešen je, jedan-jedan.', turkish: 'Berabere, bire bir.', english: 'It is a draw, one all.' },
      { ...ANA, serbian: 'Gol! Ko vodi sada?', turkish: 'Gol! Şimdi kim önde?', english: 'Goal! Who is leading now?' },
      { ...MARKO, serbian: 'Mi! Idemo!', turkish: 'Biz! Hadi!', english: 'We are! Come on!' },
      { ...ANA, serbian: 'Pobeda je blizu!', turkish: 'Galibiyet yakın!', english: 'The win is close!' },
    ],
  },
  // u52: Takım ve Taraftarlar (sport: igrač, trener, kapiten, navijati, pobediti, boriti se)
  u52_l3: {
    introTr:
      'Takımda oyuncu igrač, antrenör trener, kaptan kapiten, forma dres. Taraftar navijač, bir takımı tutmak navijati za + akuzatif (Za koji tim navijaš?); kazanmak pobediti (pobedim, pobede), mücadele etmek boriti se (borim se, bore se). Takım sporu timski sport, takım oyunu timska igra.',
    introEn:
      'In a team there are players (igrač), the coach (trener), the captain (kapiten) and the kit (dres). A fan is a navijač, and to support a team is navijati za + accusative (Za koji tim navijaš?); to win is pobediti (pobedim, pobede), to fight hard boriti se (borim se, bore se). A team sport is a timski sport, a team game a timska igra.',
    examples: [
      { serbian: 'Za koji tim navijaš?', turkish: 'Hangi takımı tutuyorsun?', english: 'Which team do you support?' },
      { serbian: 'Trener je sa kapitenom.', turkish: 'Antrenör kaptanla birlikte.', english: 'The coach is with the captain.' },
      { serbian: 'Košarka je timski sport.', turkish: 'Basketbol bir takım sporudur.', english: 'Basketball is a team sport.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li si ti kapiten?', turkish: 'Marko, kaptan sen misin?', english: 'Marko, are you the captain?' },
      { ...MARKO, serbian: 'Da, ja sam kapiten tima.', turkish: 'Evet, takımın kaptanıyım.', english: 'Yes, I am the team captain.' },
      { ...ANA, serbian: 'A ko je trener?', turkish: 'Peki antrenör kim?', english: 'And who is the coach?' },
      { ...MARKO, serbian: 'Otac. Mi se uvek borimo.', turkish: 'Babam. Biz hep mücadele ederiz.', english: 'My father. We always fight hard.' },
      { ...ANA, serbian: 'Ja navijam za tim! Želim da pobedite!', turkish: 'Ben takımı tutuyorum! Kazanmanızı istiyorum!', english: 'I am cheering for the team! I want you to win!' },
    ],
  },
  // u52: Spor Dalları (sport: plivanje, odbojka, rukomet, skijati se, sportista, takmičiti se)
  u52_l4: {
    introTr:
      'Spor dalları: yüzme plivanje, voleybol odbojka (datif odbojci: k → c), hentbol rukomet, kayak skijanje; kayak yapmak skijati se (skijam se). Sporcu sportista -a ile biter ama eril (dobar sportista), yarışmak takmičiti se (takmičim se). Spor çantası sportska torba, tenis raketi reket za tenis.',
    introEn:
      'Sports: swimming is plivanje, volleyball odbojka (dative odbojci: k → c), handball rukomet, skiing skijanje; to ski is skijati se (skijam se). An athlete, sportista, ends in -a but is masculine (dobar sportista), and to compete is takmičiti se (takmičim se). A sports bag is a sportska torba, a tennis racket a reket za tenis.',
    examples: [
      { serbian: 'Volim da se skijam.', turkish: 'Kayak yapmayı severim.', english: 'I like skiing.' },
      { serbian: 'Brat igra rukomet.', turkish: 'Erkek kardeşim hentbol oynuyor.', english: 'My brother plays handball.' },
      { serbian: 'Marko je dobar sportista.', turkish: 'Marko iyi bir sporcu.', english: 'Marko is a good athlete.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, koji sport voliš?', turkish: 'Marko, hangi sporu seversin?', english: 'Marko, which sport do you like?' },
      { ...MARKO, serbian: 'Volim plivanje i rukomet.', turkish: 'Yüzmeyi ve hentbolu severim.', english: 'I like swimming and handball.' },
      { ...ANA, serbian: 'Ja volim skijanje. Da li se takmičiš?', turkish: 'Ben kayağı severim. Yarışıyor musun?', english: 'I like skiing. Do you compete?' },
      { ...MARKO, serbian: 'Da, takmičim se u plivanju.', turkish: 'Evet, yüzmede yarışıyorum.', english: 'Yes, I compete in swimming.' },
      { ...ANA, serbian: 'Lepo! Ti si dobar sportista.', turkish: 'Ne güzel! Sen iyi bir sporcusun.', english: 'Nice! You are a good athlete.' },
    ],
  },
  // u52: Şampiyonlar ve Sağlık (sport: šampion, medalja, rekord, povrediti se, oporaviti se, smršati)
  u52_l5: {
    introTr:
      'Şampiyon šampion, madalya medalja, şampiyona prvenstvo, sezon sezona, rekor rekord; olimpik olimpijski (olimpijski bazen). Sakatlanmak povrediti se, iyileşmek oporaviti se: Treba mu mesec dana da se oporavi. Kilo vermek smršati (smršam), kilo almak ugojiti se (ugojim se).',
    introEn:
      'A champion is a šampion, a medal medalja, a championship prvenstvo, a season sezona, a record rekord; Olympic is olimpijski (olimpijski bazen). To get injured is povrediti se, to recover oporaviti se: Treba mu mesec dana da se oporavi (He needs a month to recover). To lose weight is smršati (smršam), to put on weight ugojiti se (ugojim se).',
    examples: [
      { serbian: 'Bazen je olimpijski.', turkish: 'Havuz olimpik.', english: 'The pool is Olympic-size.' },
      { serbian: 'Prvenstvo je sutra.', turkish: 'Şampiyona yarın.', english: 'The championship is tomorrow.' },
      { serbian: 'Želim da smršam.', turkish: 'Kilo vermek istiyorum.', english: 'I want to lose weight.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ti si šampion!', turkish: 'Marko, sen bir şampiyonsun!', english: 'Marko, you are a champion!' },
      { ...MARKO, serbian: 'Hvala! Imam rekord.', turkish: 'Teşekkürler! Rekor bende.', english: 'Thanks! I hold the record.' },
      { ...ANA, serbian: 'I medalju?', turkish: 'Madalya da mı?', english: 'And a medal?' },
      { ...MARKO, serbian: 'Da, ali sam se povredio.', turkish: 'Evet, ama sakatlandım.', english: 'Yes, but I got injured.' },
      { ...ANA, serbian: 'Želim da se brzo oporaviš!', turkish: 'Umarım çabuk iyileşirsin!', english: 'I hope you recover quickly!' },
    ],
  },
  // 28 Kasım (08:00 turu): u53 çevre dersleri, A2'nin altıncı ünitesi, kelime partisiyle birlikte yazıldı.
  // u53: Kirlilik (environment: zagađenje, smog, dim, buka, disati, životna sredina)
  u53_l1: {
    introTr:
      'A2 bölümünün altıncı ünitesi çevre: çevre životna sredina, kirlilik zagađenje, kirletmek zagađivati (-uj-: zagađujem, zagađuju). Şehirde smog, duman dim ve gürültü buka (datif ve lokativ buci: k → c) olur; hava kirliyse zagađen vazduh denir. Nefes almak disati s → š olur (dišem, dišu); ekoloji ekologija, çevre sorunu ekološki problem.',
    introEn:
      'The sixth unit of the A2 section is about the environment: the environment is životna sredina, pollution zagađenje, and to pollute zagađivati (with -uj-: zagađujem, zagađuju). A city has smog, smoke (dim) and noise (buka; dative and locative buci: k → c); polluted air is zagađen vazduh. To breathe is disati, where s becomes š (dišem, dišu); ecology is ekologija, and an environmental problem is an ekološki problem.',
    examples: [
      { serbian: 'Fabrika zagađuje vazduh.', turkish: 'Fabrika havayı kirletiyor.', english: 'The factory pollutes the air.' },
      { serbian: 'U gradu ima mnogo smoga.', turkish: 'Şehirde çok smog var.', english: 'There is a lot of smog in the city.' },
      { serbian: 'Ne mogu da dišem od dima.', turkish: 'Dumandan nefes alamıyorum.', english: 'I cannot breathe because of the smoke.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, vazduh je danas zagađen.', turkish: 'Marko, bugün hava kirli.', english: 'Marko, the air is polluted today.' },
      { ...MARKO, serbian: 'Da, ima mnogo smoga i dima.', turkish: 'Evet, çok smog ve duman var.', english: 'Yes, there is a lot of smog and smoke.' },
      { ...ANA, serbian: 'Ne mogu da dišem.', turkish: 'Nefes alamıyorum.', english: 'I cannot breathe.' },
      { ...MARKO, serbian: 'Zagađenje je veliki ekološki problem.', turkish: 'Kirlilik büyük bir çevre sorunu.', english: 'Pollution is a big environmental problem.' },
      { ...ANA, serbian: 'Životna sredina je važna.', turkish: 'Çevre önemli.', english: 'The environment is important.' },
    ],
  },
  // u53: Atık ve Geri Dönüşüm (environment: otpad, reciklaža, plastika, karton, reciklirati, razvrstavati)
  u53_l2: {
    introTr:
      'Atık otpad, geri dönüşüm reciklaža, geri dönüştürmek reciklirati (recikliram). Evde atık ayrıştırılır, razvrstavati otpad: plastik plastika (datif ve lokativ plastici: k → c), karton karton ve ambalaj ambalaža ayrı kutuya gider. Atmak bacati (bacam), toplamak sakupljati (sakupljam); organik atık organski otpad.',
    introEn:
      'Waste is otpad, recycling reciklaža, and to recycle reciklirati (recikliram). At home you sort your waste, razvrstavati otpad: plastic (plastika; dative and locative plastici: k → c), cardboard (karton) and packaging (ambalaža) go into separate bins. To throw away is bacati (bacam), to collect sakupljati (sakupljam); organic waste is organski otpad.',
    examples: [
      { serbian: 'Mi recikliramo plastiku.', turkish: 'Biz plastiği geri dönüştürüyoruz.', english: 'We recycle plastic.' },
      { serbian: 'Karton bacam u kantu.', turkish: 'Kartonu çöp kutusuna atıyorum.', english: 'I throw the cardboard into the bin.' },
      { serbian: 'Ana sakuplja plastiku.', turkish: 'Ana plastik topluyor.', english: 'Ana is collecting plastic.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li razvrstavaš otpad?', turkish: 'Ana, atıkları ayrıştırıyor musun?', english: 'Ana, do you sort your waste?' },
      { ...ANA, serbian: 'Da, recikliram plastiku i karton.', turkish: 'Evet, plastiği ve kartonu geri dönüştürüyorum.', english: 'Yes, I recycle plastic and cardboard.' },
      { ...MARKO, serbian: 'A organski otpad?', turkish: 'Peki organik atık?', english: 'And organic waste?' },
      { ...ANA, serbian: 'Organski otpad je za vrt.', turkish: 'Organik atık bahçe için.', english: 'Organic waste is for the garden.' },
      { ...MARKO, serbian: 'Mi imamo mnogo ambalaže u kući.', turkish: 'Evde çok ambalajımız var.', english: 'We have a lot of packaging at home.' },
    ],
  },
  // u53: Enerji (environment: energija, nafta, elektrana, štedeti, trošiti, klimatske promene)
  u53_l3: {
    introTr:
      'Enerji energija, ham petrol nafta, elektrik santrali elektrana (u elektrani), ısı toplota. Tasarruf etmek štedeti (štedim, geçmiş štedeo), harcamak trošiti (trošim); güneş yenilenebilir bir kaynaktır, obnovljiv izvor. İklim değişikliği klimatske promene, küresel ısınma globalno zagrevanje.',
    introEn:
      'Energy is energija, crude oil nafta, a power station elektrana (u elektrani), and heat toplota. To save is štedeti (štedim, past štedeo), to use up trošiti (trošim); the sun is a renewable source, an obnovljiv izvor. Climate change is klimatske promene, and global warming globalno zagrevanje.',
    examples: [
      { serbian: 'Štedimo struju.', turkish: 'Elektriği idareli kullanıyoruz.', english: 'We save electricity.' },
      { serbian: 'Sunce je obnovljiv izvor energije.', turkish: 'Güneş yenilenebilir bir enerji kaynağıdır.', english: 'The sun is a renewable source of energy.' },
      { serbian: 'Otac radi u elektrani.', turkish: 'Babam elektrik santralinde çalışıyor.', english: 'Father works at a power station.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, mi trošimo mnogo struje.', turkish: 'Marko, çok elektrik harcıyoruz.', english: 'Marko, we use a lot of electricity.' },
      { ...MARKO, serbian: 'Da, moramo da štedimo energiju.', turkish: 'Evet, enerji tasarrufu yapmamız gerekiyor.', english: 'Yes, we must save energy.' },
      { ...ANA, serbian: 'Sunce je obnovljiv izvor.', turkish: 'Güneş yenilenebilir bir kaynak.', english: 'The sun is a renewable source.' },
      { ...MARKO, serbian: 'Tačno. Klimatske promene su veliki problem.', turkish: 'Doğru. İklim değişikliği büyük bir sorun.', english: 'Exactly. Climate change is a big problem.' },
      { ...ANA, serbian: 'I globalno zagrevanje.', turkish: 'Küresel ısınma da.', english: 'And global warming.' },
    ],
  },
  // u53: Doğal Afetler (environment: suša, poplava, zemljotres, požar, topiti se, uništiti)
  u53_l4: {
    introTr:
      'Doğal afetler: kuraklık suša, sel poplava, deprem zemljotres, yangın požar, yanardağ vulkan. Kışın ayaz mraz olur, fırtınada şimşek munja çakar; kar güneşte erir: Sneg se topi (topiti se, topim se). Yok etmek uništiti (uništim): Požar je uništio šumu.',
    introEn:
      'Natural disasters: a drought is suša, a flood poplava, an earthquake zemljotres, a fire požar, a volcano vulkan. In winter there is frost (mraz), in a storm there is lightning (munja); snow melts in the sun: Sneg se topi (topiti se, topim se). To destroy is uništiti (uništim): Požar je uništio šumu (The fire destroyed the forest).',
    examples: [
      { serbian: 'Sneg se topi.', turkish: 'Kar eriyor.', english: 'The snow is melting.' },
      { serbian: 'Požar je uništio šumu.', turkish: 'Yangın ormanı yok etti.', english: 'The fire destroyed the forest.' },
      { serbian: 'Danas je mraz.', turkish: 'Bugün ayaz var.', english: 'There is frost today.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, u selu je bila poplava.', turkish: 'Ana, köyde sel oldu.', english: 'Ana, there was a flood in the village.' },
      { ...ANA, serbian: 'Opet? Leti je bila suša.', turkish: 'Yine mi? Yazın kuraklık vardı.', english: 'Again? In summer there was a drought.' },
      { ...MARKO, serbian: 'Da, i požar u šumi.', turkish: 'Evet, bir de ormanda yangın.', english: 'Yes, and a fire in the forest.' },
      { ...ANA, serbian: 'Požar je uništio šumu?', turkish: 'Yangın ormanı yok etti mi?', english: 'Did the fire destroy the forest?' },
      { ...MARKO, serbian: 'Ne. Sada pada kiša.', turkish: 'Hayır. Şimdi yağmur yağıyor.', english: 'No. Now it is raining.' },
    ],
  },
  // u53: Doğayı Korumak (environment: zaštita, vrsta, seme, saditi, zaštititi, divlji)
  u53_l5: {
    introTr:
      'Doğayı korumak zaštititi (zaštitim), koruma zaštita: zaštita prirode. Tür vrsta, koruma altındaki tür zaštićena vrsta; yabani divlji nötrde divlje olur (divlje cveće), doğal prirodan dişilde prirodna. Tohum seme, vreme gibi gövdeye -en- alır (semena, semenom); böcek insekt, karınca mrav, yılan zmija, dikmek saditi (sadim).',
    introEn:
      'To protect nature is zaštititi (zaštitim), and protection zaštita: zaštita prirode. A species is a vrsta, a protected species a zaštićena vrsta; wild is divlji, neuter divlje (divlje cveće), and natural prirodan, feminine prirodna. A seed is seme, which adds -en- to the stem like vreme (semena, semenom); an insect is insekt, an ant mrav, a snake zmija, and to plant saditi (sadim).',
    examples: [
      { serbian: 'U proleće sadimo cveće.', turkish: 'İlkbaharda çiçek dikiyoruz.', english: 'In spring we plant flowers.' },
      { serbian: 'Ptica je zaštićena vrsta.', turkish: 'Kuş koruma altındaki bir tür.', english: 'The bird is a protected species.' },
      { serbian: 'Vuk je divlja životinja.', turkish: 'Kurt yabani bir hayvan.', english: 'The wolf is a wild animal.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš u vrtu?', turkish: 'Marko, bahçede ne yapıyorsun?', english: 'Marko, what are you doing in the garden?' },
      { ...MARKO, serbian: 'Sadim seme i cveće.', turkish: 'Tohum ve çiçek dikiyorum.', english: 'I am planting seeds and flowers.' },
      { ...ANA, serbian: 'Vidim mrava i zmiju!', turkish: 'Bir karınca ve bir yılan görüyorum!', english: 'I can see an ant and a snake!' },
      { ...MARKO, serbian: 'Zmija je mala. Zaštićena je.', turkish: 'Yılan küçük. Koruma altında.', english: 'The snake is small. It is protected.' },
      { ...ANA, serbian: 'Dobro. Moramo da zaštitimo prirodu.', turkish: 'Tamam. Doğayı korumamız gerekiyor.', english: 'All right. We must protect nature.' },
    ],
  },
  // 29 Kasım (02:00 turu): u54 bayram ve gelenek dersleri, A2'nin yedinci ünitesi, kelime partisiyle birlikte yazıldı.
  // u54: Doğum Günü ve Parti (celebrations: čestitka, pozivnica, kostim, ukrasiti, pokloniti, duvati)
  u54_l1: {
    introTr:
      'A2 bölümünün yedinci ünitesi bayram ve gelenekler: doğum günü için tebrik kartı čestitka yazılır (datif ve lokativ čestitki: -tk- değişmez, tetka → tetki gibi), partiye davetiye pozivnica ile çağrılır. Süslemek ukrasiti ve hediye etmek pokloniti bitmiş bir eylem bildirir, şimdiki zamanda "da" ile kullanılır: Šta da poklonim? Mum üflemek duvati (duvam), doğum günü pastası rođendanska torta, tebrik ise Srećan rođendan!',
    introEn:
      'The seventh unit of the A2 section is about holidays and traditions: for a birthday you write a greeting card, a čestitka (dative and locative čestitki: -tk- does not change, like tetka → tetki), and you invite people to a party with an invitation, a pozivnica. To decorate (ukrasiti) and to give as a present (pokloniti) describe a finished act, so in the present they come after "da": Šta da poklonim? (What should I give?) To blow out candles is duvati (duvam), a birthday cake is a rođendanska torta, and the greeting is Srećan rođendan!',
    examples: [
      { serbian: 'Pišem čestitku za rođendan.', turkish: 'Doğum günü için tebrik kartı yazıyorum.', english: 'I am writing a birthday card.' },
      { serbian: 'Moramo da ukrasimo sobu.', turkish: 'Odayı süslememiz lazım.', english: 'We have to decorate the room.' },
      { serbian: 'Na torti je rođendanska sveća.', turkish: 'Pastanın üstünde doğum günü mumu var.', english: 'There is a birthday candle on the cake.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, srećan rođendan!', turkish: 'Ana, doğum günün kutlu olsun!', english: 'Ana, happy birthday!' },
      { ...ANA, serbian: 'Hvala, Marko! Imaš pozivnicu za žurku?', turkish: 'Teşekkürler, Marko! Parti için davetiyen var mı?', english: 'Thanks, Marko! Have you got an invitation to the party?' },
      { ...MARKO, serbian: 'Imam. Šta da ti poklonim?', turkish: 'Var. Sana ne hediye edeyim?', english: 'I have. What should I give you?' },
      { ...ANA, serbian: 'Ništa. Ali moraš da imaš kostim.', turkish: 'Hiçbir şey. Ama bir kostümün olmalı.', english: 'Nothing. But you must have a costume.' },
      { ...MARKO, serbian: 'Dobro. Mogu da ukrasim sobu.', turkish: 'Tamam. Odayı ben süsleyebilirim.', english: 'All right. I can decorate the room.' },
    ],
  },
  // u54: Yılbaşı ve Panayır (celebrations: vatromet, doček, vašar, ispratiti, orkestar, harmonika)
  u54_l2: {
    introTr:
      'Yılbaşı gecesi kutlaması doček (dočeka, dočeku), gece yarısı havai fişek vatromet atılır ve eski yıl uğurlanır: ispratiti staru godinu. Yılbaşı partisi novogodišnja žurka, tebrik ise Srećna Nova godina! Panayır vašar "na" alır (na vašaru), karnaval karneval; orada müzisyen muzičar, bando orkestar (kayan a: orkestra, u orkestru), trompet truba ve akordeon harmonika (datif harmonici: k → c) çalar.',
    introEn:
      'The New Year’s Eve party is doček (dočeka, dočeku); at midnight there are fireworks (vatromet) and the old year is seen off: ispratiti staru godinu. A New Year party is a novogodišnja žurka, and the greeting is Srećna Nova godina! A fair (vašar) takes "na" (na vašaru) and a carnival is a karneval; there a musician (muzičar), a band (orkestar; fleeting a: orkestra, u orkestru), a trumpet (truba) and an accordion (harmonika; dative harmonici: k → c) play.',
    examples: [
      { serbian: 'U ponoć gledamo vatromet.', turkish: 'Gece yarısı havai fişek izliyoruz.', english: 'At midnight we watch the fireworks.' },
      { serbian: 'Na vašaru svira orkestar.', turkish: 'Panayırda bando çalıyor.', english: 'A band is playing at the fair.' },
      { serbian: 'Deda svira harmoniku.', turkish: 'Dedem akordeon çalıyor.', english: 'Grandpa plays the accordion.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si za doček?', turkish: 'Marko, yılbaşı gecesi neredesin?', english: 'Marko, where are you for New Year’s Eve?' },
      { ...MARKO, serbian: 'Idem na žurku.', turkish: 'Partiye gidiyorum.', english: 'I am going to a party.' },
      { ...ANA, serbian: 'Ja idem na trg. Tamo je vatromet u ponoć.', turkish: 'Ben meydana gidiyorum. Orada gece yarısı havai fişek var.', english: 'I am going to the square. There are fireworks there at midnight.' },
      { ...MARKO, serbian: 'Da li ima muzike?', turkish: 'Müzik var mı?', english: 'Is there any music?' },
      { ...ANA, serbian: 'Da, svira orkestar. Srećna Nova godina!', turkish: 'Evet, bando çalıyor. Mutlu yıllar!', english: 'Yes, a band is playing. Happy New Year!' },
    ],
  },
  // u54: Sofrada (celebrations: trpeza, gozba, pečenje, sarma, nazdraviti, okupiti se)
  u54_l3: {
    introTr:
      'Bayram sofrası trpeza, ziyafet gozba; masada fırında et pečenje ve sarma olur. Misafir ağırlamak ugostiti, bir araya gelmek okupiti se; kadeh kaldırmak nazdraviti, ardından Živeli! denir. Düğünde gelin nevesta, geleneksel tradicionalan dişilde tradicionalna olur (kayan a): tradicionalna nošnja.',
    introEn:
      'The festive table is trpeza and a feast is gozba; on the table there is a roast (pečenje) and sarma. To host guests is ugostiti, to get together okupiti se; to raise a toast is nazdraviti, and then you say Živeli! At a wedding the bride is the nevesta, and traditional (tradicionalan) becomes tradicionalna in the feminine (fleeting a): tradicionalna nošnja.',
    examples: [
      { serbian: 'Trpeza je puna hrane.', turkish: 'Sofra yemekle dolu.', english: 'The table is full of food.' },
      { serbian: 'Baka pravi sarmu i pečenje.', turkish: 'Büyükannem sarma ve fırında et yapıyor.', english: 'Grandma is making sarma and a roast.' },
      { serbian: 'Kolo je tradicionalan ples.', turkish: 'Kolo geleneksel bir danstır.', english: 'The kolo is a traditional dance.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, sutra imamo slavu.', turkish: 'Ana, yarın slava’mız var.', english: 'Ana, tomorrow we have our slava.' },
      { ...ANA, serbian: 'Lepo! Šta spremate?', turkish: 'Ne güzel! Ne hazırlıyorsunuz?', english: 'Lovely! What are you making?' },
      { ...MARKO, serbian: 'Baka sprema pečenje i sarmu.', turkish: 'Büyükannem fırında et ve sarma hazırlıyor.', english: 'Grandma is making a roast and sarma.' },
      { ...ANA, serbian: 'Divno! Za slavu se okupi cela porodica.', turkish: 'Harika! Slava’da bütün aile bir araya gelir.', english: 'Wonderful! The whole family gets together for the slava.' },
      { ...MARKO, serbian: 'Da! Nazdravimo: živeli!', turkish: 'Evet! Kadeh kaldıralım: şerefe!', english: 'Yes! Let’s raise a toast: cheers!' },
      { ...ANA, serbian: 'Živeli!', turkish: 'Şerefe!', english: 'Cheers!' },
    ],
  },
  // u54: Noel ve Paskalya (celebrations: česnica, badnjak, mesiti, farbati, božićni, uskršnji)
  u54_l4: {
    introTr:
      'Ortodoks Noel’i 7 Ocak’ta kutlanır: arife akşamı meşe dalı badnjak yakılır, Noel ekmeği česnica için hamur yoğrulur, mesiti (mesim). Noel yemeği božićna večera; Paskalya’da yumurta boyanır, farbati jaja (farbam), ve uskršnje jaje denir (-šnji gövdesi yumuşak: nötr -e). Slava’da papaz sveštenik gelir ve buğday žito haşlanır; melek anđeo -o ile bitse de eril (anđela, o anđelu), isim günü imendan.',
    introEn:
      'Orthodox Christmas is on 7 January: on Christmas Eve an oak branch, the badnjak, is burned, and dough is kneaded (mesiti, mesim) for the Christmas bread, the česnica. Christmas dinner is božićna večera; at Easter eggs are dyed, farbati jaja (farbam), and an Easter egg is an uskršnje jaje (the -šnji stem is soft: neuter -e). At a slava the priest (sveštenik) comes and wheat (žito) is boiled; angel (anđeo) ends in -o but is masculine (anđela, o anđelu), and a name day is an imendan.',
    examples: [
      { serbian: 'Ana farba jaje.', turkish: 'Ana yumurta boyuyor.', english: 'Ana is dyeing an egg.' },
      { serbian: 'Baka mesi česnicu.', turkish: 'Büyükannem česnica hamuru yoğuruyor.', english: 'Grandma is kneading the česnica.' },
      { serbian: 'Na ikoni je anđeo.', turkish: 'İkonada bir melek var.', english: 'There is an angel on the icon.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radite za Božić?', turkish: 'Marko, Noel’de ne yapıyorsunuz?', english: 'Marko, what do you do at Christmas?' },
      { ...MARKO, serbian: 'Otac nosi badnjak u kuću.', turkish: 'Babam badnjak’ı eve getiriyor.', english: 'Father carries the badnjak into the house.' },
      { ...ANA, serbian: 'A baka mesi česnicu?', turkish: 'Büyükannen de česnica yoğuruyor mu?', english: 'And grandma kneads the česnica?' },
      { ...MARKO, serbian: 'Da. Božićna večera je kod bake.', turkish: 'Evet. Noel yemeği büyükannemde.', english: 'Yes. Christmas dinner is at grandma’s.' },
      { ...ANA, serbian: 'Ja za Uskrs farbam crveno jaje.', turkish: 'Ben Paskalya’da kırmızı yumurta boyuyorum.', english: 'At Easter I dye a red egg.' },
      { ...MARKO, serbian: 'I ja! Uskršnje jaje je lepo.', turkish: 'Ben de! Paskalya yumurtası güzel.', english: 'So do I! An Easter egg is lovely.' },
    ],
  },
  // u54: Bayram ve Ramazan (celebrations: Bajram, Ramazan, post, džamija, postiti, moliti se)
  u54_l5: {
    introTr:
      'Ramazan’da oruç tutulur: postiti (postim, poste), oruç post. Bajram ve Ramazan büyük harfle yazılır; camide, u džamiji, dua edilir: moliti se (molim se), dua molitva. Bir günü anmak obeležiti, tebrik ise Srećan Bajram!',
    introEn:
      'During Ramadan people fast: postiti (postim, poste), and the fast is post. Bajram (Eid) and Ramazan are written with a capital letter; people pray in the mosque, u džamiji: moliti se (molim se), and a prayer is a molitva. To mark a day is obeležiti, and the greeting is Srećan Bajram!',
    examples: [
      { serbian: 'Za vreme Ramazana komšija posti.', turkish: 'Ramazan boyunca komşum oruç tutuyor.', english: 'During Ramadan my neighbour fasts.' },
      { serbian: 'Džamija je u centru grada.', turkish: 'Cami şehir merkezinde.', english: 'The mosque is in the city centre.' },
      { serbian: 'Srećan Bajram, Ana!', turkish: 'Bayramın kutlu olsun, Ana!', english: 'Happy Eid, Ana!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, sutra je Bajram.', turkish: 'Marko, yarın Bayram.', english: 'Marko, tomorrow is Eid.' },
      { ...MARKO, serbian: 'Znam. Kolega je postio za vreme Ramazana.', turkish: 'Biliyorum. İş arkadaşım Ramazan boyunca oruç tuttu.', english: 'I know. My colleague fasted during Ramadan.' },
      { ...ANA, serbian: 'Da li on ide u džamiju?', turkish: 'Camiye gidiyor mu?', english: 'Does he go to the mosque?' },
      { ...MARKO, serbian: 'Da, ujutru se moli u džamiji.', turkish: 'Evet, sabahleyin camide dua ediyor.', english: 'Yes, in the morning he prays in the mosque.' },
      { ...ANA, serbian: 'Lepo. Srećan Bajram!', turkish: 'Ne güzel. Bayramı kutlu olsun!', english: 'Lovely. Happy Eid!' },
    ],
  },
  // u55: Okul ve anlatma (aspect: napisati, pročitati, naučiti, objašnjavati, pričati / ispričati)
  u55_l1: {
    introTr:
      'Sırpçada çoğu fiilin iki üyesi vardır: süren ya da tekrarlanan iş için bitmemiş fiil (pisati, čitati), bir kez yapılıp biten iş için bitmiş fiil (napisati, pročitati). Bitmiş fiil çoğunlukla geçmiş zamanda ya da "da" ile kullanılır: Napisao sam pismo (yazdım, bitti), Moram da pročitam knjigu. Bu derste okul ve anlatma fiilleri var; pričati ve ispričati çiftinin ikisi de yeni.',
    introEn:
      'Most Serbian verbs come in pairs: an imperfective verb for an ongoing or repeated action (pisati, čitati) and a perfective verb for an action done once and finished (napisati, pročitati). The perfective is mostly used in the past or after "da": Napisao sam pismo (I wrote it, it is done), Moram da pročitam knjigu. This lesson has study and storytelling verbs; both pričati and ispričati are new.',
    examples: [
      { serbian: 'Juče sam napisao pismo.', turkish: 'Dün mektubu yazdım (bitti).', english: 'Yesterday I wrote the letter (it is finished).' },
      { serbian: 'Moram da pročitam knjigu.', turkish: 'Kitabı okumam lazım.', english: 'I have to read the book.' },
      { serbian: 'Profesor uvek polako objašnjava.', turkish: 'Hoca hep yavaş yavaş açıklar.', english: 'The professor always explains slowly.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li si pročitala knjigu?', turkish: 'Ana, kitabı okudun mu?', english: 'Ana, have you read the book?' },
      { ...ANA, serbian: 'Da. Pročitala sam je za dva dana.', turkish: 'Evet. İki günde okudum.', english: 'Yes. I read it in two days.' },
      { ...MARKO, serbian: 'Možeš li da mi ispričaš kraj?', turkish: 'Bana sonunu anlatabilir misin?', english: 'Can you tell me the ending?' },
      { ...ANA, serbian: 'Ne, moraš da je pročitaš.', turkish: 'Hayır, onu okuman lazım.', english: 'No, you have to read it.' },
      { ...MARKO, serbian: 'Dobro, čitam je sutra.', turkish: 'Peki, yarın okuyorum.', english: 'All right, I am reading it tomorrow.' },
    ],
  },
  // u55: Ev işleri (aspect: skuvati, oprati, pojesti, kupiti, spremiti, uraditi)
  u55_l2: {
    introTr:
      'Ev işlerinde de çiftler var: kuvati / skuvati, prati / oprati, jesti / pojesti. Bitmemiş fiil süreci anlatır (Majka kuva ručak: annem yemek pişiriyor), bitmiş fiil sonucu (Majka je skuvala ručak: annem yemeği pişirdi, hazır).',
    introEn:
      'Household jobs come in pairs too: kuvati / skuvati, prati / oprati, jesti / pojesti. The imperfective describes the process (Majka kuva ručak: Mum is cooking lunch), the perfective the result (Majka je skuvala ručak: Mum has cooked lunch, it is ready).',
    examples: [
      { serbian: 'Majka je skuvala ručak.', turkish: 'Annem öğle yemeğini pişirdi.', english: 'Mum has cooked lunch.' },
      { serbian: 'Popio sam kafu i oprao šolju.', turkish: 'Kahvemi içtim ve fincanı yıkadım.', english: 'I drank my coffee and washed the cup.' },
      { serbian: 'Da li si kupio hleb?', turkish: 'Ekmek aldın mı?', english: 'Did you buy bread?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li si uradio sve?', turkish: 'Marko, her şeyi yaptın mı?', english: 'Marko, have you done everything?' },
      { ...MARKO, serbian: 'Da. Kupio sam hleb i spremio sobu.', turkish: 'Evet. Ekmek aldım ve odayı topladım.', english: 'Yes. I bought bread and tidied the room.' },
      { ...ANA, serbian: 'A ručak?', turkish: 'Ya öğle yemeği?', english: 'And lunch?' },
      { ...MARKO, serbian: 'Skuvao sam supu, ali sam je pojeo.', turkish: 'Çorba pişirdim ama hepsini yedim.', english: 'I cooked soup, but I ate it.' },
      { ...ANA, serbian: 'Marko! Dobro, onda ja pravim večeru.', turkish: 'Marko! Peki, o zaman akşam yemeğini ben yapıyorum.', english: 'Marko! All right, then I am making dinner.' },
    ],
  },
  // u55: Verme ve alma (aspect: davati, slati, gubiti, ostaviti / ostavljati)
  u55_l3: {
    introTr:
      'Bu derste verme, alma ve koyma fiillerinin bitmemiş üyeleri var: dati → davati, uzeti → uzimati, staviti → stavljati, poslati → slati. Bitmemiş fiil alışkanlığı anlatır ve sık sık uvek, svaki dan, često ile gelir: Svaki dan mi šalje poruku.',
    introEn:
      'This lesson has the imperfective partners of giving, taking and putting verbs: dati → davati, uzeti → uzimati, staviti → stavljati, poslati → slati. The imperfective describes a habit and often comes with uvek, svaki dan, često: Svaki dan mi šalje poruku.',
    examples: [
      { serbian: 'Svaki dan mi šalje poruku.', turkish: 'Bana her gün mesaj gönderiyor.', english: 'He sends me a message every day.' },
      { serbian: 'Često gubim ključ.', turkish: 'Anahtarımı sık sık kaybediyorum.', english: 'I often lose my key.' },
      { serbian: 'Ostavila sam torbu u autu.', turkish: 'Çantamı arabada bıraktım.', english: 'I left my bag in the car.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta tražiš?', turkish: 'Ana, ne arıyorsun?', english: 'Ana, what are you looking for?' },
      { ...ANA, serbian: 'Telefon. Često gubim telefon!', turkish: 'Telefonumu. Telefonumu sık sık kaybediyorum!', english: 'My phone. I often lose my phone!' },
      { ...MARKO, serbian: 'Uvek ostavljaš telefon na stolu.', turkish: 'Telefonu hep masada bırakıyorsun.', english: 'You always leave your phone on the table.' },
      { ...ANA, serbian: 'Da, ovde je! Hvala, Marko!', turkish: 'Evet, burada! Teşekkürler, Marko!', english: 'Yes, here it is! Thanks, Marko!' },
    ],
  },
  // u55: Başlamak ve bitirmek (aspect: počinjati, otvarati, sačekati, pogledati, zakasniti)
  u55_l4: {
    introTr:
      'Başlamak ve bitirmek çiftleri: početi / počinjati, završiti / završavati, otvoriti / otvarati, zatvoriti / zatvarati. Saatli alışkanlıkta bitmemiş fiil kullanılır: Prodavnica otvara u sedam (dükkân her gün yedide açılır); tek bir olay için bitmiş fiil: Otvorio sam prozor.',
    introEn:
      'Pairs for starting and finishing: početi / počinjati, završiti / završavati, otvoriti / otvarati, zatvoriti / zatvarati. A habit with a clock time takes the imperfective: Prodavnica otvara u sedam (the shop opens at seven every day); a single event takes the perfective: Otvorio sam prozor.',
    examples: [
      { serbian: 'Film počinje u osam.', turkish: 'Film sekizde başlıyor.', english: 'The film starts at eight.' },
      { serbian: 'Banka zatvara u pet.', turkish: 'Banka beşte kapanıyor.', english: 'The bank closes at five.' },
      { serbian: 'Pogledao sam sat.', turkish: 'Saate baktım.', english: 'I looked at the clock.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Kada počinje film?', turkish: 'Film ne zaman başlıyor?', english: 'When does the film start?' },
      { ...ANA, serbian: 'U osam. Možeš da sačekaš ispred bioskopa.', turkish: 'Sekizde. Sinemanın önünde bekleyebilirsin.', english: 'At eight. You can wait in front of the cinema.' },
      { ...MARKO, serbian: 'Dobro. Ali ti uvek kasniš!', turkish: 'Tamam. Ama sen hep geç kalıyorsun!', english: 'All right. But you are always late!' },
      { ...ANA, serbian: 'Ne danas. Ne želim da zakasnim!', turkish: 'Bugün değil. Geç kalmak istemiyorum!', english: 'Not today. I do not want to be late!' },
    ],
  },
  // u55: Gelmek ve ziyaret (aspect: dolaziti, pozivati, pomoći, sesti)
  u55_l5: {
    introTr:
      'Gelme ve ziyaret çiftleri: doći / dolaziti, posetiti / posećivati, pozvati / pozivati, pokazati / pokazivati; -ivati ile biten bitmemiş fiiller şimdiki zamanda -uj- alır: posećujem, pokazujem. Sesti (oturmak: sednem) ve ustati (kalkmak: ustanem) bitmiş fiillerdir; sedeti ise oturuyor olma durumudur.',
    introEn:
      'Pairs for coming and visiting: doći / dolaziti, posetiti / posećivati, pozvati / pozivati, pokazati / pokazivati; imperfectives in -ivati take -uj- in the present: posećujem, pokazujem. Sesti (to sit down: sednem) and ustati (to get up: ustanem) are perfective; sedeti is the state of being seated.',
    examples: [
      { serbian: 'Marko dolazi svaki dan.', turkish: 'Marko her gün geliyor.', english: 'Marko comes every day.' },
      { serbian: 'Sedi ovde!', turkish: 'Otur buraya!', english: 'Sit here!' },
      { serbian: 'Možeš li da mi pomogneš?', turkish: 'Bana yardım edebilir misin?', english: 'Can you help me?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, dolaziš li na slavu?', turkish: 'Marko, slavaya geliyor musun?', english: 'Marko, are you coming to the slava?' },
      { ...MARKO, serbian: 'Dolazim! Da li pozivaš i baku?', turkish: 'Geliyorum! Büyükanneni de çağırıyor musun?', english: 'I am! Are you inviting Grandma too?' },
      { ...ANA, serbian: 'Da, i baka dolazi.', turkish: 'Evet, büyükannem de geliyor.', english: 'Yes, Grandma is coming too.' },
      { ...MARKO, serbian: 'Dobro. Mogu da ti pomognem u kuhinji.', turkish: 'Güzel. Mutfakta sana yardım edebilirim.', english: 'Good. I can help you in the kitchen.' },
      { ...ANA, serbian: 'Hvala, Marko!', turkish: 'Teşekkürler, Marko!', english: 'Thanks, Marko!' },
    ],
  },
  // u56: Girmek ve çıkmak (motion: ulaziti, prelaziti, silaziti, stizati, prići / prilaziti)
  u56_l1: {
    introTr:
      'Hareket fiilleri yönünü önekten alır: u- içeri (ući), iz- dışarı (izaći), pre- karşıya (preći), pro- yanından (proći), od- uzağa (otići), do- buraya (doći), si- aşağı (sići). Bu derste bu fiillerin bitmemiş eşleri var; -ći fiilinin eşi -laziti ile biter: ući → ulaziti, preći → prelaziti.',
    introEn:
      'Verbs of motion get their direction from a prefix: u- in (ući), iz- out (izaći), pre- across (preći), pro- past (proći), od- away (otići), do- here (doći), si- down (sići). This lesson has their imperfective partners; the partner of a -ći verb ends in -laziti: ući → ulaziti, preći → prelaziti.',
    examples: [
      { serbian: 'Marko prelazi ulicu.', turkish: 'Marko caddeyi geçiyor.', english: 'Marko is crossing the street.' },
      { serbian: 'Ana silazi na stanici.', turkish: 'Ana durakta iniyor.', english: 'Ana is getting off at the stop.' },
      { serbian: 'Voz stiže u osam.', turkish: 'Tren sekizde varıyor.', english: 'The train arrives at eight.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si? Voz stiže!', turkish: 'Ana, neredesin? Tren geliyor!', english: 'Ana, where are you? The train is arriving!' },
      { ...ANA, serbian: 'Prelazim ulicu. Odmah dolazim!', turkish: 'Caddeyi geçiyorum. Hemen geliyorum!', english: 'I am crossing the street. I am coming right away!' },
      { ...MARKO, serbian: 'Brzo! Ja ulazim u voz.', turkish: 'Çabuk! Ben trene biniyorum.', english: 'Quick! I am getting on the train.' },
      { ...ANA, serbian: 'Ovde sam! I ja ulazim.', turkish: 'Buradayım! Ben de biniyorum.', english: 'I am here! I am getting on too.' },
    ],
  },
  // u56: Yola çıkmak ve tırmanmak (motion: poći, popeti se / penjati se, spustiti se, prošetati)
  u56_l2: {
    introTr:
      'Bitmiş -ći fiilleri ići gibi çekilir: poći → pođem, obići → obiđem, naići → naiđem; geçmişleri -šao, -šla (pošao, pošla), gelecekleri ayrı yazılır: poći ću. Popeti se (tırmanmak) gövdede -n- alır: popnem se; eşi penjati se → penjem se.',
    introEn:
      'Perfective -ći verbs conjugate like ići: poći → pođem, obići → obiđem, naići → naiđem; their past is -šao, -šla (pošao, pošla) and the future is written apart: poći ću. Popeti se (to climb) takes -n- in the stem: popnem se; its partner is penjati se → penjem se.',
    examples: [
      { serbian: 'Pošli smo rano ujutru.', turkish: 'Sabah erkenden yola çıktık.', english: 'We set off early in the morning.' },
      { serbian: 'Popeli smo se na brdo.', turkish: 'Tepeye tırmandık.', english: 'We climbed the hill.' },
      { serbian: 'Volim da prošetam posle večere.', turkish: 'Akşam yemeğinden sonra biraz yürümeyi severim.', english: 'I like to take a walk after dinner.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš u subotu?', turkish: 'Marko, cumartesi ne yapıyorsun?', english: 'Marko, what are you doing on Saturday?' },
      { ...MARKO, serbian: 'Idem na planinu. Hoćeš li da pođeš?', turkish: 'Dağa gidiyorum. Gelmek ister misin?', english: 'I am going to the mountains. Do you want to come along?' },
      { ...ANA, serbian: 'Da! Volim da se penjem.', turkish: 'Evet! Tırmanmayı severim.', english: 'Yes! I love climbing.' },
      { ...MARKO, serbian: 'Dobro, a posle se spustimo do reke.', turkish: 'Güzel, sonra da nehre ineriz.', english: 'Good, and afterwards we go down to the river.' },
    ],
  },
  // u56: Taşımak ve getirmek (motion: doneti / donositi, odneti / odnositi, dovesti)
  u56_l3: {
    introTr:
      'Nositi (taşımak) ailesinin bitmiş fiilleri -neti ile biter ve şimdiki zamanda -nesem alır: doneti → donesem, odneti → odnesem, uneti → unesem; bitmemiş eşleri -nositi ile biter: donositi, odnositi. Birini yanında getirmek dovesti (dovedem, geçmiş doveo), araçla götürmek odvesti / odvoziti.',
    introEn:
      'The perfectives of the nositi (to carry) family end in -neti and take -nesem in the present: doneti → donesem, odneti → odnesem, uneti → unesem; their imperfective partners end in -nositi: donositi, odnositi. To bring someone along is dovesti (dovedem, past doveo); to drive someone somewhere is odvesti / odvoziti.',
    examples: [
      { serbian: 'Poštar donosi pisma.', turkish: 'Postacı mektupları getiriyor.', english: 'The postman brings the letters.' },
      { serbian: 'Odneo sam smeće.', turkish: 'Çöpü götürdüm.', english: 'I took the rubbish out.' },
      { serbian: 'Mogu li da dovedem sestru?', turkish: 'Kız kardeşimi getirebilir miyim?', english: 'Can I bring my sister?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, mogu li da dovedem prijatelja na žurku?', turkish: 'Ana, partiye bir arkadaşımı getirebilir miyim?', english: 'Ana, can I bring a friend to the party?' },
      { ...ANA, serbian: 'Može! Možeš li da doneseš sok?', turkish: 'Olur! Meyve suyu getirebilir misin?', english: 'Sure! Can you bring some juice?' },
      { ...MARKO, serbian: 'Mogu. Ko odnosi smeće posle žurke?', turkish: 'Getiririm. Partiden sonra çöpü kim götürüyor?', english: 'I can. Who takes the rubbish out after the party?' },
      { ...ANA, serbian: 'Ja odnosim smeće.', turkish: 'Çöpü ben götürüyorum.', english: 'I take the rubbish out.' },
    ],
  },
  // u56: Uçmak, koşmak, yüzmek (motion: sleteti, poleteti, odleteti, otrčati)
  u56_l4: {
    introTr:
      'Leteti (uçmak) ailesi -eti ile biter ama -im alır: odleteti → odletim, sleteti → sletim; geçmiş -leteo, -letela. Trčati ailesi de -im alır (otrčim, dotrčim), plivati ailesi -am (preplivam).',
    introEn:
      'The leteti (to fly) family ends in -eti but takes -im: odleteti → odletim, sleteti → sletim; past -leteo, -letela. The trčati family also takes -im (otrčim, dotrčim), the plivati family -am (preplivam).',
    examples: [
      { serbian: 'Avion je sleteo u Beograd.', turkish: 'Uçak Belgrad’a indi.', english: 'The plane landed in Belgrade.' },
      { serbian: 'Ptica je odletela.', turkish: 'Kuş uçup gitti.', english: 'The bird flew away.' },
      { serbian: 'Pas je otrčao u park.', turkish: 'Köpek koşarak parka gitti.', english: 'The dog ran off to the park.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si?', turkish: 'Marko, neredesin?', english: 'Marko, where are you?' },
      { ...MARKO, serbian: 'Na aerodromu. Avion je sleteo.', turkish: 'Havalimanındayım. Uçak indi.', english: 'At the airport. The plane has landed.' },
      { ...ANA, serbian: 'Kada je avion poleteo?', turkish: 'Uçak ne zaman kalktı?', english: 'When did the plane take off?' },
      { ...MARKO, serbian: 'U osam. Sada idem kući.', turkish: 'Sekizde. Şimdi eve gidiyorum.', english: 'At eight. Now I am going home.' },
    ],
  },
  // u57: Görüş bildirmek (abstract: ideja, mišljenje, stav, utisak, sumnjati, tvrditi)
  u57_l1: {
    introTr:
      'Görüş bildirmenin en kısa yolu Po mom mišljenju (bence) ya da Mislim da kalıbıdır. Sumnjati da (şüphe etmek) ve tvrditi da (iddia etmek) da arkalarından da + şimdiki zaman alır: Sumnjam da je to istina.',
    introEn:
      'The shortest way to give an opinion is Po mom mišljenju (in my opinion) or Mislim da. Sumnjati da (to doubt that) and tvrditi da (to claim that) are also followed by da + present tense: Sumnjam da je to istina.',
    examples: [
      { serbian: 'Po mom mišljenju, ideja je dobra.', turkish: 'Bence fikir iyi.', english: 'In my opinion, the idea is good.' },
      { serbian: 'Sumnjam da on govori istinu.', turkish: 'Onun doğruyu söylediğinden şüpheliyim.', english: 'I doubt he is telling the truth.' },
      { serbian: 'Ona tvrdi da je bila kod kuće.', turkish: 'Evde olduğunu iddia ediyor.', english: 'She claims she was at home.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta misliš o šefu?', turkish: 'Ana, şef hakkında ne düşünüyorsun?', english: 'Ana, what do you think of the boss?' },
      { ...ANA, serbian: 'Po mom mišljenju, on ima dobar stav.', turkish: 'Bence onun tutumu iyi.', english: 'In my opinion, he has a good attitude.' },
      { ...MARKO, serbian: 'On tvrdi da je posao lak.', turkish: 'İşin kolay olduğunu iddia ediyor.', english: 'He claims the job is easy.' },
      { ...ANA, serbian: 'Sumnjam! Posao je težak.', turkish: 'Şüpheliyim! İş zor.', english: 'I doubt it! The job is hard.' },
      { ...MARKO, serbian: 'Bez sumnje!', turkish: 'Şüphesiz!', english: 'Without a doubt!' },
    ],
  },
  // u57: Olgu ve kanıt (abstract: činjenica, dokaz, pojam, teorija, shvatiti, dokazati, jasan)
  u57_l2: {
    introTr:
      'Bilim ve tartışma kelimelerinin çoğu uluslararasıdır: teorija, tema, sistem. Pojam kayan a alır: pojam → pojma (Nemam pojma: hiçbir fikrim yok); jasan, konkretan ve apstraktan da a’yı düşürür: jasna, konkretno.',
    introEn:
      'Many words for science and debate are international: teorija, tema, sistem. Pojam has a fleeting a: pojam → pojma (Nemam pojma: I have no idea); jasan, konkretan and apstraktan drop their a too: jasna, konkretno.',
    examples: [
      { serbian: 'Imaš li dokaz?', turkish: 'Kanıtın var mı?', english: 'Do you have any proof?' },
      { serbian: 'Teorija je jasna, ali je teška.', turkish: 'Teori açık ama zor.', english: 'The theory is clear, but it is difficult.' },
      { serbian: 'Ne mogu da dokažem da sam bio tamo.', turkish: 'Orada olduğumu kanıtlayamam.', english: 'I cannot prove that I was there.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta je tema časa danas?', turkish: 'Marko, bugün dersin konusu ne?', english: 'Marko, what is the topic of the class today?' },
      { ...MARKO, serbian: 'Teorija. Ali sve je apstraktno.', turkish: 'Teori. Ama her şey soyut.', english: 'A theory. But everything is abstract.' },
      { ...ANA, serbian: 'Da li profesor daje konkretan primer?', turkish: 'Hoca somut bir örnek veriyor mu?', english: 'Does the professor give a concrete example?' },
      { ...MARKO, serbian: 'Ne, i ne mogu da shvatim ništa.', turkish: 'Hayır, ben de hiçbir şey kavrayamıyorum.', english: 'No, and I cannot grasp anything.' },
      { ...ANA, serbian: 'Onda idemo kod profesora.', turkish: 'O zaman hocaya gidelim.', english: 'Then let us go to the professor.' },
    ],
  },
  // u57: Fark ve benzerlik (abstract: razlika, sličnost, način, mogućnost, uporediti, sličan, moguć)
  u57_l3: {
    introTr:
      'Sličan (benzer) arkasından datif alır: sličan bratu (erkek kardeşine benzer). Razlika između + genitif iki şeyi karşılaştırır: razlika između grada i sela; mogućnost ve sličnost ünsüzle bitse de her -ost ismi gibi dişildir.',
    introEn:
      'Sličan (similar) takes the dative: sličan bratu (similar to his brother). Razlika između + genitive compares two things: razlika između grada i sela; mogućnost and sličnost end in a consonant but, like every -ost noun, are feminine.',
    examples: [
      { serbian: 'Ana je slična bratu.', turkish: 'Ana erkek kardeşine benziyor.', english: 'Ana looks like her brother.' },
      { serbian: 'Razlika između grada i sela je velika.', turkish: 'Şehir ile köy arasındaki fark büyük.', english: 'The difference between the city and the village is big.' },
      { serbian: 'Ne mogu da zamislim život bez kafe.', turkish: 'Kahvesiz bir hayatı hayal edemiyorum.', english: 'I cannot imagine life without coffee.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, koji je dobar način da učim srpski?', turkish: 'Ana, Sırpça öğrenmem için iyi bir yol ne?', english: 'Ana, what is a good way for me to learn Serbian?' },
      { ...ANA, serbian: 'Ima više mogućnosti: knjige, muzika, internet.', turkish: 'Birkaç seçenek var: kitaplar, müzik, internet.', english: 'There are several options: books, music, the internet.' },
      { ...MARKO, serbian: 'Da li je moguće da učim sam, bez škole?', turkish: 'Okulsuz, tek başıma öğrenmem mümkün mü?', english: 'Is it possible for me to learn on my own, without a school?' },
      { ...ANA, serbian: 'Moguće je! I ja učim engleski bez škole.', turkish: 'Mümkün! Ben de İngilizceyi okulsuz öğreniyorum.', english: 'It is possible! I am learning English without a school too.' },
    ],
  },
  // u57: İlerleme ve etki (abstract: napredak, neuspeh, značaj, uticaj, situacija, uticati, raspravljati)
  u57_l4: {
    introTr:
      'Uticati (etkilemek) şimdiki zamanda c → č alır ve na + akuzatif ister: Vreme utiče na mene. Napredak a’yı düşürürken d de t olur: napredak → napretka, o napretku.',
    introEn:
      'Uticati (to influence) takes c → č in the present and wants na + accusative: Vreme utiče na mene. When napredak drops its a, the d also turns into t: napredak → napretka, o napretku.',
    examples: [
      { serbian: 'Vreme utiče na raspoloženje.', turkish: 'Hava ruh hâlini etkiler.', english: 'The weather affects your mood.' },
      { serbian: 'Situacija je ozbiljna.', turkish: 'Durum ciddi.', english: 'The situation is serious.' },
      { serbian: 'Hvala na pažnji!', turkish: 'İlginiz için teşekkürler!', english: 'Thanks for your attention!' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kako ide srpski? Vidim napredak!', turkish: 'Marko, Sırpça nasıl gidiyor? İlerleme görüyorum!', english: 'Marko, how is your Serbian going? I can see progress!' },
      { ...MARKO, serbian: 'Hvala! Ali juče sam imao neuspeh na ispitu.', turkish: 'Teşekkürler! Ama dün sınavda başarısız oldum.', english: 'Thanks! But yesterday I failed an exam.' },
      { ...ANA, serbian: 'Nema veze. Jedan ispit nema veliki značaj.', turkish: 'Önemli değil. Tek bir sınavın büyük önemi yok.', english: 'Never mind. One exam does not matter much.' },
      { ...MARKO, serbian: 'Možda. Sutra raspravljamo o ispitu sa profesorom.', turkish: 'Belki. Yarın sınavı hocayla tartışıyoruz.', english: 'Maybe. Tomorrow we are discussing the exam with the professor.' },
    ],
  },
  // u57: Değerler ve riskler (abstract: vrednost, odgovornost, sloboda, prednost, rizik, sudbina, pretpostaviti)
  u57_l5: {
    introTr:
      'Vrednost, odgovornost, prednost ve opasnost -ost ile bittiği için dişildir: velika odgovornost. Bu isimlerin genitif, datif ve lokativi -i ile biter: bez opasnosti, o vrednosti.',
    introEn:
      'Vrednost, odgovornost, prednost and opasnost are feminine because they end in -ost: velika odgovornost. Their genitive, dative and locative all end in -i: bez opasnosti, o vrednosti.',
    examples: [
      { serbian: 'Plata je velika prednost.', turkish: 'Maaş büyük bir avantaj.', english: 'The salary is a big advantage.' },
      { serbian: 'Želim slobodu i pravdu.', turkish: 'Özgürlük ve adalet istiyorum.', english: 'I want freedom and justice.' },
      { serbian: 'Pretpostavimo da imaš mnogo vremena.', turkish: 'Diyelim ki çok vaktin var.', english: 'Let us suppose you have a lot of time.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, imam posao, ali je daleko.', turkish: 'Ana, bir iş buldum ama uzakta.', english: 'Ana, I have a job, but it is far away.' },
      { ...ANA, serbian: 'Šta je prednost?', turkish: 'Avantajı ne?', english: 'What is the advantage?' },
      { ...MARKO, serbian: 'Plata je dobra, ali je i odgovornost velika.', turkish: 'Maaş iyi ama sorumluluk da büyük.', english: 'The pay is good, but the responsibility is big too.' },
      { ...ANA, serbian: 'Bez rizika nema uspeha!', turkish: 'Risk olmadan başarı olmaz!', english: 'No risk, no success!' },
      { ...MARKO, serbian: 'Možda! Verujem u sudbinu.', turkish: 'Belki! Kadere inanırım.', english: 'Maybe! I believe in fate.' },
    ],
  },
  // u58: Derece (degree: prilično, donekle, izuzetno, relativno, strašno, neverovatno, prosto, tako, toliko)
  u58_l1: {
    introTr:
      'Derece zarfları sıfatın ya da fiilin önüne gelir: prilično hladno, izuzetno skup. Tako sıfatla kullanılır (tako lep: o kadar güzel), toliko ise miktar bildirir ve genitif alır: toliko posla (o kadar çok iş).',
    introEn:
      'Degree adverbs go before the adjective or verb: prilično hladno, izuzetno skup. Tako goes with adjectives (tako lep: so beautiful), while toliko gives an amount and takes the genitive: toliko posla (so much work).',
    examples: [
      { serbian: 'Film je prilično dobar.', turkish: 'Film oldukça iyi.', english: 'The film is fairly good.' },
      { serbian: 'Beograd je izuzetno lep grad.', turkish: 'Belgrad son derece güzel bir şehir.', english: 'Belgrade is an exceptionally beautiful city.' },
      { serbian: 'Danas imam toliko posla!', turkish: 'Bugün o kadar çok işim var ki!', english: 'I have so much work today!' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako je bilo na ispitu?', turkish: 'Ana, sınav nasıldı?', english: 'Ana, how was the exam?' },
      { ...ANA, serbian: 'Strašno! Ispit je bio izuzetno težak.', turkish: 'Berbattı! Sınav son derece zordu.', english: 'Awful! The exam was extremely hard.' },
      { ...MARKO, serbian: 'Zašto si tako tužna?', turkish: 'Neden o kadar üzgünsün?', english: 'Why are you so sad?' },
      { ...ANA, serbian: 'Ne znam. Znala sam prilično mnogo.', turkish: 'Bilmiyorum. Oldukça çok şey biliyordum.', english: 'I do not know. I knew quite a lot.' },
      { ...MARKO, serbian: 'Vidiš! Ti si neverovatno pametna.', turkish: 'Gördün mü! Sen inanılmaz akıllısın.', english: 'You see! You are incredibly clever.' },
    ],
  },
  // u58: Karşılaştırma (degree: najviše, najčešće, češće, bolje, najbolje, sve više, sve manje, jednako, zamalo)
  u58_l2: {
    introTr:
      'Bolje ve najbolje, dobro (iyi) zarfının karşılaştırma biçimleridir; više ve najviše de mnogo zarfının. Sve ile karşılaştırma biçimi "gittikçe" anlamı verir: sve više, sve manje.',
    introEn:
      'Bolje and najbolje are the comparative and superlative of dobro (well); više and najviše are those of mnogo. Sve with a comparative means "more and more": sve više, sve manje.',
    examples: [
      { serbian: 'Ko najbolje kuva u kući?', turkish: 'Evde en iyi kim yemek yapar?', english: 'Who cooks best at home?' },
      { serbian: 'Sve više volim Beograd.', turkish: 'Belgrad’ı gittikçe daha çok seviyorum.', english: 'I like Belgrade more and more.' },
      { serbian: 'Zamalo sam zaboravio ključ.', turkish: 'Az kalsın anahtarı unutuyordum.', english: 'I nearly forgot the key.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta najviše voliš da jedeš?', turkish: 'Marko, en çok ne yemeyi seversin?', english: 'Marko, what do you like to eat most?' },
      { ...MARKO, serbian: 'Najviše volim ribu.', turkish: 'En çok balığı severim.', english: 'I like fish most.' },
      { ...ANA, serbian: 'I ja! Treba češće da jedemo ribu.', turkish: 'Ben de! Daha sık balık yemeliyiz.', english: 'Me too! We should eat fish more often.' },
      { ...MARKO, serbian: 'Da, bolje je za zdravlje.', turkish: 'Evet, sağlık için daha iyi.', english: 'Yes, it is better for your health.' },
    ],
  },
  // u58: Düzenlilik (degree: stalno, redovno, dnevno, mesečno, godišnje, ceo dan, svake godine, sve vreme, kratko)
  u58_l3: {
    introTr:
      'Dnevno, nedeljno, mesečno ve godišnje "günde, haftada, ayda, yılda" demektir: dva puta dnevno. Ceo dan, sve vreme (akuzatif) ve svake godine (genitif) gibi zaman öbekleri edatsız kullanılır.',
    introEn:
      'Dnevno, nedeljno, mesečno and godišnje mean "a day, a week, a month, a year": dva puta dnevno. Time phrases such as ceo dan, sve vreme (accusative) and svake godine (genitive) need no preposition.',
    examples: [
      { serbian: 'Uzimam lek tri puta dnevno.', turkish: 'İlacı günde üç kez alıyorum.', english: 'I take the medicine three times a day.' },
      { serbian: 'Svake godine idem kod bake.', turkish: 'Her yıl büyükanneme giderim.', english: 'Every year I go to my grandmother’s.' },
      { serbian: 'Beba stalno plače.', turkish: 'Bebek sürekli ağlıyor.', english: 'The baby cries all the time.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li redovno ideš u teretanu?', turkish: 'Ana, düzenli olarak spor salonuna gidiyor musun?', english: 'Ana, do you go to the gym regularly?' },
      { ...ANA, serbian: 'Da, tri puta nedeljno. A ti?', turkish: 'Evet, haftada üç kez. Ya sen?', english: 'Yes, three times a week. And you?' },
      { ...MARKO, serbian: 'Ja ceo dan sedim na poslu.', turkish: 'Ben bütün gün işte oturuyorum.', english: 'I sit at work all day.' },
      { ...ANA, serbian: 'Loše! Treba redovno da vežbaš.', turkish: 'Kötü! Düzenli olarak spor yapmalısın.', english: 'Bad! You should exercise regularly.' },
      { ...MARKO, serbian: 'Znam, ali sve vreme radim.', turkish: 'Biliyorum ama hep çalışıyorum.', english: 'I know, but I work the whole time.' },
    ],
  },
  // u58: Kaç kez (degree: triput, mnogo puta, nekoliko puta, poslednji put, svaki put, još jednom, odavno, do sada, od tada)
  u58_l4: {
    introTr:
      'Put burada "kez, sefer" demektir: jednom, dvaput, triput; sayıdan, mnogo ve nekoliko kelimelerinden sonra puta gelir: pet puta, nekoliko puta. Poslednji put ve svaki put öbekleri de edatsız kullanılır.',
    introEn:
      'Here put means "time" (as in once, twice): jednom, dvaput, triput; after a number, mnogo or nekoliko it becomes puta: pet puta, nekoliko puta. The phrases poslednji put and svaki put need no preposition either.',
    examples: [
      { serbian: 'Pročitao sam knjigu triput.', turkish: 'Kitabı üç kez okudum.', english: 'I have read the book three times.' },
      { serbian: 'Odavno ne pijem kafu.', turkish: 'Çoktandır kahve içmiyorum.', english: 'I gave up coffee long ago.' },
      { serbian: 'Do sada je sve dobro.', turkish: 'Şimdiye kadar her şey yolunda.', english: 'So far everything is fine.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kada si poslednji put bio na moru?', turkish: 'Marko, en son ne zaman denize gittin?', english: 'Marko, when were you last at the seaside?' },
      { ...MARKO, serbian: 'Odavno! Pre tri godine.', turkish: 'Çok oldu! Üç yıl önce.', english: 'Ages ago! Three years ago.' },
      { ...ANA, serbian: 'Ja idem svake godine.', turkish: 'Ben her yıl giderim.', english: 'I go every year.' },
      { ...MARKO, serbian: 'Bio sam tamo mnogo puta, ali od tada nemam vremena.', turkish: 'Oraya birçok kez gittim ama o zamandan beri vaktim yok.', english: 'I have been there many times, but since then I have had no time.' },
      { ...ANA, serbian: 'Onda idemo zajedno još jednom!', turkish: 'O zaman bir kez daha birlikte gidelim!', english: 'Then let us go together once more!' },
    ],
  },
  // u59: Malzeme ve baharat (cooking: sastojak, začin, peršun, mirođija, bosiljak, cimet, vanila, beli luk, prstohvat, po ukusu)
  u59_l1: {
    introTr:
      'Začin "baharat" demektir; peršun, mirođija ve bosiljak yeşil otlardır. Prstohvat "tutam" demektir ve ardından genitif gelir: prstohvat soli, prstohvat cimeta.',
    introEn:
      'Začin means "spice"; peršun, mirođija and bosiljak are green herbs. Prstohvat means "a pinch" and takes the genitive: prstohvat soli, prstohvat cimeta.',
    examples: [
      { serbian: 'Stavljam prstohvat soli u supu.', turkish: 'Çorbaya bir tutam tuz koyuyorum.', english: 'I put a pinch of salt in the soup.' },
      { serbian: 'Beli luk je važan sastojak.', turkish: 'Sarımsak önemli bir malzemedir.', english: 'Garlic is an important ingredient.' },
      { serbian: 'Volim čaj sa cimetom.', turkish: 'Tarçınlı çayı severim.', english: 'I like tea with cinnamon.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta stavljaš u supu?', turkish: 'Ana, çorbaya ne koyuyorsun?', english: 'Ana, what do you put in the soup?' },
      { ...ANA, serbian: 'Peršun, mirođiju i beli luk.', turkish: 'Maydanoz, dereotu ve sarımsak.', english: 'Parsley, dill and garlic.' },
      { ...MARKO, serbian: 'A so i biber?', turkish: 'Peki tuz ve karabiber?', english: 'And salt and pepper?' },
      { ...ANA, serbian: 'So i biber po ukusu.', turkish: 'Tuz ve karabiber damak zevkine göre.', english: 'Salt and pepper according to taste.' },
      { ...MARKO, serbian: 'Odlično! Ja volim i bosiljak.', turkish: 'Harika! Ben fesleğeni de severim.', english: 'Great! I like basil too.' },
    ],
  },
  // u59: Hamur ve pita (cooking: testo, kvasac, kora, pita, gibanica, prašak za pecivo, peći, umutiti, pečen, domaći)
  u59_l2: {
    introTr:
      'Peći "fırında pişirmek" demektir ve düzensizdir: pečem, pečeš, ama oni peku; geçmişte pekao. Pita tatlı ya da tuzlu olabilir; gibanica peynirli ve yumurtalı bir pitadır.',
    introEn:
      'Peći means "to bake" and is irregular: pečem, pečeš, but oni peku; in the past pekao. A pita can be sweet or savoury; gibanica is a pie with cheese and eggs.',
    examples: [
      { serbian: 'Baka peče hleb svake nedelje.', turkish: 'Büyükannem her hafta ekmek pişirir.', english: 'Grandma bakes bread every week.' },
      { serbian: 'Testo pravim sa kvascem.', turkish: 'Hamuru mayayla yapıyorum.', english: 'I make the dough with yeast.' },
      { serbian: 'Ovo je domaća gibanica.', turkish: 'Bu ev yapımı gibanica.', english: 'This is homemade gibanica.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li pečeš pitu?', turkish: 'Marko, pita mı pişiriyorsun?', english: 'Marko, are you baking a pie?' },
      { ...MARKO, serbian: 'Da, pitu sa sirom.', turkish: 'Evet, peynirli pita.', english: 'Yes, a cheese pie.' },
      { ...ANA, serbian: 'Domaća pita je ukusna!', turkish: 'Ev yapımı pita lezzetlidir!', english: 'Homemade pie is tasty!' },
      { ...MARKO, serbian: 'Možeš li da umutiš jaje?', turkish: 'Yumurtayı çırpabilir misin?', english: 'Can you whisk the egg?' },
      { ...ANA, serbian: 'Mogu. A gde je prašak za pecivo?', turkish: 'Çırpabilirim. Kabartma tozu nerede?', english: 'I can. And where is the baking powder?' },
    ],
  },
  // u59: Hazırlık (cooking: varjača, cediljka, kecelja, kriška, seckati, mešati, oljuštiti, rendati, ocediti, sirov)
  u59_l3: {
    introTr:
      'Seckati, mešati ve rendati -ati fiilleridir: seckam, mešam, rendam. Oljuštiti ve ocediti bitmiş fiillerdir, iş tamamlanır: oljuštim krompir, ocedim testeninu.',
    introEn:
      'Seckati, mešati and rendati are -ati verbs: seckam, mešam, rendam. Oljuštiti and ocediti are perfective verbs, the job gets done: oljuštim krompir, ocedim testeninu.',
    examples: [
      { serbian: 'Seckam luk za supu.', turkish: 'Çorba için soğan doğruyorum.', english: 'I am chopping onions for the soup.' },
      { serbian: 'Mešam supu varjačom.', turkish: 'Çorbayı tahta kaşıkla karıştırıyorum.', english: 'I stir the soup with a wooden spoon.' },
      { serbian: 'Krompir je još sirov.', turkish: 'Patates hâlâ çiğ.', english: 'The potato is still raw.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Šta da radim, Ana?', turkish: 'Ne yapayım, Ana?', english: 'What shall I do, Ana?' },
      { ...ANA, serbian: 'Možeš da oljuštiš krompir.', turkish: 'Patatesi soyabilirsin.', english: 'You can peel the potatoes.' },
      { ...MARKO, serbian: 'Dobro. Gde je kecelja?', turkish: 'Tamam. Önlük nerede?', english: 'OK. Where is the apron?' },
      { ...ANA, serbian: 'Tamo je. Ja rendam sir.', turkish: 'Orada. Ben peynir rendeliyorum.', english: 'Over there. I am grating cheese.' },
      { ...MARKO, serbian: 'Onda ja seckam luk.', turkish: 'O zaman ben soğan doğrarım.', english: 'Then I will chop the onions.' },
    ],
  },
  // u59: Ocakta (cooking: pržiti, dinstati, prokuvati, sipati, zagoreti, mleveno meso, na laganoj vatri, kuvan, pržen, hrskav)
  u59_l4: {
    introTr:
      'Zagoreti "yanmak (yemek), dibi tutmak" demektir: zagorim, zagoriš; geçmişte zagoreo. Na laganoj vatri "kısık ateşte" demektir ve lokativle kurulur: vatra → na vatri.',
    introEn:
      'Zagoreti means "to burn" (of food): zagorim, zagoriš; in the past zagoreo. Na laganoj vatri means "over low heat" and is built with the locative: vatra → na vatri.',
    examples: [
      { serbian: 'Dinstam luk na laganoj vatri.', turkish: 'Soğanı kısık ateşte soteliyorum.', english: 'I sauté the onions over low heat.' },
      { serbian: 'Prvo prokuvam vodu.', turkish: 'Önce suyu kaynatırım.', english: 'First I bring the water to the boil.' },
      { serbian: 'Pržena riba je hrskava.', turkish: 'Kızartılmış balık çıtırdır.', english: 'Fried fish is crispy.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta pržiš?', turkish: 'Marko, ne kızartıyorsun?', english: 'Marko, what are you frying?' },
      { ...MARKO, serbian: 'Mleveno meso i luk.', turkish: 'Kıyma ve soğan.', english: 'Minced meat and onions.' },
      { ...ANA, serbian: 'Vatra je jaka! Meso može da zagori.', turkish: 'Ateş çok güçlü! Et yanabilir.', english: 'The heat is too high! The meat can burn.' },
      { ...MARKO, serbian: 'Dobro, sada kuvam na laganoj vatri.', turkish: 'Tamam, şimdi kısık ateşte pişiriyorum.', english: 'OK, now I am cooking over low heat.' },
    ],
  },
  // u59: Sofraya (cooking: sos, kečap, senf, majonez, šlag, dodati, posoliti, ohladiti, poslužiti, mlak)
  u59_l5: {
    introTr:
      'Dodati ve posoliti bitmiş fiillerdir: dodam malo šećera, supu posolim na kraju. Sa ile instrumental "-li" anlamı verir: kobasica sa senfom, kafa sa šlagom.',
    introEn:
      'Dodati and posoliti are perfective verbs: dodam malo šećera, supu posolim na kraju. Sa with the instrumental means "with": kobasica sa senfom, kafa sa šlagom.',
    examples: [
      { serbian: 'Kobasica sa senfom je ukusna.', turkish: 'Hardallı sucuk lezzetlidir.', english: 'Sausage with mustard is tasty.' },
      { serbian: 'Tortu ohladim u frižideru.', turkish: 'Pastayı buzdolabında soğuturum.', english: 'I cool the cake in the fridge.' },
      { serbian: 'Supa je mlaka.', turkish: 'Çorba ılık.', english: 'The soup is lukewarm.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, hoćeš li kečap ili majonez?', turkish: 'Ana, ketçap mı istersin, mayonez mi?', english: 'Ana, do you want ketchup or mayonnaise?' },
      { ...ANA, serbian: 'Ne, hvala. Ali supa je mlaka.', turkish: 'Hayır, teşekkürler. Ama çorba ılık.', english: 'No, thanks. But the soup is lukewarm.' },
      { ...MARKO, serbian: 'Izvini! Da li da dodam malo soli?', turkish: 'Özür dilerim! Biraz tuz ekleyeyim mi?', english: 'Sorry! Shall I add a little salt?' },
      { ...ANA, serbian: 'Ne, dobra je. A posle kafa sa šlagom!', turkish: 'Hayır, güzel. Sonra da krem şantili kahve!', english: 'No, it is fine. And afterwards coffee with whipped cream!' },
      { ...MARKO, serbian: 'Prijatno!', turkish: 'Afiyet olsun!', english: 'Enjoy your meal!' },
    ],
  },
  // u60: Dükkânlar (shopping2: drogerija, zlatara, optika, ribarnica, piljarnica, štand, tržni centar, pokretne stepenice, razgledati, samo gledam)
  u60_l1: {
    introTr:
      'Dükkân adlarının çoğu -ara ya da -nica ile biter: zlatara, ribarnica, piljarnica. Nerede olduğunu söylerken lokativ gelir: u zlatari, u optici (k → c), na štandu.',
    introEn:
      'Many shop names end in -ara or -nica: zlatara, ribarnica, piljarnica. To say where, use the locative: u zlatari, u optici (k → c), na štandu.',
    examples: [
      { serbian: 'Ribu kupujem u ribarnici.', turkish: 'Balığı balıkçıdan alıyorum.', english: "I buy fish at the fishmonger's." },
      { serbian: 'Tržni centar ima pokretne stepenice.', turkish: 'Alışveriş merkezinde yürüyen merdiven var.', english: 'The shopping centre has an escalator.' },
      { serbian: 'Ne kupujem ništa, samo gledam.', turkish: 'Hiçbir şey almıyorum, sadece bakıyorum.', english: 'I am not buying anything, I am just looking.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si?', turkish: 'Ana, neredesin?', english: 'Ana, where are you?' },
      { ...ANA, serbian: 'Razgledam tržni centar.', turkish: 'Alışveriş merkezini geziyorum.', english: 'I am looking around the shopping centre.' },
      { ...MARKO, serbian: 'Da li si bila u optici?', turkish: 'Gözlükçüye gittin mi?', english: "Have you been to the optician's?" },
      { ...ANA, serbian: 'Da. Sada idem u drogeriju.', turkish: 'Evet. Şimdi kozmetik mağazasına gidiyorum.', english: 'Yes. Now I am going to the drugstore.' },
      { ...MARKO, serbian: 'Kupi i paradajz u piljarnici!', turkish: 'Manavdan domates de al!', english: "Buy tomatoes at the greengrocer's too!" },
    ],
  },
  // u60: Kampanya ve indirim (shopping2: akcija, kupon, etiketa, prodaja, potrošač, sniziti, koštati, snižen, povoljan, ograničen)
  u60_l2: {
    introTr:
      'Na akciji "kampanyada" demektir: Kafa je na akciji. Koštati fiyatı söyler ve fiyatı söylenen şeye uyar: hleb košta, cipele koštaju.',
    introEn:
      'Na akciji means "on special offer": Kafa je na akciji. Koštati gives the price and agrees with the thing: hleb košta, cipele koštaju.',
    examples: [
      { serbian: 'Jakna je snižena i košta hiljadu dinara.', turkish: 'Mont indirimli ve bin dinar.', english: 'The jacket is reduced and costs a thousand dinars.' },
      { serbian: 'Imam kupon za prodavnicu.', turkish: 'Dükkân için kuponum var.', english: 'I have a coupon for this shop.' },
      { serbian: 'Akcija je samo danas.', turkish: 'Kampanya sadece bugün.', english: 'The special offer is only today.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kafa je na akciji!', turkish: 'Marko, kahve kampanyada!', english: 'Marko, the coffee is on special offer!' },
      { ...MARKO, serbian: 'Koliko košta?', turkish: 'Kaç para?', english: 'How much does it cost?' },
      { ...ANA, serbian: 'Samo dvesta dinara. Cena je snižena.', turkish: 'Sadece iki yüz dinar. Fiyat indirimli.', english: 'Only two hundred dinars. The price is reduced.' },
      { ...MARKO, serbian: 'Povoljna cena! Kupi kafu.', turkish: 'Uygun fiyat! Kahve al.', english: 'A good price! Buy coffee.' },
      { ...ANA, serbian: 'Ne mogu. Ponuda je ograničena.', turkish: 'Alamam. Teklif sınırlı.', english: 'I cannot. The offer is limited.' },
    ],
  },
  // u60: Miktarlar (shopping2: komad, kilogram, gram, litar, roba, proizvod, spisak za kupovinu, izmeriti, kvalitetan, polovan)
  u60_l3: {
    introTr:
      'Miktardan sonra genitif gelir: kilogram jabuka, litar mleka, sto grama sira. Litar kayan a ile çekilir: dva litra; komad da sayılır: dva komada.',
    introEn:
      'After an amount comes the genitive: kilogram jabuka, litar mleka, sto grama sira. Litar has a fleeting a: dva litra; komad is counted too: dva komada.',
    examples: [
      { serbian: 'Kilogram paradajza, molim.', turkish: 'Bir kilo domates lütfen.', english: 'A kilogram of tomatoes, please.' },
      { serbian: 'Kupujem dva litra mleka.', turkish: 'İki litre süt alıyorum.', english: 'I am buying two litres of milk.' },
      { serbian: 'Proizvod je kvalitetan.', turkish: 'Bu ürün kaliteli.', english: 'This product is high-quality.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Imaš li spisak za kupovinu?', turkish: 'Alışveriş listen var mı?', english: 'Do you have the shopping list?' },
      { ...ANA, serbian: 'Imam. Hleb, litar mleka i sto grama sira.', turkish: 'Var. Ekmek, bir litre süt ve yüz gram peynir.', english: 'Yes. Bread, a litre of milk and a hundred grams of cheese.' },
      { ...MARKO, serbian: 'A jabuke?', turkish: 'Peki elma?', english: 'And apples?' },
      { ...ANA, serbian: 'Kilogram jabuka. Prodavac izmeri jabuke.', turkish: 'Bir kilo elma. Satıcı elmaları tartar.', english: 'A kilogram of apples. The seller weighs the apples.' },
      { ...MARKO, serbian: 'I dva komada bureka!', turkish: 'Bir de iki parça börek!', english: 'And two pieces of burek!' },
    ],
  },
  // u60: Denemek ve iade (shopping2: pristajati, tesan, elegantan, zamena, reklamacija, uputstvo, upakovati, cenkati se, naručiti, dostaviti)
  u60_l4: {
    introTr:
      'Pristajati "yakışmak" demektir; yakışan şey öznedir, kişi datifte: Haljina ti pristaje. Tesan kayan a ile çekilir: tesna suknja, tesno odelo.',
    introEn:
      'Pristajati means "to suit"; the thing is the subject and the person is in the dative: Haljina ti pristaje. Tesan has a fleeting a: tesna suknja, tesno odelo.',
    examples: [
      { serbian: 'Haljina ti lepo pristaje.', turkish: 'Elbise sana çok yakışıyor.', english: 'The dress suits you well.' },
      { serbian: 'Imam reklamaciju: jakna je tesna.', turkish: 'Bir şikâyetim var: mont dar geliyor.', english: 'I have a complaint: the jacket is tight.' },
      { serbian: 'Uputstvo je u kutiji.', turkish: 'Kılavuz kutunun içinde.', english: 'The instructions are in the box.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li mi pristaje suknja?', turkish: 'Marko, etek bana yakışıyor mu?', english: 'Marko, does the skirt suit me?' },
      { ...MARKO, serbian: 'Pristaje ti, ali je malo tesna.', turkish: 'Yakışıyor ama biraz dar geliyor.', english: 'It suits you, but it is a bit tight.' },
      { ...ANA, serbian: 'Onda tražim zamenu.', turkish: 'O zaman değişim istiyorum.', english: 'Then I will ask for an exchange.' },
      { ...MARKO, serbian: 'A elegantna haljina?', turkish: 'Peki şık elbise?', english: 'And the elegant dress?' },
      { ...ANA, serbian: 'Lepa je! Kupujem haljinu.', turkish: 'Güzel! Elbiseyi alıyorum.', english: 'It is lovely! I am buying the dress.' },
    ],
  },
  // u60: Kasada (shopping2: kasir, pult, plaćanje, rata, trošak, fiskalni račun, ukupno, platiti karticom, u gotovini, na rate)
  u60_l5: {
    introTr:
      'Kasada iki soru duyulur: karticom ili u gotovini? Karticom instrumentaldir ("kartla"); taksitle almak na rate ile söylenir.',
    introEn:
      'At the till you hear one question: karticom ili u gotovini? Karticom is the instrumental ("by card"); buying in instalments is na rate.',
    examples: [
      { serbian: 'Ukupno je sto dinara.', turkish: 'Toplam yüz dinar.', english: 'That is a hundred dinars in total.' },
      { serbian: 'Kasir mi daje fiskalni račun.', turkish: 'Kasiyer bana kasa fişini veriyor.', english: 'The cashier gives me the till receipt.' },
      { serbian: 'Frižider kupujemo na rate.', turkish: 'Buzdolabını taksitle alıyoruz.', english: 'We are buying the fridge in instalments.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Koliko je ukupno?', turkish: 'Toplam ne kadar?', english: 'How much is it in total?' },
      { ...ANA, serbian: 'Hiljadu dinara. Karticom ili u gotovini?', turkish: 'Bin dinar. Kartla mı, nakit mi?', english: 'A thousand dinars. By card or in cash?' },
      { ...MARKO, serbian: 'Karticom, molim.', turkish: 'Kartla, lütfen.', english: 'By card, please.' },
      { ...ANA, serbian: 'Izvolite fiskalni račun.', turkish: 'Buyurun, kasa fişiniz.', english: 'Here is your till receipt.' },
      { ...MARKO, serbian: 'Hvala! Plaćanje je bilo brzo.', turkish: 'Teşekkürler! Ödeme hızlı oldu.', english: 'Thank you! The payment was quick.' },
    ],
  },
  // u61: Hesap ve profil (internet: nalog, profil, korisnik, korisničko ime, pristup, pratilac, odjaviti se, blokirati, zaključan, onlajn)
  u61_l1: {
    introTr:
      'Hesap açmak napraviti nalog ile söylenir, profil de hesabın sayfasıdır. Odjaviti se dönüşlüdür: se ikinci sıraya gelir (uvek se odjavim). Pratilac çekimde l → o olur: pratioca, pratiocu (gledalac gibi).',
    introEn:
      'Opening an account is napraviti nalog, and profil is the page of the account. Odjaviti se is reflexive: se takes second place (uvek se odjavim). Pratilac changes l to o when declined: pratioca, pratiocu (like gledalac).',
    examples: [
      { serbian: 'Imam nalog i profil.', turkish: 'Hesabım ve profilim var.', english: 'I have an account and a profile.' },
      { serbian: 'Ne znam korisničko ime.', turkish: 'Kullanıcı adını bilmiyorum.', english: 'I do not know the username.' },
      { serbian: 'Ana je sada onlajn.', turkish: 'Ana şu an çevrimiçi.', english: 'Ana is online now.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li si onlajn?', turkish: 'Ana, çevrimiçi misin?', english: 'Ana, are you online?' },
      { ...ANA, serbian: 'Ne. Profil mi je zaključan.', turkish: 'Hayır. Profilim kilitli.', english: 'No. My profile is locked.' },
      { ...MARKO, serbian: 'Imaš li pristup nalogu?', turkish: 'Hesabına erişimin var mı?', english: 'Do you have access to your account?' },
      { ...ANA, serbian: 'Nemam. Ne znam korisničko ime.', turkish: 'Yok. Kullanıcı adını bilmiyorum.', english: 'No. I do not know the username.' },
      { ...MARKO, serbian: 'Brat zna korisničko ime.', turkish: 'Ağabeyin kullanıcı adını biliyor.', english: 'Your brother knows the username.' },
    ],
  },
  // u61: Bağlantı ve arama (internet: link, pretraživač, kliknuti, ukucati, brzina, bežičan, dostupan, lokacija, podatak, mobilni podaci)
  u61_l2: {
    introTr:
      'Kliknuti -nuti ile biter ve şimdiki zamanda -nem olur: kliknem, klikneš. Bežičan ve dostupan kayan a ile çekilir: bežična mreža, dostupna aplikacija.',
    introEn:
      'Kliknuti ends in -nuti and becomes -nem in the present: kliknem, klikneš. Bežičan and dostupan have a fleeting a: bežična mreža, dostupna aplikacija.',
    examples: [
      { serbian: 'Kliknem na link i čitam.', turkish: 'Bağlantıya tıklarım ve okurum.', english: 'I click on the link and read.' },
      { serbian: 'Ukucam ime grada u pretraživač.', turkish: 'Şehrin adını arama motoruna yazarım.', english: 'I type the name of the city into the search engine.' },
      { serbian: 'Bežična mreža je dostupna.', turkish: 'Kablosuz ağa erişilebiliyor.', english: 'The wireless network is available.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde si? Nemam lokaciju.', turkish: 'Marko, neredesin? Konum bende yok.', english: 'Marko, where are you? I do not have the location.' },
      { ...MARKO, serbian: 'Mobilni podaci ne rade.', turkish: 'Mobil veri çalışmıyor.', english: 'My mobile data is not working.' },
      { ...ANA, serbian: 'A bežična mreža?', turkish: 'Peki kablosuz ağ?', english: 'And the wireless network?' },
      { ...MARKO, serbian: 'Radi. Sada kliknem na link.', turkish: 'Çalışıyor. Şimdi bağlantıya tıklıyorum.', english: 'It works. Now I am clicking on the link.' },
      { ...ANA, serbian: 'Odlično! Vidim lokaciju.', turkish: 'Harika! Konumu görüyorum.', english: 'Great! I can see the location.' },
    ],
  },
  // u61: Uygulama ve güncelleme (internet: uređaj, memorija, virus, ažuriranje, ažurirati, instalirati, preuzeti, sačuvati, igrica, digitalni)
  u61_l3: {
    introTr:
      'Preuzeti uzeti gibi çekilir: preuzmem, preuzmeš, preuzmu. Ažurirati ve instalirati -irati ile biter ve düzenlidir: ažuriram, instaliram.',
    introEn:
      'Preuzeti is conjugated like uzeti: preuzmem, preuzmeš, preuzmu. Ažurirati and instalirati end in -irati and are regular: ažuriram, instaliram.',
    examples: [
      { serbian: 'Preuzmem igricu na telefon.', turkish: 'Telefona bir oyun indiririm.', english: 'I download a game to my phone.' },
      { serbian: 'Uređaj nema memorije.', turkish: 'Cihazın hafızası yok.', english: 'The device has no memory left.' },
      { serbian: 'Ažuriranje je važno.', turkish: 'Güncelleme önemli.', english: 'The update is important.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, telefon mi je spor.', turkish: 'Ana, telefonum yavaş.', english: 'Ana, my phone is slow.' },
      { ...ANA, serbian: 'Da li ima virus?', turkish: 'Virüs mü var?', english: 'Does it have a virus?' },
      { ...MARKO, serbian: 'Ne znam. Nema memorije.', turkish: 'Bilmiyorum. Hafızası yok.', english: 'I do not know. It has no memory left.' },
      { ...ANA, serbian: 'Ja sačuvam slike na laptopu i ažuriram telefon.', turkish: 'Ben fotoğrafları dizüstü bilgisayarda saklarım ve telefonu güncellerim.', english: 'I save the photos on my laptop and update the phone.' },
      { ...MARKO, serbian: 'Dobro. Sada instaliram ažuriranje.', turkish: 'Tamam. Şimdi güncellemeyi kuruyorum.', english: 'OK. Now I am installing the update.' },
    ],
  },
  // u61: Grup ve mesaj (internet: lajk, emotikon, grupa, obaveštenje, sadržaj, snimak ekrana, glasovna poruka, proslediti, slikati, mobilni)
  u61_l4: {
    introTr:
      'Proslediti ve slikati düzenlidir: prosledim, slikam. Lajk ve emotikon ünsüzle biten eril isimlerdir; grupa dişildir ve yön akuzatifle söylenir: šaljem u grupu.',
    introEn:
      'Proslediti and slikati are regular: prosledim, slikam. Lajk and emotikon are masculine nouns ending in a consonant; grupa is feminine and direction takes the accusative: šaljem u grupu.',
    examples: [
      { serbian: 'Slikam more i šaljem sliku u grupu.', turkish: 'Denizin fotoğrafını çekiyorum ve gruba gönderiyorum.', english: 'I take a photo of the sea and send it to the group.' },
      { serbian: 'Prosledim ti poruku.', turkish: 'Mesajı sana iletirim.', english: 'I will forward you the message.' },
      { serbian: 'Imam novo obaveštenje.', turkish: 'Yeni bir bildirimim var.', english: 'I have a new notification.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imaš novo obaveštenje.', turkish: 'Marko, yeni bir bildirimin var.', english: 'Marko, you have a new notification.' },
      { ...MARKO, serbian: 'Da, glasovna poruka iz grupe.', turkish: 'Evet, gruptan bir sesli mesaj.', english: 'Yes, a voice message from the group.' },
      { ...ANA, serbian: 'Šta kaže?', turkish: 'Ne diyor?', english: 'What does it say?' },
      { ...MARKO, serbian: 'Prosledim ti poruku. Ima i emotikon.', turkish: 'Mesajı sana iletiyorum. Bir de emoji var.', english: 'I am forwarding you the message. There is an emoji too.' },
      { ...ANA, serbian: 'Odlično! Pravim snimak ekrana.', turkish: 'Harika! Ekran görüntüsü alıyorum.', english: 'Great! I am taking a screenshot.' },
    ],
  },
  // u61: Telefon (internet: kontakt, imenik, dopuna, taster, napuniti, povezati se, propušteni poziv, govorna pošta, nema signala, pametni telefon)
  u61_l5: {
    introTr:
      'Povezati se fiilinde z → ž olur: povežem se, poveže se. Nema signala genitif ister: nema + signala (nema vode gibi).',
    introEn:
      'In povezati se, z becomes ž: povežem se, poveže se. Nema signala takes the genitive: nema + signala (like nema vode).',
    examples: [
      { serbian: 'Napunim pametni telefon noću.', turkish: 'Akıllı telefonumu gece şarj ederim.', english: 'I charge my smartphone at night.' },
      { serbian: 'Broj je u imeniku.', turkish: 'Numara rehberde.', english: 'The number is in the phone book.' },
      { serbian: 'Kupujem dopunu za telefon.', turkish: 'Telefona kontör alıyorum.', english: 'I am buying a top-up for my phone.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, čuješ li me?', turkish: 'Ana, beni duyuyor musun?', english: 'Ana, can you hear me?' },
      { ...ANA, serbian: 'Slabo. Ovde nema signala.', turkish: 'Zor duyuyorum. Burada telefon çekmiyor.', english: 'Barely. There is no signal here.' },
      { ...MARKO, serbian: 'Imaš propušteni poziv.', turkish: 'Bir cevapsız araman var.', english: 'You have a missed call.' },
      { ...ANA, serbian: 'Znam. Sada se povežem na mrežu.', turkish: 'Biliyorum. Şimdi ağa bağlanıyorum.', english: 'I know. I am connecting to the network now.' },
      { ...MARKO, serbian: 'Dobro. Napuni i telefon!', turkish: 'Tamam. Telefonu da şarj et!', english: 'OK. Charge your phone too!' },
    ],
  },
  // u62: Galeri ve sergi (culture: izložba, galerija, umetnik, umetnost, slikar, portret, skulptura, zbirka, izložiti, savremen)
  u62_l1: {
    introTr:
      'Umetnost ünsüzle biter ama dişildir (-ost): savremena umetnost. Umetnik ve slikar canlıdır, akuzatifte -a alır: Vidim slikara. Izložiti bitmiş bir fiildir, çoğunlukla da ile gelir: Želim da izložim slike.',
    introEn:
      'Umetnost ends in a consonant but is feminine (-ost): savremena umetnost. Umetnik and slikar are animate and take -a in the accusative: Vidim slikara. Izložiti is a perfective verb and usually comes after da: Želim da izložim slike.',
    examples: [
      { serbian: 'Izložba je u galeriji.', turkish: 'Sergi galeride.', english: 'The exhibition is in the gallery.' },
      { serbian: 'Slikar ima zbirku slika.', turkish: 'Ressamın bir resim koleksiyonu var.', english: 'The painter has a collection of paintings.' },
      { serbian: 'Vidim portret i skulpturu.', turkish: 'Bir portre ve bir heykel görüyorum.', english: 'I see a portrait and a sculpture.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li ideš na izložbu?', turkish: 'Ana, sergiye gidiyor musun?', english: 'Ana, are you going to the exhibition?' },
      { ...ANA, serbian: 'Da. Izložba je u galeriji u centru.', turkish: 'Evet. Sergi merkezdeki galeride.', english: 'Yes. The exhibition is in the gallery in the centre.' },
      { ...MARKO, serbian: 'Ko je umetnik?', turkish: 'Sanatçı kim?', english: 'Who is the artist?' },
      { ...ANA, serbian: 'Mlad slikar. On je savremen umetnik.', turkish: 'Genç bir ressam. Çağdaş bir sanatçı.', english: 'A young painter. He is a contemporary artist.' },
      { ...MARKO, serbian: 'Odlično! Volim umetnost.', turkish: 'Harika! Sanatı severim.', english: 'Great! I love art.' },
    ],
  },
  // u62: Tiyatro (culture: predstava, scena, reditelj, publika, aplauz, premijera, proba, lik, glumiti, režirati)
  u62_l2: {
    introTr:
      'Režirati -irati ile biter ve düzenlidir: režiram, režira. Glumiti -iti fiilidir: glumim, glumi, glume. Premijera bir oyunun ya da filmin ilk gösterimidir; proba ise ondan önceki provadır.',
    introEn:
      'Režirati ends in -irati and is regular: režiram, režira. Glumiti is an -iti verb: glumim, glumi, glume. Premijera is the first showing of a play or film; proba is the rehearsal before it.',
    examples: [
      { serbian: 'Predstava počinje u osam.', turkish: 'Oyun sekizde başlıyor.', english: 'The play starts at eight.' },
      { serbian: 'Brat glumi glavni lik.', turkish: 'Erkek kardeşim ana karakteri oynuyor.', english: 'My brother plays the main character.' },
      { serbian: 'Publika voli predstavu.', turkish: 'Seyirciler oyunu seviyor.', english: 'The audience loves the play.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kada je premijera?', turkish: 'Marko, prömiyer ne zaman?', english: 'Marko, when is the premiere?' },
      { ...MARKO, serbian: 'U petak. Danas imamo probu.', turkish: 'Cuma günü. Bugün provamız var.', english: 'On Friday. Today we have a rehearsal.' },
      { ...ANA, serbian: 'Ko režira predstavu?', turkish: 'Oyunu kim yönetiyor?', english: 'Who is directing the play?' },
      { ...MARKO, serbian: 'Mlad reditelj. On je uvek na sceni.', turkish: 'Genç bir yönetmen. Hep sahnede.', english: 'A young director. He is always on the stage.' },
      { ...ANA, serbian: 'Dobro! U petak sam u publici.', turkish: 'Güzel! Cuma günü seyircilerin arasındayım.', english: 'Good! On Friday I am in the audience.' },
    ],
  },
  // u62: Müzik ve çalgılar (culture: pevač, hor, opera, balet, instrument, klavir, violina, bubanj, nastupiti, klasičan)
  u62_l3: {
    introTr:
      'Bubanj kayan a ile çekilir: bubnja, bubnju (zvuk bubnja). Klasičan da kayan a alır: klasična muzika. Çalgı çalmak svirati ile ve akuzatifle söylenir: sviram klavir, sviram violinu.',
    introEn:
      'Bubanj has a fleeting a: bubnja, bubnju (zvuk bubnja). Klasičan has one too: klasična muzika. Playing an instrument is svirati with the accusative: sviram klavir, sviram violinu.',
    examples: [
      { serbian: 'Sestra svira klavir i violinu.', turkish: 'Kız kardeşim piyano ve keman çalıyor.', english: 'My sister plays the piano and the violin.' },
      { serbian: 'Pevam u horu.', turkish: 'Koroda şarkı söylüyorum.', english: 'I sing in a choir.' },
      { serbian: 'Volim operu i balet.', turkish: 'Operayı ve baleyi severim.', english: 'I love opera and ballet.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li sviraš instrument?', turkish: 'Ana, bir müzik aleti çalıyor musun?', english: 'Ana, do you play an instrument?' },
      { ...ANA, serbian: 'Da, sviram violinu. A ti?', turkish: 'Evet, keman çalıyorum. Ya sen?', english: 'Yes, I play the violin. And you?' },
      { ...MARKO, serbian: 'Ja sviram bubanj. Sestra peva u horu.', turkish: 'Ben davul çalıyorum. Kız kardeşim koroda şarkı söylüyor.', english: 'I play the drums. My sister sings in a choir.' },
      { ...ANA, serbian: 'Lepo! Gde peva hor?', turkish: 'Güzel! Koro nerede şarkı söylüyor?', english: 'Nice! Where does the choir sing?' },
      { ...MARKO, serbian: 'U operi. Posle je i balet.', turkish: 'Operada. Sonra bir de bale var.', english: 'At the opera. Afterwards there is ballet too.' },
    ],
  },
  // u62: Kitap ve şiir (culture: pesnik, roman, priča, poezija, poglavlje, strip, autor, delo, remek-delo, umetnički)
  u62_l4: {
    introTr:
      'Delo ve remek-delo nötrdür: umetničko delo, o remek-delu. Pesnik ve autor canlıdır, akuzatifte -a alır: Znam autora. Poglavlje -lje ile biten nötr bir isimdir: prvo poglavlje.',
    introEn:
      'Delo and remek-delo are neuter: umetničko delo, o remek-delu. Pesnik and autor are animate and take -a in the accusative: Znam autora. Poglavlje is a neuter noun ending in -lje: prvo poglavlje.',
    examples: [
      { serbian: 'Čitam prvo poglavlje romana.', turkish: 'Romanın ilk bölümünü okuyorum.', english: 'I am reading the first chapter of the novel.' },
      { serbian: 'Pesnik piše poeziju.', turkish: 'Şair şiir yazıyor.', english: 'The poet writes poetry.' },
      { serbian: 'Roman je remek-delo.', turkish: 'Roman bir başyapıt.', english: 'The novel is a masterpiece.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta čitaš?', turkish: 'Marko, ne okuyorsun?', english: 'Marko, what are you reading?' },
      { ...MARKO, serbian: 'Roman. Autor je poznat pesnik.', turkish: 'Bir roman. Yazarı tanınmış bir şair.', english: 'A novel. The author is a well-known poet.' },
      { ...ANA, serbian: 'Da li je dobar?', turkish: 'İyi mi?', english: 'Is it good?' },
      { ...MARKO, serbian: 'Da. Roman je remek-delo.', turkish: 'Evet. Roman bir başyapıt.', english: 'Yes. The novel is a masterpiece.' },
      { ...ANA, serbian: 'Ja više volim strip!', turkish: 'Ben çizgi romanı daha çok severim!', english: 'I prefer comic books!' },
    ],
  },
  // u62: Kültür hayatı (culture: nastup, talenat, fotograf, arhitektura, komponovati, aplaudirati, muzički, kulturni, narodni, kulturni centar)
  u62_l5: {
    introTr:
      'Talenat kayan a ile çekilir: nema talenta, o talentu. Muzički -ki ile biten bir sıfattır, k değişmez: muzički instrument, muzička škola. Komponovati -ovati → -uj- olur: komponujem, komponuje (kupovati → kupujem gibi).',
    introEn:
      'Talenat has a fleeting a: nema talenta, o talentu. Muzički is an adjective in -ki and its k does not change: muzički instrument, muzička škola. Komponovati turns -ovati into -uj-: komponujem, komponuje (like kupovati → kupujem).',
    examples: [
      { serbian: 'Prijatelj komponuje muziku.', turkish: 'Arkadaşım müzik besteliyor.', english: 'My friend composes music.' },
      { serbian: 'Fotograf slika arhitekturu grada.', turkish: 'Fotoğrafçı şehrin mimarisini fotoğraflıyor.', english: 'The photographer takes photos of the city\'s architecture.' },
      { serbian: 'Publika aplaudira posle nastupa.', turkish: 'Seyirciler performanstan sonra alkışlıyor.', english: 'The audience applauds after the performance.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radiš danas?', turkish: 'Ana, bugün ne yapıyorsun?', english: 'Ana, what are you doing today?' },
      { ...ANA, serbian: 'Idem u kulturni centar. Imamo nastup.', turkish: 'Kültür merkezine gidiyorum. Bir performansımız var.', english: 'I am going to the cultural centre. We have a performance.' },
      { ...MARKO, serbian: 'Ko peva?', turkish: 'Kim şarkı söylüyor?', english: 'Who is singing?' },
      { ...ANA, serbian: 'Pevač. On ima talenat i komponuje muziku.', turkish: 'Bir şarkıcı. Yeteneği var ve beste yapıyor.', english: 'A singer. He has talent and composes music.' },
      { ...MARKO, serbian: 'Lepo! Idem i ja.', turkish: 'Güzel! Ben de geliyorum.', english: 'Nice! I am coming too.' },
    ],
  },
  // u63: Doktorda (health2: simptom, dijagnoza, uput, nalaz, specijalista, medicinska sestra, dom zdravlja, pritisak, puls, analiza krvi)
  u63_l1: {
    introTr:
      'Pritisak kayan a ile çekilir: pritiska, pritisku (nema pritiska). Specijalista -a ile biter ama eril bir isimdir: dobar specijalista, kod specijaliste. Nalaz tahlilin sonucudur, uput ise uzman doktora sevk kâğıdı.',
    introEn:
      'Pritisak has a fleeting a: pritiska, pritisku (nema pritiska). Specijalista ends in -a but is a masculine noun: dobar specijalista, kod specijaliste. Nalaz is the result of a test, and uput is the referral to a specialist.',
    examples: [
      { serbian: 'Pritisak je visok, a puls je dobar.', turkish: 'Tansiyon yüksek ama nabız iyi.', english: 'The blood pressure is high, but the pulse is good.' },
      { serbian: 'Lekar mi daje uput za specijalistu.', turkish: 'Doktor bana uzman doktor için sevk kâğıdı veriyor.', english: 'The doctor is giving me a referral to a specialist.' },
      { serbian: 'Nalaz je dobar.', turkish: 'Tahlil sonucu iyi.', english: 'The test results are good.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, danas idem u dom zdravlja.', turkish: 'Ana, bugün sağlık ocağına gidiyorum.', english: 'Ana, today I am going to the health centre.' },
      { ...ANA, serbian: 'Zašto? Koji simptom imaš?', turkish: 'Neden? Ne belirtin var?', english: 'Why? What symptom do you have?' },
      { ...MARKO, serbian: 'Imam visok pritisak. Treba mi analiza krvi.', turkish: 'Tansiyonum yüksek. Kan tahlili yaptırmam lazım.', english: 'I have high blood pressure. I need a blood test.' },
      { ...ANA, serbian: 'Kada je nalaz?', turkish: 'Tahlil sonucu ne zaman?', english: 'When are the results?' },
      { ...MARKO, serbian: 'Sutra. Posle idem kod specijaliste.', turkish: 'Yarın. Sonra uzman doktora gidiyorum.', english: 'Tomorrow. Afterwards I am going to a specialist.' },
    ],
  },
  // u63: Hastalıklar (health2: infekcija, astma, dijabetes, proliv, vrtoglavica, zubobolja, kašljati, povraćati, prehladiti se, zarazan)
  u63_l2: {
    introTr:
      'Kašljati -lje- ile çekilir: kašljem, kašlješ, oni kašlju. Prehladiti se dönüşlü ve bitmiş bir fiildir, çoğunlukla geçmiş zamanda gelir: Prehladio sam se. Zarazan kayan a alır: zarazna bolest.',
    introEn:
      'Kašljati conjugates with -lje-: kašljem, kašlješ, oni kašlju. Prehladiti se is reflexive and perfective, and usually comes in the past tense: Prehladio sam se. Zarazan has a fleeting a: zarazna bolest.',
    examples: [
      { serbian: 'Dete kašlje i povraća.', turkish: 'Çocuk öksürüyor ve kusuyor.', english: 'The child is coughing and vomiting.' },
      { serbian: 'Baka ima dijabetes i astmu.', turkish: 'Büyükannemin şeker hastalığı ve astımı var.', english: 'Grandma has diabetes and asthma.' },
      { serbian: 'Grip je zarazan.', turkish: 'Grip bulaşıcıdır.', english: 'The flu is contagious.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, zašto kašlješ?', turkish: 'Marko, neden öksürüyorsun?', english: 'Marko, why are you coughing?' },
      { ...MARKO, serbian: 'Prehladio sam se. Imam i vrtoglavicu.', turkish: 'Üşüttüm. Başım da dönüyor.', english: 'I caught a cold. I am dizzy too.' },
      { ...ANA, serbian: 'Da li je infekcija?', turkish: 'Enfeksiyon mu?', english: 'Is it an infection?' },
      { ...MARKO, serbian: 'Možda. Grip je zarazan.', turkish: 'Belki. Grip bulaşıcıdır.', english: 'Maybe. The flu is contagious.' },
      { ...ANA, serbian: 'Onda ne radi danas!', turkish: 'O zaman bugün çalışma!', english: 'Then do not work today!' },
    ],
  },
  // u63: Yaralanmalar (health2: ožiljak, modrica, opekotina, prelom, krv, svrab, osip, krvariti, slomiti, bolan)
  u63_l3: {
    introTr:
      'Ožiljak kayan a ile çekilir: ožiljka, ožiljku. Krv ünsüzle biter ama dişildir: analiza krvi, crvena krv. Slomiti bitmiş bir fiildir, çoğunlukla geçmiş zamanda gelir: Slomio sam ruku.',
    introEn:
      'Ožiljak has a fleeting a: ožiljka, ožiljku. Krv ends in a consonant but is feminine: analiza krvi, crvena krv. Slomiti is a perfective verb and usually comes in the past tense: Slomio sam ruku.',
    examples: [
      { serbian: 'Imam modricu na nozi.', turkish: 'Bacağımda morluk var.', english: 'I have a bruise on my leg.' },
      { serbian: 'Brat je slomio ruku.', turkish: 'Erkek kardeşim kolunu kırdı.', english: 'My brother broke his arm.' },
      { serbian: 'Opekotina je bolna.', turkish: 'Yanık ağrılı.', english: 'The burn is painful.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta imaš na ruci?', turkish: 'Ana, kolunda ne var?', english: 'Ana, what do you have on your arm?' },
      { ...ANA, serbian: 'Modrica. Ruka je malo bolna.', turkish: 'Morluk. Kolum biraz ağrılı.', english: 'A bruise. My arm is a bit painful.' },
      { ...MARKO, serbian: 'Da li je prelom?', turkish: 'Kırık mı?', english: 'Is it a fracture?' },
      { ...ANA, serbian: 'Ne. A šta ti imaš na nozi?', turkish: 'Hayır. Peki senin bacağında ne var?', english: 'No. And what do you have on your leg?' },
      { ...MARKO, serbian: 'Ožiljak. Slomio sam nogu prošle godine.', turkish: 'Yara izi. Geçen yıl bacağımı kırdım.', english: 'A scar. I broke my leg last year.' },
    ],
  },
  // u63: Vücudun içi (health2: jetra, bubreg, kost, zglob, kičma, rendgen, ultrazvuk, operacija, gutati, hroničan)
  u63_l4: {
    introTr:
      'Kost ünsüzle biter ama dişildir: bez kosti, sa košću. Jetra da dişildir: za jetru, u jetri. Hroničan kayan a alır: hronična bolest.',
    introEn:
      'Kost ends in a consonant but is feminine: bez kosti, sa košću. Jetra is feminine too: za jetru, u jetri. Hroničan has a fleeting a: hronična bolest.',
    examples: [
      { serbian: 'Sutra idem na rendgen.', turkish: 'Yarın röntgene gidiyorum.', english: 'Tomorrow I am going for an X-ray.' },
      { serbian: 'Ultrazvuk bubrega je dobar.', turkish: 'Böbrek ultrasonu iyi.', english: 'The kidney ultrasound is good.' },
      { serbian: 'Teško mi je da gutam.', turkish: 'Yutkunmakta zorlanıyorum.', english: 'It is hard for me to swallow.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, kako je deda?', turkish: 'Marko, deden nasıl?', english: 'Marko, how is your grandfather?' },
      { ...MARKO, serbian: 'Loše. Bolest kičme je hronična.', turkish: 'Kötü. Omurga hastalığı kronik.', english: 'Not well. His spine illness is chronic.' },
      { ...ANA, serbian: 'Da li treba operacija?', turkish: 'Ameliyat gerekiyor mu?', english: 'Does he need an operation?' },
      { ...MARKO, serbian: 'Možda. Sutra ima rendgen i ultrazvuk.', turkish: 'Belki. Yarın röntgeni ve ultrasonu var.', english: 'Maybe. Tomorrow he has an X-ray and an ultrasound.' },
      { ...ANA, serbian: 'Javi mi posle!', turkish: 'Sonra bana haber ver!', english: 'Let me know afterwards!' },
    ],
  },
  // u63: Tedavi (health2: vakcina, injekcija, antibiotik, terapija, doza, nuspojava, hirurg, bolničar, lečiti, zdravstveni)
  u63_l5: {
    introTr:
      'Hirurg ve bolničar canlıdır, akuzatifte -a alır: Vidim hirurga, zovem bolničara. Antibiotik tekilde k\'yi korur: o antibiotiku, sa antibiotikom. Zdravstveni yalnız -i biçimiyle kullanılır: zdravstveno osiguranje, zdravstveni problem.',
    introEn:
      'Hirurg and bolničar are animate and take -a in the accusative: Vidim hirurga, zovem bolničara. Antibiotik keeps its k in the singular: o antibiotiku, sa antibiotikom. Zdravstveni only has the -i form: zdravstveno osiguranje, zdravstveni problem.',
    examples: [
      { serbian: 'Sestra daje injekciju.', turkish: 'Hemşire iğne yapıyor.', english: 'The nurse is giving an injection.' },
      { serbian: 'Lekar leči infekciju antibiotikom.', turkish: 'Doktor enfeksiyonu antibiyotikle tedavi ediyor.', english: 'The doctor is treating the infection with an antibiotic.' },
      { serbian: 'Terapija traje deset dana.', turkish: 'Tedavi on gün sürüyor.', english: 'The treatment lasts ten days.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li si dobila vakcinu?', turkish: 'Ana, aşı oldun mu?', english: 'Ana, did you get the vaccine?' },
      { ...ANA, serbian: 'Da, juče. Sestra mi je dala injekciju.', turkish: 'Evet, dün. Hemşire bana iğne yaptı.', english: 'Yes, yesterday. The nurse gave me an injection.' },
      { ...MARKO, serbian: 'Da li imaš nuspojave?', turkish: 'Yan etkisi var mı?', english: 'Do you have any side effects?' },
      { ...ANA, serbian: 'Ne. Samo me malo boli ruka.', turkish: 'Hayır. Sadece kolum biraz ağrıyor.', english: 'No. My arm just hurts a little.' },
      { ...MARKO, serbian: 'Dobro. Zdravstveno osiguranje plaća vakcinu?', turkish: 'Güzel. Aşıyı sağlık sigortası mı ödüyor?', english: 'Good. Does health insurance pay for the vaccine?' },
      { ...ANA, serbian: 'Da, i ne plaćam ništa.', turkish: 'Evet, hiçbir şey ödemiyorum.', english: 'Yes, and I pay nothing.' },
    ],
  },
  // u64: Yolculuk planı (travel2: turistička agencija, aranžman, rezervisati, otkazati, valuta, putni, međunarodni, jednosmerna karta, inostranstvo, turizam)
  u64_l1: {
    introTr:
      'Rezervisati gövdede s → š ile çekilir: rezervišem, rezervišeš; otkazati da z → ž ile: otkažem. Turizam kayan a alır: razvoj turizma, o turizmu. Inostranstvo "yurt dışı" demektir: u inostranstvu (yurt dışında), u inostranstvo (yurt dışına).',
    introEn:
      'Rezervisati changes s → š in the present: rezervišem, rezervišeš; otkazati changes z → ž: otkažem. Turizam has a fleeting a: razvoj turizma, o turizmu. Inostranstvo means "abroad": u inostranstvu (living abroad), u inostranstvo (going abroad).',
    examples: [
      { serbian: 'Želim da rezervišem aranžman za more.', turkish: 'Deniz için bir paket tur ayırtmak istiyorum.', english: 'I would like to book a package holiday to the seaside.' },
      { serbian: 'Moram da otkažem putovanje.', turkish: 'Yolculuğu iptal etmem gerekiyor.', english: 'I have to cancel the trip.' },
      { serbian: 'Turizam je važan za Srbiju.', turkish: 'Turizm Sırbistan için önemli.', english: 'Tourism is important for Serbia.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, gde je turistička agencija?', turkish: 'Marko, seyahat acentesi nerede?', english: 'Marko, where is the travel agency?' },
      { ...MARKO, serbian: 'Tamo, levo. Zašto? Putuješ u inostranstvo?', turkish: 'Orada, solda. Neden? Yurt dışına mı gidiyorsun?', english: 'Over there, on the left. Why? Are you travelling abroad?' },
      { ...ANA, serbian: 'Da. Želim da rezervišem aranžman za Grčku.', turkish: 'Evet. Yunanistan için bir paket tur ayırtmak istiyorum.', english: 'Yes. I would like to book a package holiday to Greece.' },
      { ...MARKO, serbian: 'Imaš li putno osiguranje?', turkish: 'Seyahat sigortan var mı?', english: 'Do you have travel insurance?' },
      { ...ANA, serbian: 'Nemam. Kupujem i osiguranje danas.', turkish: 'Yok. Sigortayı da bugün alıyorum.', english: 'No. I am buying the insurance today too.' },
    ],
  },
  // u64: Yola çıkış (travel2: spakovati, raspakovati, poneti, pasoška kontrola, ukrcati se, trajekt, vagon, krstarenje, navigacija, srećan put)
  u64_l2: {
    introTr:
      'Spakovati ve raspakovati -ovati → -uj- ile çekilir: spakujem, raspakujem; geçmişte -ova- kalır: spakovao sam. Poneti gövdesi pones- olur: Ponesi kišobran! Ukrcati se "binmek" demektir: ukrcati se na brod / u avion.',
    introEn:
      'Spakovati and raspakovati go -ovati → -uj-: spakujem, raspakujem; the past keeps -ova-: spakovao sam. The stem of poneti is pones-: Ponesi kišobran! Ukrcati se means "to board": ukrcati se na brod / u avion.',
    examples: [
      { serbian: 'Spakovala sam kofer.', turkish: 'Bavulumu hazırladım.', english: 'I have packed my suitcase.' },
      { serbian: 'Putujemo trajektom na ostrvo.', turkish: 'Adaya feribotla gidiyoruz.', english: 'We are going to the island by ferry.' },
      { serbian: 'Pasoška kontrola je ovde.', turkish: 'Pasaport kontrolü burada.', english: 'Passport control is here.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li si spakovala kofer?', turkish: 'Ana, bavulunu hazırladın mı?', english: 'Ana, have you packed your suitcase?' },
      { ...ANA, serbian: 'Da. Ponela sam i kišobran.', turkish: 'Evet. Şemsiyeyi de yanıma aldım.', english: 'Yes. I have taken an umbrella too.' },
      { ...MARKO, serbian: 'Kada polazi trajekt?', turkish: 'Feribot ne zaman kalkıyor?', english: 'When does the ferry leave?' },
      { ...ANA, serbian: 'U osam. Možemo da se ukrcamo u pola osam.', turkish: 'Sekizde. Yedi buçukta binebiliriz.', english: 'At eight. We can board at half past seven.' },
      { ...MARKO, serbian: 'Dobro. Srećan put!', turkish: 'Güzel. İyi yolculuklar!', english: 'Good. Have a good trip!' },
    ],
  },
  // u64: Konaklama (travel2: recepcioner, noćenje, boravak, prenoćiti, vikendica, kampovati, vreća za spavanje, letovanje, zimovanje, uživati)
  u64_l3: {
    introTr:
      'Boravak kayan a ile çekilir: boravka, boravku (tokom boravka). Recepcioner canlıdır, akuzatifte -a alır: Pitam recepcionera. Uživati u + lokativle kurulur: Uživamo u moru.',
    introEn:
      'Boravak has a fleeting a: boravka, boravku (tokom boravka). Recepcioner is animate and takes -a in the accusative: Pitam recepcionera. Uživati takes u + locative: Uživamo u moru.',
    examples: [
      { serbian: 'Noćenje sa doručkom je skupo.', turkish: 'Kahvaltı dahil konaklama pahalı.', english: 'An overnight stay with breakfast is expensive.' },
      { serbian: 'Leti idemo na letovanje, a zimi na zimovanje.', turkish: 'Yazın yaz tatiline, kışın kış tatiline gidiyoruz.', english: 'In summer we go on a summer holiday, and in winter on a winter holiday.' },
      { serbian: 'Uživam u boravku na selu.', turkish: 'Köydeki kalışımın tadını çıkarıyorum.', english: 'I am enjoying my stay in the village.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Gde prenoćimo, u hotelu ili u kampu?', turkish: 'Geceyi nerede geçirelim, otelde mi kampta mı?', english: 'Where shall we stay the night, at a hotel or at the campsite?' },
      { ...MARKO, serbian: 'Volim da kampujem. Imam šator, a vreća za spavanje je u autu.', turkish: 'Kamp yapmayı severim. Çadırım var, uyku tulumu da arabada.', english: 'I like camping. I have a tent, and the sleeping bag is in the car.' },
      { ...ANA, serbian: 'A ja volim hotel. Noćenje je jeftino.', turkish: 'Bense oteli severim. Konaklama ucuz.', english: 'And I like hotels. The overnight stay is cheap.' },
      { ...MARKO, serbian: 'Dobro, ja pitam recepcionera za sobu.', turkish: 'Tamam, ben resepsiyon görevlisine oda soruyorum.', english: 'All right, I will ask the receptionist about a room.' },
      { ...ANA, serbian: 'Lepo! Uživamo u letovanju.', turkish: 'Güzel! Yaz tatilinin tadını çıkarıyoruz.', english: 'Nice! We are enjoying our summer holiday.' },
    ],
  },
  // u64: Gezip görme (travel2: turista, vodič, razgledanje, znamenitost, dvorac, tvrđava, manastir, vidikovac, istraživati, nacionalni park)
  u64_l4: {
    introTr:
      'Turista -a ile biter ama eril bir isimdir: strani turista, sa turistom. Znamenitost -ost ile bittiği için dişildir: poznata znamenitost. Vodič canlıdır, akuzatifte -a alır: Pitam vodiča; instrumentali -em: sa vodičem.',
    introEn:
      'Turista ends in -a but is a masculine noun: strani turista, sa turistom. Znamenitost ends in -ost, so it is feminine: poznata znamenitost. Vodič is animate and takes -a in the accusative: Pitam vodiča; its instrumental is -em: sa vodičem.',
    examples: [
      { serbian: 'Vodič i turista su ispred tvrđave.', turkish: 'Rehber ve turist kalenin önünde.', english: 'The guide and the tourist are in front of the fortress.' },
      { serbian: 'Sa vidikovca vidimo dvorac.', turkish: 'Seyir terasından şatoyu görüyoruz.', english: 'From the viewpoint we can see the castle.' },
      { serbian: 'Manastir je veoma star.', turkish: 'Manastır çok eski.', english: 'The monastery is very old.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kada počinje razgledanje grada?', turkish: 'Ana, şehir turu ne zaman başlıyor?', english: 'Ana, when does the city sightseeing start?' },
      { ...ANA, serbian: 'U deset. Vodič čeka turiste ispred tvrđave.', turkish: 'Onda. Rehber turistleri kalenin önünde bekliyor.', english: 'At ten. The guide is waiting for the tourists in front of the fortress.' },
      { ...MARKO, serbian: 'Šta vidimo posle tvrđave?', turkish: 'Kaleden sonra ne görüyoruz?', english: 'What do we see after the fortress?' },
      { ...ANA, serbian: 'Manastir i vidikovac. Vidikovac je poznata znamenitost.', turkish: 'Manastırı ve seyir terasını. Seyir terası ünlü bir görülecek yer.', english: 'The monastery and the viewpoint. The viewpoint is a famous landmark.' },
      { ...MARKO, serbian: 'Lepo! Volim da istražujem.', turkish: 'Güzel! Keşfetmeyi severim.', english: 'Nice! I love exploring.' },
    ],
  },
  // u64: Deniz ve dağ (travel2: planinarenje, planinar, kompas, kanjon, suncobran, ležaljka, kupaći kostim, sunčati se, planinski, primorski)
  u64_l5: {
    introTr:
      'Ležaljka datif ve lokativde k → c olur: na ležaljci. Planinar canlıdır: Vidim planinara. Planinski ve primorski yalnız -i biçimiyle kullanılır: planinsko selo, primorski grad.',
    introEn:
      'Ležaljka changes k → c in the dative and locative: na ležaljci. Planinar is animate: Vidim planinara. Planinski and primorski only have the -i form: planinsko selo, primorski grad.',
    examples: [
      { serbian: 'Planinar nosi kompas.', turkish: 'Dağcı pusula taşıyor.', english: 'The hiker is carrying a compass.' },
      { serbian: 'Sunčam se na ležaljci ispod suncobrana.', turkish: 'Güneş şemsiyesinin altında şezlongda güneşleniyorum.', english: 'I am sunbathing on a sunbed under the parasol.' },
      { serbian: 'Ovo je mali primorski grad.', turkish: 'Burası küçük bir sahil kasabası.', english: 'This is a small coastal town.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, more ili planina?', turkish: 'Marko, deniz mi dağ mı?', english: 'Marko, the sea or the mountains?' },
      { ...MARKO, serbian: 'Planina! Volim planinarenje i planinski vazduh.', turkish: 'Dağ! Doğa yürüyüşünü ve dağ havasını severim.', english: 'The mountains! I love hiking and mountain air.' },
      { ...ANA, serbian: 'A ja volim da se sunčam na plaži.', turkish: 'Ben de plajda güneşlenmeyi severim.', english: 'And I love sunbathing on the beach.' },
      { ...MARKO, serbian: 'Dobro. Ti nosiš kupaći kostim, a ja kompas.', turkish: 'Tamam. Sen mayoyu getiriyorsun, ben de pusulayı.', english: 'All right. You bring the swimsuit, and I the compass.' },
      { ...ANA, serbian: 'Lepo! Idemo i u kanjon.', turkish: 'Güzel! Kanyona da gidiyoruz.', english: 'Nice! We are going to the canyon too.' },
    ],
  },
  // u65: Yüz (body2: obrva, trepavica, čelo, obraz, brada, usna, vilica, slepoočnica, potiljak, lobanja)
  u65_l1: {
    introTr:
      'Yüzün parçalarının çoğu -a ile biten dişil isimlerdir: obrva, trepavica, usna, brada. Brada hem sakal hem çene ucudur: Ima bradu (sakalı var). Potiljak kayan a alır: u potiljku.',
    introEn:
      'Most parts of the face are feminine nouns in -a: obrva, trepavica, usna, brada. Brada is both a beard and a chin: Ima bradu (he has a beard). Potiljak has a fleeting a: u potiljku.',
    examples: [
      { serbian: 'Obrva je crna, a trepavica duga.', turkish: 'Kaşı siyah, kirpiği uzun.', english: 'The eyebrow is black and the eyelash is long.' },
      { serbian: 'Majka ljubi bebu u čelo.', turkish: 'Anne bebeği alnından öpüyor.', english: 'The mother kisses the baby on the forehead.' },
      { serbian: 'Boli me vilica.', turkish: 'Çenem ağrıyor.', english: 'My jaw hurts.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, imaš bradu! Lepo!', turkish: 'Marko, sakal bırakmışsın! Güzel!', english: 'Marko, you have a beard! Nice!' },
      { ...MARKO, serbian: 'Hvala! A ti imaš crven obraz. Da li je hladno?', turkish: 'Teşekkürler! Senin de yanağın kırmızı. Hava soğuk mu?', english: 'Thanks! And your cheek is red. Is it cold?' },
      { ...ANA, serbian: 'Da, hladno je. I usna mi je suva.', turkish: 'Evet, soğuk. Dudağım da kurumuş.', english: 'Yes, it is cold. And my lip is dry.' },
      { ...MARKO, serbian: 'Boli me i slepoočnica.', turkish: 'Benim şakağım da ağrıyor.', english: 'My temple hurts too.' },
      { ...ANA, serbian: 'Idemo u kafić, tamo je toplo.', turkish: 'Kafeye gidelim, orası sıcak.', english: 'Let us go to a café, it is warm there.' },
    ],
  },
  // u65: Kol ve el (body2: telo, lakat, ručni zglob, dlan, pesnica, palac, nokat, pazuh, mahati, češati se)
  u65_l2: {
    introTr:
      'Lakat ve nokat kayan a alır: bez lakta, laktovi; nokta, nokti. Mahati gövdede h → š ile çekilir: mašem, mašu. Češati se de s → š ile: češem se.',
    introEn:
      'Lakat and nokat have a fleeting a: bez lakta, laktovi; nokta, nokti. Mahati changes h → š in the present: mašem, mašu. Češati se changes s → š: češem se.',
    examples: [
      { serbian: 'Dete maše iz autobusa.', turkish: 'Çocuk otobüsten el sallıyor.', english: 'The child is waving from the bus.' },
      { serbian: 'Nokat na palcu je kratak.', turkish: 'Başparmaktaki tırnak kısa.', english: 'The nail on the thumb is short.' },
      { serbian: 'Boli me ručni zglob.', turkish: 'Bileğim ağrıyor.', english: 'My wrist hurts.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, zašto se češeš?', turkish: 'Ana, neden kaşınıyorsun?', english: 'Ana, why are you scratching?' },
      { ...ANA, serbian: 'Lakat mi je crven.', turkish: 'Dirseğim kızarmış.', english: 'My elbow is red.' },
      { ...MARKO, serbian: 'Ne češeš se više, dobro?', turkish: 'Artık kaşınmıyorsun, tamam mı?', english: 'No more scratching, all right?' },
      { ...ANA, serbian: 'Dobro. I dlan mi je crven.', turkish: 'Tamam. Avucumun içi de kızarmış.', english: 'All right. My palm is red too.' },
      { ...MARKO, serbian: 'Danas ideš kod lekara!', turkish: 'Bugün doktora gidiyorsun!', english: 'You are going to the doctor today!' },
    ],
  },
  // u65: Gövde ve bacak (body2: grudi, rebro, struk, kuk, pupak, butina, skočni zglob, peta, stopalo, nožni prst)
  u65_l3: {
    introTr:
      'Grudi yalnız çoğuldur ve dişil çekilir: u grudima, bez grudi. Pupak kayan a alır: ispod pupka. Ayak bileği ve ayak parmağı iki kelimelik öbektir: skočni zglob, nožni prst.',
    introEn:
      'Grudi is plural only and declines as feminine: u grudima, bez grudi. Pupak has a fleeting a: ispod pupka. The ankle and the toe are two-word phrases: skočni zglob, nožni prst.',
    examples: [
      { serbian: 'Boli me skočni zglob posle trčanja.', turkish: 'Koşudan sonra ayak bileğim ağrıyor.', english: 'My ankle hurts after running.' },
      { serbian: 'Haljina je uska u struku.', turkish: 'Elbise belden dar.', english: 'The dress is tight at the waist.' },
      { serbian: 'Čarapa je stara, vidi se peta.', turkish: 'Çorap eski, topuk görünüyor.', english: 'The sock is old, you can see the heel.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, zašto hodaš tako sporo?', turkish: 'Marko, neden bu kadar yavaş yürüyorsun?', english: 'Marko, why are you walking so slowly?' },
      { ...MARKO, serbian: 'Boli me kuk, a i butina.', turkish: 'Kalçam ağrıyor, uyluğum da.', english: 'My hip hurts, and my thigh too.' },
      { ...ANA, serbian: 'Da li si pao na treningu?', turkish: 'Antrenmanda mı düştün?', english: 'Did you fall at training?' },
      { ...MARKO, serbian: 'Da. Boli me i nožni prst.', turkish: 'Evet. Ayak parmağım da ağrıyor.', english: 'Yes. My toe hurts too.' },
      { ...ANA, serbian: 'Sedi. Ja nosim torbu.', turkish: 'Otur. Çantayı ben taşıyorum.', english: 'Sit down. I will carry the bag.' },
    ],
  },
  // u65: Görünüş (body2: mozak, pluća, vena, zevati, klimati, treptati, ćelav, kovrdžav, pegav, bradat, mišićav)
  u65_l4: {
    introTr:
      'Pluća yalnız çoğuldur ve nötr çekilir: u plućima. Mozak kayan a ile k → g olur: mozga, u mozgu. Treptati gövdede t → ć ile çekilir: trepćem, trepću.',
    introEn:
      'Pluća is plural only and declines as neuter: u plućima. Mozak loses its a and k becomes g: mozga, u mozgu. Treptati changes t → ć in the present: trepćem, trepću.',
    examples: [
      { serbian: 'Brat je visok i mišićav.', turkish: 'Erkek kardeşim uzun ve kaslı.', english: 'My brother is tall and muscular.' },
      { serbian: 'Sestra je mala i pegava, a kosa je kovrdžava.', turkish: 'Kız kardeşim küçük ve çilli, saçı da kıvırcık.', english: 'My sister is small and freckled, and her hair is curly.' },
      { serbian: 'Deda klima glavom.', turkish: 'Dede başını sallıyor.', english: 'Grandpa nods.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, ko je on?', turkish: 'Ana, o kim?', english: 'Ana, who is he?' },
      { ...ANA, serbian: 'Profesor. Ćelav je i bradat.', turkish: 'Hoca. Kel ve sakallı.', english: 'The professor. He is bald and bearded.' },
      { ...MARKO, serbian: 'Da li je dosadan? Ti stalno zevaš.', turkish: 'Sıkıcı mı? Sürekli esniyorsun.', english: 'Is he boring? You keep yawning.' },
      { ...ANA, serbian: 'Ne, ja sam umorna. On mnogo zna o mozgu i plućima.', turkish: 'Hayır, ben yorgunum. Beyin ve akciğerler hakkında çok şey biliyor.', english: 'No, I am tired. He knows a lot about the brain and the lungs.' },
      { ...MARKO, serbian: 'Onda i ja slušam!', turkish: 'O zaman ben de dinliyorum!', english: 'Then I am listening too!' },
    ],
  },
  // u66: Huy (feelings2: karakter, osobina, radoznao, skroman, uporan, ambiciozan, pristojan, samouveren, strastven, osetljiv)
  u66_l1: {
    introTr:
      'Kayan a kuralı huy sıfatlarında da geçerli: skroman → skromna, uporan → uporna, pristojan → pristojna. Radoznao sondaki -o yerine -l alır: radoznala, radoznalo. Strastven ve samouveren -en ile biter, a düşmez: strastvena, samouverena.',
    introEn:
      'The fleeting a rule works for character adjectives too: skroman → skromna, uporan → uporna, pristojan → pristojna. Radoznao turns its final -o into -l: radoznala, radoznalo. Strastven and samouveren end in -en, so nothing drops: strastvena, samouverena.',
    examples: [
      { serbian: 'Brat je radoznao, a sestra je skromna.', turkish: 'Erkek kardeşim meraklı, kız kardeşim alçakgönüllü.', english: 'My brother is curious and my sister is modest.' },
      { serbian: 'Ona ima jak karakter.', turkish: 'Onun güçlü bir karakteri var.', english: 'She has a strong character.' },
      { serbian: 'Dete je osetljivo, ali pristojno.', turkish: 'Çocuk hassas ama terbiyeli.', english: 'The child is sensitive but well-mannered.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li je kolega dobar?', turkish: 'Marko, iş arkadaşın iyi mi?', english: 'Marko, is your colleague nice?' },
      { ...MARKO, serbian: 'Ambiciozan je i uporan. Radi do kasno.', turkish: 'Hırslı ve azimli. Geç saate kadar çalışıyor.', english: 'He is ambitious and persistent. He works until late.' },
      { ...ANA, serbian: 'A da li je pristojan?', turkish: 'Peki terbiyeli mi?', english: 'And is he well-mannered?' },
      { ...MARKO, serbian: 'Da, ali je malo previše samouveren.', turkish: 'Evet, ama biraz fazla kendinden emin.', english: 'Yes, but he is a bit too self-confident.' },
      { ...ANA, serbian: 'I ja sam malo samouverena!', turkish: 'Ben de biraz kendimden eminim!', english: 'I am a bit self-confident too!' },
    ],
  },
  // u66: Kusurlar (feelings2: ponašanje, hvalisav, škrt, razmažen, glup, sumnjičav, kukavica, lenjost, inat, pesimista)
  u66_l2: {
    introTr:
      'Kukavica -a ile biten dişil bir isimdir ama erkek için de söylenir: On je kukavica. Pesimista ise -ista ile biten eril bir isimdir: veliki pesimista. Inat en çok bir kalıpta geçer: iz inata (inadına).',
    introEn:
      'Kukavica is a feminine noun in -a, but it is said of men too: On je kukavica. Pesimista is a masculine noun in -ista: veliki pesimista. Inat mostly comes in one phrase: iz inata (out of spite).',
    examples: [
      { serbian: 'Brat ima čudno ponašanje.', turkish: 'Erkek kardeşimin davranışları tuhaf.', english: 'My brother behaves strangely.' },
      { serbian: 'Komšija je škrt i sumnjičav.', turkish: 'Komşum cimri ve şüpheci.', english: 'My neighbour is stingy and suspicious.' },
      { serbian: 'Ovo je glupo pitanje.', turkish: 'Bu aptalca bir soru.', english: 'This is a stupid question.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Brat je hvalisav i razmažen.', turkish: 'Erkek kardeşim övüngen ve şımarık.', english: 'My brother is boastful and spoiled.' },
      { ...MARKO, serbian: 'Da li radi?', turkish: 'Çalışıyor mu?', english: 'Does he work?' },
      { ...ANA, serbian: 'Ne radi ništa. Lenjost!', turkish: 'Hiçbir şey yapmıyor. Tembellik!', english: 'He does nothing. Laziness!' },
      { ...MARKO, serbian: 'Možda ne radi iz inata.', turkish: 'Belki inadına çalışmıyordur.', english: 'Maybe he does not work out of spite.' },
      { ...ANA, serbian: 'Možda. Ali ja sam pesimista.', turkish: 'Belki. Ama ben kötümserim.', english: 'Maybe. But I am a pessimist.' },
    ],
  },
  // u66: Erdemler (feelings2: radoznalost, upornost, skromnost, ambicija, savest, ljubaznost, iskrenost, zahvalnost, optimista, Svaka čast!)
  u66_l3: {
    introTr:
      '-ost ile biten soyut isimler çoğunlukla sıfattan yapılır: skroman → skromnost, uporan → upornost, iskren → iskrenost. Ünsüzle bitseler de dişil çekilirler: bez upornosti, o iskrenosti. Savest de dişildir: čista savest.',
    introEn:
      'Abstract nouns in -ost are mostly made from adjectives: skroman → skromnost, uporan → upornost, iskren → iskrenost. They end in a consonant but decline as feminine: bez upornosti, o iskrenosti. Savest is feminine too: čista savest.',
    examples: [
      { serbian: 'Hvala na ljubaznosti.', turkish: 'Nezaketiniz için teşekkürler.', english: 'Thank you for your kindness.' },
      { serbian: 'Iskrenost je važna.', turkish: 'Dürüstlük önemlidir.', english: 'Honesty is important.' },
      { serbian: 'Savest mi je čista.', turkish: 'Vicdanım rahat.', english: 'My conscience is clear.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, položila sam ispit!', turkish: 'Marko, sınavı geçtim!', english: 'Marko, I passed the exam!' },
      { ...MARKO, serbian: 'Svaka čast! Upornost je važna.', turkish: 'Helal olsun! Azim önemlidir.', english: 'Well done! Persistence matters.' },
      { ...ANA, serbian: 'Hvala. I pomoć je važna.', turkish: 'Teşekkürler. Yardım da önemli.', english: 'Thanks. Help matters too.' },
      { ...MARKO, serbian: 'Ti si uvek bila optimista.', turkish: 'Sen hep iyimserdin.', english: 'You have always been an optimist.' },
      { ...ANA, serbian: 'Da. I osećam zahvalnost.', turkish: 'Evet. Ve minnettarlık hissediyorum.', english: 'Yes. And I feel grateful.' },
    ],
  },
  // u66: Zor günler (feelings2: uzdah, usamljenost, nostalgija, krivica, saosećanje, očajan, kajati se, Šteta!, Ne brini!, Žao mi je)
  u66_l4: {
    introTr:
      'Kajati se dönüşlüdür ve -ja- düşer: kajem se, kaju se. Pişman olunan şey çoğunlukla "što" ile gelir: Kajem se što nisam došao. Žao mi je kalıbında kişi datiftedir: žao mi je, žao joj je.',
    introEn:
      'Kajati se is reflexive and drops the -ja-: kajem se, kaju se. What you regret usually comes after "što": Kajem se što nisam došao. In žao mi je the person is in the dative: žao mi je, žao joj je.',
    examples: [
      { serbian: 'Osećam krivicu.', turkish: 'Suçluluk duyuyorum.', english: 'I feel guilty.' },
      { serbian: 'Baka oseća usamljenost.', turkish: 'Büyükanne yalnızlık hissediyor.', english: 'Grandma feels lonely.' },
      { serbian: 'Gledam slike i osećam nostalgiju.', turkish: 'Fotoğraflara bakıyorum ve nostalji hissediyorum.', english: 'I look at the photos and feel nostalgic.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Zašto uzdah, Ana?', turkish: 'Neden iç çekiyorsun, Ana?', english: 'Why the sigh, Ana?' },
      { ...ANA, serbian: 'Izgubila sam posao. Očajna sam.', turkish: 'İşimi kaybettim. Çaresizim.', english: 'I lost my job. I am desperate.' },
      { ...MARKO, serbian: 'Šteta! Žao mi je.', turkish: 'Yazık! Üzgünüm.', english: 'What a pity! I am sorry.' },
      { ...ANA, serbian: 'Kajem se što sam kasnila na posao.', turkish: 'İşe geç kaldığıma pişmanım.', english: 'I regret being late for work.' },
      { ...MARKO, serbian: 'Ne brini! Sutra je nov dan.', turkish: 'Merak etme! Yarın yeni bir gün.', english: 'Do not worry! Tomorrow is a new day.' },
    ],
  },
  // u66: İnsanlar arasında (feelings2: nervirati, razočarati, uvrediti, zavideti, poštovati, ceniti, dosađivati se, zbuniti, smešan, zahvalan)
  u66_l5: {
    introTr:
      'Nervirati fiilinde özne sinirlendiren şeydir, kişi akuzatiftedir: Nervira me buka. Zavideti fiilinde kişi datiftedir: Zavidim ti. Dosađivati se -iva- yerine -uj- ile çekilir: dosađujem se.',
    introEn:
      'With nervirati the subject is the thing that annoys and the person is in the accusative: Nervira me buka. With zavideti the person is in the dative: Zavidim ti. Dosađivati se swaps -iva- for -uj- in the present: dosađujem se.',
    examples: [
      { serbian: 'Nervira me buka.', turkish: 'Gürültü beni sinirlendiriyor.', english: 'The noise annoys me.' },
      { serbian: 'Poštujem roditelje.', turkish: 'Anne babama saygı duyarım.', english: 'I respect my parents.' },
      { serbian: 'Dete se dosađuje kod kuće.', turkish: 'Çocuk evde sıkılıyor.', english: 'The child is bored at home.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Nervira me buka.', turkish: 'Gürültü beni sinirlendiriyor.', english: 'The noise annoys me.' },
      { ...MARKO, serbian: 'Da li se dosađuješ kod kuće?', turkish: 'Evde sıkılıyor musun?', english: 'Are you bored at home?' },
      { ...ANA, serbian: 'Da, mnogo se dosađujem.', turkish: 'Evet, çok sıkılıyorum.', english: 'Yes, I am very bored.' },
      { ...MARKO, serbian: 'Onda gledamo smešan film!', turkish: 'O zaman komik bir film izleyelim!', english: 'Then let us watch a funny film!' },
      { ...ANA, serbian: 'Dobra ideja! Zahvalna sam.', turkish: 'İyi fikir! Minnettarım.', english: 'Good idea! I am grateful.' },
    ],
  },
  // u67: Temizlik (chores: čišćenje, prljavština, paučina, mesti, ribati, dezinfikovati, glancati, brisati prašinu, prašnjav, blistav)
  u67_l1: {
    introTr:
      'Mesti düzensizdir: gövdesi met- olur, metem, mete, metu; geçmişi meo, mela. Dezinfikovati -ovati fiilidir: dezinfikujem. Brisati prašinu kalıbında prašina akuzatiftedir: brišem prašinu.',
    introEn:
      'Mesti is irregular: its stem becomes met-, metem, mete, metu; the past is meo, mela. Dezinfikovati is an -ovati verb: dezinfikujem. In brisati prašinu the dust is in the accusative: brišem prašinu.',
    examples: [
      { serbian: 'Majka mete kuhinju.', turkish: 'Annem mutfağı süpürüyor.', english: 'Mum is sweeping the kitchen.' },
      { serbian: 'Polica je prašnjava.', turkish: 'Raf tozlu.', english: 'The shelf is dusty.' },
      { serbian: 'Posle čišćenja kupatilo je blistavo.', turkish: 'Temizlikten sonra banyo pırıl pırıl.', english: 'After cleaning, the bathroom is sparkling.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, danas je veliko čišćenje!', turkish: 'Marko, bugün büyük temizlik var!', english: 'Marko, today is the big clean!' },
      { ...MARKO, serbian: 'Dobro. Ja brišem prašinu.', turkish: 'Peki. Ben toz alıyorum.', english: 'All right. I will dust.' },
      { ...ANA, serbian: 'A ja metem i ribam kupatilo.', turkish: 'Ben de süpürüyorum ve banyoyu ovuyorum.', english: 'And I will sweep and scrub the bathroom.' },
      { ...MARKO, serbian: 'Iznad prozora je paučina.', turkish: 'Pencerenin üstünde örümcek ağı var.', english: 'There is a cobweb above the window.' },
      { ...ANA, serbian: 'Gde je metla?', turkish: 'Süpürge nerede?', english: 'Where is the broom?' },
    ],
  },
  // u67: Mutfak (chores: mrvica, kamenac, izbeljivač, gumene rukavice, mašina za sudove, prati sudove, isprati, lepljiv, postaviti sto, temeljno)
  u67_l2: {
    introTr:
      'Isprati, prati gibi düzensizdir: isperem, isperu; geçmişi isprao. Ispratiti (uğurlamak) ayrı bir fiildir, karıştırma. Kamenac kayan a alır: bez kamenca, sa kamencem.',
    introEn:
      'Isprati is irregular like prati: isperem, isperu; the past is isprao. Ispratiti (to see someone off) is a different verb, do not mix them up. Kamenac has a fleeting a: bez kamenca, sa kamencem.',
    examples: [
      { serbian: 'Mašina za sudove je puna.', turkish: 'Bulaşık makinesi dolu.', english: 'The dishwasher is full.' },
      { serbian: 'Sto je lepljiv.', turkish: 'Masa yapış yapış.', english: 'The table is sticky.' },
      { serbian: 'Za čišćenje nosim gumene rukavice.', turkish: 'Temizlik için lastik eldiven takıyorum.', english: 'I wear rubber gloves for cleaning.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ko pere sudove?', turkish: 'Bulaşığı kim yıkıyor?', english: 'Who is doing the dishes?' },
      { ...ANA, serbian: 'Ja perem, a ti ispereš čaše.', turkish: 'Ben yıkıyorum, sen de bardakları duruluyorsun.', english: 'I wash, and you rinse the glasses.' },
      { ...MARKO, serbian: 'Dobro. Na stolu ima mnogo mrvica.', turkish: 'Peki. Masada çok kırıntı var.', english: 'All right. There are lots of crumbs on the table.' },
      { ...ANA, serbian: 'Brišem sto temeljno. Lepljiv je.', turkish: 'Masayı iyice siliyorum. Yapış yapış.', english: 'I am wiping the table thoroughly. It is sticky.' },
      { ...MARKO, serbian: 'Hvala, Ana!', turkish: 'Teşekkürler, Ana!', english: 'Thanks, Ana!' },
    ],
  },
  // u67: Çamaşır (chores: štipaljka, vešalica, vešeraj, korpa za veš, daska za peglanje, prati veš, složiti, izgužvan, ispeglan, mirisan)
  u67_l3: {
    introTr:
      'Izgužvan ve ispeglan fiilden yapılmış sıfatlardır, a düşmez: izgužvana, ispeglana. Mirisan ise kayan a alır: mirisna posteljina. Štipaljka datifte ve lokativde k → c olur: na štipaljci.',
    introEn:
      'Izgužvan and ispeglan are adjectives made from verbs, so the a stays: izgužvana, ispeglana. Mirisan has a fleeting a: mirisna posteljina. Štipaljka turns k into c in the dative and locative: na štipaljci.',
    examples: [
      { serbian: 'Košulja je izgužvana.', turkish: 'Gömlek buruşuk.', english: 'The shirt is creased.' },
      { serbian: 'Jakna je na vešalici.', turkish: 'Ceket askıda.', english: 'The jacket is on the hanger.' },
      { serbian: 'Veš peremo dva puta nedeljno.', turkish: 'Çamaşırı haftada iki kez yıkıyoruz.', english: 'We do the laundry twice a week.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Gde je korpa za veš?', turkish: 'Çamaşır sepeti nerede?', english: 'Where is the laundry basket?' },
      { ...MARKO, serbian: 'U vešeraju, pored daske za peglanje.', turkish: 'Çamaşır odasında, ütü masasının yanında.', english: 'In the laundry room, next to the ironing board.' },
      { ...ANA, serbian: 'Hvala. Veš je suv i mirisan.', turkish: 'Teşekkürler. Çamaşırlar kuru ve güzel kokuyor.', english: 'Thanks. The laundry is dry and smells nice.' },
      { ...MARKO, serbian: 'Košulja mi je izgužvana.', turkish: 'Gömleğim buruşuk.', english: 'My shirt is creased.' },
      { ...ANA, serbian: 'Pegla je u vešeraju.', turkish: 'Ütü çamaşır odasında.', english: 'The iron is in the laundry room.' },
    ],
  },
  // u67: Ev düzeni (chores: kućni poslovi, domaćinstvo, ostava, džoger, đubrovnik, vreća za smeće, iznositi đubre, raspremiti sto, skloniti, pokupiti)
  u67_l4: {
    introTr:
      'Kućni poslovi çoğuldur: kućni poslovi su teški. Skloniti ve pokupiti bitmiş eylemdir, çoğunlukla "da" ile gelir: Moram da sklonim sudove. Raspremiti sto, postaviti sto\'un tersidir: önce sofrayı kurarız, yemekten sonra toplarız.',
    introEn:
      'Kućni poslovi is plural: kućni poslovi su teški. Skloniti and pokupiti are completed actions and usually come after "da": Moram da sklonim sudove. Raspremiti sto is the opposite of postaviti sto: we set the table before the meal and clear it after.',
    examples: [
      { serbian: 'Brašno je u ostavi.', turkish: 'Un kilerde.', english: 'The flour is in the pantry.' },
      { serbian: 'Pod perem džogerom.', turkish: 'Yeri mopla siliyorum.', english: 'I wash the floor with a mop.' },
      { serbian: 'Vreća za smeće je puna.', turkish: 'Çöp torbası dolu.', english: 'The bin bag is full.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je vreća za smeće?', turkish: 'Ana, çöp torbası nerede?', english: 'Ana, where is the bin bag?' },
      { ...ANA, serbian: 'U ostavi. Da li je kanta puna?', turkish: 'Kilerde. Çöp kovası dolu mu?', english: 'In the pantry. Is the bin full?' },
      { ...MARKO, serbian: 'Da. A ti pokupi igračke sa poda.', turkish: 'Evet. Sen de oyuncakları yerden kaldır.', english: 'Yes. And you pick up the toys from the floor.' },
      { ...ANA, serbian: 'Dobro. Volim red u kući!', turkish: 'Tamam. Evde düzeni severim!', english: 'Fine. I like a tidy home!' },
    ],
  },
  // u67: Bahçe (chores: kosilica, lopata, korov, travnjak, ljubimac, kositi travu, provetriti, vlažan, smrdljiv, Red je na tebe!)
  u67_l5: {
    introTr:
      'Ljubimac canlı ve kayan a alır: Imam ljubimca, sa ljubimcem. Korov tekil bir isimdir ama çok ot için de kullanılır: mnogo korova. Red je na tebe kalıbında red "sıra" anlamındadır.',
    introEn:
      'Ljubimac is animate and has a fleeting a: Imam ljubimca, sa ljubimcem. Korov is a singular noun but it covers many weeds: mnogo korova. In red je na tebe, red means "turn".',
    examples: [
      { serbian: 'Dete se igra na travnjaku.', turkish: 'Çocuk çimenlikte oynuyor.', english: 'The child is playing on the lawn.' },
      { serbian: 'Kosilica je u garaži.', turkish: 'Çim biçme makinesi garajda.', english: 'The lawnmower is in the garage.' },
      { serbian: 'Trava je još vlažna.', turkish: 'Çimen hâlâ nemli.', english: 'The grass is still damp.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, trava je visoka.', turkish: 'Marko, çimen uzamış.', english: 'Marko, the grass is long.' },
      { ...MARKO, serbian: 'Ja sam juče radio u vrtu. Red je na tebe!', turkish: 'Dün bahçede ben çalıştım. Sıra sende!', english: 'I worked in the garden yesterday. It is your turn!' },
      { ...ANA, serbian: 'Dobro, ali gde je kosilica?', turkish: 'Tamam, ama çim biçme makinesi nerede?', english: 'Fine, but where is the lawnmower?' },
      { ...MARKO, serbian: 'U garaži, pored lopate.', turkish: 'Garajda, küreğin yanında.', english: 'In the garage, next to the spade.' },
      { ...ANA, serbian: 'I ima mnogo korova!', turkish: 'Bir de çok yabani ot var!', english: 'And there are lots of weeds!' },
    ],
  },
  // u68: Başvuru (jobsearch: oglas za posao, agencija za zapošljavanje, zanimanje, struka, kvalifikacija, veština, motivaciono pismo, pismo preporuke, radna dozvola, ispuniti uslove)
  u68_l1: {
    introTr:
      'Struka datifte ve lokativde k → c olur: Radim u struci. Zanimanje -nje ile biten nötr bir isimdir: dobro zanimanje. Ispuniti uslove kalıbında uslove akuzatif çoğuldur.',
    introEn:
      'Struka turns k into c in the dative and locative: Radim u struci. Zanimanje is a neuter noun in -nje: dobro zanimanje. In ispuniti uslove, uslove is accusative plural.',
    examples: [
      { serbian: 'Video sam oglas za posao.', turkish: 'Bir iş ilanı gördüm.', english: 'I saw a job advert.' },
      { serbian: 'Radim u struci.', turkish: 'Kendi alanımda çalışıyorum.', english: 'I work in my field.' },
      { serbian: 'Šaljem biografiju i motivaciono pismo.', turkish: 'Özgeçmişimi ve ön yazımı gönderiyorum.', english: 'I am sending my CV and a cover letter.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, tražim posao.', turkish: 'Marko, iş arıyorum.', english: 'Marko, I am looking for a job.' },
      { ...MARKO, serbian: 'Ima oglas za posao na internetu.', turkish: 'İnternette bir iş ilanı var.', english: 'There is a job advert online.' },
      { ...ANA, serbian: 'Da li treba pismo preporuke?', turkish: 'Referans mektubu gerekiyor mu?', english: 'Is a reference letter needed?' },
      { ...MARKO, serbian: 'Da, i motivaciono pismo.', turkish: 'Evet, ön yazı da.', english: 'Yes, and a cover letter.' },
      { ...ANA, serbian: 'Dobro. Imam iskustvo i znanje.', turkish: 'Tamam. Deneyimim ve bilgim var.', english: 'Good. I have experience and knowledge.' },
    ],
  },
  // u68: Mülakat (jobsearch: jaka strana, slaba strana, očekivanje, iskusan, pouzdan, kvalifikovan, fleksibilan, motivisan, organizovan, kreativan)
  u68_l2: {
    introTr:
      'Pouzdan, kvalifikovan, motivisan ve organizovan fiilden yapılmış sıfatlardır, a düşmez: pouzdana, organizovana. Iskusan, fleksibilan ve kreativan ise kayan a alır: iskusna, fleksibilna, kreativna. Jaka strana ve slaba strana mülakatın klasik sorusudur.',
    introEn:
      'Pouzdan, kvalifikovan, motivisan and organizovan are adjectives made from verbs, so the a stays: pouzdana, organizovana. Iskusan, fleksibilan and kreativan have a fleeting a: iskusna, fleksibilna, kreativna. Strong and weak points are the classic interview question.',
    examples: [
      { serbian: 'Ana je pouzdana i kreativna.', turkish: 'Ana güvenilir ve yaratıcı.', english: 'Ana is reliable and creative.' },
      { serbian: 'Vozač je iskusan.', turkish: 'Şoför deneyimli.', english: 'The driver is experienced.' },
      { serbian: 'Šta je slaba strana?', turkish: 'Zayıf yön ne?', english: 'What is the weak point?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, sutra imam intervju.', turkish: 'Ana, yarın mülakatım var.', english: 'Ana, I have an interview tomorrow.' },
      { ...ANA, serbian: 'Uvek pitaju: jaka strana, slaba strana.', turkish: 'Hep sorarlar: güçlü yön, zayıf yön.', english: 'They always ask: strong point, weak point.' },
      { ...MARKO, serbian: 'Ja sam pouzdan i organizovan.', turkish: 'Ben güvenilir ve organize biriyim.', english: 'I am reliable and organised.' },
      { ...ANA, serbian: 'A slaba strana?', turkish: 'Peki zayıf yön?', english: 'And the weak point?' },
      { ...MARKO, serbian: 'Malo sam nestrpljiv.', turkish: 'Biraz sabırsızım.', english: 'I am a bit impatient.' },
    ],
  },
  // u68: Teklif (jobsearch: ponuda za posao, probni rad, bruto plata, neto plata, bonus, godišnji odmor, prihvatiti, odbiti, ponuditi, nadoknada)
  u68_l3: {
    introTr:
      'Odbiti, piti gibi çekilir: odbijem, odbiju. Prihvatiti ve ponuditi bitmiş eylemdir: Prihvatio sam ponudu. Bruto plata vergiden önceki, neto plata ele geçen maaştır.',
    introEn:
      'Odbiti conjugates like piti: odbijem, odbiju. Prihvatiti and ponuditi are completed actions: Prihvatio sam ponudu. Bruto plata is the salary before tax, neto plata is what you take home.',
    examples: [
      { serbian: 'Dobio sam ponudu za posao.', turkish: 'Bir iş teklifi aldım.', english: 'I got a job offer.' },
      { serbian: 'Probni rad traje tri meseca.', turkish: 'Deneme süresi üç ay sürüyor.', english: 'The probation period lasts three months.' },
      { serbian: 'Godišnji odmor je leti.', turkish: 'Yıllık izin yazın.', english: 'The annual leave is in summer.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, dobila sam ponudu za posao!', turkish: 'Marko, bir iş teklifi aldım!', english: 'Marko, I got a job offer!' },
      { ...MARKO, serbian: 'Svaka čast! A plata?', turkish: 'Helal olsun! Peki maaş?', english: 'Well done! And the salary?' },
      { ...ANA, serbian: 'Neto plata je dobra, i ima bonus.', turkish: 'Net maaş iyi, prim de var.', english: 'The net salary is good, and there is a bonus.' },
      { ...MARKO, serbian: 'Onda prihvati!', turkish: 'O zaman kabul et!', english: 'Then accept it!' },
      { ...ANA, serbian: 'Prihvatila sam juče!', turkish: 'Dün kabul ettim!', english: 'I accepted yesterday!' },
    ],
  },
  // u68: Yeni iş (jobsearch: zaposliti, zaposlenje, zapošljavanje, pripravnik, staž, ljudski resursi, uslovi rada, komunikativan, unaprediti, prekvalifikovati se)
  u68_l4: {
    introTr:
      'Zaposliti birini işe almaktır, zaposliti se ise işe girmektir. Pripravnik canlıdır, akuzatifte -a alır: Firma traži pripravnika. Prekvalifikovati se -ovati fiilidir: prekvalifikujem se.',
    introEn:
      'Zaposliti is to hire someone, zaposliti se is to get a job. Pripravnik is animate and takes -a in the accusative: Firma traži pripravnika. Prekvalifikovati se is an -ovati verb: prekvalifikujem se.',
    examples: [
      { serbian: 'Firma želi da zaposli pripravnika.', turkish: 'Şirket bir stajyer işe almak istiyor.', english: 'The company wants to hire a trainee.' },
      { serbian: 'Gde su ljudski resursi?', turkish: 'İnsan kaynakları nerede?', english: 'Where is human resources?' },
      { serbian: 'Imam pet godina staža.', turkish: 'Beş yıllık hizmet sürem var.', english: 'I have five years of service.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, kako je posao?', turkish: 'Ana, iş nasıl?', english: 'Ana, how is the job?' },
      { ...ANA, serbian: 'Dobro! Šef je komunikativan.', turkish: 'İyi! Şef iletişime açık.', english: 'Good! The boss is communicative.' },
      { ...MARKO, serbian: 'A uslovi rada?', turkish: 'Peki çalışma koşulları?', english: 'And the working conditions?' },
      { ...ANA, serbian: 'Dobro. Možda me unaprede.', turkish: 'İyi. Belki beni terfi ettirirler.', english: 'Good. Maybe they will promote me.' },
      { ...MARKO, serbian: 'Svaka čast! Ja hoću da se prekvalifikujem.', turkish: 'Helal olsun! Ben de yeni bir meslek edinmek istiyorum.', english: 'Well done! I want to retrain.' },
    ],
  },
  // u68: Çalışan hakları (jobsearch: otkaz, nezaposlenost, sindikat, štrajk, štrajkovati, zahtevati, prihod, sektor, industrija, penzionisati se)
  u68_l5: {
    introTr:
      'Štrajk ve otkaz eril isimlerdir: u štrajku, bez otkaza. Nezaposlenost -ost ile bittiği için dişildir: velika nezaposlenost. Penzionisati se gövdede s → š olur: penzionišem se.',
    introEn:
      'Štrajk and otkaz are masculine nouns: u štrajku, bez otkaza. Nezaposlenost ends in -ost, so it is feminine: velika nezaposlenost. Penzionisati se changes s → š in the stem: penzionišem se.',
    examples: [
      { serbian: 'Radnik je u štrajku.', turkish: 'İşçi grevde.', english: 'The worker is on strike.' },
      { serbian: 'Nezaposlenost je velika.', turkish: 'İşsizlik yüksek.', english: 'Unemployment is high.' },
      { serbian: 'Deda se penzioniše.', turkish: 'Dede emekli oluyor.', english: 'Grandpa is retiring.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Zašto nema autobusa?', turkish: 'Neden otobüs yok?', english: 'Why are there no buses?' },
      { ...MARKO, serbian: 'Štrajkuju.', turkish: 'Grevdeler.', english: 'They are on strike.' },
      { ...ANA, serbian: 'Šta zahtevaju?', turkish: 'Ne talep ediyorlar?', english: 'What are they demanding?' },
      { ...MARKO, serbian: 'Zahtevaju povišicu.', turkish: 'Zam talep ediyorlar.', english: 'They are demanding a pay rise.' },
      { ...ANA, serbian: 'Imaju pravo.', turkish: 'Haklılar.', english: 'They are right.' },
    ],
  },
  // u69: Gişede (officialdom: čekati u redu, uzeti broj, lično, podneti, izdati, izjava, žalba, žaliti se, birokratija, birokratski)
  u69_l1: {
    introTr:
      'Podneti düzensizdir: podnesem, podnesu; geçmişi podneo. Žaliti se neye "na" ile bağlanır: Žalim se na red. Lično zarftır: Zahtev podnosite lično.',
    introEn:
      'Podneti is irregular: podnesem, podnesu; the past is podneo. Žaliti se takes "na" for what you complain about: Žalim se na red. Lično is an adverb: Zahtev podnosite lično.',
    examples: [
      { serbian: 'Čekamo u redu.', turkish: 'Sırada bekliyoruz.', english: 'We are queuing.' },
      { serbian: 'Moram lično da podnesem zahtev.', turkish: 'Başvuruyu şahsen vermem lazım.', english: 'I have to submit the application in person.' },
      { serbian: 'Žalba ide u opštinu.', turkish: 'İtiraz belediyeye gidiyor.', english: 'The appeal goes to the municipal office.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, opet čekam u redu!', turkish: 'Marko, yine sırada bekliyorum!', english: 'Marko, I am queuing again!' },
      { ...MARKO, serbian: 'Da li si uzela broj?', turkish: 'Sıra numarası aldın mı?', english: 'Did you take a number?' },
      { ...ANA, serbian: 'Da, ali red je veliki.', turkish: 'Evet, ama sıra uzun.', english: 'Yes, but the queue is long.' },
      { ...MARKO, serbian: 'Birokratija! Ja se uvek žalim.', turkish: 'Bürokrasi! Ben hep şikâyet ediyorum.', english: 'Bureaucracy! I always complain.' },
      { ...ANA, serbian: 'Žalba ne pomaže.', turkish: 'Şikâyet işe yaramıyor.', english: 'Complaining does not help.' },
    ],
  },
  // u69: Kişisel belgeler (officialdom: matični broj, izvod iz matične knjige rođenih, izvod, venčani list, matična služba, vozačka dozvola, saobraćajna dozvola, zdravstvena knjižica, važiti, rok važenja)
  u69_l2: {
    introTr:
      'Važiti çoğunlukla üçüncü şahısta kullanılır: Pasoš važi deset godina. Izvod eril bir isimdir: Treba mi izvod. Vozačka ve saobraćajna dozvola dişil öbeklerdir: vozačku dozvolu.',
    introEn:
      'Važiti is mostly used in the third person: Pasoš važi deset godina. Izvod is a masculine noun: Treba mi izvod. Vozačka and saobraćajna dozvola are feminine phrases: vozačku dozvolu.',
    examples: [
      { serbian: 'Pasoš važi deset godina.', turkish: 'Pasaport on yıl geçerli.', english: 'A passport is valid for ten years.' },
      { serbian: 'Gde je matični broj?', turkish: 'Kimlik numarası nerede?', english: 'Where is the personal ID number?' },
      { serbian: 'Vozačka dozvola je u novčaniku.', turkish: 'Ehliyet cüzdanda.', english: 'The driving licence is in the wallet.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta treba za pasoš?', turkish: 'Ana, pasaport için ne gerekiyor?', english: 'Ana, what do you need for a passport?' },
      { ...ANA, serbian: 'Lična karta i izvod iz matične knjige rođenih.', turkish: 'Kimlik kartı ve doğum belgesi.', english: 'An ID card and a birth certificate.' },
      { ...MARKO, serbian: 'Gde je matična služba?', turkish: 'Nüfus müdürlüğü nerede?', english: 'Where is the registry office?' },
      { ...ANA, serbian: 'U opštini.', turkish: 'Belediyede.', english: 'In the municipal office.' },
      { ...MARKO, serbian: 'Koliko važi izvod?', turkish: 'Kayıt örneği ne kadar geçerli?', english: 'How long is the extract valid?' },
      { ...ANA, serbian: 'Pola godine.', turkish: 'Yarım yıl.', english: 'Half a year.' },
    ],
  },
  // u69: Yabancılar (officialdom: boravišna dozvola, prijaviti boravak, prebivalište, državljanin, strani, azil, carinik, deklaracija, isteći, istekao)
  u69_l3: {
    introTr:
      'Isteći düzensizdir: istekne, isteknu; geçmişi istekao, istekla. Istekao sıfat olarak da kullanılır: istekla viza. Državljanin ve carinik canlıdır: Pitam carinika.',
    introEn:
      'Isteći is irregular: istekne, isteknu; the past is istekao, istekla. Istekao is also used as an adjective: istekla viza. Državljanin and carinik are animate: Pitam carinika.',
    examples: [
      { serbian: 'Viza mi je istekla.', turkish: 'Vizemin süresi doldu.', english: 'My visa has expired.' },
      { serbian: 'Carinik traži deklaraciju.', turkish: 'Gümrük memuru beyannameyi istiyor.', english: 'The customs officer is asking for the declaration.' },
      { serbian: 'On je državljanin Srbije.', turkish: 'O, Sırbistan vatandaşı.', english: 'He is a citizen of Serbia.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, boravišna dozvola je stigla!', turkish: 'Marko, oturma izni geldi!', english: 'Marko, the residence permit has arrived!' },
      { ...MARKO, serbian: 'Odlično! Da li si prijavila boravak?', turkish: 'Harika! İkametini bildirdin mi?', english: 'Great! Have you registered your address?' },
      { ...ANA, serbian: 'Da, u policiji.', turkish: 'Evet, emniyette.', english: 'Yes, at the police.' },
      { ...MARKO, serbian: 'A pasoš? Da li je istekao?', turkish: 'Peki pasaport? Süresi doldu mu?', english: 'And the passport? Has it expired?' },
      { ...ANA, serbian: 'Ne, još važi.', turkish: 'Hayır, hâlâ geçerli.', english: 'No, it is still valid.' },
    ],
  },
  // u69: Onay ve çeviri (officialdom: overena kopija, overen, prevod, sudski tumač, notar, apostil, punomoćje, ovlašćenje, ovlastiti, nevažeći)
  u69_l4: {
    introTr:
      'Overen fiilden yapılmış bir sıfattır: overena kopija, overen prevod. Notar canlıdır, akuzatif ve genitifte -a alır: Idem kod notara. Nevažeći, važeći kelimesinin karşıtıdır: nevažeći pasoš.',
    introEn:
      'Overen is an adjective made from a verb: overena kopija, overen prevod. Notar is animate and takes -a in the accusative and genitive: Idem kod notara. Nevažeći is the opposite of važeći: nevažeći pasoš.',
    examples: [
      { serbian: 'Treba mi overen prevod.', turkish: 'Onaylı bir çeviriye ihtiyacım var.', english: 'I need a certified translation.' },
      { serbian: 'Idem kod notara.', turkish: 'Notere gidiyorum.', english: 'I am going to the notary.' },
      { serbian: 'Pasoš je nevažeći.', turkish: 'Pasaport geçersiz.', english: 'The passport is invalid.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radi sudski tumač?', turkish: 'Ana, yeminli tercüman ne yapar?', english: 'Ana, what does a sworn translator do?' },
      { ...ANA, serbian: 'Prevodi i overi dokument.', turkish: 'Belgeyi çevirir ve onaylar.', english: 'They translate and certify the document.' },
      { ...MARKO, serbian: 'A notar?', turkish: 'Peki noter?', english: 'And a notary?' },
      { ...ANA, serbian: 'Overi potpis i punomoćje.', turkish: 'İmzayı ve vekâletnameyi onaylar.', english: 'They certify signatures and powers of attorney.' },
      { ...MARKO, serbian: 'Treba mi i apostil.', turkish: 'Bana apostil de lazım.', english: 'I need an apostille too.' },
    ],
  },
  // u69: Devlet (officialdom: ministarstvo, poreska uprava, katastar, nadležan, nepotpun, punoletan, glasati, glasanje, biračko mesto, obnoviti)
  u69_l5: {
    introTr:
      'Katastar kayan a alır: u katastru, iz katastra. Punoletan ve nadležan da kayan a ile çekilir: punoletna, nadležna. Glasati düzenli bir -ati fiilidir: glasam, glasaju.',
    introEn:
      'Katastar has a fleeting a: u katastru, iz katastra. Punoletan and nadležan have one too: punoletna, nadležna. Glasati is a regular -ati verb: glasam, glasaju.',
    examples: [
      { serbian: 'Biračko mesto je u školi.', turkish: 'Sandık yeri okulda.', english: 'The polling station is in the school.' },
      { serbian: 'Sestra je punoletna.', turkish: 'Kız kardeşim reşit.', english: 'My sister is of age.' },
      { serbian: 'Zahtev je nepotpun.', turkish: 'Başvuru eksik.', english: 'The application is incomplete.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, danas je glasanje.', turkish: 'Marko, bugün oy verme günü.', english: 'Marko, today is voting day.' },
      { ...MARKO, serbian: 'Znam. Gde je biračko mesto?', turkish: 'Biliyorum. Sandık yeri nerede?', english: 'I know. Where is the polling station?' },
      { ...ANA, serbian: 'U školi. Da li glasaš?', turkish: 'Okulda. Oy verecek misin?', english: 'At the school. Are you voting?' },
      { ...MARKO, serbian: 'Da, sada sam punoletan!', turkish: 'Evet, artık reşidim!', english: 'Yes, now I am of age!' },
      { ...ANA, serbian: 'Svaka čast!', turkish: 'Helal olsun!', english: 'Well done!' },
    ],
  },
  // u70: Sokaklar ve yollar (city2: kružni tok, ivičnjak, rupa, neravan, obilaznica, ćorsokak, jednosmerna ulica, saobraćajni znak, radovi na putu, asfaltirati)
  u70_l1: {
    introTr:
      'Neravan kayan a alır: neravna ulica. Rupa -a ile biten dişil bir isimdir: velika rupa. Bir yoldan gitmek instrumentalle söylenir: Idemo obilaznicom.',
    introEn:
      'Neravan has a fleeting a: neravna ulica. Rupa is a feminine noun in -a: velika rupa. Going along a road is said with the instrumental: Idemo obilaznicom.',
    examples: [
      { serbian: 'Na putu je velika rupa.', turkish: 'Yolda büyük bir çukur var.', english: 'There is a big pothole in the road.' },
      { serbian: 'Ulica je ćorsokak.', turkish: 'Sokak çıkmaz.', english: 'The street is a dead end.' },
      { serbian: 'Put je neravan.', turkish: 'Yol engebeli.', english: 'The road is bumpy.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, zašto ne ideš levo?', turkish: 'Ana, neden sola gitmiyorsun?', english: 'Ana, why are you not going left?' },
      { ...ANA, serbian: 'Jednosmerna ulica! Vidi znak.', turkish: 'Tek yönlü yol! İşarete bak.', english: 'One-way street! Look at the sign.' },
      { ...MARKO, serbian: 'A pravo?', turkish: 'Peki düz?', english: 'And straight on?' },
      { ...ANA, serbian: 'Radovi na putu. Idemo obilaznicom.', turkish: 'Yol çalışması. Çevre yolundan gidiyoruz.', english: 'Roadworks. We are taking the ring road.' },
      { ...MARKO, serbian: 'Dobro, ali ima mnogo rupa.', turkish: 'Peki, ama çok çukur var.', english: 'Fine, but there are lots of potholes.' },
    ],
  },
  // u70: Alt ve üst geçitler (city2: podvožnjak, nadvožnjak, pothodnik, naplatna rampa, kolovoz, zakrčen, preusmeriti, kočiti, trubiti, parking mesto)
  u70_l2: {
    introTr:
      'Podvožnjak araçlar, pothodnik yayalar içindir: Pothodnik je zatvoren. Kočiti ve trubiti düzenli -iti fiilleridir: kočim, trubim. Zakrčen fiilden yapılmış sıfattır: zakrčena ulica.',
    introEn:
      'A podvožnjak is for vehicles, a pothodnik is for pedestrians: Pothodnik je zatvoren. Kočiti and trubiti are regular -iti verbs: kočim, trubim. Zakrčen is an adjective made from a verb: zakrčena ulica.',
    examples: [
      { serbian: 'Vozač koči.', turkish: 'Şoför fren yapıyor.', english: 'The driver is braking.' },
      { serbian: 'Ulaz je zakrčen.', turkish: 'Giriş tıkalı.', english: 'The entrance is blocked.' },
      { serbian: 'Pothodnik je zatvoren.', turkish: 'Yaya alt geçidi kapalı.', english: 'The pedestrian subway is closed.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Ko trubi?', turkish: 'Kim korna çalıyor?', english: 'Who is honking?' },
      { ...MARKO, serbian: 'Most je zakrčen.', turkish: 'Köprü tıkalı.', english: 'The bridge is blocked.' },
      { ...ANA, serbian: 'Policija treba da preusmeri saobraćaj.', turkish: 'Polisin trafiği yönlendirmesi lazım.', english: 'The police need to divert the traffic.' },
      { ...MARKO, serbian: 'Podvožnjak je slobodan.', turkish: 'Alt geçit boş.', english: 'The underpass is clear.' },
      { ...ANA, serbian: 'Dobro, ali koči!', turkish: 'Tamam, ama fren yap!', english: 'Fine, but brake!' },
    ],
  },
  // u70: Şehirde dolaşmak (city2: biciklistička staza, biciklista, pešačka zona, šetalište, igralište, javni toalet, gradski prevoz, autobuska stanica, železnička stanica, parkirati)
  u70_l3: {
    introTr:
      'Biciklista -ista ile biten eril bir isimdir: brz biciklista, sa biciklistom. Igralište ve šetalište -ište ile biten nötr isimlerdir: na igralištu. Parkirati düzenli bir -ati fiilidir: parkiram, parkiraju.',
    introEn:
      'Biciklista is a masculine noun in -ista: brz biciklista, sa biciklistom. Igralište and šetalište are neuter nouns in -ište: na igralištu. Parkirati is a regular -ati verb: parkiram, parkiraju.',
    examples: [
      { serbian: 'Dete je na igralištu.', turkish: 'Çocuk oyun parkında.', english: 'The child is at the playground.' },
      { serbian: 'Gde je autobuska stanica?', turkish: 'Otogar nerede?', english: 'Where is the bus station?' },
      { serbian: 'Gde mogu da parkiram?', turkish: 'Nereye park edebilirim?', english: 'Where can I park?' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je železnička stanica?', turkish: 'Ana, tren garı nerede?', english: 'Ana, where is the railway station?' },
      { ...ANA, serbian: 'Blizu je, možeš peške.', turkish: 'Yakın, yürüyerek gidebilirsin.', english: 'It is close, you can walk.' },
      { ...MARKO, serbian: 'Ili gradski prevoz?', turkish: 'Ya da toplu taşıma?', english: 'Or public transport?' },
      { ...ANA, serbian: 'Može. Ili bicikl, ima biciklistička staza.', turkish: 'Olur. Ya da bisiklet, bisiklet yolu var.', english: 'Sure. Or a bike, there is a cycle lane.' },
    ],
  },
  // u70: Şantiye (city2: gradilište, dizalica, bager, srušiti, toranj, soliter, graditi, stambeni, poštansko sanduče, oglasna tabla)
  u70_l4: {
    introTr:
      'Toranj kayan a alır: sa tornja, na tornju. Graditi düzenli bir -iti fiilidir: gradim, grade. Srušiti bitmiş eylemdir: Žele da sruše zgradu.',
    introEn:
      'Toranj has a fleeting a: sa tornja, na tornju. Graditi is a regular -iti verb: gradim, grade. Srušiti is a completed action: Žele da sruše zgradu.',
    examples: [
      { serbian: 'Grad gradi most.', turkish: 'Şehir bir köprü inşa ediyor.', english: 'The city is building a bridge.' },
      { serbian: 'Dizalica je visoka.', turkish: 'Vinç yüksek.', english: 'The crane is tall.' },
      { serbian: 'Gde je poštansko sanduče?', turkish: 'Posta kutusu nerede?', english: 'Where is the postbox?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Šta je ovo gradilište?', turkish: 'Bu şantiye ne?', english: 'What is this building site?' },
      { ...MARKO, serbian: 'Grade soliter.', turkish: 'Yüksek bir apartman yapıyorlar.', english: 'They are building a tower block.' },
      { ...ANA, serbian: 'A stara kuća?', turkish: 'Peki eski ev?', english: 'And the old house?' },
      { ...MARKO, serbian: 'Žele da je sruše.', turkish: 'Onu yıkmak istiyorlar.', english: 'They want to knock it down.' },
      { ...ANA, serbian: 'Šteta!', turkish: 'Yazık!', english: 'What a pity!' },
    ],
  },
  // u70: Belediye hizmetleri (city2: kanalizacija, vodovod, bandera, ulična rasveta, osvetljen, hidrant, kontejner, komunalni, gradonačelnik, vatrogasna stanica)
  u70_l5: {
    introTr:
      'Gradonačelnik canlıdır: Pitam gradonačelnika. Osvetljen fiilden yapılmış sıfattır: osvetljena ulica. Komunalni belediye hizmetlerini anlatır: komunalna policija (zabıta).',
    introEn:
      'Gradonačelnik is animate: Pitam gradonačelnika. Osvetljen is an adjective made from a verb: osvetljena ulica. Komunalni describes municipal services: komunalna policija (the municipal wardens).',
    examples: [
      { serbian: 'Ulica je dobro osvetljena.', turkish: 'Sokak iyi aydınlatılmış.', english: 'The street is well lit.' },
      { serbian: 'Kontejner je pun.', turkish: 'Konteyner dolu.', english: 'The skip is full.' },
      { serbian: 'Gradonačelnik je otvorio most.', turkish: 'Belediye başkanı köprüyü açtı.', english: 'The mayor opened the bridge.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, nema vode!', turkish: 'Ana, su yok!', english: 'Ana, there is no water!' },
      { ...ANA, serbian: 'Vodovod je star.', turkish: 'Su şebekesi eski.', english: 'The water mains are old.' },
      { ...MARKO, serbian: 'A ulična rasveta ne radi.', turkish: 'Sokak lambaları da çalışmıyor.', english: 'And the street lights are not working.' },
      { ...ANA, serbian: 'Pišem gradonačelniku!', turkish: 'Belediye başkanına yazıyorum!', english: 'I am writing to the mayor!' },
      { ...MARKO, serbian: 'Svaka čast!', turkish: 'Helal olsun!', english: 'Well done!' },
    ],
  },
  // u71: Dağlar (nature2: visoravan, klisura, greben, padina, glečer, lavina, strm, šumovit, planinski venac, nadmorska visina)
  u71_l1: {
    introTr:
      'Visoravan ünsüzle bitse de dişildir: na visoravni. Strm sıfatında sesli harf yoktur, ekler doğrudan gelir: strma padina, strmo brdo. Nadmorska visina rakımdır: na nadmorskoj visini.',
    introEn:
      'Visoravan ends in a consonant but is feminine: na visoravni. Strm has no vowel, the endings come straight on: strma padina, strmo brdo. Nadmorska visina is altitude: na nadmorskoj visini.',
    examples: [
      { serbian: 'Put je strm.', turkish: 'Yol dik.', english: 'The path is steep.' },
      { serbian: 'Padina je šumovita.', turkish: 'Yamaç ormanlık.', english: 'The slope is wooded.' },
      { serbian: 'Glečer se topi.', turkish: 'Buzul eriyor.', english: 'The glacier is melting.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, idemo na planinu?', turkish: 'Marko, dağa gidiyor muyuz?', english: 'Marko, are we going to the mountain?' },
      { ...MARKO, serbian: 'Da, ali greben je strm.', turkish: 'Evet, ama sırt dik.', english: 'Yes, but the ridge is steep.' },
      { ...ANA, serbian: 'A lavina?', turkish: 'Peki çığ?', english: 'And avalanches?' },
      { ...MARKO, serbian: 'Zimi ima lavina, sada ne.', turkish: 'Kışın çığ olur, şimdi olmaz.', english: 'There are avalanches in winter, not now.' },
      { ...ANA, serbian: 'Dobro, idemo!', turkish: 'Tamam, gidiyoruz!', english: 'Good, let us go!' },
    ],
  },
  // u71: Nehirler ve göller (nature2: ušće, delta, močvara, rečno korito, slatka voda, teći, ulivati se, izliti se, dubok, plitak)
  u71_l2: {
    introTr:
      'Teći düzensizdir: teče, teku; geçmişi tekao, tekla. Ulivati se nereye "u" ile bağlanır: Sava se uliva u Dunav. Plitak kayan a alır: plitka reka.',
    introEn:
      'Teći is irregular: teče, teku; the past is tekao, tekla. Ulivati se takes "u" for where it flows: Sava se uliva u Dunav. Plitak has a fleeting a: plitka reka.',
    examples: [
      { serbian: 'Reka teče brzo.', turkish: 'Nehir hızlı akıyor.', english: 'The river flows fast.' },
      { serbian: 'Jezero je duboko.', turkish: 'Göl derin.', english: 'The lake is deep.' },
      { serbian: 'U močvari živi mnogo ptica.', turkish: 'Bataklıkta çok kuş yaşıyor.', english: 'Many birds live in the marsh.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je ušće?', turkish: 'Ana, nehir ağzı nerede?', english: 'Ana, where is the river mouth?' },
      { ...ANA, serbian: 'Tamo, gde se reka uliva u more.', turkish: 'Orada, nehrin denize döküldüğü yerde.', english: 'Over there, where the river flows into the sea.' },
      { ...MARKO, serbian: 'Da li je reka duboka?', turkish: 'Nehir derin mi?', english: 'Is the river deep?' },
      { ...ANA, serbian: 'Ovde je plitka.', turkish: 'Burada sığ.', english: 'It is shallow here.' },
      { ...MARKO, serbian: 'Onda idemo da plivamo!', turkish: 'O zaman yüzmeye gidelim!', english: 'Then let us go swimming!' },
    ],
  },
  // u71: Deniz ve kıyı (nature2: zaliv, poluostrvo, rt, moreuz, šljunak, plima, oseka, morska struja, stenovit, peskovit)
  u71_l3: {
    introTr:
      'Šljunak kayan a alır: od šljunka, na šljunku. Rt sesli harfsiz bir isimdir: na rtu, sa rta. Plima ve oseka denizin yükselip alçalmasıdır: za vreme oseke.',
    introEn:
      'Šljunak has a fleeting a: od šljunka, na šljunku. Rt is a noun without a vowel: na rtu, sa rta. Plima and oseka are the rising and falling of the sea: za vreme oseke.',
    examples: [
      { serbian: 'Plaža je od šljunka.', turkish: 'Plaj çakıllı.', english: 'The beach is pebbly.' },
      { serbian: 'Obala je stenovita.', turkish: 'Kıyı kayalık.', english: 'The coast is rocky.' },
      { serbian: 'Na rtu je kuća.', turkish: 'Burunda bir ev var.', english: 'There is a house on the cape.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, da li je plaža peskovita?', turkish: 'Marko, plaj kumlu mu?', english: 'Marko, is the beach sandy?' },
      { ...MARKO, serbian: 'Ne, od šljunka je.', turkish: 'Hayır, çakıllı.', english: 'No, it is pebbly.' },
      { ...ANA, serbian: 'A more?', turkish: 'Peki deniz?', english: 'And the sea?' },
      { ...MARKO, serbian: 'Sada je oseka, more je plitko.', turkish: 'Şimdi cezir var, deniz sığ.', english: 'It is low tide now, the sea is shallow.' },
      { ...ANA, serbian: 'Onda čekamo plimu.', turkish: 'O zaman medi bekliyoruz.', english: 'Then we wait for high tide.' },
    ],
  },
  // u71: Uzak diyarlar (nature2: kontinent, ravnica, prašuma, dina, oaza, tropski, severni pol, južni pol, ledeno doba, isušiti se)
  u71_l4: {
    introTr:
      'Tropski sıfatı belirli -i biçimindedir: tropska šuma, tropsko ostrvo. Isušiti se dönüşlüdür: Jezero se isušilo. Severni pol ve Južni pol özel isim gibi büyük harfle yazılır.',
    introEn:
      'Tropski is in the definite -i form: tropska šuma, tropsko ostrvo. Isušiti se is reflexive: Jezero se isušilo. Severni pol and Južni pol are written with capitals like names.',
    examples: [
      { serbian: 'Kontinent je veliki.', turkish: 'Kıta büyük.', english: 'The continent is big.' },
      { serbian: 'Ravnica je velika.', turkish: 'Ova büyük.', english: 'The plain is big.' },
      { serbian: 'U pustinji je oaza.', turkish: 'Çölde bir vaha var.', english: 'There is an oasis in the desert.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde želiš da putuješ?', turkish: 'Ana, nereye seyahat etmek istiyorsun?', english: 'Ana, where do you want to travel?' },
      { ...ANA, serbian: 'U prašumu!', turkish: 'Yağmur ormanına!', english: 'To the rainforest!' },
      { ...MARKO, serbian: 'Ja želim na Severni pol.', turkish: 'Ben Kuzey Kutbu\'na gitmek istiyorum.', english: 'I want to go to the North Pole.' },
      { ...ANA, serbian: 'Tamo je uvek hladno. Ledeno doba!', turkish: 'Orası hep soğuk. Tam bir buzul çağı!', english: 'It is always cold there. An ice age!' },
    ],
  },
  // u71: Vahşi doğa (nature2: lava, krater, livada, plodan, ravan, šumski požar, divlja priroda, izlazak sunca, zalazak sunca, planinska staza)
  u71_l5: {
    introTr:
      'Plodan ve ravan kayan a alır: plodna zemlja, ravna livada. Izlazak ve zalazak da kayan a ile çekilir: posle zalaska sunca. Šumski požar çoğunlukla yazın olur.',
    introEn:
      'Plodan and ravan have a fleeting a: plodna zemlja, ravna livada. Izlazak and zalazak decline with a fleeting a too: posle zalaska sunca. Forest fires mostly happen in summer.',
    examples: [
      { serbian: 'Livada je zelena.', turkish: 'Çayırlık yeşil.', english: 'The meadow is green.' },
      { serbian: 'Iz vulkana teče lava.', turkish: 'Yanardağdan lav akıyor.', english: 'Lava is flowing from the volcano.' },
      { serbian: 'Polje je ravno i plodno.', turkish: 'Tarla düz ve verimli.', english: 'The field is flat and fertile.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ustajemo rano?', turkish: 'Marko, erken mi kalkıyoruz?', english: 'Marko, are we getting up early?' },
      { ...MARKO, serbian: 'Da, da gledamo izlazak sunca.', turkish: 'Evet, gün doğumunu izlemek için.', english: 'Yes, to watch the sunrise.' },
      { ...ANA, serbian: 'Gde?', turkish: 'Nerede?', english: 'Where?' },
      { ...MARKO, serbian: 'Na vrhu. Planinska staza je lepa.', turkish: 'Zirvede. Dağ patikası güzel.', english: 'At the top. The mountain trail is lovely.' },
      { ...ANA, serbian: 'Divlja priroda je lepa!', turkish: 'Vahşi doğa güzel!', english: 'The wild is beautiful!' },
    ],
  },
  // u72: Satranç ve kâğıt (hobbies: šah, figura, partija, potez, protivnik, turnir, pobednik, šahovski, kartati se, ko je na potezu?)
  u72_l1: {
    introTr:
      'Šah eril bir isimdir: igram šah, partija šaha. Protivnik ve pobednik canlıdır, akuzatifte -a alır: Vidim protivnika. "Ko je na potezu?" oyunda sıranın kimde olduğunu sorar.',
    introEn:
      'Šah is masculine: igram šah, partija šaha. Protivnik and pobednik are animate and take -a in the accusative: Vidim protivnika. "Ko je na potezu?" asks whose turn it is in a game.',
    examples: [
      { serbian: 'Igram šah sa dedom.', turkish: 'Dedemle satranç oynuyorum.', english: 'I play chess with Grandpa.' },
      { serbian: 'Ko je pobednik?', turkish: 'Kazanan kim?', english: 'Who is the winner?' },
      { serbian: 'Ovo je dobar potez.', turkish: 'Bu iyi bir hamle.', english: 'This is a good move.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, igramo šah?', turkish: 'Marko, satranç oynayalım mı?', english: 'Marko, shall we play chess?' },
      { ...MARKO, serbian: 'Da! Ko je na potezu?', turkish: 'Evet! Sıra kimde?', english: 'Yes! Whose move is it?' },
      { ...ANA, serbian: 'Ti si na potezu.', turkish: 'Sıra sende.', english: 'It is your move.' },
      { ...MARKO, serbian: 'Dobro. Ovo je dobar potez!', turkish: 'Tamam. Bu iyi bir hamle!', english: 'Right. This is a good move!' },
      { ...ANA, serbian: 'Ti si pobednik!', turkish: 'Kazanan sensin!', english: 'You are the winner!' },
    ],
  },
  // u72: El işleri (hobbies: pletenje, vez, klupko, keramika, glina, zanat, plesti, heklati, šiti, ručni rad)
  u72_l2: {
    introTr:
      'Plesti düzensizdir: pletem, pletu; geçmişi pleo, plela. Šiti piti gibi çekilir: šijem, šiju. Od + genitif neyden yapıldığını söyler: od gline, od keramike, od vune.',
    introEn:
      'Plesti is irregular: pletem, pletu; the past is pleo, plela. Šiti goes like piti: šijem, šiju. Od + genitive says what something is made of: od gline, od keramike, od vune.',
    examples: [
      { serbian: 'Baka plete džemper.', turkish: 'Büyükanne kazak örüyor.', english: 'Grandma is knitting a jumper.' },
      { serbian: 'Šolja je od gline.', turkish: 'Fincan kilden.', english: 'The cup is made of clay.' },
      { serbian: 'Ovo je ručni rad.', turkish: 'Bu el işi.', english: 'This is handmade.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta radiš?', turkish: 'Ana, ne yapıyorsun?', english: 'Ana, what are you doing?' },
      { ...ANA, serbian: 'Pletem šal za majku.', turkish: 'Annem için atkı örüyorum.', english: 'I am knitting a scarf for my mother.' },
      { ...MARKO, serbian: 'Lepo! Znaš i da šiješ?', turkish: 'Güzel! Dikiş dikmeyi de biliyor musun?', english: 'Nice! Can you sew too?' },
      { ...ANA, serbian: 'Ne, ali znam da heklam.', turkish: 'Hayır, ama tığ işi yapmayı biliyorum.', english: 'No, but I can crochet.' },
    ],
  },
  // u72: Açık havada (hobbies: pecanje, udica, mamac, jahanje, ronjenje, jedrenje, pecati, jahati, roniti, štap za pecanje)
  u72_l3: {
    introTr:
      'Pecati düzenlidir (pecam, pecaju), jahati ise şimdiki zamanda h yerine š alır: jašem, jašu. Mamac kayan a alır: bez mamca. "Ići na" + akuzatif bir etkinliğe gitmektir: idemo na pecanje, na ronjenje.',
    introEn:
      'Pecati is regular (pecam, pecaju), but jahati takes š instead of h in the present: jašem, jašu. Mamac has a fleeting a: bez mamca. "Ići na" + accusative means going to an activity: idemo na pecanje, na ronjenje.',
    examples: [
      { serbian: 'Otac peca na jezeru.', turkish: 'Babam gölde balık tutuyor.', english: 'Father is fishing at the lake.' },
      { serbian: 'Ona jaše konja.', turkish: 'O ata biniyor.', english: 'She is riding a horse.' },
      { serbian: 'Gde je štap za pecanje?', turkish: 'Olta nerede?', english: 'Where is the fishing rod?' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, šta radiš u subotu?', turkish: 'Marko, cumartesi ne yapıyorsun?', english: 'Marko, what are you doing on Saturday?' },
      { ...MARKO, serbian: 'Idem na pecanje sa bratom.', turkish: 'Kardeşimle balık tutmaya gidiyorum.', english: 'I am going fishing with my brother.' },
      { ...ANA, serbian: 'Imaš mamac?', turkish: 'Yemin var mı?', english: 'Do you have bait?' },
      { ...MARKO, serbian: 'Imam. A ti?', turkish: 'Var. Ya sen?', english: 'I do. And you?' },
      { ...ANA, serbian: 'Ja idem na jahanje!', turkish: 'Ben ata binmeye gidiyorum!', english: 'I am going horse riding!' },
    ],
  },
  // u72: Koleksiyonlar ve oyunlar (hobbies: kolekcionar, akvarijum, golub, bilijar, kockica, gajiti, poštanska marka, sakupljati marke, ukrštene reči, društvena igra)
  u72_l4: {
    introTr:
      'Marka dişildir, çoğulu marke: sakupljam marke. Kolekcionar ve golub canlıdır: Vidim goluba. Ukrštene reči çoğul bir öbektir: rešavam ukrštene reči.',
    introEn:
      'Marka is feminine, the plural is marke: sakupljam marke. Kolekcionar and golub are animate: Vidim goluba. Ukrštene reči is a plural phrase: rešavam ukrštene reči.',
    examples: [
      { serbian: 'Marko sakuplja marke.', turkish: 'Marko pul biriktiriyor.', english: 'Marko collects stamps.' },
      { serbian: 'Imamo akvarijum.', turkish: 'Akvaryumumuz var.', english: 'We have an aquarium.' },
      { serbian: 'Ovo je društvena igra.', turkish: 'Bu bir kutu oyunu.', english: 'This is a board game.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, šta je ovo?', turkish: 'Ana, bu ne?', english: 'Ana, what is this?' },
      { ...ANA, serbian: 'Ovo je poštanska marka. Sakupljam marke.', turkish: 'Bu bir posta pulu. Pul biriktiriyorum.', english: 'This is a postage stamp. I collect stamps.' },
      { ...MARKO, serbian: 'Ti si kolekcionar!', turkish: 'Sen bir koleksiyoncusun!', english: 'You are a collector!' },
      { ...ANA, serbian: 'Da. A ti?', turkish: 'Evet. Ya sen?', english: 'Yes. And you?' },
      { ...MARKO, serbian: 'Ja imam akvarijum.', turkish: 'Benim akvaryumum var.', english: 'I have an aquarium.' },
    ],
  },
  // u72: Kulüp ve arkadaşlar (hobbies: klub, član, bend, učlaniti se, opustiti se, amaterski, omiljeni, zabavan, spretan, čime se baviš?)
  u72_l5: {
    introTr:
      '"Čime se baviš?" boş zamanda ne yaptığını sorar; čime instrumentaldir, cevap da instrumentalle gelir: Bavim se šahom. Učlaniti se u + akuzatif alır: učlanim se u klub. Zabavan ve spretan kayan a alır (zabavna igra, spretna baka), omiljeni ise hep belirli biçimdedir (omiljeni film).',
    introEn:
      '"Čime se baviš?" asks what you do in your free time; čime is instrumental, and so is the answer: Bavim se šahom. Učlaniti se takes u + accusative: učlanim se u klub. Zabavan and spretan have a fleeting a (zabavna igra, spretna baka), while omiljeni is always in the definite form (omiljeni film).',
    examples: [
      { serbian: 'Ana je spretna.', turkish: 'Ana\'nın eli becerikli.', english: 'Ana is handy.' },
      { serbian: 'Igra je zabavna.', turkish: 'Oyun eğlenceli.', english: 'The game is fun.' },
      { serbian: 'Ja sam član kluba.', turkish: 'Ben kulübün üyesiyim.', english: 'I am a member of the club.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, čime se baviš?', turkish: 'Marko, neyle uğraşıyorsun?', english: 'Marko, what do you do in your free time?' },
      { ...MARKO, serbian: 'Sviram gitaru u bendu.', turkish: 'Bir müzik grubunda gitar çalıyorum.', english: 'I play guitar in a band.' },
      { ...ANA, serbian: 'Dobro! Ja sam član kluba.', turkish: 'Güzel! Ben bir kulübün üyesiyim.', english: 'Nice! I am a member of a club.' },
      { ...MARKO, serbian: 'Mogu i ja da se učlanim?', turkish: 'Ben de üye olabilir miyim?', english: 'Can I join too?' },
      { ...ANA, serbian: 'Naravno!', turkish: 'Tabii ki!', english: 'Of course!' },
    ],
  },
  // u73: Geniş aile (family2: rodbina, strina, ujna, nećak, sestrična, prababa, pradeda, ličiti, porodični, na koga ličiš?)
  u73_l1: {
    introTr:
      'Pradeda, deda gibi -a ile biten ERİL bir isimdir: moj pradeda, Vidim pradedu. Strina amcanın, ujna dayının karısıdır. Ličiti na + akuzatif birine benzemektir: Ličim na oca, ličiš na majku.',
    introEn:
      'Pradeda is a MASCULINE noun in -a, like deda: moj pradeda, Vidim pradedu. Strina is the wife of your father\'s brother, ujna the wife of your mother\'s brother. Ličiti na + accusative means to look like someone: Ličim na oca, ličiš na majku.',
    examples: [
      { serbian: 'Ličim na pradedu.', turkish: 'Büyük büyükbabama benziyorum.', english: 'I look like my great-grandfather.' },
      { serbian: 'Imam sestričnu.', turkish: 'Bir kız kuzenim var.', english: 'I have a female cousin.' },
      { serbian: 'Imamo porodični ručak.', turkish: 'Aile yemeğimiz var.', english: 'We are having a family lunch.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, ovo je porodična fotografija.', turkish: 'Marko, bu bir aile fotoğrafı.', english: 'Marko, this is a family photo.' },
      { ...MARKO, serbian: 'Ko je ovo?', turkish: 'Bu kim?', english: 'Who is this?' },
      { ...ANA, serbian: 'Ovo je pradeda, a ovo je prababa.', turkish: 'Bu büyük büyükbabam, bu da büyük büyükannem.', english: 'This is my great-grandfather, and this is my great-grandmother.' },
      { ...MARKO, serbian: 'Na koga ličiš?', turkish: 'Kime benziyorsun?', english: 'Who do you look like?' },
      { ...ANA, serbian: 'Ličim na prababu!', turkish: 'Büyük büyükanneme benziyorum!', english: 'I look like my great-grandmother!' },
    ],
  },
  // u73: Evlilikle gelen aile (family2: tast, tašta, šurak, svastika, dever, zaova, udati se, oženiti se, medeni mesec, mladi par)
  u73_l2: {
    introTr:
      'Sırpçada evlilikle gelen akrabaların ayrı adları var: karının ailesi tast, tašta, šurak, svastika; kocanın kardeşleri dever ve zaova. Evlenmek de kime göre değişir: kadın udati se za + akuzatif (udala se za Marka), erkek oženiti se (oženio se). Venčati se ikisi için de olur.',
    introEn:
      'Serbian has separate names for in-laws: the wife\'s family is tast, tašta, šurak, svastika; the husband\'s siblings are dever and zaova. "To marry" also depends on who: a woman udati se za + accusative (udala se za Marka), a man oženiti se (oženio se). Venčati se works for both.',
    examples: [
      { serbian: 'Sestra se udala.', turkish: 'Kız kardeşim evlendi.', english: 'My sister got married.' },
      { serbian: 'Mladi par ide na medeni mesec.', turkish: 'Yeni evliler balayına gidiyor.', english: 'The newlyweds are going on their honeymoon.' },
      { serbian: 'Tast je lekar.', turkish: 'Karımın babası doktor.', english: 'My wife\'s father is a doctor.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, brat se oženio!', turkish: 'Ana, erkek kardeşim evlendi!', english: 'Ana, my brother got married!' },
      { ...ANA, serbian: 'Lepo! Gde su sada?', turkish: 'Ne güzel! Şimdi neredeler?', english: 'Lovely! Where are they now?' },
      { ...MARKO, serbian: 'Mladi par ide na medeni mesec.', turkish: 'Yeni evliler balayına gidiyor.', english: 'The newlyweds are going on their honeymoon.' },
      { ...ANA, serbian: 'A ti si sada dever!', turkish: 'Sen de artık gelinin kayınbiraderisin!', english: 'And now you are her brother-in-law!' },
    ],
  },
  // u73: Ailenin yeni üyeleri (family2: polubrat, polusestra, očuh, kuma, krštenje, trudnoća, krstiti, usvojiti, usvojen, čekati bebu)
  u73_l3: {
    introTr:
      'Polubrat ve polusestra anne ya da babadan yalnız birini paylaşan kardeştir; očuh annenin yeni eşidir. Kum ve kuma vaftizde çocuğun, düğünde çiftin yanında durur. Čekati bebu "bebek beklemek" demektir: Ana čeka bebu.',
    introEn:
      'Polubrat and polusestra are siblings who share only one parent; očuh is your mother\'s new husband. Kum and kuma stand by the child at a christening and by the couple at a wedding. Čekati bebu means to be expecting a baby: Ana čeka bebu.',
    examples: [
      { serbian: 'Sestra čeka bebu.', turkish: 'Kız kardeşim bebek bekliyor.', english: 'My sister is expecting a baby.' },
      { serbian: 'Krštenje je u nedelju.', turkish: 'Vaftiz pazar günü.', english: 'The christening is on Sunday.' },
      { serbian: 'Imam polubrata.', turkish: 'Bir üvey erkek kardeşim var.', english: 'I have a half-brother.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, sestra čeka bebu!', turkish: 'Marko, kız kardeşim bebek bekliyor!', english: 'Marko, my sister is expecting a baby!' },
      { ...MARKO, serbian: 'Lepo! Ko je kuma?', turkish: 'Ne güzel! Vaftiz annesi kim?', english: 'Lovely! Who is the godmother?' },
      { ...ANA, serbian: 'Ja sam kuma!', turkish: 'Vaftiz annesi benim!', english: 'I am the godmother!' },
      { ...MARKO, serbian: 'Kada je krštenje?', turkish: 'Vaftiz ne zaman?', english: 'When is the christening?' },
      { ...ANA, serbian: 'U nedelju.', turkish: 'Pazar günü.', english: 'On Sunday.' },
    ],
  },
  // u73: Hayatın evreleri (family2: dečak, devojčica, blizanac, starac, starica, roditi se, odrasti, ostariti, stariji, mlađi)
  u73_l4: {
    introTr:
      'Roditi se çoğunlukla geçmiş zamanda kullanılır: rodio sam se, rodila sam se (doğdum); odrasti düzensizdir: odrastao, odrasla. Starac ve blizanac kayan a alır: Vidim starca, Imam blizanca. Stariji ve mlađi kardeşin büyük mü küçük mü olduğunu söyler: stariji brat, mlađa sestra.',
    introEn:
      'Roditi se is mostly used in the past: rodio sam se, rodila sam se (I was born); odrasti is irregular: odrastao, odrasla. Starac and blizanac have a fleeting a: Vidim starca, Imam blizanca. Stariji and mlađi say whether a sibling is older or younger: stariji brat, mlađa sestra.',
    examples: [
      { serbian: 'Rodila sam se na selu.', turkish: 'Köyde doğdum.', english: 'I was born in the countryside.' },
      { serbian: 'Stariji brat je lekar.', turkish: 'Ağabeyim doktor.', english: 'My older brother is a doctor.' },
      { serbian: 'Imam blizanca.', turkish: 'Bir ikizim var.', english: 'I have a twin.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde si se rodila?', turkish: 'Ana, nerede doğdun?', english: 'Ana, where were you born?' },
      { ...ANA, serbian: 'Rodila sam se na selu.', turkish: 'Köyde doğdum.', english: 'I was born in the countryside.' },
      { ...MARKO, serbian: 'Imaš li brata?', turkish: 'Erkek kardeşin var mı?', english: 'Do you have a brother?' },
      { ...ANA, serbian: 'Imam. Brat je mlađi.', turkish: 'Var. Erkek kardeşim benden küçük.', english: 'I do. My brother is younger.' },
      { ...MARKO, serbian: 'Ja imam blizanca!', turkish: 'Benim bir ikizim var!', english: 'I have a twin!' },
    ],
  },
  // u73: Anma (family2: smrt, sahrana, groblje, umreti, sahraniti, pokojni, moje saučešće, počivaj u miru, zlatna svadba, porodično stablo)
  u73_l5: {
    introTr:
      'Umreti düzensizdir: umrem, umru; geçmişi umro, umrla; smrt ünsüzle biten DİŞİL bir isimdir (noć gibi): posle smrti. Pokojni "rahmetli" demektir ve hep belirli biçimdedir: moj pokojni deda. Birinin bir yakını öldüğünde "Moje saučešće" denir.',
    introEn:
      'Umreti is irregular: umrem, umru; the past is umro, umrla; smrt is a FEMININE noun ending in a consonant (like noć): posle smrti. Pokojni means "the late" and is always in the definite form: moj pokojni deda. When someone has lost a loved one, you say "Moje saučešće".',
    examples: [
      { serbian: 'Deda je umro.', turkish: 'Dedem öldü.', english: 'My grandfather died.' },
      { serbian: 'Sahrana je sutra.', turkish: 'Cenaze yarın.', english: 'The funeral is tomorrow.' },
      { serbian: 'Ovo je porodično stablo.', turkish: 'Bu bir soy ağacı.', english: 'This is a family tree.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, zašto si tužan?', turkish: 'Marko, neden üzgünsün?', english: 'Marko, why are you sad?' },
      { ...MARKO, serbian: 'Deda je umro.', turkish: 'Dedem öldü.', english: 'My grandfather died.' },
      { ...ANA, serbian: 'Moje saučešće.', turkish: 'Başın sağ olsun.', english: 'My condolences.' },
      { ...MARKO, serbian: 'Hvala. Sahrana je u subotu.', turkish: 'Teşekkürler. Cenaze cumartesi.', english: 'Thank you. The funeral is on Saturday.' },
      { ...ANA, serbian: 'I ja idem.', turkish: 'Ben de geliyorum.', english: 'I am coming too.' },
    ],
  },
  // u74: Aletler (home2: bušilica, testera, libela, burgija, tipl, bušiti, zašrafiti, zakucati, francuski ključ, kutija za alat)
  u74_l1: {
    introTr:
      'Bušiti (delmek), zašrafiti (vidalamak) ve zakucati (çivi çakmak) düzenli çekilir: bušim, buše; zakucam, zakucaju. Alet instrumentalde söylenir: bušim bušilicom, sečem testerom. Tipl, vida duvarda tutsun diye deliğe konan dübeldir.',
    introEn:
      'Bušiti (to drill), zašrafiti (to screw in) and zakucati (to hammer in) are regular: bušim, buše; zakucam, zakucaju. The tool goes in the instrumental: bušim bušilicom, sečem testerom. A tipl is the wall plug that goes into the hole so the screw holds.',
    examples: [
      { serbian: 'Bušim zid bušilicom.', turkish: 'Duvarı matkapla deliyorum.', english: 'I am drilling the wall with a drill.' },
      { serbian: 'Kutija za alat je u garaži.', turkish: 'Alet kutusu garajda.', english: 'The toolbox is in the garage.' },
      { serbian: 'Moram da zakucam ekser.', turkish: 'Çivi çakmam lazım.', english: 'I have to hammer in a nail.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, gde je bušilica?', turkish: 'Ana, matkap nerede?', english: 'Ana, where is the drill?' },
      { ...ANA, serbian: 'U kutiji za alat.', turkish: 'Alet kutusunda.', english: 'In the toolbox.' },
      { ...MARKO, serbian: 'A burgija?', turkish: 'Ya matkap ucu?', english: 'And the drill bit?' },
      { ...ANA, serbian: 'I burgija je tamo. Šta radiš?', turkish: 'Matkap ucu da orada. Ne yapıyorsun?', english: 'The drill bit is there too. What are you doing?' },
      { ...MARKO, serbian: 'Bušim zid za policu.', turkish: 'Raf için duvarı deliyorum.', english: 'I am drilling the wall for a shelf.' },
    ],
  },
  // u74: Su tesisatı (home2: slavina, ventil, vodoinstalater, oluk, curiti, odvrnuti, vodootporan, labav, slavina curi, zvati majstora)
  u74_l2: {
    introTr:
      'Curiti (damlatmak, sızdırmak) çoğunlukla üçüncü kişide kullanılır: slavina curi, slavine cure. Labav (gevşek) ve vodootporan (su geçirmez) sıfattır, isme uyar: labav šraf, labava kvaka; vodootporna farba (kayan a: vodootporan → vodootporna). Vodoinstalater canlıdır: Zovemo vodoinstalatera.',
    introEn:
      'Curiti (to drip, to leak) is mostly used in the third person: slavina curi, slavine cure. Labav (loose) and vodootporan (waterproof) are adjectives and agree with the noun: labav šraf, labava kvaka; vodootporna farba (fleeting a: vodootporan → vodootporna). Vodoinstalater is animate: Zovemo vodoinstalatera.',
    examples: [
      { serbian: 'Slavina curi.', turkish: 'Batarya damlatıyor.', english: 'The faucet is dripping.' },
      { serbian: 'Ventil je labav.', turkish: 'Vana gevşek.', english: 'The valve is loose.' },
      { serbian: 'Zovemo vodoinstalatera.', turkish: 'Tesisatçı çağırıyoruz.', english: 'We are calling a plumber.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, slavina curi!', turkish: 'Marko, batarya damlatıyor!', english: 'Marko, the faucet is dripping!' },
      { ...MARKO, serbian: 'I ventil je labav.', turkish: 'Vana da gevşek.', english: 'And the valve is loose.' },
      { ...ANA, serbian: 'Zovemo vodoinstalatera?', turkish: 'Tesisatçı çağıralım mı?', english: 'Shall we call a plumber?' },
      { ...MARKO, serbian: 'Da, zovem sada.', turkish: 'Evet, şimdi arıyorum.', english: 'Yes, I am calling him now.' },
    ],
  },
  // u74: Elektrik (home2: osigurač, žica, električar, montirati, električni, metalni, pokvaren, produžni kabl, nestalo je struje, kratak spoj)
  u74_l3: {
    introTr:
      '"Nestalo je struje" elektrik kesildi demektir; struja burada genitivdedir (struje), "nema struje" gibi. Pokvaren (bozuk) isme uyar: pokvaren lift, pokvarena bušilica. Električni ve metalni hep belirli -i biçimiyle söylenir: električni šporet, metalna kutija.',
    introEn:
      '"Nestalo je struje" means the power went out; struja is in the genitive here (struje), as in "nema struje". Pokvaren (broken) agrees with the noun: pokvaren lift, pokvarena bušilica. Električni and metalni are always used in the definite -i form: električni šporet, metalna kutija.',
    examples: [
      { serbian: 'Nestalo je struje.', turkish: 'Elektrik kesildi.', english: 'The power went out.' },
      { serbian: 'Lift je pokvaren.', turkish: 'Asansör bozuk.', english: 'The lift is out of order.' },
      { serbian: 'Imamo električni šporet.', turkish: 'Elektrikli ocağımız var.', english: 'We have an electric cooker.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, nestalo je struje!', turkish: 'Ana, elektrik kesildi!', english: 'Ana, the power went out!' },
      { ...ANA, serbian: 'Možda je osigurač.', turkish: 'Belki sigortadır.', english: 'Maybe it is the fuse.' },
      { ...MARKO, serbian: 'Ne, osigurač je dobar.', turkish: 'Hayır, sigorta sağlam.', english: 'No, the fuse is fine.' },
      { ...ANA, serbian: 'Onda zovemo električara.', turkish: 'O zaman elektrikçi çağırıyoruz.', english: 'Then we are calling an electrician.' },
    ],
  },
  // u74: Duvarlar (home2: valjak, kreč, gips, silikon, pukotina, vlaga, moler, farba, zalepiti, brusni papir)
  u74_l4: {
    introTr:
      'Valjak kayan a alır: valjak, ama farbam valjkom (rulo ile boyuyorum). Farba duvar ve kapı boyasıdır, boja ise renk; vlaga (rutubet) -ga ile biter; lokativde g → z olur: u vlazi. Moler canlıdır: Zovemo molera.',
    introEn:
      'Valjak has a fleeting a: valjak, but farbam valjkom (I paint with a roller). Farba is paint for walls and doors, while boja is colour; vlaga (damp) ends in -ga; in the locative g → z: u vlazi. Moler is animate: Zovemo molera.',
    examples: [
      { serbian: 'Farbam zid valjkom.', turkish: 'Duvarı rulo ile boyuyorum.', english: 'I am painting the wall with a roller.' },
      { serbian: 'Na zidu je pukotina.', turkish: 'Duvarda bir çatlak var.', english: 'There is a crack in the wall.' },
      { serbian: 'U podrumu je vlaga.', turkish: 'Bodrumda rutubet var.', english: 'There is damp in the basement.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Marko, na zidu je pukotina.', turkish: 'Marko, duvarda bir çatlak var.', english: 'Marko, there is a crack in the wall.' },
      { ...MARKO, serbian: 'Imamo gips.', turkish: 'Alçımız var.', english: 'We have plaster.' },
      { ...ANA, serbian: 'A farba? Zovemo molera?', turkish: 'Ya boya? Badanacı çağıralım mı?', english: 'And the paint? Shall we call a painter?' },
      { ...MARKO, serbian: 'Ne, ja farbam valjkom!', turkish: 'Hayır, ben rulo ile boyuyorum!', english: 'No, I am painting with a roller!' },
    ],
  },
  // u74: Tadilat (home2: stolar, keramičar, cigla, malter, izolacija, rastaviti, sastaviti, renovirati, kao nov, pod garancijom)
  u74_l5: {
    introTr:
      'Renovirati -irati fiilidir: renoviram, renoviraju. Sastaviti (birleştirmek) ve rastaviti (parçalarına ayırmak) bitmiş eylemdir; şimdiki zamanda çoğunlukla "da" ile gelir: moramo da rastavimo, hoćeš da sastavimo. Stolar ve keramičar canlıdır (Zovemo stolara); pod garancijom "garanti kapsamında" demektir (instrumental).',
    introEn:
      'Renovirati is an -irati verb: renoviram, renoviraju. Sastaviti (to assemble) and rastaviti (to take apart) are perfective; in the present they usually come after "da": moramo da rastavimo, hoćeš da sastavimo. Stolar and keramičar are animate (Zovemo stolara); pod garancijom means "under warranty" (instrumental).',
    examples: [
      { serbian: 'Renoviramo kuhinju.', turkish: 'Mutfakta tadilat yapıyoruz.', english: 'We are renovating the kitchen.' },
      { serbian: 'Kuća je od cigle.', turkish: 'Ev tuğladan.', english: 'The house is made of brick.' },
      { serbian: 'Zovemo keramičara.', turkish: 'Fayansçı çağırıyoruz.', english: 'We are calling a tiler.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, renovirali smo kuhinju!', turkish: 'Ana, mutfakta tadilat yaptık!', english: 'Ana, we have renovated the kitchen!' },
      { ...ANA, serbian: 'Lepo! Ko je radio?', turkish: 'Ne güzel! Kim yaptı?', english: 'Lovely! Who did the work?' },
      { ...MARKO, serbian: 'Stolar i keramičar.', turkish: 'Marangoz ve fayansçı.', english: 'A carpenter and a tiler.' },
      { ...ANA, serbian: 'Kuhinja je kao nova!', turkish: 'Mutfak yepyeni gibi!', english: 'The kitchen is as good as new!' },
    ],
  },
  // u75: Ana yemekler (food3: proja, prebranac, podvarak, teletina, kačamak, lepinja, ražnjić, puniti, karađorđeva šnicla, punjene paprike)
  u75_l1: {
    introTr:
      'Prebranac ve podvarak kayan a alır: od prebranca, sa podvarkom; ražnjić ć ile bittiği için instrumentalde -em alır (ražnjićem). Puniti neyi neyle doldurduğunu akuzatif + instrumental ile söyler: puni paprike mesom. Punjene paprike ve Karađorđeva šnicla öbektir, kafanada menüden sipariş edilir.',
    introEn:
      'Prebranac and podvarak have a fleeting a: od prebranca, sa podvarkom; ražnjić ends in ć, so its instrumental is -em (ražnjićem). Puniti says what is stuffed with what using accusative + instrumental: puni paprike mesom. Punjene paprike and Karađorđeva šnicla are set phrases you order from a tavern menu.',
    examples: [
      { serbian: 'Petkom jedemo prebranac.', turkish: 'Cuma günleri fırında kuru fasulye yiyoruz.', english: 'On Fridays we eat baked beans.' },
      { serbian: 'Majka puni paprike mesom.', turkish: 'Annem biberleri etle dolduruyor.', english: 'My mother is stuffing the peppers with meat.' },
      { serbian: 'Jedem ražnjić i lepinju.', turkish: 'Şiş kebap ve pide ekmeği yiyorum.', english: 'I am eating a skewer and flatbread.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Izvolite, šta želite?', turkish: 'Buyurun, ne istersiniz?', english: 'Here you are, what would you like?' },
      { ...ANA, serbian: 'Imate li punjene paprike?', turkish: 'Biber dolmanız var mı?', english: 'Do you have stuffed peppers?' },
      { ...MARKO, serbian: 'Ne. Imamo prebranac i proju.', turkish: 'Hayır. Fırında fasulye ve mısır ekmeği var.', english: 'No. We have baked beans and cornbread.' },
      { ...ANA, serbian: 'Onda prebranac i lepinju, molim.', turkish: 'O zaman fırında fasulye ve pide ekmeği, lütfen.', english: 'Then baked beans and flatbread, please.' },
    ],
  },
  // u75: Mezeler (food3: urnebes, turšija, slanina, kulen, pršuta, dimljen, mastan, začinjen, srpska salata, kiseli kupus)
  u75_l2: {
    introTr:
      'Mastan düzensizdir: kayan a düşünce t de düşer (masna slanina, masno meso). Dimljen ve začinjen -en ile biter, a düşmez: dimljena riba, začinjena kobasica. Kiseli kupus lahana turşusudur; turšija ise kışlık sebze turşusu.',
    introEn:
      'Mastan is irregular: when the fleeting a drops, the t goes too (masna slanina, masno meso). Dimljen and začinjen end in -en and keep their e: dimljena riba, začinjena kobasica. Kiseli kupus is sauerkraut; turšija is pickled vegetables for the winter.',
    examples: [
      { serbian: 'Slanina je dimljena.', turkish: 'Pastırma tütsülenmiş.', english: 'The bacon is smoked.' },
      { serbian: 'Ovo meso je masno.', turkish: 'Bu et yağlı.', english: 'This meat is fatty.' },
      { serbian: 'Kulen je začinjen.', turkish: 'Kulen baharatlı.', english: 'Kulen is seasoned.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Šta je ovo crveno?', turkish: 'Bu kırmızı şey ne?', english: 'What is this red thing?' },
      { ...MARKO, serbian: 'Ovo je urnebes. Ljut je!', turkish: 'O urnebes. Acıdır!', english: 'That is urnebes. It\'s hot!' },
      { ...ANA, serbian: 'A ovo? Kulen?', turkish: 'Ya bu? Kulen mi?', english: 'And this? Kulen?' },
      { ...MARKO, serbian: 'Da, kulen i pršuta. Izvolite!', turkish: 'Evet, kulen ve kurutulmuş jambon. Buyurun!', english: 'Yes, kulen and prosciutto. Help yourself!' },
    ],
  },
  // u75: Tatlılar ve içkiler (food3: krofna, tulumba, baklava, vanilica, krempita, pekmez, kompot, šljivovica, zasladiti, kuvano vino)
  u75_l3: {
    introTr:
      'Pekmez Türkçedeki pekmez değildir: Sırpçada erikten yapılan koyu bir ezmedir. Vanilica ve tulumba çoğunlukla çoğul söylenir: vanilice, tulumbe. Zasladiti neyle tatlandırdığını instrumentalle söyler: zasladim kafu medom.',
    introEn:
      'Pekmez is not Turkish grape molasses: in Serbian it is a thick plum butter. Vanilica and tulumba are mostly used in the plural: vanilice, tulumbe. Zasladiti says what you sweeten with in the instrumental: zasladim kafu medom.',
    examples: [
      { serbian: 'Baka peče vanilice.', turkish: 'Büyükannem vanilyalı kurabiye pişiriyor.', english: 'Grandma is baking vanilla cookies.' },
      { serbian: 'Hleb sa pekmezom je dobar.', turkish: 'Erik ezmeli ekmek güzel.', english: 'Bread with plum butter is good.' },
      { serbian: 'Zimi pijemo kuvano vino.', turkish: 'Kışın sıcak şarap içiyoruz.', english: 'In winter we drink mulled wine.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, hoćeš krofnu ili baklavu?', turkish: 'Ana, berliner mi istersin baklava mı?', english: 'Ana, would you like a doughnut or baklava?' },
      { ...ANA, serbian: 'Baklavu, hvala. Volim slatko.', turkish: 'Baklava, teşekkürler. Tatlıyı severim.', english: 'Baklava, thanks. I like sweet things.' },
      { ...MARKO, serbian: 'A šta piješ? Kompot?', turkish: 'Ne içiyorsun? Komposto mu?', english: 'And what are you drinking? Compote?' },
      { ...ANA, serbian: 'Ne, kuvano vino. Hladno je!', turkish: 'Hayır, sıcak şarap. Hava soğuk!', english: 'No, mulled wine. It\'s cold!' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l1: {
    introTr:
      'Bu dört sıfatın "daha" biçimi başka kökten gelir: dobar → bolji, veliki → veći, mali → manji, loš → gori. "En" için başına naj- eklenir ve bitişik yazılır: najbolji, najveći. Hepsi isme uyar: bolji hotel, bolja kafa, bolje vino.',
    introEn:
      'These four adjectives take their comparative from another root: dobar → bolji, veliki → veći, mali → manji, loš → gori. For "most" add naj- in front, as one word: najbolji, najveći. They all agree with the noun: bolji hotel, bolja kafa, bolje vino.',
    examples: [
      { serbian: 'Kuća je veća od stana.', turkish: 'Ev daireden daha büyük.', english: 'The house is bigger than the flat.' },
      { serbian: 'Beograd je najveći grad.', turkish: 'Belgrad en büyük şehir.', english: 'Belgrade is the biggest city.' },
      { serbian: 'Čaj je bolji od kafe.', turkish: 'Çay kahveden daha iyi.', english: 'Tea is better than coffee.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, ti si najbolja prijateljica!', turkish: 'Ana, sen en iyi arkadaşsın!', english: 'Ana, you are the best friend!' },
      { ...ANA, serbian: 'Hvala! Da li je stan veći?', turkish: 'Teşekkürler! Daire daha mı büyük?', english: 'Thanks! Is the flat bigger?' },
      { ...MARKO, serbian: 'Da. Veći je i bolji.', turkish: 'Evet. Daha büyük ve daha iyi.', english: 'Yes. It is bigger and better.' },
      { ...ANA, serbian: 'A ja imam najmanji stan u gradu!', turkish: 'Benim ise şehrin en küçük dairesi var!', english: 'And I have the smallest flat in the city!' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l2: {
    introTr:
      'Ölçü sıfatları kısa -ji ekini alır ve son hece düşer: visok → viši, kratak → kraći, širok → širi. Karşılaştırdığın şeyi od + genitif ile söylersin: viši od brata.',
    introEn:
      'Measurement adjectives take the short -ji and lose their last syllable: visok → viši, kratak → kraći, širok → širi. What you compare with comes after od + genitive: viši od brata.',
    examples: [
      { serbian: 'Marko je viši od brata.', turkish: 'Marko kardeşinden daha uzun boylu.', english: 'Marko is taller than his brother.' },
      { serbian: 'Ulica je uža od bulevara.', turkish: 'Sokak bulvardan daha dar.', english: 'The street is narrower than the boulevard.' },
      { serbian: 'More je dublje od reke.', turkish: 'Deniz nehirden daha derin.', english: 'The sea is deeper than the river.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Tražim kaput. Imate li duži?', turkish: 'Palto arıyorum. Daha uzunu var mı?', english: 'I am looking for a coat. Do you have a longer one?' },
      { ...ANA, serbian: 'Ne. Imamo kraći.', turkish: 'Hayır. Daha kısası var.', english: 'No. We have a shorter one.' },
      { ...MARKO, serbian: 'A džemper? Imate li deblji?', turkish: 'Ya kazak? Daha kalını var mı?', english: 'And a sweater? Do you have a thicker one?' },
      { ...ANA, serbian: 'Da. Izvolite, deblji je i duži.', turkish: 'Evet. Buyurun, daha kalın ve daha uzun.', english: 'Yes. Here you are, it is thicker and longer.' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l3: {
    introTr:
      'Yalnızca üç sıfat -ši alır: lep → lepši, lak → lakši, mek → mekši. Ötekilerde son ünsüz yumuşar: jak → jači, tih → tiši, sladak → slađi, skup → skuplji.',
    introEn:
      'Only three adjectives take -ši: lep → lepši, lak → lakši, mek → mekši. In the others the last consonant softens: jak → jači, tih → tiši, sladak → slađi, skup → skuplji.',
    examples: [
      { serbian: 'Voz je brži od autobusa.', turkish: 'Tren otobüsten daha hızlı.', english: 'The train is faster than the bus.' },
      { serbian: 'Banana je slađa od jabuke.', turkish: 'Muz elmadan daha tatlı.', english: 'A banana is sweeter than an apple.' },
      { serbian: 'Riba je skuplja od mesa.', turkish: 'Balık etten daha pahalı.', english: 'Fish is more expensive than meat.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Autobus ili voz?', turkish: 'Otobüs mü, tren mi?', english: 'Bus or train?' },
      { ...ANA, serbian: 'Voz. Brži je i tiši.', turkish: 'Tren. Daha hızlı ve daha sessiz.', english: 'The train. It is faster and quieter.' },
      { ...MARKO, serbian: 'Da, ali je skuplji.', turkish: 'Evet ama daha pahalı.', english: 'Yes, but it is more expensive.' },
      { ...ANA, serbian: 'Ali put je lepši!', turkish: 'Ama yol daha güzel!', english: 'But the journey is more beautiful!' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l4: {
    introTr:
      'Uzun sıfatların hemen hepsi -iji alır; gövde dişil biçimden gelir: nova → noviji, hladna → hladniji, topla → topliji. Zaman ya da yer karşılaştırırken od yerine nego kullanılır: toplije nego juče.',
    introEn:
      'Almost all longer adjectives take -iji; the stem comes from the feminine: nova → noviji, hladna → hladniji, topla → topliji. When you compare times or places, use nego instead of od: toplije nego juče.',
    examples: [
      { serbian: 'Danas je toplije nego juče.', turkish: 'Bugün dünden daha sıcak.', english: 'It is warmer today than yesterday.' },
      { serbian: 'Knjiga je zanimljivija od filma.', turkish: 'Kitap filmden daha ilginç.', english: 'The book is more interesting than the film.' },
      { serbian: 'Autobus je jeftiniji od voza.', turkish: 'Otobüs trenden daha ucuz.', english: 'The bus is cheaper than the train.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Hotel ili stan?', turkish: 'Otel mi, daire mi?', english: 'Hotel or flat?' },
      { ...ANA, serbian: 'Stan. Jeftiniji je od hotela.', turkish: 'Daire. Otelden daha ucuz.', english: 'The flat. It is cheaper than the hotel.' },
      { ...MARKO, serbian: 'Ali hotel je čistiji i udobniji.', turkish: 'Ama otel daha temiz ve daha rahat.', english: 'But the hotel is cleaner and more comfortable.' },
      { ...ANA, serbian: 'Da, i hrana je ukusnija!', turkish: 'Evet, yemek de daha lezzetli!', english: 'Yes, and the food is tastier!' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l5: {
    introTr:
      'İnsanları karşılaştırırken de -iji kullanılır ve biçim kişinin cinsine uyar: Marko je vredniji, Ana je vrednija. "Çok daha" için mnogo eklenir: mnogo pametniji.',
    introEn:
      'You use -iji to compare people too, and the form agrees with the person: Marko je vredniji, Ana je vrednija. For "much more" add mnogo: mnogo pametniji.',
    examples: [
      { serbian: 'Ana je vrednija od brata.', turkish: 'Ana kardeşinden daha çalışkan.', english: 'Ana is more hardworking than her brother.' },
      { serbian: 'Čaj je zdraviji od kafe.', turkish: 'Çay kahveden daha sağlıklı.', english: 'Tea is healthier than coffee.' },
      { serbian: 'Marko je danas srećniji nego juče.', turkish: 'Marko bugün dünden daha mutlu.', english: 'Marko is happier today than yesterday.' },
    ],
    dialogue: [
      { ...ANA, serbian: 'Mačka je pametnija od psa.', turkish: 'Kedi köpekten daha akıllı.', english: 'A cat is smarter than a dog.' },
      { ...MARKO, serbian: 'Ne, pas je pametniji!', turkish: 'Hayır, köpek daha akıllı!', english: 'No, the dog is smarter!' },
      { ...ANA, serbian: 'Pas je ljubazniji, ali mačka je pametnija.', turkish: 'Köpek daha nazik ama kedi daha akıllı.', english: 'The dog is kinder, but the cat is smarter.' },
      { ...MARKO, serbian: 'A ja sam srećniji: imam psa i mačku!', turkish: 'Ben ise daha mutluyum: hem köpeğim hem kedim var!', english: 'And I am happier: I have a dog and a cat!' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l6: {
    introTr:
      'Blizak, redak ve gladak düzensizdir: a düşünce ünsüz sertleşir (bliska, retka, glatka). Karşılaştırmaları: dalek → dalji, blizak → bliži, redak → ređi, čest → češći, gust → gušći, drag → draži. Krupan ve sitan kurala uyar: krupniji, sitniji.',
    introEn:
      'Blizak, redak and gladak are irregular: when the a drops, the consonant hardens (bliska, retka, glatka). Their comparatives: dalek → dalji, blizak → bliži, redak → ređi, čest → češći, gust → gušći, drag → draži. Krupan and sitan follow the rule: krupniji, sitniji.',
    examples: [
      { serbian: 'Kamen je gladak.', turkish: 'Taş pürüzsüz.', english: 'The stone is smooth.' },
      { serbian: 'Magla je gusta.', turkish: 'Sis yoğun.', english: 'The fog is dense.' },
      { serbian: 'Profesor je strog.', turkish: 'Profesör katı.', english: 'The professor is strict.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Da li je profesor strog?', turkish: 'Profesör katı mı?', english: 'Is the professor strict?' },
      { ...ANA, serbian: 'Da, strog je, ali dobar.', turkish: 'Evet, katı ama iyi.', english: 'Yes, strict but good.' },
      { ...MARKO, serbian: 'Da li je ispit čest?', turkish: 'Sınav sık mı?', english: 'Is the exam frequent?' },
      { ...ANA, serbian: 'Ne, ispit je redak.', turkish: 'Hayır, sınav seyrek.', english: 'No, the exam is rare.' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l7: {
    introTr:
      '"En" demek için karşılaştırma biçiminin başına naj- gelir: lepši → najlepši, skuplji → najskuplji. Naj- hep bitişik yazılır, j ile başlayan sıfatta iki j olur: najjeftiniji. Hangi grubun içinde olduğunu u ya da na ile söylersin: najviši u razredu, najlepši na svetu.',
    introEn:
      'To say "the most", put naj- in front of the comparative: lepši → najlepši, skuplji → najskuplji. Naj- is always joined, so an adjective in j- gets two: najjeftiniji. You name the group with u or na: najviši u razredu, najlepši na svetu.',
    examples: [
      { serbian: 'Ana je najviša u razredu.', turkish: 'Ana sınıfın en uzun boylusu.', english: 'Ana is the tallest in the class.' },
      { serbian: 'Beograd je najlepši grad u Srbiji.', turkish: 'Belgrad Sırbistan\'ın en güzel şehri.', english: 'Belgrade is the most beautiful city in Serbia.' },
      { serbian: 'Voz je najbrži, a autobus je najjeftiniji.', turkish: 'Tren en hızlısı, otobüs ise en ucuzu.', english: 'The train is the fastest and the bus is the cheapest.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Tražim hotel. Da li je ovo najskuplji?', turkish: 'Otel arıyorum. Bu en pahalısı mı?', english: 'I am looking for a hotel. Is that the most expensive one?' },
      { ...ANA, serbian: 'Da, ali je najlepši u gradu.', turkish: 'Evet ama şehrin en güzeli.', english: 'Yes, but it is the most beautiful in the city.' },
      { ...MARKO, serbian: 'A najjeftiniji?', turkish: 'Ya en ucuzu?', english: 'And the cheapest?' },
      { ...ANA, serbian: 'Najjeftiniji je hotel kod reke.', turkish: 'En ucuzu nehrin yanındaki otel.', english: 'The cheapest is the hotel by the river.' },
    ],
  },
  // u76: karşılaştırma ve üstünlük (comparison)
  u76_l8: {
    introTr:
      'Bir işin nasıl yapıldığını söylerken karşılaştırmanın nötr biçimi kullanılır: brzo → brže, lepo → lepše, lako → lakše. Što + karşılaştırma "olabildiğince" demektir: što pre, što brže.',
    introEn:
      'To say how something is done, use the neuter form of the comparative: brzo → brže, lepo → lepše, lako → lakše. Što + comparative means "as … as possible": što pre, što brže.',
    examples: [
      { serbian: 'Ana peva lepše od brata.', turkish: 'Ana kardeşinden daha güzel şarkı söylüyor.', english: 'Ana sings more beautifully than her brother.' },
      { serbian: 'Danas radim najmanje.', turkish: 'En az bugün çalışıyorum.', english: 'I work the least today.' },
      { serbian: 'Voz ide brže od autobusa.', turkish: 'Tren otobüsten daha hızlı gidiyor.', english: 'The train goes faster than the bus.' },
    ],
    dialogue: [
      { ...MARKO, serbian: 'Ana, da li je posao sada lakši?', turkish: 'Ana, iş şimdi daha mı kolay?', english: 'Ana, is the job easier now?' },
      { ...ANA, serbian: 'Da, mnogo bolje je. Radim brže.', turkish: 'Evet, çok daha iyi. Daha hızlı çalışıyorum.', english: 'Yes, it is much better. I work faster.' },
      { ...MARKO, serbian: 'A ja učim sporije nego ti.', turkish: 'Ben ise senden daha yavaş öğreniyorum.', english: 'And I learn more slowly than you.' },
      { ...ANA, serbian: 'Ne, ti učiš lepše i lakše!', turkish: 'Hayır, sen daha güzel ve daha kolay öğreniyorsun!', english: 'No, you learn better and more easily!' },
    ],
  },
};

export function getLessonIntro(lessonId: string): LessonIntro | undefined {
  return LESSON_INTROS[lessonId];
}

export const LESSON_INTRO_IDS: readonly string[] = Object.keys(LESSON_INTROS);
