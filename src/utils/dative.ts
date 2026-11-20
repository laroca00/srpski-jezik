import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';
import { hasSibilarization, toLocative } from './locative';

/**
 * Datif tekil (A1 kapsamı): "Kome? Čemu?" — verilen / yardım edilen kişi
 * (dajem poklon bratu, pomažem majci, pišem pismo prijatelju) ve "prema"
 * ile yön (idem prema školi).
 *
 * Tekilde datif ile lokativin ekleri BİREBİR aynıdır (Sırpça dilbilgileri bu
 * ikisini "DL" diye tek sütunda verir): bratu / o bratu, majci / o majci,
 * ocu / o ocu, detetu / o detetu. Ayrı bir kural ya da ayrı bir istisna
 * listesi yazmak aynı 39 istisnayı ikinci kez kopyalamak olurdu ve iki liste
 * zamanla birbirinden kayardı; bu yüzden biçim lokativin kuralından ve
 * lokativin istisnalarından (`nounData` → `locative`) gelir. Doğruluk yine
 * bağımsız bir tabloyla sınanır (`__tests__/dative.test.ts`): tablo lokativden
 * kopyalanmadı, datif olarak yazıldı.
 *
 * - eril ve nötr → -u (brat → bratu, selo → selu, more → moru)
 * - -a ile biten dişil (ve deda / komšija gibi -a'lı eril) → -i, k/g/h gövdede
 *   ses değişir (majka → majci, knjiga → knjizi); baka / ćerka değişmez (veride)
 * - ünsüzle biten dişil → -i (jesen → jeseni)
 * - -ac ile biten erilde kayan a düşer (prodavac → prodavcu)
 * - çoğul → -ima / -ama (roditelji → roditeljima)
 */
export interface DativeInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Lokativin kuraldan türetilemeyen biçimi (nounData'dan); tekilde datifle aynıdır. */
  locative?: string;
}

export function toDative(noun: string, input: DativeInput): string {
  return toLocative(noun, input);
}

/**
 * Dikkat dağıtıcılar: aynı ismin başka ekleri. Datifin asıl tuzakları
 * akuzatif (*majku: "kimi?" ile "kime?" karışır), genitif (*majke), ses
 * değişimini unutmak (*majki) ve ismi yalın bırakmaktır. Lokativ şık olamaz:
 * biçimi doğru cevapla aynı.
 */
export function dativeDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const candidates = [`${stem}u`, `${stem}i`, `${stem}e`, `${stem}a`, lower, `${stem}om`];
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
export function explainDative(t: Messages, noun: string, input: DativeInput): string {
  const dative = toDative(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.dative;
  if (input.locative) return copy.irregular(nominative, dative);
  if (input.pluralOnly) return copy.plural(nominative, dative);
  if (hasSibilarization(noun, input)) return copy.sibilarization(nominative, dative);
  if (/a$/.test(nominative) && input.gender !== 'n') return copy.feminineA(nominative, dative);
  if (input.gender === 'f') return copy.feminineOther(nominative, dative);
  return copy.masculine(nominative, dative);
}
