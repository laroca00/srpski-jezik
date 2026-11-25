/**
 * Datifin kuralla çözülemeyen kullanım bilgileri: hangi isim hangi kalıpla
 * sorulur. Biçimin kendisi `utils/dative.ts` kuralından gelir.
 *
 * Kişi kalıbı ("Pomažem ___") kategoriden çıkar (aile, meslek kişileri,
 * konobar, lekar, komšija). Yön kalıbı ("Idem prema ___") yalnızca aşağıdaki
 * yerlerle sorulur: "Idem prema poslu" ya da "prema ulici" gibi tuhaf ya da
 * belirsiz cümleler kurulmasın.
 */

/**
 * Datif kalıp bankası (25 Kasım). Kişi: verme, yardım, yazma, gösterme,
 * teşekkür (boşluk bazen cümle ortasında: "Pokazujem ___ grad."). Yön: prema.
 */
export const PERSON_FRAMES = [
  'Dajem poklon ___.',
  'Pomažem ___.',
  'Pišem pismo ___.',
  'Šaljem poruku ___.',
  'Kupujem cveće ___.',
  'Dajem knjigu ___.',
  'Zahvaljujem ___.',
  'Verujem ___.',
  'Pokazujem ___ grad.',
  'Nosim ___ kafu.',
] as const;

export const TOWARD_FRAMES = [
  'Idem prema ___.',
  'Idemo prema ___.',
  'Ana ide prema ___.',
  'Autobus ide prema ___.',
  'Hodam prema ___.',
  'Trčim prema ___.',
  'Polako idemo prema ___.',
  'Deca trče prema ___.',
  'Put vodi prema ___.',
  'Gledam prema ___.',
] as const;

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
