import { COUNTABLE_IDS } from './countData';

/**
 * Çoğul yalın ve çoğul akuzatif (A2 kapısı, kullanıcıya "A2" denmez):
 * hangi isimler sorulur ve hangilerinin çoğulu kuraldan çıkmaz.
 * Biçimin kendisi `utils/plural.ts` kuralından gelir.
 *
 * Liste elle tutulur: sayılabilen 90 isim (`COUNTABLE_IDS`, doğruluk tablosu
 * onlar için yazıldı) + çoğulu ayrıca öğretilmesi gereken altı isim (otac,
 * muž, profesor, učenica, oko, uho). Sayılamayan isimler (hleb, voda) ve
 * çoğul-only isimler (vrata, naočare) yok: "hlebovi" A1'de anlamsız,
 * "vrata" zaten çoğul.
 */
export const PLURAL_IDS: string[] = [
  ...COUNTABLE_IDS,
  'family_003', // Otac
  'family_009', // Muž
  'jobs_002', // Profesor
  'schoolwork_002', // Učenica
  'body_004', // Oko (counting_040 "oko" = yaklaşık, isim değil)
  'body_005', // Uho
];

/**
 * Çoğulun dört biçimi. Datif, lokativ ve instrumental çoğulda tek biçimdir
 * (-ima / -ama: gradovima, ženama); yalnızca toplu çoğullarda (braća, deca)
 * datif-lokativ ile instrumental ayrılır (deci / decom), çünkü onlar dişil
 * tekil gibi çekilir.
 */
export interface PluralForms {
  nominative: string;
  accusative: string;
  /** Datif ve lokativ: "Dajem poklone deci", "u gradovima". */
  dativeLocative: string;
  /** Instrumental: "sa prijateljima", "sa decom". */
  instrumental: string;
}

/**
 * Çoğulu kuraldan çıkmayan isimler, wordId ile. Kuralın vereceği yanlış
 * biçim yorumda.
 */
export const PLURAL_OVERRIDES: Readonly<Record<string, PluralForms>> = {
  numbers_015: { nominative: 'sati', accusative: 'sate', dativeLocative: 'satima', instrumental: 'satima' }, // Sat: saat (süre); *satovi = kol saatleri
  numbers_017: { nominative: 'dani', accusative: 'dane', dativeLocative: 'danima', instrumental: 'danima' }, // Dan (*danovi)
  health_011: { nominative: 'zubi', accusative: 'zube', dativeLocative: 'zubima', instrumental: 'zubima' }, // Zub (*zubovi)
  wellbeing_023: { nominative: 'prsti', accusative: 'prste', dativeLocative: 'prstima', instrumental: 'prstima' }, // Prst (*prstovi)
  animals_001: { nominative: 'psi', accusative: 'pse', dativeLocative: 'psima', instrumental: 'psima' }, // Pas: kayan a (*psovi)
  family_003: { nominative: 'očevi', accusative: 'očeve', dativeLocative: 'očevima', instrumental: 'očevima' }, // Otac: c → č + -evi (*oci)
  family_005: { nominative: 'braća', accusative: 'braću', dativeLocative: 'braći', instrumental: 'braćom' }, // Brat: toplu çoğul, dişil tekil gibi çekilir
  family_011: { nominative: 'deca', accusative: 'decu', dativeLocative: 'deci', instrumental: 'decom' }, // Dete: toplu çoğul, dişil tekil gibi çekilir
  body_004: { nominative: 'oči', accusative: 'oči', dativeLocative: 'očima', instrumental: 'očima' }, // Oko: eski ikil, dişil (*oka)
  body_005: { nominative: 'uši', accusative: 'uši', dativeLocative: 'ušima', instrumental: 'ušima' }, // Uho: eski ikil, dişil (*uha)
};

// ---------------------------------------------------------------------------
// Quiz kalıpları
// ---------------------------------------------------------------------------

/** 34. ünitenin hâlleri. */
export type DirectPluralCase = 'nominative' | 'accusative';
/** 35. ünitenin hâlleri: datif-lokativ ve instrumental (-ima / -ama). */
export type ObliquePluralCase = 'dativeLocative' | 'instrumental';
export type PluralCase = DirectPluralCase | ObliquePluralCase;

/**
 * Çoğul sorusunun kalıbı: "___" ismin çoğulu. Her kalıp yalnızca anlamlı
 * düştüğü isimlerle sorulur: "Volim kafe" (kafa çoğulu = kafeler / kahve
 * fincanları) ya da "Perem prste" kurulmasın. Sayılamayan içecekler (kafa,
 * čaj, pivo, sok), zaman birimleri ve para hiçbir kalıpta yok: çoğulları
 * sayıyla anlamlı (dve kafe, pet dana), sayısız değil.
 */
export interface PluralFrame {
  key: string;
  template: string;
  case: PluralCase;
  ids: string[];
}

const THINGS = [
  'objects_003', 'objects_015', 'objects_016', 'objects_014', 'objects_004',
  'objects_006', 'objects_007', 'objects_010', 'objects_018', 'freetime_019', 'clothing_043', 'objects_012',
  'clothing_016', 'objects_027', 'travel_005', 'body_011', 'body_013', 'body_015',
];
const FOOD = ['food_019', 'produce_001', 'produce_002', 'food_016', 'food_020', 'produce_013', 'food_011', 'kitchen_024', 'kitchen_023', 'food_012'];
const DISHES = ['kitchen_005', 'restaurant_006', 'objects_021', 'objects_023', 'objects_024', 'objects_025', 'objects_022'];
const PEOPLE = [
  'family_005', 'family_006', 'family_007', 'family_008', 'family_011', 'family_014', 'family_003', 'family_009',
  'jobs_003', 'schoolwork_001', 'schoolwork_002', 'jobs_002', 'family_010',
];
const ANIMALS = ['animals_001', 'animals_002', 'animals_003'];
const PLACES = [
  'travel_011', 'jobs_022', 'places_011', 'places_006', 'city_006', 'places_007', 'shopping_001', 'objects_001',
  'objects_002', 'travel_009', 'travel_001', 'travel_002', 'places_014', 'nature_004', 'places_001', 'places_002',
];

export const PLURAL_FRAMES: PluralFrame[] = [
  { key: 'these', template: 'Ovo su ___.', case: 'nominative', ids: [...THINGS, ...FOOD, ...DISHES] },
  { key: 'where', template: 'Gde su ___?', case: 'nominative', ids: [...PEOPLE, ...ANIMALS, 'objects_014', 'travel_005'] },
  { key: 'here', template: 'Ovde su ___.', case: 'nominative', ids: PLACES.slice(0, 12) },
  { key: 'buy', template: 'Kupujem ___.', case: 'accusative', ids: [...THINGS, ...FOOD, ...DISHES] },
  { key: 'see', template: 'Vidim ___.', case: 'accusative', ids: [...PEOPLE, ...ANIMALS, ...PLACES] },
  { key: 'love', template: 'Volim ___.', case: 'accusative', ids: ['freetime_004', 'freetime_005', 'freetime_015', ...ANIMALS, 'food_019', 'kitchen_024', 'family_011'] },
  { key: 'wash', template: 'Perem ___.', case: 'accusative', ids: ['body_002', 'health_011', ...DISHES] },
  { key: 'learn', template: 'Učim ___.', case: 'accusative', ids: ['schoolwork_012', 'freetime_005'] },
  { key: 'do', template: 'Radim ___.', case: 'accusative', ids: ['schoolwork_007', 'schoolwork_008'] },
];

/**
 * 35. ünitenin kalıpları: datif ("Pomažem ___", "Dajem poklone ___"),
 * lokativ ("Pričamo o ___", "Živimo u ___") ve instrumental ("sa ___").
 * Fiiller ve edatlar 9-14. ünitelerde tekilde öğretildi. Kişi kalıplarında
 * otac ve muž yok ("Pomažem očevima" yapay); "Idem u park sa ___"
 * hayvanlardan yalnızca psi ile kurulur.
 */
const HELPED = [
  'family_005', 'family_006', 'family_007', 'family_008', 'family_011', 'family_014',
  'jobs_003', 'schoolwork_001', 'schoolwork_002',
];

export const PLURAL_OBLIQUE_FRAMES: PluralFrame[] = [
  { key: 'help', template: 'Pomažem ___.', case: 'dativeLocative', ids: HELPED },
  { key: 'gift', template: 'Dajem poklone ___.', case: 'dativeLocative', ids: [...HELPED, 'jobs_002'] },
  {
    key: 'about',
    template: 'Pričamo o ___.',
    case: 'dativeLocative',
    ids: ['freetime_004', 'freetime_005', 'freetime_015', 'schoolwork_008', 'schoolwork_007', 'places_001', 'family_011', 'objects_003', 'animals_001', 'animals_002', 'family_014'],
  },
  { key: 'live', template: 'Živimo u ___.', case: 'dativeLocative', ids: ['places_001', 'places_002', 'objects_001', 'objects_002'] },
  {
    key: 'park',
    template: 'Idem u park sa ___.',
    case: 'instrumental',
    ids: ['family_005', 'family_006', 'family_007', 'family_008', 'family_011', 'family_014', 'animals_001'],
  },
  {
    key: 'talk',
    template: 'Pričam sa ___.',
    case: 'instrumental',
    ids: ['family_005', 'family_006', 'family_011', 'family_014', 'jobs_003', 'schoolwork_001', 'schoolwork_002', 'jobs_002'],
  },
];

// ---------------------------------------------------------------------------
// Ekran örnekleri (biçimler kuraldan kurulur, burada yalnızca kimlikler)
// ---------------------------------------------------------------------------

/** -a → -e, ünsüzlü dişil +i, nötr -a. */
export const FEMININE_NEUTER_EXAMPLES = ['family_010', 'objects_003', 'schoolwork_012', 'places_002', 'food_016'];
/** Tek heceli eril: -ovi / -evi. */
export const SHORT_MASCULINE_EXAMPLES = ['places_001', 'objects_006', 'food_004', 'objects_014', 'family_007'];
/** Çok heceli eril: -i, k → c. */
export const LONG_MASCULINE_EXAMPLES = ['objects_004', 'jobs_003', 'schoolwork_001', 'schoolwork_007', 'family_014'];
/** Ezberlenecekler. */
export const IRREGULAR_PLURAL_EXAMPLES = ['family_011', 'family_005', 'animals_001', 'numbers_017', 'body_004', 'body_005', 'family_003'];

/** Cümle örnekleri: "___" yerine çoğul (yalın ya da akuzatif). */
export interface PluralSentence {
  template: string;
  id: string;
  case: PluralCase;
  turkish: string;
  english: string;
}

export const PLURAL_SENTENCES: PluralSentence[] = [
  { template: 'Ovo su ___.', id: 'objects_003', case: 'nominative', turkish: 'Bunlar kitaplar.', english: 'These are books.' },
  { template: 'Vidim ___.', id: 'objects_003', case: 'accusative', turkish: 'Kitapları görüyorum.', english: 'I see the books.' },
  { template: 'Gde su ___?', id: 'schoolwork_001', case: 'nominative', turkish: 'Öğrenciler nerede?', english: 'Where are the pupils?' },
  { template: 'Vidim ___.', id: 'schoolwork_001', case: 'accusative', turkish: 'Öğrencileri görüyorum.', english: 'I see the pupils.' },
  { template: 'Ovde su ___.', id: 'places_001', case: 'nominative', turkish: 'Şehirler burada.', english: 'The cities are here.' },
  { template: 'Volim ___.', id: 'freetime_004', case: 'accusative', turkish: 'Filmleri severim.', english: 'I love films.' },
  { template: 'Gde su ___?', id: 'family_011', case: 'nominative', turkish: 'Çocuklar nerede?', english: 'Where are the children?' },
  { template: 'Vidim ___.', id: 'family_011', case: 'accusative', turkish: 'Çocukları görüyorum.', english: 'I see the children.' },
];

// ---------------------------------------------------------------------------
// 35. ünite ekranı: datif / lokativ / instrumental çoğul
// ---------------------------------------------------------------------------

/** -a ile biten: -ama (ses değişimi yok: rukama). */
export const OBLIQUE_FEMININE_A_EXAMPLES = ['family_010', 'objects_003', 'body_002', 'family_006'];
/** Nötr ve ünsüzlü dişil: -ima. */
export const OBLIQUE_OTHER_EXAMPLES = ['places_002', 'food_016', 'schoolwork_012'];
/** Eril: yalın çoğuldan -ima (-ov- / -ev- ve ses değişimi kalır). */
export const OBLIQUE_MASCULINE_EXAMPLES = ['places_001', 'food_004', 'objects_004', 'schoolwork_001', 'schoolwork_007'];
/** Toplu çoğullar: datif-lokativ ile instrumental ayrılır. */
export const OBLIQUE_COLLECTIVE_EXAMPLES = ['family_011', 'family_005'];

export const PLURAL_OBLIQUE_SENTENCES: PluralSentence[] = [
  { template: 'Pomažem ___.', id: 'family_014', case: 'dativeLocative', turkish: 'Arkadaşlarıma yardım ediyorum.', english: 'I help my friends.' },
  { template: 'Dajem poklone ___.', id: 'family_011', case: 'dativeLocative', turkish: 'Çocuklara hediye veriyorum.', english: 'I give presents to the children.' },
  { template: 'Pričamo o ___.', id: 'freetime_004', case: 'dativeLocative', turkish: 'Filmlerden bahsediyoruz.', english: 'We are talking about films.' },
  { template: 'Živimo u ___.', id: 'places_001', case: 'dativeLocative', turkish: 'Şehirlerde yaşıyoruz.', english: 'We live in cities.' },
  { template: 'Idem u park sa ___.', id: 'family_011', case: 'instrumental', turkish: 'Çocuklarla parka gidiyorum.', english: 'I am going to the park with the children.' },
  { template: 'Pričam sa ___.', id: 'family_006', case: 'instrumental', turkish: 'Kız kardeşlerimle konuşuyorum.', english: 'I am talking with my sisters.' },
];
