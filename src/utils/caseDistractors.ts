import { shuffle } from './randomizers';

/**
 * Hâl sorularının çeldiricileri.
 *
 * Eski yöntem yalın hâlin naif gövdesine sabit sırayla ek yapıştırıyordu; iki açık
 * veriyordu: (1) yalın hâl hep şıktaydı ve soru kökünde zaten görünüyordu, (2) gövdesi
 * değişen kelimede (otac → oca) doğru cevap "tek farklı gövdeli şık" olarak göze
 * batıyordu. Burada havuz üç kaynaktan gelir ve karıştırılır:
 *  - aynı kelimenin öteki hâllerdeki gerçek biçimleri (öğrenci hâli bilmeli, eki değil),
 *  - doğru cevabın kendi gövdesine başka ekler (gövde ipucunu öldürür),
 *  - eski naif adaylar (yedek).
 * Yalın hâl yalnızca doğru cevapsa ya da havuz yetmezse şık olur.
 */

const STEM_ENDINGS = ['a', 'u', 'e', 'i', 'om', 'em', 'o'] as const;

/** Tekil hâl ekini atar: "ocem" → "oc", "kuću" → "kuć". */
export function formStem(form: string): string {
  return form.replace(/(om|em|[aeiou])$/, '');
}

export interface CaseDistractorInput {
  correct: string;
  nominative: string;
  /** Aynı kelimenin öteki hâllerdeki doğru biçimleri. */
  otherForms: readonly string[];
  /** Eski kural tabanlı adaylar; yalnızca havuzu doldurmak için. */
  naive: readonly string[];
  /** Her zaman şıka giren bilinçli tuzaklar (ör. çoğul-only "vrata" → "vratu"). */
  traps?: readonly string[];
  count?: number;
}

export function caseDistractors({ correct, nominative, otherForms, naive, traps = [], count = 3 }: CaseDistractorInput): string[] {
  const answer = correct.toLowerCase();
  const nom = nominative.toLowerCase();
  const picked: string[] = [];
  const usable = (form: string) => form.length > 2 && form !== answer && form !== nom && !picked.includes(form);
  const take = (forms: readonly string[], limit: number) => {
    for (const form of forms) {
      if (picked.length >= count || limit <= 0) return;
      const lower = form.toLowerCase();
      if (!usable(lower)) continue;
      picked.push(lower);
      limit--;
    }
  };

  const real = shuffle([...otherForms]);
  // Çok kelimeli isimde ("Glavno jelo") gövde oyunu sıfatı bozar; orada yalnızca gerçek ve naif biçimler.
  const sameStem = answer.includes(' ') ? [] : shuffle(STEM_ENDINGS.map((ending) => `${formStem(answer)}${ending}`));
  const fallback = shuffle([...naive]);

  take(traps, traps.length);
  take(real, 1);
  take(sameStem, 1);
  take(shuffle([...real, ...sameStem, ...fallback]), count);
  if (picked.length < count && nom !== answer && nom.length > 2) picked.push(nom);
  return picked;
}
