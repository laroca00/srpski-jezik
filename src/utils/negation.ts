import type { Person } from '@/types/grammar';
import { getConjugation } from '@data/conjugationData';
import { BITI_ID, BITI_LONG, BITI_QUESTION, FUSED_NEGATIVES } from '@data/negationData';

/**
 * Olumsuzluk ve evet/hayır sorusu. Kural:
 * - biti, imati, hteti olumsuzlukla kaynaşır: nisam, nemam, neću (tablodan);
 * - öteki fiiller ayrı "ne" alır: ne govorim, ne igram se;
 * - soru: "Da li + fiil" ya da "fiil + li" (Da li govoriš? / Govoriš li?);
 *   biti'de "Jesi li", 3. tekilde "Je li";
 * - kısa cevap fiille: Da, govorim. / Ne, ne govorim. Biti'de uzun biçim:
 *   Da, jesam. / Ne, nisam.
 */

function presentForm(wordId: string, person: Person): string {
  const form = getConjugation(wordId)?.forms[person];
  if (!form) throw new Error(`Çekimi olmayan fiil: ${wordId}`);
  return form;
}

/** Olumsuzlukla kaynaşan fiil mi (biti, imati, hteti)? */
export function hasFusedNegative(wordId: string): boolean {
  return wordId in FUSED_NEGATIVES;
}

/** Olumsuz şimdiki zaman: nisam, nemaš, neće; ne govorim, ne igram se. */
export function negativePresent(wordId: string, person: Person): string {
  const fused = FUSED_NEGATIVES[wordId]?.[person];
  return fused ?? `ne ${presentForm(wordId, person)}`;
}

/**
 * "li" sorusunun başı: Govoriš li, Igraš li se, Jesi li, Je li.
 * Dönüşlü "se" klitik dizisinde li'den sonra gelir (Igraš li se?).
 */
export function liQuestion(wordId: string, person: Person): string {
  if (wordId === BITI_ID) return BITI_QUESTION[person];
  const [verb, ...rest] = presentForm(wordId, person).split(' ');
  return [verb, 'li', ...rest].join(' ');
}

/**
 * "Da li" sorusunun başı: Da li govoriš, Da li si (biti kısa biçimle).
 * Dönüşlü "se" li'nin hemen arkasına, fiilin önüne geçer: Da li se igrate?
 * (*Da li igrate se).
 */
export function daLiQuestion(wordId: string, person: Person): string {
  const [verb, ...clitics] = presentForm(wordId, person).split(' ');
  return ['da li', ...clitics, verb].join(' ');
}

/** Kısa cevap: Da, jesam / Ne, nisam; Da, imam / Ne, nemam; Da, znam / Ne, ne znam. */
export function shortAnswer(wordId: string, person: Person, positive: boolean): string {
  if (!positive) return `Ne, ${negativePresent(wordId, person)}.`;
  const form = wordId === BITI_ID ? BITI_LONG[person] : presentForm(wordId, person);
  return `Da, ${form}.`;
}
