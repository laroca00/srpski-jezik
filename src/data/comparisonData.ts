/**
 * Sıfatın karşılaştırma derecesi (76. ünite): düzensizler, kural listesi, soru cümleleri.
 *
 * Kural (-iji) `utils/comparison.ts`'te; burada yalnızca kuralın vermediği biçimler
 * wordId ile yazılı. İki doğru biçimi olan sıfatlar (loš → gori / lošiji,
 * strog → stroži / strožiji, ljut → ljući / ljutiji) bilerek dışarıda: yazma
 * sorusunda tek doğru kalmazdı.
 */

/** Başka kökten: ezberlenir. */
export const SUPPLETIVE_COMPARATIVES: Record<string, string> = {
  adjectives_003: 'bolji', // dobar
  adjectives_001: 'veći', // veliki
  adjectives_002: 'manji', // mali
};

/** -ši: yalnızca üç sıfat. */
export const SHI_COMPARATIVES: Record<string, string> = {
  adjectives_007: 'lepši', // lep
  adjectives_011: 'lakši', // lak
  qualities_035: 'mekši', // mek
};

/** -ji: çoğu tek heceli ya da -ak / -ek / -ok'lu; son ünsüz j ile kaynaşır (g → ž, k → č, d → đ, p → plj…). */
export const JI_COMPARATIVES: Record<string, string> = {
  adjectives_013: 'brži', // brz
  adjectives_008: 'mlađi', // mlad
  adjectives_012: 'teži', // težak
  qualities_001: 'viši', // visok
  qualities_002: 'niži', // nizak
  qualities_003: 'duži', // dug
  qualities_004: 'kraći', // kratak
  qualities_005: 'širi', // širok
  qualities_006: 'uži', // uzak
  qualities_007: 'deblji', // debeo
  qualities_008: 'tanji', // tanak
  qualities_010: 'jači', // jak
  qualities_034: 'tiši', // tih
  qualities_036: 'tvrđi', // tvrd
  qualities_037: 'slađi', // sladak
  qualities_039: 'gorči', // gorak
  descriptions_028: 'skuplji', // skup
  feelings2_037: 'gluplji', // glup
  relationships_042: 'grublji', // grub
  nature2_033: 'dublji', // dubok
  nature2_034: 'plići', // plitak
  comparison_051: 'dalji', // dalek
  comparison_052: 'bliži', // blizak
  comparison_053: 'ređi', // redak
  comparison_054: 'češći', // čest
  comparison_055: 'gušći', // gust
  comparison_056: 'draži', // drag
  comparison_060: 'glađi', // gladak
};

/** Kuralla (-iji): ekrandaki listede görünür. Gövde dişil biçimden: hladan → hladna → hladniji. */
export const IJI_ADJECTIVE_IDS: readonly string[] = [
  'adjectives_005', // nov
  'adjectives_006', // star
  'adjectives_009', // topao
  'adjectives_010', // hladan
  'adjectives_014', // spor
  'adjectives_015', // srećan
  'adjectives_016', // umoran
  'qualities_011', // slab
  'qualities_012', // bogat
  'qualities_013', // siromašan
  'qualities_014', // čist
  'qualities_015', // prljav
  'qualities_020', // važan
  'qualities_021', // zanimljiv
  'qualities_022', // dosadan
  'qualities_023', // tužan
  'qualities_025', // miran
  'qualities_028', // zdrav
  'qualities_029', // ljubazan
  'qualities_030', // pametan
  'qualities_031', // vredan
  'qualities_032', // hrabar
  'qualities_033', // glasan
  'qualities_038', // kiseo
  'qualities_040', // slan
  'qualities_041', // svež
  'qualities_044', // moderan
  'qualities_045', // poznat
  'qualities_048', // taman
  'qualities_049', // svetao
  'descriptions_001', // uspešan
  'descriptions_003', // udoban
  'descriptions_004', // prostran
  'descriptions_005', // mračan
  'descriptions_006', // uredan
  'descriptions_020', // jednostavan
  'descriptions_024', // prijatan
  'descriptions_025', // opasan
  'descriptions_026', // bezbedan
  'descriptions_027', // jeftin
  'descriptions_038', // veseo
  'descriptions_045', // oštar
  'descriptions_048', // ukusan
  'descriptions_049', // koristan
  'feelings_034', // iskren
  'feelings_035', // ozbiljan
  'feelings_054', // strpljiv
  'media_041', // popularan
  'relationships_044', // nežan
  'abstract_043', // jasan
  'shopping2_036', // povoljan
  'shopping2_039', // kvalitetan
  'shopping2_040', // elegantan
  'feelings2_022', // radoznao
  'feelings2_023', // skroman
  'feelings2_024', // uporan
  'feelings2_031', // smešan
  'jobsearch_028', // iskusan
  'jobsearch_029', // pouzdan
  'hobbies_041', // zabavan
  'comparison_058', // krupan
  'comparison_059', // sitan
];

export const COMPARATIVE_OVERRIDES: Record<string, string> = { ...SUPPLETIVE_COMPARATIVES, ...SHI_COMPARATIVES, ...JI_COMPARATIVES };

export const COMPARABLE_IDS: readonly string[] = [...Object.keys(COMPARATIVE_OVERRIDES), ...IJI_ADJECTIVE_IDS];

/** Uyum: tekil üç cins ve çoğul (eril -i, dişil -e). */
export type ComparisonAgreement = 'm' | 'f' | 'n' | 'mPl' | 'fPl';

export interface ComparisonItem {
  adjectiveId: string;
  degree: 'comparative' | 'superlative';
  agreement: ComparisonAgreement;
  /**
   * "___" sıfat. Karşılaştırmada hep "od / nego" var (yalın derece yanlış olsun);
   * üstünlükte hep küme var (na svetu, u razredu): "duža reka u Evropi" yanlış kalır.
   */
  sentence: string;
}

const comparative = (adjectiveId: string, agreement: ComparisonAgreement, sentence: string): ComparisonItem => ({ adjectiveId, degree: 'comparative', agreement, sentence });
const superlative = (adjectiveId: string, agreement: ComparisonAgreement, sentence: string): ComparisonItem => ({ adjectiveId, degree: 'superlative', agreement, sentence });

export const COMPARISON_ITEMS: readonly ComparisonItem[] = [
  comparative('adjectives_003', 'f', 'Ova kafa je ___ od one.'),
  comparative('adjectives_001', 'm', 'Beograd je ___ od Novog Sada.'),
  comparative('adjectives_002', 'f', 'Moja soba je ___ od tvoje.'),
  comparative('qualities_001', 'm', 'Moj brat je ___ od mene.'),
  comparative('qualities_002', 'f', 'Ova zgrada je ___ od one.'),
  comparative('qualities_003', 'f', 'Sava je ___ od Morave.'),
  comparative('qualities_004', 'f', 'Tvoja haljina je ___ od moje.'),
  comparative('qualities_005', 'f', 'Nova ulica je ___ od stare.'),
  comparative('qualities_006', 'm', 'Ovaj hodnik je ___ od onog.'),
  comparative('qualities_007', 'f', 'Ova knjiga je ___ od one.'),
  comparative('qualities_008', 'm', 'Novi telefon je ___ od starog.'),
  comparative('qualities_010', 'f', 'Tvoja kafa je ___ od moje.'),
  comparative('adjectives_011', 'n', 'Prvo pitanje je ___ od drugog.'),
  comparative('adjectives_012', 'f', 'Matematika je ___ od istorije.'),
  comparative('adjectives_013', 'm', 'Avion je ___ od voza.'),
  comparative('adjectives_014', 'm', 'Autobus je ___ od voza.'),
  comparative('descriptions_028', 'm', 'Taksi je ___ od autobusa.'),
  comparative('descriptions_027', 'n', 'Voće je na pijaci ___ nego u prodavnici.'),
  comparative('adjectives_008', 'f', 'Moja sestra je ___ od mene.'),
  comparative('adjectives_006', 'm', 'Deda je ___ od bake.'),
  comparative('adjectives_007', 'n', 'More je leti ___ nego zimi.'),
  comparative('adjectives_009', 'm', 'Jun je ___ od marta.'),
  comparative('adjectives_010', 'f', 'Reka je ___ od mora.'),
  comparative('qualities_037', 'f', 'Banana je ___ od jabuke.'),
  comparative('qualities_035', 'm', 'Novi krevet je ___ od starog.'),
  comparative('qualities_034', 'm', 'Novi komšija je ___ od starog.'),
  comparative('qualities_021', 'f', 'Knjiga je ___ od filma.'),
  comparative('qualities_030', 'fPl', 'Mačke su ___ od pasa.'),
  comparative('qualities_020', 'n', 'Zdravlje je ___ od novca.'),
  comparative('descriptions_003', 'f', 'Fotelja je ___ od stolice.'),
  comparative('qualities_014', 'm', 'Vazduh je na selu ___ nego u gradu.'),
  comparative('nature2_033', 'n', 'More je ___ od jezera.'),
  comparative('descriptions_025', 'm', 'Put je zimi ___ nego leti.'),
  comparative('qualities_028', 'n', 'Voće je ___ od kolača.'),
  comparative('qualities_012', 'm', 'Naš komšija je ___ od nas.'),
  comparative('adjectives_005', 'mPl', 'Vaši telefoni su ___ od naših.'),
  superlative('adjectives_003', 'm', 'Ti si ___ otac na svetu!'),
  superlative('adjectives_001', 'm', 'Beograd je ___ grad u Srbiji.'),
  superlative('adjectives_002', 'f', 'Vatikan je ___ država na svetu.'),
  superlative('qualities_001', 'm', 'Mont Everest je ___ vrh na svetu.'),
  superlative('qualities_003', 'f', 'Volga je ___ reka u Evropi.'),
  superlative('qualities_004', 'm', 'Februar je ___ mesec u godini.'),
  superlative('adjectives_013', 'f', 'Gepard je ___ životinja na svetu.'),
  superlative('adjectives_007', 'f', 'Ovo je ___ plaža na svetu.'),
  superlative('descriptions_028', 'm', 'Ovo je ___ auto na svetu.'),
  superlative('adjectives_008', 'm', 'Marko je ___ učenik u razredu.'),
  superlative('adjectives_006', 'm', 'Naš deda je ___ čovek u selu.'),
  superlative('qualities_030', 'f', 'Ana je ___ učenica u razredu.'),
  superlative('adjectives_010', 'm', 'Januar je ___ mesec u godini.'),
  superlative('adjectives_009', 'm', 'Jul je ___ mesec u godini.'),
  superlative('nature2_033', 'n', 'Bajkal je ___ jezero na svetu.'),
  superlative('media_041', 'm', 'Fudbal je ___ sport na svetu.'),
  superlative('adjectives_015', 'm', 'Danas sam ___ čovek na svetu!'),
  superlative('qualities_045', 'f', 'Ovo je ___ pesma na svetu.'),
  superlative('descriptions_048', 'm', 'Baka pravi ___ kolač na svetu.'),
];

/**
 * "-den" hangi sözcükle: od + genitif isim (viši od oca), nego + yer / zaman / fiil
 * (toplije nego juče). Cümlelerde yalnız biri doğru: genitif isimden önce nego, zarftan
 * ya da mastardan önce od gelmez.
 */
export interface ComparisonLinkItem {
  adjectiveId: string;
  sentence: string;
  answer: 'od' | 'nego';
}

export const COMPARISON_LINK_OPTIONS = ['od', 'nego', 'kao', 'iz'] as const;

export const COMPARISON_LINK_ITEMS: readonly ComparisonLinkItem[] = [
  { adjectiveId: 'qualities_001', sentence: 'Moj otac je viši ___ majke.', answer: 'od' },
  { adjectiveId: 'descriptions_028', sentence: 'Meso je skuplje ___ hleba.', answer: 'od' },
  { adjectiveId: 'adjectives_013', sentence: 'Voz je brži ___ autobusa.', answer: 'od' },
  { adjectiveId: 'adjectives_006', sentence: 'Ana je starija ___ Marka.', answer: 'od' },
  { adjectiveId: 'adjectives_009', sentence: 'Danas je toplije ___ juče.', answer: 'nego' },
  { adjectiveId: 'descriptions_027', sentence: 'Ovde je jeftinije ___ u Beogradu.', answer: 'nego' },
  { adjectiveId: 'adjectives_011', sentence: 'Lakše je čitati ___ pisati.', answer: 'nego' },
];

/** Ekranın "nasıl kullanılır" cümleleri. */
export const COMPARISON_USE_SENTENCES: readonly { serbian: string; turkish: string; english: string }[] = [
  { serbian: 'Marko je viši od Ane.', turkish: 'Marko Ana’dan daha uzun boylu. (od + genitif)', english: 'Marko is taller than Ana. (od + genitive)' },
  { serbian: 'Danas je toplije nego juče.', turkish: 'Bugün dünden daha sıcak. (nego + zaman)', english: 'It is warmer today than yesterday. (nego + time)' },
  { serbian: 'Ana je lepa kao cvet.', turkish: 'Ana çiçek gibi güzel. (eşitlik: kao)', english: 'Ana is as pretty as a flower. (equality: kao)' },
  { serbian: 'Ovaj stan je mnogo veći.', turkish: 'Bu daire çok daha büyük. (mnogo: çok daha)', english: 'This flat is much bigger. (mnogo: much)' },
  { serbian: 'Dani su sve duži.', turkish: 'Günler gittikçe uzuyor. (sve: gittikçe)', english: 'The days are getting longer and longer. (sve)' },
  { serbian: 'Beograd je najveći grad u Srbiji.', turkish: 'Belgrad Sırbistan’ın en büyük şehri.', english: 'Belgrade is the biggest city in Serbia.' },
];

/** Zarflar nötr tekille aynı: brže, bolje. */
export const COMPARATIVE_ADVERB_SENTENCES: readonly { lead: string; serbian: string; turkish: string; english: string }[] = [
  { lead: 'brzo', serbian: 'Ti trčiš brže od mene.', turkish: 'Sen benden daha hızlı koşuyorsun.', english: 'You run faster than me.' },
  { lead: 'dobro', serbian: 'Danas se osećam bolje.', turkish: 'Bugün kendimi daha iyi hissediyorum.', english: 'I feel better today.' },
  { lead: 'lepo', serbian: 'Ana peva najlepše.', turkish: 'En güzel Ana şarkı söylüyor.', english: 'Ana sings the most beautifully.' },
  { lead: 'mnogo', serbian: 'Čitam više nego pre.', turkish: 'Eskisinden daha çok okuyorum.', english: 'I read more than before.' },
];
