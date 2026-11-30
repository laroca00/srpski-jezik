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
  // 22-27. üniteler: etkinlikler (na času, na ispitu, na sastanku, na pauzi), açık alan ve yüzeyler
  // (na kapiji, na peronu, na pumpi, na balkonu, na tavanu) ve gişeler (na carini, na recepciji).
  ...['005', '008', '031', '037'].map((n) => `schoolwork_${n}`),
  ...['004', '006', '008', '015', '020'].map((n) => `journeys_${n}`),
  'technology_035', // Tavan
  'technology_036', // Balkon
  'furniture_043', // Sprat: na spratu (23 Kasım)
  // 44. ünite: gişeler "na" alır (na šalteru, na blagajni).
  'errands_002', // Šalter
  'errands_009', // Blagajna
  'directions_014', // Stajalište: na stajalištu (stanica gibi, 26 Kasım)
  'sport_009', // Teren: na terenu, idem na teren (açık alan, 28 Kasım)
  'celebrations_006', // Vašar: na vašaru, idem na vašar (etkinlik, 29 Kasım)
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
  // 22-27. ünitelerin yerleri ve "orada bulunulan" etkinlikleri (bkz. caseRolesData.ts).
  ...['004', '005', '008', '031', '034', '037'].map((n) => `schoolwork_${n}`), // Učionica, Čas, Ispit, Sastanak, Firma, Pauza
  'wellbeing_012', // Ordinacija
  'wellbeing_044', // Teretana
  ...['029', '036', '037'].map((n) => `clothing_${n}`), // Kabina, Supermarket, Butik
  ...['033', '034', '035', '036', '037'].map((n) => `technology_${n}`), // Hodnik, Podrum, Tavan, Balkon, Garaža
  // Kapija, Carina, Recepcija, Hostel, Kamp, Menjačnica, Peron, Pumpa, Luka, Pećina, Dolina
  ...['004', '006', '008', '009', '010', '014', '015', '020', '026', '034', '036'].map((n) => `journeys_${n}`),
  // 37. ünite: odalar ve katlar (u trpezariji, u predsoblju, na spratu, u prizemlju). Dnevna / spavaća
  // soba iki kelimelik, hâl sorularına girmez (şıklar tek kelime varsayıyor); biçimleri nounData'da.
  ...['003', '004', '043', '044'].map((n) => `furniture_${n}`),
  // 44. ünite (25 Kasım): opština, šalter, blagajna, ambasada, policija, čekaonica.
  ...['001', '002', '009', '018', '025', '029'].map((n) => `errands_${n}`),
  // 46. ünite (26 Kasım): u naselju, u predgrađu, na stajalištu.
  ...['012', '013', '014'].map((n) => `directions_${n}`),
  // 49. ünite (28 Kasım): u menzi, u amfiteatru, u čitaonici, u gimnaziji (hepsi "u").
  ...['006', '007', '016', '021'].map((n) => `education_${n}`),
  // 52. ünite (28 Kasım): na terenu ("na" alır, NA_PLACE_IDS).
  'sport_009',
  // 53. ünite (28 Kasım): u elektrani ("u").
  'environment_014',
  // 54. ünite (29 Kasım): na vašaru ("na", NA_PLACE_IDS) ve u džamiji ("u").
  'celebrations_006',
  'celebrations_019',
  // 60. ünite (29 Kasım): dükkânlar, hepsi "u": u drogeriji, u zlatari, u optici, u ribarnici, u piljarnici. štand ve pult dışarıda ("Ja sam na štandu" tuhaf).
  ...['020', '021', '022', '023', '025'].map((n) => `shopping2_${n}`),
  // 62. ünite (30 Kasım): u galeriji, u operi (ikisi de "u"). scena ("na sceni") dışarıda: yer değil, sahnenin kendisi.
  'culture_007',
  'culture_012',
  // 64. ünite (30 Kasım): u manastiru, u tvrđavi, u vikendici (hepsi "u"). vidikovac ("na vidikovcu"), kanjon ve inostranstvo dışarıda.
  ...['011', '010', '018'].map((n) => `travel2_${n}`),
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

/**
 * Lokativ kalıp bankası (25 Kasım). Yer kalıpları durmayı anlatır (biti,
 * čekati, videti se), hiçbiri hareket fiili değil: "Idem u ___" akuzatiftir.
 * `{p}` yerin edatı (u / na). Konu kalıpları "o + lokativ".
 */
export const LOCATIVE_PLACE_FRAMES = [
  'Ja sam {p} ___.',
  'Sada smo {p} ___.',
  'Čekam te {p} ___.',
  'Mama je {p} ___.',
  'Ana je sada {p} ___.',
  'Deca su {p} ___.',
  'Danas smo {p} ___.',
  'Vidimo se {p} ___.',
  'Gde si? Ja sam {p} ___.',
  'Ceo dan sam {p} ___.',
] as const;

export const LOCATIVE_TOPIC_FRAMES = [
  'Pričamo o ___.',
  'Govorimo o ___.',
  'Šta misliš o ___?',
  'Šta znaš o ___?',
  'Razmišljam o ___.',
  'Ana priča o ___.',
  'Mama priča o ___.',
  'Svi pričaju o ___.',
  'Čitam o ___.',
  'Uvek pričaš o ___.',
] as const;
