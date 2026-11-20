import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';

/**
 * İnstrumental tekil (A1 kapsamı): "S kim? Čime?" — birlikte olunan kişi
 * (sa bratom), ulaşım (idem autobusom), araç (pišem olovkom), eşlik eden
 * yiyecek (kafa sa mlekom) ve konum edatları (za stolom, pred školom).
 *
 * Kural yine kazanıyor:
 * - eril sert ünsüz → +om (grad → gradom); -o ile biten eril (auto) → -om
 * - eril yumuşak ünsüz (č ć š ž đ j, lj, nj, c) → +em (muž → mužem, prijatelj → prijateljem)
 * - -ac ile biten eril isimde "kayan a" düşer ve -em gelir (novac → novcem)
 * - nötr -o → -om (selo → selom), nötr -e → -em (more → morem)
 * - -a ile biten dişil (ve deda gibi -a'lı eril) → -om (škola → školom); ses değişimi YOK
 * - ünsüzle biten dişil → +i (jesen → jeseni, radost → radosti). İki biçim de
 *   doğru (-i / -ju): tek ünsüzlü gövdede norm -ju olduğu için so → solju,
 *   reč → rečju, ljubav → ljubavlju veride. Bu sınıf instrumental quizinde
 *   sorulmaz: "ljubavi" yanlış şık olarak çıkarsa aslında doğru olurdu.
 * - çoğul-only: nötr -a → -ima (vrata → vratima), dişil -e → -ama (pantalone → pantalonama);
 *   naočare → naočarima veride, lokativdeki gibi
 *
 * Yumuşak ünsüzden sonra önceki hecede e varsa standart -om'a da izin verir
 * (mesecem / mesecom, muzejem / muzejom). Kural tutarlılık için -em verir; bu
 * kelimeler quizde sorulmaz (bkz. instrumentalData).
 *
 * Cinsiyet DIŞARIDAN verilir (nounData → getNounGender), öteki hâllerdeki gibi.
 */
export interface InstrumentalInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Kuraldan türetilemeyen biçim (nounData'dan); verilirse kural uygulanmaz. */
  instrumental?: string;
}

/** Bu harflerden sonra eril / nötr ek -om değil -em olur. lj, nj, dž son harfleriyle (j, ž) yakalanır. */
const SOFT_ENDING = /[čćšžđjc]$/i;

export function hasSoftEnding(noun: string): boolean {
  return SOFT_ENDING.test(noun);
}

export function toInstrumental(noun: string, { gender, pluralOnly = false, instrumental }: InstrumentalInput): string {
  if (instrumental) {
    return instrumental;
  }
  const stem = noun.slice(0, -1);
  if (pluralOnly) {
    if (gender === 'f' && /e$/i.test(noun)) return `${stem}ama`;
    return /a$/i.test(noun) ? `${stem}ima` : noun;
  }
  // -a ile biten eril isimler (deda) dişiller gibi çekilir.
  if (gender !== 'n' && /a$/i.test(noun)) {
    return `${stem}om`;
  }
  if (gender === 'f') {
    return `${noun}i`;
  }
  if (/o$/i.test(noun)) {
    return `${stem}om`;
  }
  if (/e$/i.test(noun)) {
    return `${stem}em`;
  }
  if (gender === 'm' && /[^aeiou]ac$/i.test(noun) && noun.length > 4) {
    return `${noun.slice(0, -2)}cem`;
  }
  return hasSoftEnding(noun) ? `${noun}em` : `${noun}om`;
}

/**
 * Dikkat dağıtıcılar: aynı ismin başka ekleri. Asıl tuzaklar yumuşak ünsüzden
 * sonra -om (*mužom) ya da sert ünsüzden sonra -em (*gradem), lokativin -u'su
 * ve genitifin -a / -e'si, bir de ismi yalın bırakmaktır.
 */
export function instrumentalDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const candidates = [`${stem}om`, `${stem}em`, `${stem}u`, `${stem}a`, `${stem}e`, lower, `${stem}i`];
  const seen = new Set<string>([correct.toLowerCase()]);
  const result: string[] = [];
  for (const candidate of candidates) {
    if (candidate.length <= 2 || seen.has(candidate)) continue;
    seen.add(candidate);
    result.push(candidate);
  }
  return result;
}

/** Cevaptan sonra gösterilen kısa gerekçe (öteki hâllerdeki ilkeyle aynı). */
export function explainInstrumental(t: Messages, noun: string, input: InstrumentalInput): string {
  const instrumental = toInstrumental(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.instrumental;
  if (input.instrumental) return copy.irregular(nominative, instrumental);
  if (input.pluralOnly) return copy.pluralOnly(nominative, instrumental);
  if (/a$/.test(nominative) && input.gender !== 'n') return copy.feminineA(nominative, instrumental);
  if (input.gender === 'f') return copy.feminineOther(nominative, instrumental);
  if (input.gender === 'n' || /o$/.test(nominative)) return copy.neuter(nominative, instrumental);
  if (/[^aeiou]ac$/.test(nominative) && nominative.length > 4) return copy.fleetingA(nominative, instrumental);
  return hasSoftEnding(nominative) ? copy.masculineSoft(nominative, instrumental) : copy.masculine(nominative, instrumental);
}
