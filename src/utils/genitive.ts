import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';

/**
 * Genitiv tekil (A1 kapsamı): "Čega nema? Odakle? Kod koga?" — yokluk (nema
 * hleba), köken (iz Beograda, sa posla), birinin yanı (kod lekara), süre
 * sınırı (do petka) ve miktar (čaša vode).
 *
 * Kural yine kazanıyor:
 * - eril ünsüz → +a (grad → grada); -o ile biten eril (auto) → -a (auta)
 * - nötr -o / -e → -a (mleko → mleka, more → mora)
 * - -a ile biten dişil (ve deda gibi -a'lı eril) → -e (škola → škole)
 *   Lokativdeki k/g/h ses değişimi YOKTUR: banka → banke (*bance değil).
 * - ünsüzle biten dişil → +i (jesen → jeseni, ponoć → ponoći)
 * - çoğul-only: nötr -a aynı kalır (vrata → vrata), dişil -e → -a (naočare → naočara)
 * - -ac ile biten eril isimde "kayan a" düşer (novac → novca)
 *
 * Kuralın çözemediği biçimler veriden gelir (`genitive`): -ak'taki kayan a
 * (petak → petka ama oblak → oblaka), -et / -en genişlemesi (dete → deteta,
 * vreme → vremena), -l'li gövde (sto → stola, posao → posla), so → soli.
 *
 * Çoğul genitif (kilo jabuka, mnogo ljudi) A1'de bilinçli olarak yok: hem
 * ekleri farklı (-a, -i, -iju) hem gövdeleri sık değişiyor.
 *
 * Cinsiyet DIŞARIDAN verilir (nounData → getNounGender), lokativdeki gibi.
 */
export interface GenitiveInput {
  gender: Gender;
  pluralOnly?: boolean;
  /** Kuraldan türetilemeyen biçim (nounData'dan); verilirse kural uygulanmaz. */
  genitive?: string;
}

export function toGenitive(noun: string, { gender, pluralOnly = false, genitive }: GenitiveInput): string {
  if (genitive) {
    return genitive;
  }
  const stem = noun.slice(0, -1);
  if (pluralOnly) {
    // Çoğul genitif: dişil -e → -a; nötr -a zaten genitif biçiminde.
    return gender === 'f' && /e$/i.test(noun) ? `${stem}a` : noun;
  }
  // -a ile biten eril isimler (deda) dişiller gibi çekilir.
  if (gender !== 'n' && /a$/i.test(noun)) {
    return `${stem}e`;
  }
  if (gender === 'f') {
    return `${noun}i`;
  }
  if (/[oe]$/i.test(noun)) {
    return `${stem}a`;
  }
  if (gender === 'm' && /[^aeiou]ac$/i.test(noun) && noun.length > 4) {
    return `${noun.slice(0, -2)}ca`;
  }
  return `${noun}a`;
}

/**
 * Dikkat dağıtıcılar: aynı ismin başka ekleri. Asıl tuzaklar dişilde -a'yı
 * -i ile karıştırmak (*školi: lokativ), erilde lokativin -u'su, ses değişimini
 * genitife de taşımak (*bance) ve ismi yalın bırakmaktır.
 */
export function genitiveDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const softened = stem.replace(/k$/, 'c').replace(/g$/, 'z');
  const candidates = [`${stem}i`, `${stem}u`, `${stem}a`, `${stem}e`, lower, `${softened}e`, `${stem}om`];
  const seen = new Set<string>([correct.toLowerCase()]);
  const result: string[] = [];
  for (const candidate of candidates) {
    if (candidate.length <= 2 || seen.has(candidate)) continue;
    seen.add(candidate);
    result.push(candidate);
  }
  return result;
}

/** Cevaptan sonra gösterilen kısa gerekçe (lokativdeki ilkeyle aynı). */
export function explainGenitive(t: Messages, noun: string, input: GenitiveInput): string {
  const genitive = toGenitive(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.genitive;
  if (input.genitive) return copy.irregular(nominative, genitive);
  if (input.pluralOnly) return copy.pluralOnly(nominative, genitive);
  if (/a$/.test(nominative) && input.gender !== 'n') return copy.feminineA(nominative, genitive);
  if (input.gender === 'f') return copy.feminineOther(nominative, genitive);
  if (input.gender === 'm' && /[^aeiou]ac$/.test(nominative) && nominative.length > 4) return copy.fleetingA(nominative, genitive);
  return input.gender === 'm' ? copy.masculine(nominative, genitive) : copy.neuter(nominative, genitive);
}
