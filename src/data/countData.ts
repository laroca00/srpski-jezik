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
};

/** Sayıların yazımı (1-20, onlar, 100). Bileşik sayılar boşlukla kurulur: dvadeset pet. */
export const NUMERAL_WORDS: Readonly<Record<number, string>> = {
  1: 'jedan', 2: 'dva', 3: 'tri', 4: 'četiri', 5: 'pet', 6: 'šest', 7: 'sedam', 8: 'osam', 9: 'devet', 10: 'deset',
  11: 'jedanaest', 12: 'dvanaest', 13: 'trinaest', 14: 'četrnaest', 15: 'petnaest', 16: 'šesnaest',
  17: 'sedamnaest', 18: 'osamnaest', 19: 'devetnaest', 20: 'dvadeset', 30: 'trideset', 40: 'četrdeset',
  50: 'pedeset', 60: 'šezdeset', 70: 'sedamdeset', 80: 'osamdeset', 90: 'devedeset', 100: 'sto',
};
