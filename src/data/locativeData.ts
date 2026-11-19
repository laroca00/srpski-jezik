/**
 * Lokativin kuralla çözülemeyen iki bilgisi: hangi yer "na" ile kullanılır ve
 * hangi meslek nerede çalışır. İkisi de kelime kelime bilinir.
 */

/**
 * "u" yerine "na" alan yerler: açık alanlar, yüzeyler ve bir avuç kurum
 * (na fakultetu, na pijaci, na stanici). Listede olmayan her yer "u" alır.
 */
export const NA_PLACE_IDS = new Set([
  'shopping_002', // Pijaca
  'travel_003', // Stanica
  'travel_004', // Aerodrom
  'travel_009', // Ulica
  'places_002', // Selo
  'places_004', // Posao
  'places_012', // Univerzitet
  'places_013', // More
  'places_014', // Reka
  'jobs_019', // Fakultet
  // Ev: yüzeyler ve açık alan (na terasi, na zidu, na kauču, na adresi).
  ...['004', '007', '008', '014', '016', '017', '018', '020'].map((n) => `home_${n}`),
  // Doğa: açık alanlar ve yüzeyler (na planini, na plaži, na drvetu); šuma, pesak, cveće "u".
  ...['001', '002', '004', '005', '006', '007', '008', '009', '010', '012', '013', '014', '015', '016', '017', '018', '019'].map((n) => `nature_${n}`),
  'countries_015', // Granica
  // Etkinlikler "na" alır: na utakmici, na koncertu, na žurci.
  ...['008', '009', '010', '012', '015', '018', '020'].map((n) => `freetime_${n}`),
  // Şehir: na trgu, na mostu, na raskrsnici; binilen taşıt (na biciklu, na brodu).
  ...['003', '005', '006', '007', '011', '012', '013', '015', '016', '017', '018', '020'].map((n) => `city_${n}`),
]);

export type LocativePreposition = 'u' | 'na';

export function locativePreposition(wordId: string): LocativePreposition {
  return NA_PLACE_IDS.has(wordId) ? 'na' : 'u';
}

/** Yer kategorileri dışında kalan (durum kategorilerindeki) yer isimleri. */
export const SITUATION_PLACE_IDS = new Set([
  'health_002', // Bolnica
  'health_003', // Apoteka
  'shopping_001', // Prodavnica
  'shopping_002', // Pijaca
  'travel_003', // Stanica
  'travel_004', // Aerodrom
  'travel_009', // Ulica
  'travel_011', // Hotel
]);

/** Meslek → iş yeri ("Pekar radi u pekari"). Anahtar ve değer kelime kimliğidir. */
export const WORKPLACES: Record<string, string> = {
  jobs_001: 'places_003', // Učitelj → Škola
  jobs_002: 'jobs_019', // Profesor → Fakultet
  jobs_004: 'shopping_001', // Prodavac → Prodavnica
  jobs_005: 'jobs_022', // Kuvar → Restoran
  jobs_006: 'jobs_015', // Pekar → Pekara
  jobs_007: 'health_003', // Apotekar → Apoteka
  jobs_008: 'places_008', // Poštar → Pošta
  jobs_009: 'jobs_024', // Frizer → Salon
  jobs_010: 'jobs_016', // Mesar → Mesara
  jobs_011: 'jobs_020', // Glumac → Pozorište
  jobs_013: 'jobs_021', // Radnik → Fabrika
  health_001: 'health_002', // Lekar → Bolnica
  restaurant_001: 'jobs_022', // Konobar → Restoran
};

/** Bir iş yerinde çalışan mesleklerin kimlikleri (restoran: kuvar, konobar). */
export function workersAt(placeId: string): string[] {
  return Object.keys(WORKPLACES).filter((jobId) => WORKPLACES[jobId] === placeId);
}
