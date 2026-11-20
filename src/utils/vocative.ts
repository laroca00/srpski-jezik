import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';

/**
 * Vokativ (hitap hâli) tekil, A1 kapsamı: seslenilen kişi. "Zdravo, brate!",
 * "Hvala, mama… sestro!", "Dobar dan, profesore!". Kural:
 *
 * - eril sert ünsüz → +e (brat → brate, profesor → profesore, šef → šefe)
 * - eril k / g / h → č / ž / š + e (radnik → radniče, učenik → učeniče)
 * - eril -ac → -če (prodavac → prodavče, glumac → glumče, kupac → kupče)
 * - eril yumuşak ünsüz (j, lj, nj, č, ć, š, ž, đ, dž) → +u (muž → mužu,
 *   prijatelj → prijatelju, vozač → vozaču)
 * - eril -ar / -er (meslek eki) → +u (konobaru, frizeru); -e de yaygın,
 *   bu kelimeler quizde sorulmaz (`vocativeData.VOCATIVE_DOUBLE_FORM_IDS`)
 * - -a ile biten dişil → -o (sestra → sestro, majka → majko, baka → bako)
 * - -ica → -ice (učenica → učenice, konobarica → konobarice)
 * - -a ile biten eril (deda, komšija) → değişmez (dedo / komšijo da var)
 * - nötr → değişmez (dete → dete)
 * - ünsüzle biten dişil → +i
 *
 * Kuralın çözemediği iki biçim (oče, pišče) veride, wordId ile.
 */
export interface VocativeInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Kuraldan türetilemeyen biçim (vocativeData'dan). */
  vocative?: string;
}

const SOFT_ENDINGS = ['lj', 'nj', 'dž', 'j', 'č', 'ć', 'š', 'ž', 'đ'];
const VELAR_SHIFT: Record<string, string> = { k: 'č', g: 'ž', h: 'š' };

/** Sözlük biçiminin baş harfi büyükse sonuç da büyük başlar (Srbin → Srbine). */
function keepCase(source: string, result: string): string {
  return source[0] === source[0].toUpperCase() ? result[0].toUpperCase() + result.slice(1) : result;
}

export function toVocative(noun: string, { gender, pluralOnly = false, vocative }: VocativeInput): string {
  if (vocative) return keepCase(noun, vocative);
  const lower = noun.toLowerCase();
  if (pluralOnly || gender === 'n') return noun;
  if (lower.endsWith('a')) {
    if (gender === 'm') return noun;
    if (lower.endsWith('ica') && lower.length > 4) return keepCase(noun, `${lower.slice(0, -1)}e`);
    return keepCase(noun, `${lower.slice(0, -1)}o`);
  }
  if (gender === 'f') return keepCase(noun, `${lower}i`);
  if (lower.endsWith('ac')) return keepCase(noun, `${lower.slice(0, -2)}če`);
  const last = lower.slice(-1);
  if (VELAR_SHIFT[last]) return keepCase(noun, `${lower.slice(0, -1)}${VELAR_SHIFT[last]}e`);
  if (SOFT_ENDINGS.some((ending) => lower.endsWith(ending))) return keepCase(noun, `${lower}u`);
  if (lower.endsWith('ar') || lower.endsWith('er')) return keepCase(noun, `${lower}u`);
  return keepCase(noun, `${lower}e`);
}

/**
 * Dikkat dağıtıcılar: aynı ismin başka ekleri. Asıl tuzaklar yalın hâl
 * (*Zdravo, brat!), -e / -u karışıklığı (*muže, *bratu), dişilde -o yerine
 * -e / -u (*sestre) ve ses değişimini unutmak (*radnike).
 */
export function vocativeDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const candidates = [lower, `${stem}e`, `${stem}u`, `${stem}o`];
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
export function explainVocative(t: Messages, noun: string, input: VocativeInput): string {
  const vocative = toVocative(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.vocative;
  if (input.vocative) return copy.irregular(nominative, vocative);
  if (vocative === nominative) return copy.unchanged(nominative);
  if (nominative.endsWith('ica')) return copy.ica(nominative, vocative);
  if (nominative.endsWith('a')) return copy.feminineA(nominative, vocative);
  if (input.gender === 'f') return copy.feminineOther(nominative, vocative);
  if (nominative.endsWith('ac')) return copy.ac(nominative, vocative);
  if (VELAR_SHIFT[nominative.slice(-1)]) return copy.velar(nominative, vocative);
  if (vocative.endsWith('u')) return copy.soft(nominative, vocative);
  return copy.masculine(nominative, vocative);
}
