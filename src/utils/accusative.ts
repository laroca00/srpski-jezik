import type { Gender } from '@/types/grammar';
import type { Messages } from '@/i18n';

/**
 * Akuzatif (tekil, A1 kapsamı): "Neyi? Kimi?" — geçişli fiilin nesnesi.
 *
 * Kural yine kazanıyor, hem de ezici farkla: A1'de biçim değiştiren TEK grup
 * -a ile biten dişil tekil isimlerdir (kafa → kafu). Cansız eril, nötr, ünsüzle
 * biten dişil (so, ponoć) ve çoğul-only isimler (vrata, naočare) aynen kalır.
 * Canlı eril isimler -a alır (brat → brata, prijatelj → prijatelja); -a ile
 * biten eril isimler dişil gibi -u alır (deda → dedu). Kuralın çözemediği
 * birkaç biçim (otac → oca) veriden gelir (`accusative`).
 *
 * Cinsiyet bu fonksiyona DIŞARIDAN verilir (nounData → getNounGender): So'nun
 * -o ile bitip dişil olması gibi istisnalar orada çözülür, burada tekrar
 * yazılmaz.
 */
export interface AccusativeInput {
  gender: Gender;
  pluralOnly?: boolean;
  animate?: boolean;
  /** Kuraldan türetilemeyen biçim (nounData'dan); verilirse kural uygulanmaz. */
  accusative?: string;
}

export function toAccusative(noun: string, { gender, pluralOnly = false, animate = false, accusative }: AccusativeInput): string {
  if (accusative) {
    return accusative;
  }
  if (pluralOnly) {
    return noun;
  }
  // -a ile biten eril isimler (deda, tata) dişiller gibi çekilir.
  if (gender === 'f' || (gender === 'm' && /a$/i.test(noun))) {
    return /a$/i.test(noun) ? `${noun.slice(0, -1)}${noun.endsWith('A') ? 'U' : 'u'}` : noun;
  }
  if (gender === 'm' && animate && !/[aeiou]$/i.test(noun)) {
    return `${noun}a`;
  }
  return noun;
}

/**
 * Soru köklerinde kullanılan geçişli fiiller. Hepsi somut eşya/yiyecekle
 * doğal cümle kurar ("Imam kafu", "Tražim ključ"). Öğretim ekranındaki örnek
 * çevirileri sözlükte (t.accusativeScreen.frameMeanings), fiile göre.
 */
export const ACCUSATIVE_FRAMES = [{ verb: 'Imam' }, { verb: 'Vidim' }, { verb: 'Tražim' }, { verb: 'Kupujem' }] as const;

/**
 * Dikkat dağıtıcılar: aynı ismin başka hâl ekleri (-u / yalın / -a / -e / -i).
 * Asıl tuzak "-u'yu her yere koymak"tır (vrata → *vratu) ve bunun tersi,
 * dişil ismi yalın bırakmaktır (*Imam kafa). İkisi de şıklarda bulunur.
 *
 * 2 harflik gövdeler (so → su, sa) gerçek ama alakasız Sırpça kelimeler
 * ürettiği için elenir; yeterli şık kalmazsa çağıran soru üretmez.
 */
export function accusativeDistractors(noun: string, correct: string): string[] {
  const lower = noun.toLowerCase();
  const stem = /[aeiou]$/.test(lower) ? lower.slice(0, -1) : lower;
  const candidates = [`${stem}u`, lower, `${stem}a`, `${stem}e`, `${stem}i`];
  const seen = new Set<string>([correct.toLowerCase()]);
  const result: string[] = [];
  for (const candidate of candidates) {
    if (candidate.length <= 2 || seen.has(candidate)) continue;
    seen.add(candidate);
    result.push(candidate);
  }
  return result;
}

/**
 * Cevaptan sonra gösterilen kısa gerekçe. Değişmeyen isimde açıklamasız doğru
 * cevap hiçbir şey öğretmez — öğrenci "-u'yu neden koymadım" sorusunun
 * cevabını görmeli.
 */
export function explainAccusative(t: Messages, noun: string, input: AccusativeInput): string {
  const accusative = toAccusative(noun, input).toLowerCase();
  const nominative = noun.toLowerCase();
  const copy = t.grammar.accusative;
  if (input.accusative) return copy.irregular(nominative, accusative);
  if (input.pluralOnly) return copy.pluralOnly(nominative, accusative);
  if (input.gender === 'm' && accusative !== nominative && /a$/.test(nominative)) return copy.masculineA(nominative, accusative);
  if (input.gender === 'f') {
    return accusative !== nominative ? copy.feminineA(nominative, accusative) : copy.feminineOther(nominative, accusative);
  }
  if (input.gender === 'm') {
    return input.animate ? copy.masculineAnimate(nominative, accusative) : copy.masculineInanimate(nominative, accusative);
  }
  return copy.neuter(nominative, accusative);
}
