import type { Gender } from '@/types/grammar';

/**
 * Sıfat uyumu (A1, tekil): sıfat ismin cinsiyetine uyar — "nov telefon",
 * "nova knjiga", "novo jaje".
 *
 * Kural yine kazanıyor: sözlük biçimi (eril) gövdedir; dişil -a, nötr -o
 * alır. İki ses olayı kuralın içinde:
 * - **Kayan a:** iki heceli ve -an/-ar/-ak ile biten sıfatlarda son hecenin
 *   a'sı düşer: dobar → dobra, srećan → srećna. Tek heceli (star, lak) düşmez.
 * - **-o yerine -e:** gövde ş/ž/č/ć/đ/j/c (ve lj/nj/dž) ile bitiyorsa nötr -e
 *   alır: loš → loše.
 * Kuralın açıklayamadığı birkaç sıfat (topao → topla, beo → bela, težak →
 * teška) veride yazılı (bkz. data/adjectiveData.ts) — burada tekrar yazılmaz.
 */

export type AdjectiveForms = Record<Gender, string>;

const VOWELS = /[aeiou]/g;
const PALATAL_END = /(š|ž|č|ć|đ|j|c)$/;

/** Dişil ve nötr eklerin geldiği gövde. */
export function adjectiveStem(citation: string): string {
  const lower = citation.toLowerCase();
  // "veliki", "mali": sözlükte belirli (-i) biçimle duruyor.
  if (lower.endsWith('i')) return lower.slice(0, -1);
  const syllables = (lower.match(VOWELS) ?? []).length;
  if (syllables >= 2 && /[^aeiou]a[nrk]$/.test(lower)) {
    return `${lower.slice(0, -2)}${lower.slice(-1)}`;
  }
  return lower;
}

/** Üç cins biçim. `irregular` verilirse (veriden) kural uygulanmaz. */
export function agreeAdjective(citation: string, irregular?: Partial<AdjectiveForms>): AdjectiveForms {
  const stem = adjectiveStem(citation);
  return {
    m: citation.toLowerCase(),
    f: irregular?.f ?? `${stem}a`,
    n: irregular?.n ?? `${stem}${PALATAL_END.test(stem) ? 'e' : 'o'}`,
  };
}

/** Sıfat + isim öbeği: "crvena jakna". */
export function adjectivePhrase(forms: AdjectiveForms, gender: Gender, noun: string): string {
  return `${forms[gender]} ${noun.toLowerCase()}`;
}
