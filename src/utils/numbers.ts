import type { Gender } from '@/types/grammar';
import { GENITIVE_PLURAL_OVERRIDES, HUNDRED_WORDS, NUMERAL_WORDS } from '@data/countData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { Messages } from '@/i18n';
import { toGenitive, type GenitiveInput } from './genitive';
import { toInstrumental, type InstrumentalInput } from './instrumental';

/**
 * Sayı + isim. Sayının SON iki basamağı ismin biçimini belirler:
 * - 1 (21, 31… ama 11 değil) → yalın tekil: jedan sto, dvadeset jedna kafa
 * - 2-4 (22-24… ama 12-14 değil) → tekil genitif: dva stola, tri kafe
 * - 0, 5-20, 25-30… → çoğul genitif: pet stolova, jedanaest jabuka
 *
 * 2-4'ün biçimi (dişilde yalın çoğulla aynı: tri kafe) tekil genitiften
 * okunur (`utils/genitive`), ayrıca yazılmaz. Çoğul genitif yeni kural.
 */
export type CountForm = 'nominative' | 'paucal' | 'genitive_plural';

export function countForm(n: number): CountForm {
  const lastTwo = Math.abs(n) % 100;
  const last = lastTwo % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return 'genitive_plural';
  if (last === 1) return 'nominative';
  if (last >= 2 && last <= 4) return 'paucal';
  return 'genitive_plural';
}

// ---------------------------------------------------------------------------
// Çoğul genitif
// ---------------------------------------------------------------------------

const VOWELS = /[aeiou]/g;
/** lj, nj, dž tek harftir: "šolja" gövdesi tek ünsüzle biter, ünsüz kümesiyle değil. */
const DIGRAPH = /(lj|nj|dž)$/;
const SOFT_END = /(lj|nj|dž|[jčćšžđc])$/;
const CONSONANT = /^[bcčćdđfghjklmnprsštvzž]$/;

/** Gövdenin son iki ünsüzü (digraf tek harf sayılır), yoksa null. */
function finalCluster(stem: string): [string, string] | null {
  const last = stem.match(DIGRAPH)?.[0] ?? stem.slice(-1);
  const rest = stem.slice(0, -last.length);
  const before = rest.match(DIGRAPH)?.[0] ?? rest.slice(-1);
  if (!CONSONANT.test(last.slice(-1)) || !before || !CONSONANT.test(before.slice(-1))) return null;
  return [before, last];
}

/**
 * Çoğul genitifte gövdenin son ünsüz kümesine "a" girer: sestra → sestara,
 * devojka → devojaka, pismo → pisama. s / š / z / ž + t / d kümesine girmez
 * (mesto → mesta, gnezdo → gnezda).
 */
function insertA(stem: string): string {
  const cluster = finalCluster(stem);
  if (!cluster) return stem;
  const [before, last] = cluster;
  if (/^[sšzž]$/.test(before) && /^[td]$/.test(last)) return stem;
  return `${stem.slice(0, -last.length)}a${last}`;
}

export interface GenitivePluralInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Kuraldan çıkmayan biçim (countData); verilirse kural uygulanmaz. */
  genitivePlural?: string;
}

/**
 * Çoğul genitif kuralı:
 * - dişil / nötr / -a'lı ya da -o'lu eril: son ünlü yerine -a, gövde kümesine "a" girer
 *   (žena → žena, sestra → sestara, selo → sela, pismo → pisama)
 * - ünsüzle biten dişil: +i (reč → reči)
 * - tek heceli eril: +ova, yumuşak ünsüzden sonra +eva (grad → gradova, ključ → ključeva)
 * - çok heceli eril: +a (telefon → telefona); kayan a yerinde kalır (zadatak → zadataka);
 *   -nt / -rt kümesine "a" girer (student → studenata, koncert → koncerata)
 * - çoğul-only: tekil genitifle aynı (vrata → vrata)
 */
export function toGenitivePlural(noun: string, { gender, pluralOnly = false, genitivePlural }: GenitivePluralInput): string {
  if (genitivePlural) return genitivePlural;
  const lower = noun.toLowerCase();
  if (pluralOnly) return toGenitive(lower, { gender, pluralOnly });
  if (/[aoe]$/.test(lower)) return `${insertA(lower.slice(0, -1))}a`;
  if (gender === 'f') return `${lower}i`;
  const syllables = lower.match(VOWELS)?.length ?? 0;
  if (syllables <= 1) return `${lower}${SOFT_END.test(lower) ? 'eva' : 'ova'}`;
  if (/[nr]t$/.test(lower)) return `${lower.slice(0, -1)}ata`;
  return `${lower}a`;
}

// ---------------------------------------------------------------------------
// Sayının yazımı ve ifade
// ---------------------------------------------------------------------------

/** 1 ve 2 cinsiyete uyar: jedan / jedna / jedno, dva / dve. */
function agreeingDigit(digit: number, gender: Gender): string {
  if (digit === 1) return gender === 'f' ? 'jedna' : gender === 'n' ? 'jedno' : 'jedan';
  if (digit === 2) return gender === 'f' ? 'dve' : 'dva';
  return NUMERAL_WORDS[digit];
}

/** 1-99: dvadeset jedna, dve, četrdeset sedam. */
function belowHundred(n: number, gender: Gender): string {
  if (n <= 2) return agreeingDigit(n, gender);
  if (NUMERAL_WORDS[n]) return NUMERAL_WORDS[n];
  const tens = Math.floor(n / 10) * 10;
  return `${NUMERAL_WORDS[tens]} ${agreeingDigit(n % 10, gender)}`;
}

/** Binler: hiljada dişil sayılır (hiljadu, dve hiljade, pet hiljada). */
function thousandWord(thousands: number): string {
  if (thousands === 1) return 'hiljadu';
  if (thousands <= 4) return `${agreeingDigit(thousands, 'f')} hiljade`;
  return `${NUMERAL_WORDS[thousands]} hiljada`;
}

/**
 * 1-9999 arası sayının yazımı, isme uyarak: dvadeset jedna, sto dve, hiljadu dvesta.
 * Basamaklar ayrı yazılır; yalnızca son basamaktaki 1 ve 2 isme uyar.
 */
export function numeralWord(n: number, gender: Gender): string {
  if (!Number.isInteger(n) || n < 1 || n > 9999) throw new Error(`Desteklenmeyen sayı: ${n}`);
  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (thousands > 0) parts.push(thousandWord(thousands));
  if (hundreds > 0) parts.push(HUNDRED_WORDS[hundreds]);
  if (rest > 0) parts.push(belowHundred(rest, gender));
  return parts.join(' ');
}

export interface CountNoun {
  /** Yalın tekil (sözlük biçimi). */
  noun: string;
  genitive: GenitiveInput;
  genitivePlural: GenitivePluralInput;
  /** Yalnızca yanlış şık için (kafom, stolom): sayıdan sonra hiç gelmeyen bir hâl. */
  instrumental?: InstrumentalInput;
}

/** Sayıya göre ismin biçimi: kafa / kafe / kafa, sto / stola / stolova. */
export function countedNoun(n: number, { noun, genitive, genitivePlural }: CountNoun): string {
  const form = countForm(n);
  if (form === 'nominative') return noun.toLowerCase();
  if (form === 'paucal') return toGenitive(noun, genitive).toLowerCase();
  return toGenitivePlural(noun, genitivePlural);
}

/** "pet stolova", "dve kafe", "dvadeset jedan dan". */
export function countPhrase(n: number, item: CountNoun): string {
  return `${numeralWord(n, item.genitive.gender)} ${countedNoun(n, item)}`;
}

/** Ekran cümlesi: "{phrase}" yerine sayı + isim (Kafa košta osamdeset dinara.). */
export function fillCountSentence(template: string, n: number, item: CountNoun): string {
  return template.replace('{phrase}', countPhrase(n, item));
}

/** Kelime listesindeki isim için sayı bilgisi (cinsiyet ve tekil genitif nounData'dan). */
export function countNounFor(wordId: string): CountNoun | undefined {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  if (!word || !noun) return undefined;
  return {
    noun: word.serbian,
    genitive: noun,
    genitivePlural: { gender: noun.gender, pluralOnly: noun.pluralOnly, genitivePlural: GENITIVE_PLURAL_OVERRIDES[wordId] },
    instrumental: noun,
  };
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

/** Kalıbı doldurur: "{n}" sayının yazımı, "{N}" büyük harfle (cümle başı); "___" yerinde kalır. */
export function fillCountFrame(template: string, n: number, gender: Gender): string {
  const word = numeralWord(n, gender);
  return template.replace('{N}', `${word.charAt(0).toUpperCase()}${word.slice(1)}`).replace('{n}', word);
}

/**
 * Yanlış şıklar: aynı ismin öteki iki sayı biçimi (yalın, tekil genitif,
 * çoğul genitif) ve sayıdan sonra hiç gelmeyen instrumental (kafom). Doğru
 * cevapla aynı olanlar düşer: dişilde yalın = çoğul genitif (kafa).
 */
export function countDistractors(n: number, item: CountNoun): string[] {
  const correct = countedNoun(n, item);
  const nominative = item.noun.toLowerCase();
  const candidates = [
    nominative,
    toGenitive(item.noun, item.genitive).toLowerCase(),
    toGenitivePlural(item.noun, item.genitivePlural),
    toInstrumental(nominative, item.instrumental ?? { gender: item.genitive.gender }).toLowerCase(),
  ];
  return [...new Set(candidates)].filter((form) => form !== correct);
}

/** Geri bildirim: hangi sayı hangi biçimi ister, düzensizse ezber notu. */
export function explainCount(t: Messages, n: number, item: CountNoun): string {
  const copy = t.grammar.count;
  const phrase = countPhrase(n, item);
  const lastTwo = n % 100;
  const form = countForm(n);
  if (form === 'nominative') return copy.nominative(phrase);
  if (form === 'paucal') return copy.paucal(phrase);
  const rule = lastTwo >= 11 && lastTwo <= 14 ? copy.teen(phrase) : copy.genitivePlural(phrase);
  const override = item.genitivePlural.genitivePlural;
  return override ? `${rule} ${copy.irregular(item.noun.toLowerCase(), override)}` : rule;
}
