/**
 * İnstrumentalin kuralla çözülemeyen kullanım bilgileri: hangi isim hangi
 * kalıpla sorulur. Biçimin kendisi `utils/instrumental.ts` kuralından gelir.
 *
 * Kişi kalıbı ("Idem sa ___") kategoriden çıkar; öteki dört kalıp kelime
 * kelime seçildi, çünkü anlamlı cümle ancak elle kurulur: "Pišem olovkom"
 * doğal, "Pišem kašikom" saçma.
 */

/** Ulaşım: edatsız instrumental ("Idem autobusom"). */
export const TRANSPORT_IDS = new Set([
  'travel_001', // Autobus
  'travel_002', // Voz
  'objects_005', // Auto
  'city_001', // Tramvaj
  'city_002', // Taksi
  'city_003', // Bicikl
  'city_004', // Avion
  'city_005', // Brod
  'journeys_023', // Kamion
  'journeys_024', // Motor
  'directions_002', // Trolejbus (26 Kasım)
  'travel2_007', // Trajekt (30 Kasım): Putujemo trajektom
]);

/** Araç: fiil + edatsız instrumental ("Pišem olovkom"). Değer boşluktan önceki kalıptır. */
export const TOOL_FRAMES: Record<string, string> = {
  objects_015: 'Pišem', // Olovka
  objects_023: 'Jedem supu', // Kašika
  objects_024: 'Jedem', // Viljuška
  objects_025: 'Sečem hleb', // Nož
  objects_014: 'Otvaram vrata', // Ključ
  shopping_008: 'Plaćam', // Kartica
  shopping_009: 'Plaćam', // Gotovina
};

/** Eşlik eden yiyecek: "Kafa sa mlekom", "Hleb sa sirom". */
export const PAIRING_FRAMES: Record<string, string> = {
  food_005: 'Kafa sa', // Mleko
  food_022: 'Čaj sa', // Šećer
  produce_013: 'Čaj sa', // Limun
  food_015: 'Hleb sa', // Sir
  food_016: 'Hleb sa', // Jaje
  food_007: 'Pirinač sa', // Meso
  food_009: 'Pirinač sa', // Piletina
  food_010: 'Krompir sa', // Riba
  food_011: 'Riba sa', // Krompir
  food_018: 'Piletina sa', // Povrće
  food_014: 'Piletina sa', // Pirinač
  produce_022: 'Meso sa', // Pasulj
};

/** Konum edatları pred / za / pod: "Čekam te pred školom", "Sedimo za stolom". */
export const POSITION_FRAMES: Record<string, string> = {
  objects_006: 'Sedimo za', // Sto
  objects_010: 'Torba je pod', // Krevet
  objects_001: 'Čekam te pred', // Kuća
  places_003: 'Čekam te pred', // Škola
  places_007: 'Čekam te pred', // Banka
  places_008: 'Čekam te pred', // Pošta
  places_010: 'Čekam te pred', // Bioskop
};

/**
 * İnstrumental kalıp bankası (25 Kasım): kişi (sa) ve ulaşım (edatsız).
 * Ulaşım kalıplarında varış yeri yok: "Idem u školu avionom" saçma olurdu.
 * Araç, eşlik ve konum kalıpları kelimeye bağlı (yukarıdaki tablolar).
 */
export const INSTRUMENTAL_FRAMES_BY_KIND = {
  person: [
    'Idem sa ___.',
    'Pričam sa ___.',
    'Živim sa ___.',
    'Ručam sa ___.',
    'Ana je sa ___.',
    'Putujem sa ___.',
    'Danas radim sa ___.',
    'Šetam sa ___.',
    'Pijem kafu sa ___.',
    'Idemo u bioskop sa ___.',
  ],
  transport: [
    'Idem ___.',
    'Putujem ___.',
    'Putujemo ___.',
    'Uvek putujem ___.',
    'Ana dolazi ___.',
    'Danas idemo ___.',
    'Vraćam se ___.',
    'Brže je ___.',
    'Mama putuje ___.',
    'Volim da putujem ___.',
  ],
} as const;
