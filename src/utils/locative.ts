import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';

/**
 * Lokativ (A1 kapsamı): "Gde? O kome? O čemu?" — her zaman bir edatla (u, na, o, po).
 *
 * Kural yine kazanıyor (218 ismin 195'i):
 * - eril ve nötr → -u (grad → gradu, selo → selu, more → moru)
 * - -a ile biten dişil (ve deda gibi -a'lı eril) → -i (škola → školi)
 *   Gövde k/g/h ile bitiyorsa ses değişir: banka → banci, knjiga → knjizi.
 * - ünsüzle biten dişil → -i (jesen → jeseni)
 * - çoğul-only: nötr -a → -ima (vrata → vratima), dişil -e → -ama (pantalone → pantalonama)
 * - -ac ile biten eril isimde "kayan a" düşer (novac → novcu, prodavac → prodavcu)
 *
 * Kuralın çözemediği biçimler veriden gelir (`locative`): -ak'taki kayan a
 * (petak → petku ama oblak → oblaku, kuralla ayrılamaz), -et genişlemesi
 * (dete → detetu), sto → stolu, k → c değişimine girmeyen baka → baki.
 *
 * Cinsiyet DIŞARIDAN verilir (nounData → getNounGender), akuzatifteki gibi.
 */
export interface LocativeInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Kuraldan türetilemeyen biçim (nounData'dan); verilirse kural uygulanmaz. */
  locative?: string;
}

const SIBILARIZATION: Record<string, string> = { k: 'c', g: 'z', h: 's' };

/** Dişil -a gövdesinin -i'den önceki hâli: bank- → banc-, knjig- → knjiz-. */
function softenStem(stem: string): string {
  const last = stem.slice(-1);
  const soft = SIBILARIZATION[last.toLowerCase()];
  return soft ? `${stem.slice(0, -1)}${soft}` : stem;
}

export function hasSibilarization(noun: string, input: LocativeInput): boolean {
  if (input.locative || input.pluralOnly || !/a$/i.test(noun)) return false;
  if (input.gender === 'n') return false;
  return noun.slice(-2, -1).toLowerCase() in SIBILARIZATION;
}

export function toLocative(noun: string, { gender, pluralOnly = false, locative }: LocativeInput): string {
  if (locative) {
    return locative;
  }
  const stem = noun.slice(0, -1);
  if (pluralOnly) {
    if (gender === 'f' && /e$/i.test(noun)) return `${stem}ama`;
    return /[ai]$/i.test(noun) ? `${stem}ima` : noun;
  }
  // -a ile biten eril isimler (deda) dişiller gibi çekilir.
  if (gender !== 'n' && /a$/i.test(noun)) {
    return `${softenStem(stem)}i`;
  }
  if (gender === 'f') {
    return `${noun}i`;
  }
  if (/[oe]$/i.test(noun)) {
    return `${stem}u`;
  }
  if (gender === 'm' && /[^aeiou]ac$/i.test(noun) && noun.length > 4) {
    return `${noun.slice(0, -2)}cu`;
  }
  return `${noun}u`;
}

/**
 * Dikkat dağıtıcılar: aynı ismin başka ekleri. Asıl tuzaklar ses değişimini
 * unutmak (banka → *banki), akuzatifle karıştırmak (u *školu: "kuda?" sorusunun
 * cevabı) ve ismi yalın bırakmaktır; üçü de şıklarda bulunur.
 */
export function locativeDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const candidates = [`${stem}i`, `${stem}u`, lower, `${stem}e`, `${stem}a`, `${stem}om`];
  const seen = new Set<string>([correct.toLowerCase()]);
  const result: string[] = [];
  for (const candidate of candidates) {
    if (candidate.length <= 2 || seen.has(candidate)) continue;
    seen.add(candidate);
    result.push(candidate);
  }
  return result;
}

/** Cevaptan sonra gösterilen kısa gerekçe (akuzatifteki ilkeyle aynı). */
export function explainLocative(t: Messages, noun: string, input: LocativeInput): string {
  const locative = toLocative(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.locative;
  if (input.locative) return copy.irregular(nominative, locative);
  if (input.pluralOnly) return copy.pluralOnly(nominative, locative);
  if (hasSibilarization(noun, input)) return copy.sibilarization(nominative, locative);
  if (/a$/.test(nominative) && input.gender !== 'n') return copy.feminineA(nominative, locative);
  if (input.gender === 'f') return copy.feminineOther(nominative, locative);
  return input.gender === 'm' ? copy.masculine(nominative, locative) : copy.neuter(nominative, locative);
}
