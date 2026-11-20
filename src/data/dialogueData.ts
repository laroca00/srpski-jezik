import type { Dialogue } from '@/types/reading';

/**
 * "Şehirde" ünitesinin durum diyalogları: kalıpları (Račun, molim vas; Boli me
 * glava) bağlam içinde gösterir. Her biri 8 replik; öğrenci `you` rolündedir.
 *
 * `replyDistractors` elle yazılır ve bilinçli olarak BAĞLAMDA YANLIŞ seçilir
 * (bkz. types/reading.ts): içeceği sorulana "Harika, çorbayı alıyorum" gibi
 * yakın ama cevap olmayan bir replik. Diyalog testleri her sorulan replikte
 * doğru cevabın tek olduğunu (şıkların birbirinden ve cevaptan farklı
 * olduğunu) sabitler; bağlamsal doğruluk ise elle gözden geçirilmiştir.
 */
export const DIALOGUES: Dialogue[] = [
  {
    id: 'd_restaurant',
    titleTr: 'Siparişi Ver',
    titleEn: 'Ordering a Meal',
    sceneTr: 'Bir restorana giriyorsun. Garson seni karşılıyor.',
    sceneEn: 'You walk into a restaurant. The waiter greets you.',
    otherTr: 'Garson',
    otherEn: 'Waiter',
    icon: 'restaurant-outline',
    lines: [
      {
        role: 'other',
        serbian: 'Dobro veče! Imate li rezervaciju?',
        turkish: 'İyi akşamlar! Rezervasyonunuz var mı?',
        english: 'Good evening! Do you have a reservation?',
      },
      {
        role: 'you',
        serbian: 'Da, imam rezervaciju za dvoje.',
        turkish: 'Evet, iki kişilik rezervasyonum var.',
        english: 'Yes, I have a reservation for two.',
        replyDistractors: ['Jednu čašu vode, molim.', 'Račun, molim vas.'],
      },
      {
        role: 'other',
        serbian: 'Izvolite, ovo je jelovnik. Šta želite da pijete?',
        turkish: 'Buyurun, menü bu. Ne içmek istersiniz?',
        english: 'Here you are, this is the menu. What would you like to drink?',
      },
      {
        role: 'you',
        serbian: 'Jednu čašu vode, molim.',
        turkish: 'Bir bardak su, lütfen.',
        english: 'A glass of water, please.',
        replyDistractors: ['Da, imam rezervaciju za dvoje.', 'Odlično, uzimam supu.'],
      },
      {
        role: 'other',
        serbian: 'A za glavno jelo?',
        turkish: 'Ana yemek olarak ne alırsınız?',
        english: 'And for the main course?',
      },
      {
        role: 'you',
        serbian: 'Ja sam vegetarijanac. Šta je vaša preporuka?',
        turkish: 'Ben vejetaryenim. Ne tavsiye edersiniz?',
        english: 'I’m a vegetarian. What do you recommend?',
        replyDistractors: ['Jednu čašu vode, molim.', 'Račun, molim vas.'],
      },
      {
        role: 'other',
        serbian: 'Supa od povrća je danas vrlo ukusna.',
        turkish: 'Sebze çorbası bugün çok lezzetli.',
        english: 'The vegetable soup is very tasty today.',
      },
      {
        role: 'you',
        serbian: 'Odlično, uzimam supu.',
        turkish: 'Harika, çorbayı alıyorum.',
        english: 'Great, I’ll have the soup.',
        replyDistractors: ['Račun, molim vas.', 'Da, imam rezervaciju za dvoje.'],
      },
    ],
  },
  {
    id: 'd_doctor',
    titleTr: 'Doktor Muayenesi',
    titleEn: 'Seeing the Doctor',
    sceneTr: 'Başın ağrıyor ve doktora gittin.',
    sceneEn: 'You have a headache, so you’ve gone to the doctor.',
    otherTr: 'Doktor',
    otherEn: 'Doctor',
    icon: 'medkit-outline',
    lines: [
      {
        role: 'other',
        serbian: 'Dobar dan. Šta vas boli?',
        turkish: 'İyi günler. Neyiniz ağrıyor?',
        english: 'Good afternoon. What’s hurting you?',
      },
      {
        role: 'you',
        serbian: 'Boli me glava od jutros.',
        turkish: 'Sabahtan beri başım ağrıyor.',
        english: 'I’ve had a headache since this morning.',
        replyDistractors: ['Blizu je, pored bolnice.', 'Hvala vam, doviđenja!'],
      },
      {
        role: 'other',
        serbian: 'Imate li temperaturu?',
        turkish: 'Ateşiniz var mı?',
        english: 'Do you have a fever?',
      },
      {
        role: 'you',
        serbian: 'Da, imam visoku temperaturu.',
        turkish: 'Evet, ateşim yüksek.',
        english: 'Yes, I have a high fever.',
        replyDistractors: ['Da, imam rezervaciju.', 'Ne, hvala, ne pijem kafu.'],
      },
      {
        role: 'other',
        serbian: 'Evo recepta. Pijte ovaj lek dva puta dnevno.',
        turkish: 'İşte reçeteniz. Bu ilacı günde iki kez alın.',
        english: 'Here’s your prescription. Take this medicine twice a day.',
      },
      {
        role: 'you',
        serbian: 'Gde je najbliža apoteka?',
        turkish: 'En yakın eczane nerede?',
        english: 'Where is the nearest pharmacy?',
        replyDistractors: ['Boli me glava od jutros.', 'Koliko košta ova jakna?'],
      },
      {
        role: 'other',
        serbian: 'Blizu je, pored bolnice.',
        turkish: 'Yakında, hastanenin yanında.',
        english: 'It’s close, next to the hospital.',
      },
      {
        role: 'you',
        serbian: 'Hvala vam, doviđenja!',
        turkish: 'Çok teşekkürler, hoşça kalın!',
        english: 'Thank you, goodbye!',
        replyDistractors: ['Da, imam visoku temperaturu.', 'Izvolite, ovo je jelovnik.'],
      },
    ],
  },
  {
    id: 'd_shopping',
    titleTr: 'Ceket Almak',
    titleEn: 'Buying a Jacket',
    sceneTr: 'Bir mağazada gözüne bir ceket kestirdin.',
    sceneEn: 'You’ve spotted a jacket you like in a shop.',
    otherTr: 'Satıcı',
    otherEn: 'Shop assistant',
    icon: 'bag-handle-outline',
    lines: [
      {
        role: 'other',
        serbian: 'Dobar dan! Izvolite?',
        turkish: 'İyi günler! Buyurun?',
        english: 'Good afternoon! Can I help you?',
      },
      {
        role: 'you',
        serbian: 'Koliko košta ova jakna?',
        turkish: 'Bu ceket kaç para?',
        english: 'How much is this jacket?',
        replyDistractors: ['Pet hiljada dinara.', 'Da, imam visoku temperaturu.'],
      },
      {
        role: 'other',
        serbian: 'Pet hiljada dinara. Danas je popust.',
        turkish: 'Beş bin dinar. Bugün indirim var.',
        english: 'Five thousand dinars. There’s a discount today.',
      },
      {
        role: 'you',
        serbian: 'Imate li ovo u većoj veličini?',
        turkish: 'Bunun daha büyük bedeni var mı?',
        english: 'Do you have this in a bigger size?',
        replyDistractors: ['Koliko košta ova jakna?', 'Laku noć!'],
      },
      {
        role: 'other',
        serbian: 'Imamo. Evo, probajte.',
        turkish: 'Var. Buyurun, deneyin.',
        english: 'We do. Here, try it on.',
      },
      {
        role: 'you',
        serbian: 'Odlično. Mogu li da platim karticom?',
        turkish: 'Harika. Kartla ödeyebilir miyim?',
        english: 'Great. Can I pay by card?',
        replyDistractors: ['Pet hiljada dinara.', 'Boli me zub.'],
      },
      {
        role: 'other',
        serbian: 'Naravno. Platite na kasi, molim.',
        turkish: 'Tabii. Kasada ödeyin, lütfen.',
        english: 'Of course. Please pay at the checkout.',
      },
      {
        role: 'you',
        serbian: 'Hvala, prijatno!',
        turkish: 'Teşekkürler, iyi günler!',
        english: 'Thanks, have a nice day!',
        // "Račun, molim vas" burada KULLANILMAZ: mağazada "fiş lütfen" anlamına da gelir, makul bir cevap olurdu.
        replyDistractors: ['Imate li ovo u većoj veličini?', 'Dobro jutro, kako si?'],
      },
    ],
  },
  {
    id: 'd_directions',
    titleTr: 'Otogarı Bulmak',
    titleEn: 'Finding the Bus Station',
    sceneTr: 'Şehirde yolunu kaybettin ve yoldan geçen birine soruyorsun.',
    sceneEn: 'You’re lost in town, so you ask a passer-by.',
    otherTr: 'Yoldan geçen',
    otherEn: 'Passer-by',
    icon: 'navigate-outline',
    lines: [
      {
        role: 'you',
        serbian: 'Izvinite, gde je autobuska stanica?',
        turkish: 'Affedersiniz, otogar nerede?',
        english: 'Excuse me, where is the bus station?',
      },
      {
        role: 'other',
        serbian: 'Idite pravo, pa skrenite levo kod banke.',
        turkish: 'Düz gidin, sonra bankanın oradan sola dönün.',
        english: 'Go straight, then turn left at the bank.',
      },
      {
        role: 'you',
        serbian: 'Da li je daleko?',
        turkish: 'Uzak mı?',
        english: 'Is it far?',
        replyDistractors: ['Jednu kartu, molim.', 'Ja sam vegetarijanac.'],
      },
      {
        role: 'other',
        serbian: 'Ne, pet minuta peške.',
        turkish: 'Hayır, yürüyerek beş dakika.',
        english: 'No, five minutes on foot.',
      },
      {
        role: 'you',
        serbian: 'Koji autobus ide do aerodroma?',
        turkish: 'Havalimanına hangi otobüs gidiyor?',
        english: 'Which bus goes to the airport?',
        replyDistractors: ['Skrenite desno na semaforu.', 'Račun, molim vas.'],
      },
      {
        role: 'other',
        serbian: 'Autobus broj sedam. Kartu kupite kod vozača.',
        turkish: 'Yedi numaralı otobüs. Bileti şoförden alın.',
        english: 'Bus number seven. Buy your ticket from the driver.',
      },
      {
        role: 'you',
        serbian: 'Hvala vam puno!',
        turkish: 'Çok teşekkür ederim!',
        english: 'Thank you very much!',
        replyDistractors: ['Da, imam visoku temperaturu.', 'Koliko košta ova jakna?'],
      },
      {
        role: 'other',
        serbian: 'Nema na čemu. Srećan put!',
        turkish: 'Rica ederim. İyi yolculuklar!',
        english: 'You’re welcome. Have a good trip!',
      },
    ],
  },
  {
    // 9. ünite: soru kelimeleri (šta, zašto, kada), bağlaçlar (ali, zato što), sıfatlar.
    id: 'd_cafe',
    titleTr: 'Kafede Buluşma',
    titleEn: 'Meeting at a Cafe',
    sceneTr: 'Bir arkadaşınla kafede buluşuyorsun.',
    sceneEn: 'You are meeting a friend at a cafe.',
    otherTr: 'Arkadaş',
    otherEn: 'Friend',
    icon: 'cafe-outline',
    lines: [
      {
        role: 'other',
        serbian: 'Ćao! Kako si? Izgledaš umorno.',
        turkish: 'Selam! Nasılsın? Yorgun görünüyorsun.',
        english: 'Hi! How are you? You look tired.',
      },
      {
        role: 'you',
        serbian: 'Umoran sam, ali sam srećan.',
        turkish: 'Yorgunum ama mutluyum.',
        english: 'I am tired, but I am happy.',
        replyDistractors: ['Kafu sa mlekom, molim.', 'U petak, posle posla.'],
      },
      {
        role: 'other',
        serbian: 'Šta želiš da piješ?',
        turkish: 'Ne içmek istersin?',
        english: 'What would you like to drink?',
      },
      {
        role: 'you',
        serbian: 'Kafu sa mlekom, molim.',
        turkish: 'Sütlü kahve, lütfen.',
        english: 'Coffee with milk, please.',
        replyDistractors: ['Umoran sam, ali sam srećan.', 'Zato što imam novi posao.'],
      },
      {
        role: 'other',
        serbian: 'Zašto si srećan?',
        turkish: 'Neden mutlusun?',
        english: 'Why are you happy?',
      },
      {
        role: 'you',
        serbian: 'Zato što imam novi posao.',
        turkish: 'Çünkü yeni bir işim var.',
        english: 'Because I have a new job.',
        replyDistractors: ['Kafu sa mlekom, molim.', 'U petak, posle posla.'],
      },
      {
        role: 'other',
        serbian: 'Odlično! Kada idemo u bioskop?',
        turkish: 'Harika! Sinemaya ne zaman gidiyoruz?',
        english: 'Great! When are we going to the cinema?',
      },
      {
        role: 'you',
        serbian: 'U petak, posle posla.',
        turkish: 'Cuma, işten sonra.',
        english: 'On Friday, after work.',
        replyDistractors: ['Zato što imam novi posao.', 'Umoran sam, ali sam srećan.'],
      },
    ],
  },
  {
    // 27. ünite: havalimanında; prtljag, let, kašnjenje, kapija, menjačnica (pored + genitiv).
    id: 'd_airport',
    titleTr: 'Havalimanında',
    titleEn: 'At the Airport',
    sceneTr: 'Havalimanında check-in bankosundasın. Görevli seninle konuşuyor.',
    sceneEn: 'You are at the check-in desk at the airport. The clerk speaks to you.',
    otherTr: 'Görevli',
    otherEn: 'Clerk',
    icon: 'airplane-outline',
    lines: [
      {
        role: 'other',
        serbian: 'Dobar dan! Vaš pasoš, molim.',
        turkish: 'İyi günler! Pasaportunuz, lütfen.',
        english: 'Good afternoon! Your passport, please.',
      },
      {
        role: 'you',
        serbian: 'Izvolite, ovo je moj pasoš.',
        turkish: 'Buyurun, pasaportum bu.',
        english: 'Here you are, this is my passport.',
        replyDistractors: ['Imam samo jednu torbu.', 'Hvala. Gde je kapija?'],
      },
      {
        role: 'other',
        serbian: 'Gde putujete danas?',
        turkish: 'Bugün nereye uçuyorsunuz?',
        english: 'Where are you travelling today?',
      },
      {
        role: 'you',
        serbian: 'Putujem u Istanbul.',
        turkish: 'İstanbul’a gidiyorum.',
        english: 'I’m travelling to Istanbul.',
        replyDistractors: ['Izvolite, ovo je moj pasoš.', 'Imam samo jednu torbu.'],
      },
      {
        role: 'other',
        serbian: 'Koliko komada prtljaga imate?',
        turkish: 'Kaç parça bagajınız var?',
        english: 'How many pieces of luggage do you have?',
      },
      {
        role: 'you',
        serbian: 'Imam samo jednu torbu.',
        turkish: 'Sadece bir çantam var.',
        english: 'I only have one bag.',
        replyDistractors: ['Putujem u Istanbul.', 'Izvolite, ovo je moj pasoš.'],
      },
      {
        role: 'other',
        serbian: 'U redu. Let ima kašnjenje od pola sata.',
        turkish: 'Tamam. Uçuşta yarım saatlik gecikme var.',
        english: 'All right. The flight is delayed by half an hour.',
      },
      {
        role: 'you',
        serbian: 'Hvala. Gde je kapija?',
        turkish: 'Teşekkürler. Kapı nerede?',
        english: 'Thank you. Where is the gate?',
        replyDistractors: ['Putujem u Istanbul.', 'Imam samo jednu torbu.'],
      },
      {
        role: 'other',
        serbian: 'Kapija pet, pored menjačnice.',
        turkish: 'Beş numaralı kapı, döviz bürosunun yanında.',
        english: 'Gate five, next to the exchange office.',
      },
    ],
  },
];

const DIALOGUE_BY_ID = new Map(DIALOGUES.map((dialogue) => [dialogue.id, dialogue]));

export function getDialogueById(id: string): Dialogue | undefined {
  return DIALOGUE_BY_ID.get(id);
}
