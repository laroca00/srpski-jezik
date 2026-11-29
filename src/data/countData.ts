/**
 * Sayı + isim: sayılabilen isimler ve çoğul genitifi kuraldan çıkmayanlar.
 * Biçimin kendisi `utils/numbers.ts` kuralından gelir.
 *
 * Liste elle tutulur, kategoriden çıkmaz: "pet hlebova" ya da "tri vode"
 * gibi sayılamayan / ölçüyle sayılan isimler (hleb, voda, mleko) ve çoğul-only
 * isimler (vrata, cipele: "petora vrata", "pet pari cipela" — toplu sayı,
 * A1 dışı) burada yok.
 */
export const COUNTABLE_IDS: string[] = [
  // Zaman
  'numbers_015', 'numbers_016', 'numbers_017', 'numbers_018', 'numbers_019', 'numbers_020',
  // Yiyecek ve içecek
  'food_019', 'produce_001', 'produce_002', 'food_016', 'food_003', 'food_004', 'kitchen_043', 'food_006',
  'food_020', 'produce_013', 'food_011', 'kitchen_024', 'kitchen_022', 'kitchen_023', 'food_012',
  // Eşya
  'kitchen_005', 'restaurant_006', 'objects_021', 'objects_023', 'objects_024', 'objects_025', 'objects_022',
  'objects_006', 'objects_007', 'objects_003', 'objects_015', 'objects_016', 'objects_012', 'clothing_016',
  'objects_014', 'objects_004', 'travel_005', 'objects_027', 'objects_010', 'objects_018', 'shopping_010',
  'clothing_043', 'freetime_019', 'objects_009', 'body_011', 'body_013', 'body_015',
  // Kişiler
  'family_005', 'family_006', 'family_007', 'family_008', 'family_011', 'family_010', 'family_014',
  'jobs_003', 'schoolwork_001',
  // Yerler
  'places_001', 'places_002', 'travel_009', 'objects_001', 'objects_002', 'home_001', 'places_007',
  'shopping_001', 'travel_001', 'travel_002', 'jobs_022', 'travel_011', 'places_011', 'places_006',
  'city_006', 'places_014', 'nature_004',
  // Hayvanlar, vücut
  'animals_002', 'animals_001', 'animals_003', 'body_002', 'body_003', 'health_011', 'wellbeing_023',
  // Okul ve boş zaman
  'freetime_004', 'freetime_015', 'schoolwork_005', 'schoolwork_008', 'schoolwork_007', 'schoolwork_012',
  'freetime_005',
  // Para
  'shopping_013', 'shopping_014',
];

/**
 * Çoğul genitifi kuraldan çıkmayan isimler, wordId ile. Kuralın verdiği
 * yanlış biçim yorumda.
 */
export const GENITIVE_PLURAL_OVERRIDES: Readonly<Record<string, string>> = {
  numbers_015: 'sati', // Sat (*satova)
  numbers_017: 'dana', // Dan (*danova)
  numbers_019: 'meseci', // Mesec (*meseca)
  objects_006: 'stolova', // Sto: gövde stol- (*sta)
  health_011: 'zuba', // Zub (*zubova)
  animals_001: 'pasa', // Pas (*pasova)
  wellbeing_023: 'prstiju', // Prst (*prstova)
  family_005: 'braće', // Brat: toplu çoğul (*bratova)
  family_011: 'dece', // Dete (*deta)
  family_008: 'ćerki', // Ćerka (*ćeraka)
  objects_016: 'svezaka', // Sveska: s → z (*svesaka)
  objects_012: 'torbi', // Torba (*toraba)
  clothing_016: 'tašni', // Tašna (*tašana)
  objects_027: 'lampi', // Lampa (*lamapa)
  body_015: 'jakni', // Jakna (*jakana)
  body_002: 'ruku', // Ruka (*ruka)
  body_003: 'nogu', // Noga (*noga)
  shopping_014: 'evra', // Evro: eril, -o düşer (*evara)
};

/** Sayıların yazımı (1-20, onlar, 100). Bileşik sayılar boşlukla kurulur: dvadeset pet. */
export const NUMERAL_WORDS: Readonly<Record<number, string>> = {
  1: 'jedan', 2: 'dva', 3: 'tri', 4: 'četiri', 5: 'pet', 6: 'šest', 7: 'sedam', 8: 'osam', 9: 'devet', 10: 'deset',
  11: 'jedanaest', 12: 'dvanaest', 13: 'trinaest', 14: 'četrnaest', 15: 'petnaest', 16: 'šesnaest',
  17: 'sedamnaest', 18: 'osamnaest', 19: 'devetnaest', 20: 'dvadeset', 30: 'trideset', 40: 'četrdeset',
  50: 'pedeset', 60: 'šezdeset', 70: 'sedamdeset', 80: 'osamdeset', 90: 'devedeset', 100: 'sto',
};

/**
 * Yüzler elle (29 Kasım, fiyatlar 101-9999): 200 ve 300 düzensiz (dvesta, trista),
 * öbürleri bitişik "sayı + sto" (četiristo, šeststo). Binler `numeralWord`'da:
 * hiljada dişil isim gibi sayılır, fiyat kalıplarında akuzatif: hiljadu, dve / tri /
 * četiri hiljade, pet hiljada.
 */
export const HUNDRED_WORDS: Readonly<Record<number, string>> = {
  1: 'sto', 2: 'dvesta', 3: 'trista', 4: 'četiristo', 5: 'petsto', 6: 'šeststo', 7: 'sedamsto', 8: 'osamsto', 9: 'devetsto',
};

// ---------------------------------------------------------------------------
// Quiz kalıpları
// ---------------------------------------------------------------------------

/**
 * Sayı sorusunun kalıbı: "{n}" sayının yazımı (isme uyar: dve, jedna),
 * "___" ismin biçimi. Her kalıp yalnızca anlamlı düştüğü isimlerle ve
 * sayılarla sorulur ("Vidim pet ruku" ya da "Imam dvadeset braće" kurulmasın).
 *
 * Akuzatif kalıplarında (Imam, Vidim, Kupujem, Čekam) son basamağı 1 olan
 * sayı YOK: orada isim yalın değil akuzatif olur (Imam jednu sestru), yani
 * "1 → yalın" kuralı tek başına doğru cevabı vermez. 1 yalnızca yalın
 * kalıplarda (Jedna kafa, molim) ve cansız eril parada (košta jedan evro:
 * akuzatif = yalın) sorulur.
 *
 * Dete kalıplarda yok: 5 ve üstünde toplu sayı ister (petoro dece), A1 dışı.
 */
export interface CountFrame {
  key: string;
  template: string;
  ids: string[];
  numbers: number[];
}

/** Akuzatif kalıplarının sayıları: 2-4, 5+, 11-14 tuzağı ve 22 / 25. Son basamağı 1 olan yok. */
const MANY = [2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 20, 22, 25];

export const COUNT_FRAMES: CountFrame[] = [
  { key: 'order', template: '{N} ___, molim.', ids: ['food_003', 'food_004', 'kitchen_043', 'food_006', 'kitchen_024', 'kitchen_022', 'kitchen_023'], numbers: [1, 2, 3, 4, 5, 6] },
  { key: 'price_dinar', template: 'Kafa košta {n} ___.', ids: ['shopping_013'], numbers: [21, 30, 50, 60, 80, 90, 100] },
  { key: 'price_euro', template: 'Karta košta {n} ___.', ids: ['shopping_014'], numbers: [1, 2, 3, 4, 5, 10, 12, 20, 21, 22, 25] },
  // 29 Kasım: 100'ün üstündeki fiyatlar. Biçimi yine son iki basamak seçer (sto jedan dinar, sto dva dinara, sto jedanaest dinara).
  { key: 'price_bread', template: 'Hleb košta {n} ___.', ids: ['shopping_013'], numbers: [101, 102, 104, 111, 115, 120, 150] },
  { key: 'price_lunch', template: 'Ručak košta {n} ___.', ids: ['shopping_013'], numbers: [250, 452, 900, 1000, 1001, 1200, 1500, 2000, 2500, 3400] },
  { key: 'wait', template: 'Čekam {n} ___.', ids: ['numbers_015', 'numbers_016', 'numbers_017'], numbers: [2, 3, 4, 5, 10, 15, 20, 22, 25] },
  { key: 'learn', template: 'Učim srpski {n} ___.', ids: ['numbers_017', 'numbers_018', 'numbers_019', 'numbers_020'], numbers: [2, 3, 4, 5, 6, 11, 12] },
  {
    key: 'buy',
    template: 'Kupujem {n} ___.',
    ids: [
      'food_019', 'produce_001', 'produce_002', 'food_016', 'food_020', 'produce_013', 'food_011', 'food_012',
      'kitchen_005', 'restaurant_006', 'objects_021', 'objects_023', 'objects_024', 'objects_025', 'objects_022',
      'objects_015', 'objects_016', 'shopping_010', 'travel_005', 'freetime_019',
    ],
    numbers: MANY,
  },
  {
    key: 'have',
    template: 'Imam {n} ___.',
    ids: ['objects_003', 'objects_004', 'objects_014', 'objects_012', 'body_011', 'body_013', 'body_015', 'objects_018'],
    numbers: MANY,
  },
  { key: 'family', template: 'Imam {n} ___.', ids: ['family_006', 'family_007', 'family_008', 'family_014'], numbers: [2, 3, 4, 5] },
  { key: 'brothers', template: 'Imam {n} ___.', ids: ['family_005'], numbers: [2, 3, 4] },
  { key: 'today', template: 'Danas imam {n} ___.', ids: ['schoolwork_005', 'schoolwork_008', 'schoolwork_007'], numbers: [2, 3, 4, 5, 6] },
  { key: 'see', template: 'Vidim {n} ___.', ids: ['animals_001', 'animals_002', 'animals_003', 'travel_001', 'jobs_003', 'schoolwork_001'], numbers: MANY },
  {
    key: 'city',
    template: 'U gradu ima {n} ___.',
    ids: ['places_011', 'places_006', 'travel_011', 'jobs_022', 'places_007', 'shopping_001', 'city_006'],
    numbers: MANY,
  },
];

// ---------------------------------------------------------------------------
// Kural ekranı
// ---------------------------------------------------------------------------

/** Ekrandaki ifade satırı: sayı + isim (biçim `countPhrase` kuralından gelir). */
export interface CountExample {
  n: number;
  id: string;
}

/** 1 → yalın, 2-4 → tekil genitif, 5+ → çoğul genitif: aynı isimler üç bölümde. */
export const ONE_EXAMPLES: CountExample[] = [
  { n: 1, id: 'objects_006' }, { n: 1, id: 'food_003' }, { n: 1, id: 'kitchen_043' }, { n: 21, id: 'numbers_017' },
];
export const FEW_EXAMPLES: CountExample[] = [
  { n: 2, id: 'objects_006' }, { n: 2, id: 'food_003' }, { n: 3, id: 'kitchen_043' }, { n: 4, id: 'numbers_017' },
  { n: 22, id: 'shopping_014' },
];
export const MANY_EXAMPLES: CountExample[] = [
  { n: 5, id: 'objects_006' }, { n: 10, id: 'food_003' }, { n: 6, id: 'kitchen_043' }, { n: 11, id: 'food_019' },
  { n: 100, id: 'shopping_013' },
];
/** Çoğul genitifte kümeye "a" girer. */
export const INSERT_A_EXAMPLES: CountExample[] = [
  { n: 5, id: 'family_006' }, { n: 5, id: 'objects_015' }, { n: 5, id: 'objects_024' }, { n: 5, id: 'jobs_003' },
  { n: 5, id: 'freetime_015' },
];
/** Kuraldan çıkmayanlar (GENITIVE_PLURAL_OVERRIDES'tan seçme). */
export const IRREGULAR_EXAMPLES: CountExample[] = [
  { n: 5, id: 'numbers_015' }, { n: 6, id: 'numbers_019' }, { n: 5, id: 'family_005' }, { n: 5, id: 'animals_001' },
  { n: 10, id: 'wellbeing_023' }, { n: 5, id: 'objects_016' }, { n: 5, id: 'shopping_014' },
];

/** Fiyat ve süre cümleleri: "{phrase}" yerine sayı + isim gelir. */
export interface CountSentence extends CountExample {
  template: string;
  turkish: string;
  english: string;
}

export const PRICE_SENTENCES: CountSentence[] = [
  { template: 'Kafa košta {phrase}.', n: 80, id: 'shopping_013', turkish: 'Kahve seksen dinar.', english: 'The coffee costs eighty dinars.' },
  { template: 'Karta košta {phrase}.', n: 2, id: 'shopping_014', turkish: 'Bilet iki avro.', english: 'The ticket costs two euros.' },
  { template: 'Pivo košta {phrase}.', n: 3, id: 'shopping_014', turkish: 'Bira üç avro.', english: 'The beer costs three euros.' },
  { template: 'Sok košta {phrase}.', n: 21, id: 'shopping_013', turkish: 'Meyve suyu yirmi bir dinar.', english: 'The juice costs twenty-one dinars.' },
  { template: 'Hleb košta {phrase}.', n: 102, id: 'shopping_013', turkish: 'Ekmek yüz iki dinar.', english: 'The bread costs a hundred and two dinars.' },
  { template: 'Ručak košta {phrase}.', n: 1200, id: 'shopping_013', turkish: 'Öğle yemeği bin iki yüz dinar.', english: 'Lunch costs one thousand two hundred dinars.' },
];

export const TIME_SENTENCES: CountSentence[] = [
  { template: 'Sada je {phrase}.', n: 1, id: 'numbers_015', turkish: 'Şimdi saat bir.', english: 'It is one o’clock now.' },
  { template: 'Sada su {phrase}.', n: 2, id: 'numbers_015', turkish: 'Şimdi saat iki.', english: 'It is two o’clock now.' },
  { template: 'Sada je {phrase}.', n: 5, id: 'numbers_015', turkish: 'Şimdi saat beş.', english: 'It is five o’clock now.' },
  { template: 'Čekam {phrase}.', n: 10, id: 'numbers_016', turkish: 'On dakikadır bekliyorum.', english: 'I have been waiting for ten minutes.' },
  { template: 'Učim srpski {phrase}.', n: 3, id: 'numbers_019', turkish: 'Üç aydır Sırpça öğreniyorum.', english: 'I have been learning Serbian for three months.' },
  { template: 'Nedelja ima {phrase}.', n: 7, id: 'numbers_017', turkish: 'Bir haftada yedi gün var.', english: 'A week has seven days.' },
  { template: 'Godina ima {phrase}.', n: 12, id: 'numbers_019', turkish: 'Bir yılda on iki ay var.', english: 'A year has twelve months.' },
];
