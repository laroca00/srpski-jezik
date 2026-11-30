import type { Gender } from '@/types/grammar';
import type { SingularCase } from '@utils/adjectiveCase';

/**
 * Hâllerde sıfat + isim ve zamirler (43. ünite ve her hâl ekranının
 * "sıfat ve zamirle" bölümü).
 *
 * İşaret ve iyelik zamirleri ELLE yazılır: moj → mog / mom (kısa biçim;
 * kuralın vereceği mojeg / mojem eski ve seyrek), ovaj → ovog / ovom (gövde
 * ov-, "ovaj" değil). naš, vaš, njegov, njen, njihov ise sıfat kuralıyla
 * birebir aynı çekilir; test bunu ayrıca sabitler (biri kayarsa kırılır).
 */

export type DeterminerId = 'ovaj' | 'taj' | 'onaj' | 'moj' | 'tvoj' | 'naš' | 'vaš' | 'njegov' | 'njen' | 'njihov';

/** Altı biçim: yalın | akuzatif | genitiv | datif | lokativ | instrumental. Eril akuzatif CANSIZ biçim; canlı = genitiv. */
type Row = string;

interface DeterminerSpec {
  id: DeterminerId;
  kind: 'demonstrative' | 'possessive';
  turkish: string;
  english: string;
  m: Row;
  f: Row;
  n: Row;
}

const SPECS: DeterminerSpec[] = [
  { id: 'ovaj', kind: 'demonstrative', turkish: 'bu', english: 'this', m: 'ovaj|ovaj|ovog|ovom|ovom|ovim', f: 'ova|ovu|ove|ovoj|ovoj|ovom', n: 'ovo|ovo|ovog|ovom|ovom|ovim' },
  { id: 'taj', kind: 'demonstrative', turkish: 'şu, o', english: 'that', m: 'taj|taj|tog|tom|tom|tim', f: 'ta|tu|te|toj|toj|tom', n: 'to|to|tog|tom|tom|tim' },
  { id: 'onaj', kind: 'demonstrative', turkish: 'o (uzaktaki)', english: 'that (over there)', m: 'onaj|onaj|onog|onom|onom|onim', f: 'ona|onu|one|onoj|onoj|onom', n: 'ono|ono|onog|onom|onom|onim' },
  { id: 'moj', kind: 'possessive', turkish: 'benim', english: 'my', m: 'moj|moj|mog|mom|mom|mojim', f: 'moja|moju|moje|mojoj|mojoj|mojom', n: 'moje|moje|mog|mom|mom|mojim' },
  { id: 'tvoj', kind: 'possessive', turkish: 'senin', english: 'your', m: 'tvoj|tvoj|tvog|tvom|tvom|tvojim', f: 'tvoja|tvoju|tvoje|tvojoj|tvojoj|tvojom', n: 'tvoje|tvoje|tvog|tvom|tvom|tvojim' },
  { id: 'naš', kind: 'possessive', turkish: 'bizim', english: 'our', m: 'naš|naš|našeg|našem|našem|našim', f: 'naša|našu|naše|našoj|našoj|našom', n: 'naše|naše|našeg|našem|našem|našim' },
  { id: 'vaš', kind: 'possessive', turkish: 'sizin', english: 'your (pl.)', m: 'vaš|vaš|vašeg|vašem|vašem|vašim', f: 'vaša|vašu|vaše|vašoj|vašoj|vašom', n: 'vaše|vaše|vašeg|vašem|vašem|vašim' },
  { id: 'njegov', kind: 'possessive', turkish: 'onun (erkek)', english: 'his', m: 'njegov|njegov|njegovog|njegovom|njegovom|njegovim', f: 'njegova|njegovu|njegove|njegovoj|njegovoj|njegovom', n: 'njegovo|njegovo|njegovog|njegovom|njegovom|njegovim' },
  { id: 'njen', kind: 'possessive', turkish: 'onun (kadın)', english: 'her', m: 'njen|njen|njenog|njenom|njenom|njenim', f: 'njena|njenu|njene|njenoj|njenoj|njenom', n: 'njeno|njeno|njenog|njenom|njenom|njenim' },
  { id: 'njihov', kind: 'possessive', turkish: 'onların', english: 'their', m: 'njihov|njihov|njihovog|njihovom|njihovom|njihovim', f: 'njihova|njihovu|njihove|njihovoj|njihovoj|njihovom', n: 'njihovo|njihovo|njihovog|njihovom|njihovom|njihovim' },
];

const CASE_INDEX: Record<SingularCase, number> = { nominative: 0, accusative: 1, genitive: 2, dative: 3, locative: 4, instrumental: 5 };

export interface Determiner {
  id: DeterminerId;
  kind: 'demonstrative' | 'possessive';
  turkish: string;
  english: string;
}

export const DETERMINERS: Determiner[] = SPECS.map(({ id, kind, turkish, english }) => ({ id, kind, turkish, english }));

/** Zamirin bu cins ve hâldeki biçimi; eril canlı akuzatif genitife eşittir (Vidim mog brata). */
export function determinerForm(id: DeterminerId, gender: Gender, singularCase: SingularCase, animate = false): string {
  const spec = SPECS.find((item) => item.id === id);
  if (!spec) throw new Error(`zamir yok: ${id}`);
  const row = spec[gender].split('|');
  const effective = singularCase === 'accusative' && gender === 'm' && animate ? 'genitive' : singularCase;
  return row[CASE_INDEX[effective]];
}

/** Sıfat kuralıyla birebir çekilenler: naš, vaš, njegov, njen, njihov. */
export const RULE_LIKE_DETERMINERS: DeterminerId[] = ['naš', 'vaš', 'njegov', 'njen', 'njihov'];

// ---------------------------------------------------------------------------
// Soru öbekleri (elle seçilmiş): kalıp + niteleyen + isim + hâl
// ---------------------------------------------------------------------------

/** Niteleyen: ya bir sıfat (kelime kimliği) ya bir işaret / iyelik zamiri. */
export type Modifier = { adjectiveId: string } | { determiner: DeterminerId };

export type AgreementCase = Exclude<SingularCase, 'nominative'>;

export interface AgreementItem {
  /** "___" sıfat + ismin hâldeki öbeği. */
  template: string;
  modifier: Modifier;
  nounId: string;
  case: AgreementCase;
}

const adj = (adjectiveId: string): Modifier => ({ adjectiveId });
const det = (determiner: DeterminerId): Modifier => ({ determiner });

/**
 * Kalıplar yalnızca öğretilmiş fiil ve edatlarla (akuzatif, genitiv, datif,
 * lokativ, instrumental ünitelerindekiyle aynı). Her hâlde üç cins ve eril
 * canlı-cansız ayrımı bulunur; tuzaklar bilinçli: -a ile biten eril isim
 * (komšija → starom komšiji, našeg komšiju), palatal gövde (svežeg hleba,
 * poslednjem spratu), -ao sıfat (okruglim stolom).
 */
export const AGREEMENT_ITEMS: AgreementItem[] = [
  // Akuzatif
  { template: 'Kupujem ___.', modifier: adj('adjectives_005'), nounId: 'furniture_006', case: 'accusative' }, // nov dvosed
  { template: 'Vidim ___.', modifier: adj('adjectives_003'), nounId: 'family_014', case: 'accusative' }, // dobrog prijatelja
  { template: 'Imamo ___.', modifier: adj('descriptions_004'), nounId: 'home_002', case: 'accusative' }, // prostranu kuhinju
  { template: 'Volim ___.', modifier: det('moj'), nounId: 'life_030', case: 'accusative' }, // moju tetku
  { template: 'Čekam ___.', modifier: det('naš'), nounId: 'home_019', case: 'accusative' }, // našeg komšiju
  { template: 'Perem ___.', modifier: adj('qualities_015'), nounId: 'furniture_033', case: 'accusative' }, // prljavu posteljinu
  { template: 'Kupujem ___.', modifier: det('ovaj'), nounId: 'furniture_032', case: 'accusative' }, // ovaj jorgan
  { template: 'Gledam ___.', modifier: det('taj'), nounId: 'freetime_004', case: 'accusative' }, // taj film
  { template: 'Vidim ___.', modifier: adj('adjectives_001'), nounId: 'places_002', case: 'accusative' }, // veliko selo
  // Genitiv
  { template: 'Nema ___.', modifier: adj('adjectives_009'), nounId: 'food_002', case: 'genitive' }, // tople vode
  { template: 'Dolazim iz ___.', modifier: adj('adjectives_001'), nounId: 'places_001', case: 'genitive' }, // velikog grada
  { template: 'Idem kod ___.', modifier: det('moj'), nounId: 'life_031', case: 'genitive' }, // mog ujaka
  { template: 'Idem kod ___.', modifier: det('naš'), nounId: 'family_012', case: 'genitive' }, // naše bake
  { template: 'Nema ___.', modifier: adj('qualities_041'), nounId: 'food_001', case: 'genitive' }, // svežeg hleba
  { template: 'Stan je blizu ___.', modifier: det('ovaj'), nounId: 'places_006', case: 'genitive' }, // ovog parka
  { template: 'Dolazim iz ___.', modifier: adj('adjectives_007'), nounId: 'places_002', case: 'genitive' }, // lepog sela
  // Datif
  { template: 'Dajem poklon ___.', modifier: det('moj'), nounId: 'family_006', case: 'dative' }, // mojoj sestri
  { template: 'Pomažem ___.', modifier: adj('adjectives_006'), nounId: 'home_019', case: 'dative' }, // starom komšiji
  { template: 'Pišem pismo ___.', modifier: adj('adjectives_003'), nounId: 'family_014', case: 'dative' }, // dobrom prijatelju
  { template: 'Pomažem ___.', modifier: adj('adjectives_008'), nounId: 'family_002', case: 'dative' }, // mladoj majci
  { template: 'Idem prema ___.', modifier: adj('adjectives_005'), nounId: 'city_006', case: 'dative' }, // novom mostu
  { template: 'Dajem poklon ___.', modifier: det('njen'), nounId: 'family_005', case: 'dative' }, // njenom bratu
  // Lokativ
  { template: 'Živim u ___.', modifier: adj('adjectives_005'), nounId: 'objects_002', case: 'locative' }, // novom stanu
  { template: 'Knjiga je na ___.', modifier: adj('descriptions_008'), nounId: 'objects_006', case: 'locative' }, // drvenom stolu
  { template: 'Pričamo o ___.', modifier: det('naš'), nounId: 'furniture_048', case: 'locative' }, // našoj selidbi
  { template: 'Spavam u ___.', modifier: adj('descriptions_003'), nounId: 'objects_010', case: 'locative' }, // udobnom krevetu
  { template: 'Mačka spava na ___.', modifier: adj('qualities_035'), nounId: 'home_011', case: 'locative' }, // mekom jastuku
  { template: 'Ključ je u ___.', modifier: det('moj'), nounId: 'objects_012', case: 'locative' }, // mojoj torbi
  { template: 'Živimo na ___.', modifier: adj('descriptions_031'), nounId: 'furniture_043', case: 'locative' }, // poslednjem spratu
  // 30 Kasım: sıra sayıları sıfat gibi çekilir (na drugom spratu, o prvom danu).
  { template: 'Stan je na ___.', modifier: adj('counting_022'), nounId: 'furniture_043', case: 'locative' }, // drugom spratu
  { template: 'Kancelarija je na ___.', modifier: adj('counting_023'), nounId: 'furniture_043', case: 'locative' }, // trećem spratu
  { template: 'Pričamo o ___.', modifier: adj('counting_021'), nounId: 'numbers_017', case: 'locative' }, // prvom danu
  { template: 'Deca su u ___.', modifier: adj('adjectives_001'), nounId: 'home_005', case: 'locative' }, // velikom dvorištu
  // Instrumental
  { template: 'Idem u bioskop sa ___.', modifier: det('moj'), nounId: 'life_027', case: 'instrumental' }, // mojom devojkom
  { template: 'Pričam sa ___.', modifier: det('naš'), nounId: 'household_046', case: 'instrumental' }, // našim domaćinom
  { template: 'Pišem ___.', modifier: adj('adjectives_021'), nounId: 'objects_015', case: 'instrumental' }, // plavom olovkom
  { template: 'Kafa sa ___.', modifier: adj('adjectives_009'), nounId: 'food_005', case: 'instrumental' }, // toplim mlekom
  { template: 'Idem na posao ___.', modifier: adj('adjectives_005'), nounId: 'objects_005', case: 'instrumental' }, // novim autom
  { template: 'Sedimo za ___.', modifier: adj('descriptions_046'), nounId: 'objects_006', case: 'instrumental' }, // okruglim stolom
  { template: 'Brišem sto ___.', modifier: adj('qualities_014'), nounId: 'household_009', case: 'instrumental' }, // čistom krpom
];

/** Ekrandaki çekim tablolarının örnek öbekleri: her cins ve eril canlı için bir tane. */
export const DECLENSION_EXAMPLES: { adjectiveId: string; nounId: string }[] = [
  { adjectiveId: 'adjectives_005', nounId: 'objects_002' }, // nov stan
  { adjectiveId: 'adjectives_003', nounId: 'family_014' }, // dobar prijatelj
  { adjectiveId: 'adjectives_005', nounId: 'objects_001' }, // nova kuća
  { adjectiveId: 'adjectives_001', nounId: 'places_002' }, // veliko selo
];
