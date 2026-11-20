/**
 * Datifin kuralla çözülemeyen kullanım bilgileri: hangi isim hangi kalıpla
 * sorulur. Biçimin kendisi `utils/dative.ts` kuralından gelir.
 *
 * Kişi kalıbı ("Pomažem ___") kategoriden çıkar (aile, meslek kişileri,
 * konobar, lekar, komšija). Yön kalıbı ("Idem prema ___") yalnızca aşağıdaki
 * yerlerle sorulur: "Idem prema poslu" ya da "prema ulici" gibi tuhaf ya da
 * belirsiz cümleler kurulmasın.
 */

/** Kişiye yönelen fiil kalıpları: verme, yardım, yazma. Boşluk kalıbın sonuna gelir. */
export const PERSON_FRAMES = ['Dajem poklon', 'Pomažem', 'Pišem pismo'] as const;

/** Kişi kategorisi dışında kalan kişi isimleri. */
export const EXTRA_PERSON_IDS = new Set([
  'restaurant_001', // Konobar
  'health_001', // Lekar
  'home_019', // Komšija
]);

/** "Idem prema ___" ile sorulan yerler. */
export const TOWARD_PLACE_IDS = new Set([
  'places_001', // Grad
  'places_003', // Škola
  'places_006', // Park
  'places_007', // Banka
  'places_008', // Pošta
  'places_010', // Bioskop
  'places_011', // Muzej
  'places_013', // More
  'places_014', // Reka
  'health_002', // Bolnica
  'shopping_002', // Pijaca
  'travel_003', // Stanica
  'travel_011', // Hotel
  'city_006', // Most
  'city_007', // Trg
  'city_010', // Centar
  'nature_004', // Planina
  'nature_013', // Plaža
  'wellbeing_044', // Teretana
  'clothing_036', // Supermarket
  // Kapija, Peron, Luka, Sever, Jug, Istok, Zapad, Vodopad ("Idem prema severu")
  ...['004', '015', '026', '029', '030', '031', '032', '035'].map((n) => `journeys_${n}`),
]);
