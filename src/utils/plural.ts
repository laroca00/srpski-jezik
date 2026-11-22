import type { Gender, NounGender } from '@/types/grammar';
import { PLURAL_OVERRIDES, type PluralForms } from '@data/pluralData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { toGenitive } from './genitive';

/**
 * Çoğul yalın (Ovo su ___) ve çoğul akuzatif (Vidim ___).
 *
 * Kural:
 * - -a ile biten dişil (ve -a'lı eril: deda): -a → -e, akuzatif aynı
 *   (žena → žene / žene, knjiga → knjige)
 * - ünsüzle biten dişil: +i, akuzatif aynı (reč → reči)
 * - nötr -o / -e: → -a, akuzatif aynı (selo → sela, more → mora)
 * - eril: gövde tekil genitiften okunur (sto → stola → stol-, zadatak →
 *   zadatka → zadatk-, novac → novca → novc-);
 *   tek heceli → +ovi, yumuşak ünsüzden sonra +evi (grad → gradovi,
 *   čaj → čajevi, ključ → ključevi); çok heceli → +i (telefon → telefoni).
 *   Yalında -i'den önce k / g / h → c / z / s (učenik → učenici); "tc" → "c"
 *   (zadatak → zadaci). Akuzatif -e alır ve ses değişimi YOKTUR
 *   (gradove, telefone, učenike, zadatke).
 *
 * Hece sayısı yalın tekilden sayılır (zadatak iki hece, gövdesi zadatk-
 * değil). Kuralın çözemediği biçimler `PLURAL_OVERRIDES`'tan gelir.
 */
export interface PluralInput {
  gender: Gender;
  /** Genitif istisnası (nounData): eril gövde ondan okunur (sto → stola). */
  genitive?: string;
  /** Kuraldan çıkmayan biçimler (pluralData). */
  override?: PluralForms;
}

const VOWELS = /[aeiou]/g;
const SOFT_END = /(lj|nj|dž|[jčćšžđ])$/;
const SIBILARIZATION: Readonly<Record<string, string>> = { k: 'c', g: 'z', h: 's' };

/** Eril gövde: tekil genitifin -a'sı düşer (stola → stol, psa → ps). */
function masculineStem(noun: string, genitive?: string): string {
  return toGenitive(noun, { gender: 'm', genitive }).toLowerCase().slice(0, -1);
}

/** k / g / h → c / z / s, "tc" → "c" (zadatk- → zadac-). */
function sibilarize(stem: string): string {
  const last = stem.slice(-1);
  const soft = SIBILARIZATION[last];
  if (!soft) return stem;
  return `${stem.slice(0, -1)}${soft}`.replace(/tc$/, 'c');
}

export function toPlural(noun: string, { gender, genitive, override }: PluralInput): PluralForms {
  if (override) return override;
  const lower = noun.toLowerCase();
  if (gender !== 'n' && /a$/.test(lower)) {
    const form = `${lower.slice(0, -1)}e`;
    return { nominative: form, accusative: form };
  }
  if (gender === 'f') {
    const form = `${lower}i`;
    return { nominative: form, accusative: form };
  }
  if (gender === 'n') {
    const form = `${lower.slice(0, -1)}a`;
    return { nominative: form, accusative: form };
  }
  const stem = masculineStem(lower, genitive);
  const syllables = lower.match(VOWELS)?.length ?? 0;
  if (syllables <= 1) {
    const base = `${stem}${SOFT_END.test(stem) ? 'ev' : 'ov'}`;
    return { nominative: `${base}i`, accusative: `${base}e` };
  }
  return { nominative: `${sibilarize(stem)}i`, accusative: `${stem}e` };
}

/** Kelime listesindeki isim için çoğul girdi (cinsiyet ve genitif nounData'dan). */
export function pluralInputFor(wordId: string): (PluralInput & { noun: string; source: NounGender['source'] }) | undefined {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  if (!word || !noun || noun.pluralOnly) return undefined;
  return {
    noun: word.serbian,
    gender: noun.gender,
    genitive: noun.genitive,
    override: PLURAL_OVERRIDES[wordId],
    source: noun.source,
  };
}

/** Kelime listesindeki ismin çoğul biçimleri; isim değilse ya da çoğul-only ise undefined. */
export function pluralFor(wordId: string): PluralForms | undefined {
  const input = pluralInputFor(wordId);
  return input ? toPlural(input.noun, input) : undefined;
}
