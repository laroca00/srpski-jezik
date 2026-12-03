import type { Person } from '@/types/grammar';
import type { Messages } from '@/i18n';
import { CONJUGATIONS, PERSONS } from '@data/conjugationData';

/**
 * Gelecek zaman (futur I) = "hteti" fiilinin kısa (klitik) biçimi + mastar:
 * "Ja ću raditi", "Sutra ćemo putovati". Fiil cümlenin başına gelince
 * kısa biçim mastarla KAYNAŞIR ve mastarın sonundaki -ti düşer: "Radiću
 * sutra", "Putovaćemo sutra" (yazımda bitişik).
 *
 * Kural yine kazandı: 90 fiilin 81'i yalnızca "-ti at, ću ekle" ile çözülür.
 * Elle yazılan biçimler: jesti → ješću (s + ć → šć, kural *jesću verirdi); 26 Kasım'dan
 * beri aynı olayla presesti → presešću ve odvesti → odvešću.
 * -ći ile biten sekiz fiil (ići, doći, moći, reći, naći, ući, izaći, otići)
 * kaynaşmaz, ayrı yazılır: "Ići ću", "Doći ćemo" — kural bunu ayrı dal olarak
 * bilir, istisna listesine girmez.
 *
 * Kısa biçimler AYRICA tanımlanmaz: `conjugationData`'daki Hteti çekiminden
 * (hoću, hoćeš…) baştaki "ho" atılarak okunur — tek doğruluk kaynağı orası.
 */

/** Kaynaşık biçimi kuraldan farklı olan fiiller, wordId ile. Değer: 1. tekil gövdesi ("ješ" + ću). */
const FUSED_STEM_EXCEPTIONS: Readonly<Record<string, string>> = {
  verbs_004: 'ješ', // Jesti → ješću (*jesću)
  directions_023: 'preseš', // Presesti → presešću (*presesću), jesti gibi
  directions_031: 'odveš', // Odvesti → odvešću (*odvesću)
  education_031: 'paš', // Pasti → pašću (*pasću), jesti gibi (28 Kasım)
  relationships_033: 'razveš', // Razvesti se → razvešću se (*razvesću se), odvesti gibi (28 Kasım)
  relationships_036: 'sreš', // Sresti → srešću (*sresću), jesti gibi
  aspect_005: 'preveš', // Prevesti → prevešću (*prevesću), odvesti gibi (29 Kasım)
  aspect_011: 'poješ', // Pojesti → poješću (*pojesću), jesti gibi
  aspect_046: 'seš', // Sesti → sešću (*sesću)
  motion_028: 'doveš', // Dovesti → dovešću (*dovesću), odvesti gibi
  chores_019: 'meš', // Mesti → mešću (*mesću), jesti gibi (3 Aralık)
  hobbies_029: 'pleš', // Plesti → plešću (*plesću), mesti gibi (3 Aralık)
  family2_034: 'odraš', // Odrasti → odrašću (*odrasću), rasti → rašću gibi (3 Aralık)
};

const HTETI_ID = 'verbs_026';

/** Kısa yardımcı biçimler: ja ću, ti ćeš, on će, mi ćemo, vi ćete, oni će. */
export function futureAuxiliary(person: Person): string {
  const hteti = CONJUGATIONS.find((entry) => entry.wordId === HTETI_ID);
  if (!hteti) throw new Error('Hteti çekimi bulunamadı');
  return hteti.forms[person].replace(/^ho/, '');
}

/** "ja ću raditi" — yardımcı fiil önde, mastar arkada (dönüşlüde: "ja ću se igrati"). */
export function futurePhrase(person: Person, infinitive: string): string {
  const pronoun = PERSONS.find((item) => item.person === person)?.pronoun ?? person;
  const reflexive = / se$/.test(infinitive);
  const base = infinitive.replace(/ se$/, '').toLowerCase();
  return `${pronoun} ${futureAuxiliary(person)}${reflexive ? ' se' : ''} ${base}`;
}

/** -ći ile biten fiil kaynaşmaz: "ići ću". */
export function isSeparateFuture(infinitive: string): boolean {
  return infinitive.replace(/ se$/, '').toLowerCase().endsWith('ći');
}

/**
 * Kaynaşık biçim (fiil cümle başında): radiću, putovaćemo, igraću se;
 * -ći fiillerinde ayrı yazım: ići ću, doći ćemo.
 */
export function fusedFuture(wordId: string, infinitive: string, person: Person): string | null {
  const reflexive = / se$/.test(infinitive);
  const base = infinitive.replace(/ se$/, '').toLowerCase();
  const auxiliary = futureAuxiliary(person);
  const suffix = reflexive ? ' se' : '';
  if (isSeparateFuture(base)) return `${base} ${auxiliary}${suffix}`;
  const stem = FUSED_STEM_EXCEPTIONS[wordId] ?? (base.endsWith('ti') ? base.slice(0, -2) : null);
  if (stem === null) return null;
  return `${stem}${auxiliary}${suffix}`;
}

export function isFutureIrregular(wordId: string): boolean {
  return wordId in FUSED_STEM_EXCEPTIONS;
}

/** Cevaptan sonra gösterilen kısa gerekçe. */
export function explainFuture(t: Messages, wordId: string, infinitive: string, person: Person, kind: 'auxiliary' | 'fused'): string {
  const copy = t.grammar.future;
  const auxiliary = futureAuxiliary(person);
  if (kind === 'auxiliary') return copy.auxiliary(auxiliary, infinitive.replace(/ se$/, '').toLowerCase());
  const fused = fusedFuture(wordId, infinitive, person) ?? '';
  if (isFutureIrregular(wordId)) return copy.irregular(infinitive.toLowerCase(), fused);
  if (isSeparateFuture(infinitive)) return copy.separate(infinitive.toLowerCase(), fused);
  return copy.fused(infinitive.replace(/ se$/, '').toLowerCase(), fused);
}
