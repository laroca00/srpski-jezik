import type { Lesson, Unit } from '@/types/lesson';
import { getDialogueById } from './dialogueData';
import { getStoryById } from './storyData';

/**
 * A1 müfredatı: 10 ünite, kelime listesinin tamamını (300), altı dilbilgisi
 * modülünü (Kiril / fiil çekimi / isim cinsiyeti / akuzatif / geçmiş zaman /
 * sıfat uyumu)
 * ve okuma içeriğini (2-6, 8 ve 10. ünitelerde birer hikâye, 7. ünitede dört
 * durum diyaloğu, 9. ünitede kafe diyaloğu) sıraya dizer.
 *
 * Kelime id'leri tek tek yazılmaz, `range()` ile üretilir — yüzlerce id'yi elle
 * yazmak tipo riski taşır ve kelime listesi büyüdüğünde bakımı zorlaşır.
 * İçerik ile kod ayrımı korunuyor: burada yalnızca hangi kelimenin hangi
 * derste olduğu var, kelimelerin kendisi vocabularyData.json'da.
 */
function range(prefix: string, from: number, to: number): string[] {
  const ids: string[] = [];
  for (let i = from; i <= to; i++) {
    ids.push(`${prefix}_${String(i).padStart(3, '0')}`);
  }
  return ids;
}

type LessonSpec = Omit<Lesson, 'unitId' | 'order'>;

/**
 * Okuma dersleri başlığını içerikten alır: başlık hem ders listesinde hem
 * okuma ekranında görünüyor, iki yerde yazılırsa birbirinden kayar.
 */
function storyLesson(id: string, storyId: string, wordIds: string[]): LessonSpec {
  const story = getStoryById(storyId);
  if (!story) throw new Error(`Hikâye bulunamadı: ${storyId}`);
  return {
    id,
    titleTr: story.titleTr,
    titleEn: story.titleEn,
    descriptionTr: 'Kısa bir hikâye: oku, dinle, sonra anlama sorularını cevapla.',
    descriptionEn: 'A short story: read it, listen, then answer the questions.',
    kind: 'story',
    wordIds,
    storyId,
  };
}

function dialogueLesson(id: string, dialogueId: string, wordIds: string[]): LessonSpec {
  const dialogue = getDialogueById(dialogueId);
  if (!dialogue) throw new Error(`Diyalog bulunamadı: ${dialogueId}`);
  return {
    id,
    titleTr: dialogue.titleTr,
    titleEn: dialogue.titleEn,
    descriptionTr: dialogue.sceneTr,
    descriptionEn: dialogue.sceneEn,
    kind: 'dialogue',
    wordIds,
    dialogueId,
  };
}

interface UnitSpec {
  id: string;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  icon: string;
  color: string;
  lessons: LessonSpec[];
}

const UNIT_SPECS: UnitSpec[] = [
  {
    id: 'u1',
    titleTr: 'İlk Adımlar',
    titleEn: 'First Steps',
    subtitleTr: 'Alfabe ve selamlaşma',
    subtitleEn: 'Alphabet and greetings',
    icon: 'footsteps-outline',
    color: '#1C4B3A',
    lessons: [
      {
        id: 'u1_l1',
        titleTr: 'Kiril Alfabesi',
        titleEn: 'Cyrillic Alphabet',
        descriptionTr: 'Sırpçanın ikinci yazımını tanı — 30 harf, üç zorluk grubu.',
        descriptionEn: 'Meet Serbian’s second script — 30 letters in three difficulty groups.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Alphabet',
      },
      {
        id: 'u1_l2',
        titleTr: 'Merhaba ve Hoşça Kal',
        titleEn: 'Hello and Goodbye',
        descriptionTr: 'Günün her saatinde kullanılan temel selamlaşmalar.',
        descriptionEn: 'The basic greetings for every time of day.',
        kind: 'vocabulary',
        wordIds: range('greetings', 1, 8),
      },
      {
        id: 'u1_l3',
        titleTr: 'Nezaket Sözleri',
        titleEn: 'Polite Words',
        descriptionTr: 'Teşekkür, özür ve evet/hayır.',
        descriptionEn: 'Thank you, sorry, and yes/no.',
        kind: 'vocabulary',
        wordIds: range('greetings', 9, 14),
      },
      {
        id: 'u1_l4',
        titleTr: 'Ünite 1 Tekrarı',
        titleEn: 'Unit 1 Review',
        descriptionTr: 'Öğrendiklerini karışık sorularla pekiştir.',
        descriptionEn: 'Lock in what you learned with mixed questions.',
        kind: 'review',
        wordIds: range('greetings', 1, 14),
      },
    ],
  },
  {
    id: 'u2',
    titleTr: 'Kendini Tanıt',
    titleEn: 'Introduce Yourself',
    subtitleTr: 'Tanışma ve ilk fiiller',
    subtitleEn: 'Meeting people and first verbs',
    icon: 'person-outline',
    color: '#8C4A2F',
    lessons: [
      {
        id: 'u2_l1',
        titleTr: 'Tanışma Kalıpları',
        titleEn: 'Getting to Know Someone',
        descriptionTr: 'Adın ne, nerelisin, nasılsın.',
        descriptionEn: 'What’s your name, where are you from, how are you.',
        kind: 'vocabulary',
        wordIds: range('greetings', 15, 20),
      },
      {
        id: 'u2_l2',
        titleTr: 'Fiil Çekimi',
        titleEn: 'Verb Conjugation',
        descriptionTr: 'Şimdiki zaman: -am / -im / -em sınıfları ve düzensizler.',
        descriptionEn: 'Present tense: the -am / -im / -em classes and the irregulars.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Conjugation',
      },
      {
        id: 'u2_l3',
        titleTr: 'En Temel Fiiller',
        titleEn: 'The Most Basic Verbs',
        descriptionTr: 'Olmak, sahip olmak, gitmek, yemek, içmek...',
        descriptionEn: 'To be, to have, to go, to eat, to drink...',
        kind: 'vocabulary',
        wordIds: range('verbs', 1, 8),
      },
      storyLesson('u2_story', 's_ana', ['greetings_001', 'greetings_016', 'greetings_008', 'verbs_002', 'verbs_005', 'verbs_007', 'verbs_008']),
      {
        id: 'u2_l4',
        titleTr: 'Ünite 2 Tekrarı',
        titleEn: 'Unit 2 Review',
        descriptionTr: 'Tanışma kalıpları ve ilk fiiller.',
        descriptionEn: 'Introductions and your first verbs.',
        kind: 'review',
        wordIds: [...range('greetings', 15, 20), ...range('verbs', 1, 8)],
      },
    ],
  },
  {
    id: 'u3',
    titleTr: 'Sayılar ve Zaman',
    titleEn: 'Numbers and Time',
    subtitleTr: 'Saymak, saat ve takvim',
    subtitleEn: 'Counting, the clock and the calendar',
    icon: 'calculator-outline',
    color: '#3E5C76',
    lessons: [
      {
        id: 'u3_l1',
        titleTr: 'Sıfırdan Ona',
        titleEn: 'Zero to Ten',
        descriptionTr: 'Temel sayılar.',
        descriptionEn: 'The basic numbers.',
        kind: 'vocabulary',
        wordIds: range('numbers', 1, 11),
      },
      {
        id: 'u3_l2',
        titleTr: 'Büyük Sayılar ve Süre',
        titleEn: 'Big Numbers and Duration',
        descriptionTr: 'Yirmi, yüz, bin ve zaman birimleri.',
        descriptionEn: 'Twenty, a hundred, a thousand and units of time.',
        kind: 'vocabulary',
        wordIds: range('numbers', 12, 20),
      },
      {
        id: 'u3_l3',
        titleTr: 'Günün Bölümleri',
        titleEn: 'Parts of the Day',
        descriptionTr: 'Bugün, yarın, sabahleyin, gece yarısı...',
        descriptionEn: 'Today, tomorrow, in the morning, midnight...',
        kind: 'vocabulary',
        wordIds: range('numbers', 21, 30),
      },
      storyLesson('u3_story', 's_marko_day', ['numbers_007', 'numbers_009', 'numbers_015', 'numbers_021', 'numbers_022', 'numbers_025', 'numbers_026', 'numbers_027']),
      {
        id: 'u3_l4',
        titleTr: 'Ünite 3 Tekrarı',
        titleEn: 'Unit 3 Review',
        descriptionTr: 'Sayılar ve zaman ifadeleri.',
        descriptionEn: 'Numbers and time expressions.',
        kind: 'review',
        wordIds: range('numbers', 1, 30),
      },
    ],
  },
  {
    id: 'u4',
    titleTr: 'Yiyecek ve İçecek',
    titleEn: 'Food and Drink',
    subtitleTr: 'Mutfak, market ve isim cinsiyeti',
    subtitleEn: 'Kitchen, market and noun gender',
    icon: 'restaurant-outline',
    color: '#7D2E3F',
    lessons: [
      {
        id: 'u4_l1',
        titleTr: 'İsim Cinsiyeti',
        titleEn: 'Noun Gender',
        descriptionTr: 'Son harften cinsiyeti çözmeyi öğren — ve 6 tuzak kelimeyi.',
        descriptionEn: 'Learn to read gender from the last letter — and the 6 trap words.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Gender',
      },
      {
        id: 'u4_l2',
        titleTr: 'Temel Yiyecekler',
        titleEn: 'Basic Food',
        descriptionTr: 'Ekmek, su, kahve, süt...',
        descriptionEn: 'Bread, water, coffee, milk...',
        kind: 'vocabulary',
        wordIds: range('food', 1, 9),
      },
      {
        id: 'u4_l3',
        titleTr: 'Sebze ve Protein',
        titleEn: 'Vegetables and Protein',
        descriptionTr: 'Balık, patates, domates, peynir...',
        descriptionEn: 'Fish, potatoes, tomatoes, cheese...',
        kind: 'vocabulary',
        wordIds: range('food', 10, 18),
      },
      {
        id: 'u4_l4',
        titleTr: 'Meyve ve Tatlı',
        titleEn: 'Fruit and Sweets',
        descriptionTr: 'Elma, muz, şeker, pasta...',
        descriptionEn: 'Apple, banana, sugar, cake...',
        kind: 'vocabulary',
        wordIds: range('food', 19, 25),
      },
      storyLesson('u4_story', 's_grandma', ['food_001', 'food_003', 'food_004', 'food_015', 'food_016', 'food_017', 'food_019', 'food_020', 'food_022']),
      {
        id: 'u4_l5',
        titleTr: 'Ünite 4 Tekrarı',
        titleEn: 'Unit 4 Review',
        descriptionTr: 'Yiyecek-içecek kelimeleri.',
        descriptionEn: 'Food and drink words.',
        kind: 'review',
        wordIds: range('food', 1, 25),
      },
    ],
  },
  {
    id: 'u5',
    titleTr: 'Günlük Eşyalar',
    titleEn: 'Everyday Objects',
    subtitleTr: 'Ev, okul ve mutfak eşyaları',
    subtitleEn: 'Things at home, school and in the kitchen',
    icon: 'cube-outline',
    color: '#8A6D25',
    lessons: [
      {
        id: 'u5_l1',
        titleTr: 'Evdeki Eşyalar',
        titleEn: 'Things at Home',
        descriptionTr: 'Ev, daire, kapı, pencere, yatak...',
        descriptionEn: 'House, flat, door, window, bed...',
        kind: 'vocabulary',
        wordIds: range('objects', 1, 10),
      },
      {
        id: 'u5_l2',
        titleTr: 'Kişisel Eşyalar',
        titleEn: 'Personal Items',
        descriptionTr: 'Çanta, para, anahtar, kalem, defter...',
        descriptionEn: 'Bag, money, key, pen, notebook...',
        kind: 'vocabulary',
        wordIds: range('objects', 11, 20),
      },
      {
        id: 'u5_l3',
        titleTr: 'Mutfak ve Diğerleri',
        titleEn: 'Kitchen and More',
        descriptionTr: 'Fincan, tabak, kaşık, çatal, bıçak...',
        descriptionEn: 'Cup, plate, spoon, fork, knife...',
        kind: 'vocabulary',
        wordIds: range('objects', 21, 30),
      },
      {
        // id sıradan bağımsız: dersler u5_l3'ten sonra eklendi, var olan
        // u5_l4 (tekrar) kimliği değişirse onun tamamlanma kaydı kaybolurdu.
        id: 'u5_acc',
        titleTr: 'Akuzatif: Neyi?',
        titleEn: 'Accusative: What?',
        descriptionTr: '"Pijem kafu" — nesne olan isim nasıl değişir? Tek kural, birkaç tuzak.',
        descriptionEn: '"Pijem kafu" — how does a noun change when it’s the object? One rule, a few traps.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Accusative',
      },
      storyLesson('u5_story', 's_key', ['objects_004', 'objects_006', 'objects_012', 'objects_014', 'objects_020', 'food_005']),
      {
        id: 'u5_l4',
        titleTr: 'Ünite 5 Tekrarı',
        titleEn: 'Unit 5 Review',
        descriptionTr: 'Günlük eşya kelimeleri.',
        descriptionEn: 'Everyday object words.',
        kind: 'review',
        wordIds: range('objects', 1, 30),
      },
    ],
  },
  {
    id: 'u6',
    titleTr: 'Fiillerle Cümle',
    titleEn: 'Sentences with Verbs',
    subtitleTr: 'Kalan fiiller ve genel tekrar',
    subtitleEn: 'The remaining verbs and a full review',
    icon: 'chatbubbles-outline',
    color: '#4A3B6B',
    lessons: [
      {
        id: 'u6_l1',
        titleTr: 'Günlük Eylemler',
        titleEn: 'Daily Actions',
        descriptionTr: 'Sevmek, bilmek, anlamak, konuşmak, öğrenmek...',
        descriptionEn: 'To love, to know, to understand, to speak, to learn...',
        kind: 'vocabulary',
        wordIds: range('verbs', 9, 17),
      },
      {
        id: 'u6_l2',
        titleTr: 'Daha Fazla Eylem',
        titleEn: 'More Actions',
        descriptionTr: 'İzlemek, satın almak, oynamak, istemek, yapabilmek...',
        descriptionEn: 'To watch, to buy, to play, to want, to be able to...',
        kind: 'vocabulary',
        wordIds: range('verbs', 18, 25),
      },
      {
        id: 'u6_l3',
        titleTr: 'Geçmiş Zaman',
        titleEn: 'Past Tense',
        descriptionTr: 'Dün ne yaptığını anlat — ortaç özneye uyar, cinsiyet burada devreye girer.',
        descriptionEn: 'Say what you did yesterday — the participle agrees with the subject, so gender comes into play.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'PastTense',
      },
      storyLesson('u6_story', 's_yesterday', ['numbers_023', 'numbers_010', 'verbs_003', 'verbs_005', 'verbs_006', 'verbs_014', 'verbs_018']),
      {
        id: 'u6_l4',
        titleTr: 'Genel Tekrar',
        titleEn: 'Full Review',
        descriptionTr: 'Tüm fiiller üzerinden karışık sorular.',
        descriptionEn: 'Mixed questions across all the verbs.',
        kind: 'review',
        wordIds: range('verbs', 1, 25),
      },
    ],
  },
  {
    // Durum üniteleri: kelime + kalıp ("Račun, molim vas", "Boli me glava").
    // Dilbilgisi aşaması cinsiyet (isimleri nounData'da; kalıp/sıfat/zarflar hariç).
    id: 'u7',
    titleTr: 'Şehirde',
    titleEn: 'Around Town',
    subtitleTr: 'Restoran, doktor, alışveriş ve yol',
    subtitleEn: 'Restaurant, doctor, shopping and directions',
    icon: 'business-outline',
    color: '#2F5D62',
    lessons: [
      {
        id: 'u7_l1',
        titleTr: 'Restoranda',
        titleEn: 'At the Restaurant',
        descriptionTr: 'Menü iste, sipariş ver, hesabı öde.',
        descriptionEn: 'Ask for the menu, order, pay the bill.',
        kind: 'vocabulary',
        wordIds: range('restaurant', 1, 12),
      },
      dialogueLesson('u7_d1', 'd_restaurant', ['restaurant_002', 'restaurant_003', 'restaurant_006', 'restaurant_008', 'restaurant_010', 'restaurant_011', 'food_023']),
      {
        id: 'u7_l2',
        titleTr: 'Doktorda',
        titleEn: 'At the Doctor',
        descriptionTr: 'Nerenin ağrıdığını anlat, eczaneyi bul.',
        descriptionEn: 'Say what hurts, find a pharmacy.',
        kind: 'vocabulary',
        wordIds: range('health', 1, 12),
      },
      dialogueLesson('u7_d2', 'd_doctor', ['health_002', 'health_003', 'health_004', 'health_006', 'health_007', 'health_010']),
      {
        id: 'u7_l3',
        titleTr: 'Alışverişte',
        titleEn: 'Shopping',
        descriptionTr: 'Fiyat sor, indirimi yakala, kartla ya da nakit öde.',
        descriptionEn: 'Ask the price, spot a discount, pay by card or cash.',
        kind: 'vocabulary',
        wordIds: range('shopping', 1, 12),
      },
      dialogueLesson('u7_d3', 'd_shopping', ['shopping_004', 'shopping_007', 'shopping_008', 'shopping_011', 'shopping_012']),
      {
        id: 'u7_l4',
        titleTr: 'Yol Sormak',
        titleEn: 'Asking the Way',
        descriptionTr: 'Otobüs, tren, bilet ve sağa-sola dönmek.',
        descriptionEn: 'Bus, train, tickets, and turning left or right.',
        kind: 'vocabulary',
        wordIds: range('travel', 1, 12),
      },
      dialogueLesson('u7_d4', 'd_directions', ['greetings_011', 'travel_001', 'travel_003', 'travel_004', 'travel_005', 'travel_006', 'travel_008']),
      {
        id: 'u7_l5',
        titleTr: 'Ünite 7 Tekrarı',
        titleEn: 'Unit 7 Review',
        descriptionTr: 'Dört durumun kelimeleri karışık sorularla.',
        descriptionEn: 'Words from all four situations, mixed together.',
        kind: 'review',
        wordIds: [
          ...range('restaurant', 1, 12),
          ...range('health', 1, 12),
          ...range('shopping', 1, 12),
          ...range('travel', 1, 12),
        ],
      },
    ],
  },
  {
    // 8-10: A1 listesini 300 kelimeye tamamlayan üniteler. Bütün dilbilgisi
    // modüllerinden sonra geldikleri için ders akışında dilbilgisi aşaması var
    // (fiil → çekim, isim → cinsiyet). Sona eklendiler: mevcut ilerleme kilitlenmez.
    id: 'u8',
    titleTr: 'Aile ve Günlük Hayat',
    titleEn: 'Family and Everyday Life',
    subtitleTr: 'Aile, vücut, kıyafet, günler ve mevsimler',
    subtitleEn: 'Family, body, clothes, days and seasons',
    icon: 'people-outline',
    color: '#A0574F',
    lessons: [
      {
        id: 'u8_l1',
        titleTr: 'Ailem',
        titleEn: 'My Family',
        descriptionTr: 'Aile, anne, baba, kardeşler, oğul.',
        descriptionEn: 'Family, mother, father, siblings, son.',
        kind: 'vocabulary',
        wordIds: range('family', 1, 7),
      },
      {
        id: 'u8_l2',
        titleTr: 'Aile ve Arkadaşlar',
        titleEn: 'Family and Friends',
        descriptionTr: 'Kız evlat, eş, büyükanne, büyükbaba, arkadaş...',
        descriptionEn: 'Daughter, spouse, grandparents, friends...',
        kind: 'vocabulary',
        wordIds: range('family', 8, 14),
      },
      {
        id: 'u8_l3',
        titleTr: 'Vücut',
        titleEn: 'The Body',
        descriptionTr: 'Baş, el, göz, kulak — ve doktora "Boli me..." demek.',
        descriptionEn: 'Head, hand, eye, ear — and telling a doctor "Boli me...".',
        kind: 'vocabulary',
        wordIds: range('body', 1, 9),
      },
      {
        id: 'u8_l4',
        titleTr: 'Kıyafetler',
        titleEn: 'Clothes',
        descriptionTr: 'Tişört, pantolon, elbise, ayakkabı, mont, bere.',
        descriptionEn: 'T-shirt, trousers, dress, shoes, jacket, hat.',
        kind: 'vocabulary',
        wordIds: range('body', 10, 16),
      },
      {
        id: 'u8_l5',
        titleTr: 'Haftanın Günleri',
        titleEn: 'Days of the Week',
        descriptionTr: 'Pazartesiden pazara: "u ponedeljak", "subotom".',
        descriptionEn: 'Monday to Sunday: "u ponedeljak", "subotom".',
        kind: 'vocabulary',
        wordIds: range('calendar', 1, 7),
      },
      {
        id: 'u8_l6',
        titleTr: 'Mevsimler ve Hava',
        titleEn: 'Seasons and Weather',
        descriptionTr: 'İlkbahar, yaz, güneş, yağmur, kar, rüzgâr.',
        descriptionEn: 'Spring, summer, sun, rain, snow, wind.',
        kind: 'vocabulary',
        wordIds: range('calendar', 8, 16),
      },
      storyLesson('u8_story', 's_sunday', ['calendar_007', 'family_001', 'family_004', 'family_005', 'family_006', 'family_012', 'family_013', 'calendar_013', 'body_013', 'adjectives_020']),
      {
        id: 'u8_l7',
        titleTr: 'Ünite 8 Tekrarı',
        titleEn: 'Unit 8 Review',
        descriptionTr: 'Aile, vücut, kıyafet ve takvim kelimeleri karışık sorularla.',
        descriptionEn: 'Family, body, clothes and calendar words, mixed together.',
        kind: 'review',
        wordIds: [...range('family', 1, 14), ...range('body', 1, 16), ...range('calendar', 1, 16)],
      },
    ],
  },
  {
    id: 'u9',
    titleTr: 'Kendini İfade Et',
    titleEn: 'Express Yourself',
    subtitleTr: 'Soru kelimeleri, bağlaçlar, sıfatlar ve renkler',
    subtitleEn: 'Question words, linking words, adjectives and colors',
    icon: 'chatbubble-ellipses-outline',
    color: '#7C5A8C',
    lessons: [
      {
        id: 'u9_l1',
        titleTr: 'Soru Sormak',
        titleEn: 'Asking Questions',
        descriptionTr: 'Kim, ne, nerede, ne zaman, neden, nasıl, kaç, hangi.',
        descriptionEn: 'Who, what, where, when, why, how, how many, which.',
        kind: 'vocabulary',
        wordIds: range('basics', 1, 8),
      },
      {
        id: 'u9_l2',
        titleTr: 'Cümleleri Bağlamak',
        titleEn: 'Linking Sentences',
        descriptionTr: 'Burada, orada, ve, ama, veya, çünkü, belki, tabii ki.',
        descriptionEn: 'Here, there, and, but, or, because, maybe, of course.',
        kind: 'vocabulary',
        wordIds: range('basics', 9, 16),
      },
      {
        id: 'u9_l3',
        titleTr: 'Ne Kadar, Ne Sıklıkla?',
        titleEn: 'How Much, How Often?',
        descriptionTr: 'Çok, biraz, her zaman, asla, sık sık, her şey, bir şey.',
        descriptionEn: 'A lot, a little, always, never, often, everything, something.',
        kind: 'vocabulary',
        wordIds: range('basics', 17, 23),
      },
      {
        id: 'u9_adj',
        titleTr: 'Sıfat Uyumu',
        titleEn: 'Adjective Agreement',
        descriptionTr: 'Sıfat isme uyar: nov telefon, nova knjiga, novo jaje.',
        descriptionEn: 'The adjective agrees with the noun: nov telefon, nova knjiga, novo jaje.',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Adjective',
      },
      {
        id: 'u9_l4',
        titleTr: 'Nasıl Bir Şey?',
        titleEn: 'What Is It Like?',
        descriptionTr: 'Büyük, küçük, iyi, kötü, yeni, eski, güzel, genç, sıcak.',
        descriptionEn: 'Big, small, good, bad, new, old, beautiful, young, warm.',
        kind: 'vocabulary',
        wordIds: range('adjectives', 1, 9),
      },
      {
        id: 'u9_l5',
        titleTr: 'Nasıl Hissediyorsun?',
        titleEn: 'How Do You Feel?',
        descriptionTr: 'Soğuk, kolay, zor, hızlı, yavaş, mutlu, yorgun, aç, susamış.',
        descriptionEn: 'Cold, easy, difficult, fast, slow, happy, tired, hungry, thirsty.',
        kind: 'vocabulary',
        wordIds: range('adjectives', 10, 18),
      },
      {
        id: 'u9_l6',
        titleTr: 'Renkler',
        titleEn: 'Colors',
        descriptionTr: 'Renk, kırmızı, mavi, yeşil, beyaz, siyah.',
        descriptionEn: 'Color, red, blue, green, white, black.',
        kind: 'vocabulary',
        wordIds: range('adjectives', 19, 24),
      },
      dialogueLesson('u9_d1', 'd_cafe', ['basics_004', 'basics_005', 'basics_012', 'basics_014', 'adjectives_015', 'adjectives_016', 'places_004', 'places_010', 'calendar_005']),
      {
        id: 'u9_l7',
        titleTr: 'Ünite 9 Tekrarı',
        titleEn: 'Unit 9 Review',
        descriptionTr: 'Soru kelimeleri, bağlaçlar ve sıfatlar karışık sorularla.',
        descriptionEn: 'Question words, linking words and adjectives, mixed together.',
        kind: 'review',
        wordIds: [...range('basics', 1, 23), ...range('adjectives', 1, 24)],
      },
    ],
  },
  {
    id: 'u10',
    titleTr: 'Şehirde Yaşam',
    titleEn: 'Life in Town',
    subtitleTr: 'Yerler ve 15 yeni fiil',
    subtitleEn: 'Places and 15 new verbs',
    icon: 'walk-outline',
    color: '#8A5A2E',
    lessons: [
      {
        id: 'u10_l1',
        titleTr: 'Şehir, Okul, İş',
        titleEn: 'Town, School, Work',
        descriptionTr: 'Şehir, köy, okul, iş, ofis, park, banka.',
        descriptionEn: 'City, village, school, work, office, park, bank.',
        kind: 'vocabulary',
        wordIds: range('places', 1, 7),
      },
      {
        id: 'u10_l2',
        titleTr: 'Gezilecek Yerler',
        titleEn: 'Places to Go',
        descriptionTr: 'Postane, kafe, sinema, müze, üniversite, deniz, nehir.',
        descriptionEn: 'Post office, cafe, cinema, museum, university, sea, river.',
        kind: 'vocabulary',
        wordIds: range('places', 8, 14),
      },
      {
        id: 'u10_l3',
        titleTr: 'Sık Kullanılan Fiiller',
        titleEn: 'Everyday Verbs',
        descriptionTr: 'İstemek, zorunda olmak, söylemek, vermek, almak, sormak, beklemek, düşünmek.',
        descriptionEn: 'To want, to have to, to say, to give, to take, to ask, to wait, to think.',
        kind: 'vocabulary',
        wordIds: range('verbs', 26, 33),
      },
      {
        id: 'u10_l4',
        titleTr: 'Evde ve Yolda',
        titleEn: 'At Home and on the Move',
        descriptionTr: 'Seyahat etmek, açmak, kapatmak, oturmak, durmak, pişirmek, yüzmek.',
        descriptionEn: 'To travel, to open, to close, to sit, to stand, to cook, to swim.',
        kind: 'vocabulary',
        wordIds: range('verbs', 34, 40),
      },
      storyLesson('u10_story', 's_new_city', ['places_001', 'places_006', 'places_007', 'places_009', 'places_011', 'places_014', 'verbs_032', 'verbs_033', 'verbs_034', 'verbs_037', 'adjectives_002']),
      {
        id: 'u10_l5',
        titleTr: 'Ünite 10 Tekrarı',
        titleEn: 'Unit 10 Review',
        descriptionTr: 'Yerler ve yeni fiiller karışık sorularla.',
        descriptionEn: 'Places and the new verbs, mixed together.',
        kind: 'review',
        wordIds: [...range('places', 1, 14), ...range('verbs', 26, 40)],
      },
    ],
  },
  {
    id: 'u11',
    titleTr: 'Pazar, Hava ve Meslekler',
    titleEn: 'Market, Weather and Jobs',
    subtitleTr: 'Meyve-sebze, hava durumu, kim nerede çalışır',
    subtitleEn: 'Fruit and vegetables, the weather, who works where',
    icon: 'nutrition-outline',
    color: '#6B7A2E',
    lessons: [
      {
        id: 'u11_l1',
        titleTr: 'Meyveler',
        titleEn: 'Fruit',
        descriptionTr: 'Armut, erik, şeftali, kayısı, kiraz, vişne, çilek.',
        descriptionEn: 'Pear, plum, peach, apricot, cherry, sour cherry, strawberry.',
        kind: 'vocabulary',
        wordIds: range('produce', 1, 7),
      },
      {
        id: 'u11_l2',
        titleTr: 'Yaz Meyveleri',
        titleEn: 'Summer Fruit',
        descriptionTr: 'Ahududu, üzüm, karpuz, kavun, portakal, limon, incir.',
        descriptionEn: 'Raspberry, grapes, watermelon, melon, orange, lemon, fig.',
        kind: 'vocabulary',
        wordIds: range('produce', 8, 14),
      },
      {
        id: 'u11_l3',
        titleTr: 'Sebzeler',
        titleEn: 'Vegetables',
        descriptionTr: 'Salatalık, biber, havuç, lahana, ıspanak.',
        descriptionEn: 'Cucumber, pepper, carrot, cabbage, spinach.',
        kind: 'vocabulary',
        wordIds: range('produce', 15, 19),
      },
      {
        id: 'u11_l4',
        titleTr: 'Pazardan',
        titleEn: 'From the Market',
        descriptionTr: 'Salata, bezelye, kuru fasulye, mantar, mısır.',
        descriptionEn: 'Salad, peas, beans, mushroom, corn.',
        kind: 'vocabulary',
        wordIds: range('produce', 20, 24),
      },
      {
        id: 'u11_l5',
        titleTr: 'Hava Nasıl?',
        titleEn: 'What Is the Weather Like?',
        descriptionTr: 'Güneşli, bulutlu, rüzgârlı, çok sıcak; yağmur ve kar yağıyor.',
        descriptionEn: 'Sunny, cloudy, windy, hot; it is raining and snowing.',
        kind: 'vocabulary',
        wordIds: range('weather', 1, 7),
      },
      {
        id: 'u11_l6',
        titleTr: 'Hava Tahmini',
        titleEn: 'The Forecast',
        descriptionTr: 'Rüzgâr esiyor, güneş parlıyor, sis, fırtına, derece, tahmin, buz.',
        descriptionEn: 'The wind blows, the sun shines, fog, storm, degree, forecast, ice.',
        kind: 'vocabulary',
        wordIds: range('weather', 8, 14),
      },
      {
        id: 'u11_l7',
        titleTr: 'Meslekler',
        titleEn: 'Jobs',
        descriptionTr: 'Öğretmen, profesör, öğrenci, satıcı, aşçı, fırıncı, eczacı.',
        descriptionEn: 'Teacher, professor, student, shop assistant, cook, baker, pharmacist.',
        kind: 'vocabulary',
        wordIds: range('jobs', 1, 7),
      },
      {
        id: 'u11_l8',
        titleTr: 'Kim Ne İş Yapar?',
        titleEn: 'Who Does What?',
        descriptionTr: 'Postacı, kuaför, kasap, oyuncu, şoför, işçi, polis.',
        descriptionEn: 'Postman, hairdresser, butcher, actor, driver, worker, police officer.',
        kind: 'vocabulary',
        wordIds: range('jobs', 8, 14),
      },
      {
        id: 'u11_loc',
        titleTr: 'Lokativ: Nerede?',
        titleEn: 'Locative: Where?',
        descriptionTr: '"Pekar radi u pekari" — yer bildiren isim nasıl değişir? u mu, na mı?',
        descriptionEn: '"Pekar radi u pekari" — how does a noun change when it says where? u or na?',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Locative',
      },
      {
        id: 'u11_l9',
        titleTr: 'Alışveriş Yerleri',
        titleEn: 'Where We Shop',
        descriptionTr: 'Fırın, kasap dükkânı, kitabevi, kütüphane, fakülte.',
        descriptionEn: 'Bakery, butcher’s shop, bookshop, library, faculty.',
        kind: 'vocabulary',
        wordIds: range('jobs', 15, 19),
      },
      {
        id: 'u11_l10',
        titleTr: 'İş Yerleri',
        titleEn: 'Workplaces',
        descriptionTr: 'Tiyatro, fabrika, restoran, pastane, kuaför salonu.',
        descriptionEn: 'Theatre, factory, restaurant, pastry shop, hair salon.',
        kind: 'vocabulary',
        wordIds: range('jobs', 20, 24),
      },
      {
        id: 'u11_l11',
        titleTr: 'Ünite 11 Tekrarı',
        titleEn: 'Unit 11 Review',
        descriptionTr: 'Meyve-sebze, hava durumu, meslekler ve iş yerleri karışık sorularla.',
        descriptionEn: 'Fruit and vegetables, the weather, jobs and workplaces, mixed together.',
        kind: 'review',
        wordIds: [...range('produce', 1, 24), ...range('weather', 1, 14), ...range('jobs', 1, 24)],
      },
    ],
  },
  {
    id: 'u12',
    titleTr: 'Yokluk ve Köken',
    titleEn: 'Absence and Origin',
    subtitleTr: 'Ne yok, nereden geliyorsun, kimdesin',
    subtitleEn: 'What is missing, where you come from, whose place you are at',
    icon: 'exit-outline',
    color: '#5B4636',
    lessons: [
      {
        id: 'u12_gen',
        titleTr: 'Genitiv: Nema hleba',
        titleEn: 'Genitive: Nema hleba',
        descriptionTr: '"Nema hleba", "iz škole", "kod lekara" — yokluk ve köken isimde nasıl görünür?',
        descriptionEn: '"Nema hleba", "iz škole", "kod lekara" — how does a noun show absence and origin?',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Genitive',
      },
      {
        id: 'u12_l1',
        titleTr: 'Ünite 12 Tekrarı',
        titleEn: 'Unit 12 Review',
        descriptionTr: 'Yiyecek, yerler, aile ve günler genitifle karışık sorularda.',
        descriptionEn: 'Food, places, family and weekdays, mixed together with the genitive.',
        kind: 'review',
        wordIds: [...range('food', 1, 25), ...range('places', 1, 14), ...range('family', 1, 14), ...range('calendar', 1, 7)],
      },
    ],
  },
  {
    id: 'u13',
    titleTr: 'Kiminle, Neyle?',
    titleEn: 'With Whom, With What?',
    subtitleTr: 'Arkadaşla, otobüsle, kalemle, sütlü kahve',
    subtitleEn: 'With a friend, by bus, with a pencil, coffee with milk',
    icon: 'people-outline',
    color: '#3B5B7A',
    lessons: [
      {
        id: 'u13_ins',
        titleTr: 'İnstrumental: Sa bratom',
        titleEn: 'Instrumental: Sa bratom',
        descriptionTr: '"Sa bratom", "idem autobusom", "pišem olovkom" — "ile" isimde nasıl görünür?',
        descriptionEn: '"Sa bratom", "idem autobusom", "pišem olovkom" — how does a noun say "with"?',
        kind: 'grammar',
        wordIds: [],
        grammarRoute: 'Instrumental',
      },
      {
        id: 'u13_l1',
        titleTr: 'Ünite 13 Tekrarı',
        titleEn: 'Unit 13 Review',
        descriptionTr: 'Aile, meslekler, ulaşım ve eşyalar instrumentalle karışık sorularda.',
        descriptionEn: 'Family, jobs, transport and objects, mixed together with the instrumental.',
        kind: 'review',
        wordIds: [...range('family', 1, 14), ...range('jobs', 1, 14), ...range('travel', 1, 2), ...range('objects', 1, 30)],
      },
    ],
  },
];

export const UNITS: Unit[] = UNIT_SPECS.map((spec, unitIndex) => ({
  id: spec.id,
  order: unitIndex + 1,
  titleTr: spec.titleTr,
  titleEn: spec.titleEn,
  subtitleTr: spec.subtitleTr,
  subtitleEn: spec.subtitleEn,
  icon: spec.icon,
  color: spec.color,
  lessons: spec.lessons.map((lesson, lessonIndex) => ({
    ...lesson,
    unitId: spec.id,
    order: lessonIndex + 1,
  })),
}));

/**
 * Tüm dersler, üniteler arası küresel sırada. Kilit mantığı bu sırayı kullanır:
 * bir ders, kendinden önceki ders tamamlanmışsa açılır.
 */
export const ALL_LESSONS: Lesson[] = UNITS.flatMap((unit) => unit.lessons);

const LESSON_BY_ID = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSON_BY_ID.get(lessonId);
}

export function getUnitById(unitId: string): Unit | undefined {
  return UNITS.find((unit) => unit.id === unitId);
}
