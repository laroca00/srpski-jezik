import { toLatin } from './transliterate';

/**
 * Yazma alıştırmasında (typing) kullanıcının yazdığını beklenen kelimeyle
 * karşılaştırır.
 *
 * - `exact`: birebir (büyük/küçük harf, baş/son boşluk ve sondaki noktalama hariç).
 * - `diacritics`: yalnızca š/č/ć/ž/đ işaretleri eksik ya da karışık ("cao" ↔ "ćao").
 *   Çoğu telefon klavyesinde bu harfler yok; A1 öğrencisini klavyesi yüzünden
 *   cezalandırmak yerine doğru sayılır ama doğru yazım ayrıca gösterilir.
 * - `typo`: tek harflik yazım hatası (≥5 harfli kelimelerde). Kısa kelimede tek
 *   harf farkı başka bir kelime demek olabilir (sok ↔ sto), o yüzden orada
 *   tolerans yok.
 * - `wrong`: diğer her şey.
 *
 * Kiril yazan kullanıcının cevabı önce Latin'e çevrilir — karşılaştırma her
 * zaman Latin kaynak değer üzerinden yapılır (bkz. utils/transliterate.ts).
 */
export type TypedAnswerGrade = 'exact' | 'diacritics' | 'typo' | 'wrong';

const DIACRITIC_BASE: Record<string, string> = {
  š: 's',
  č: 'c',
  ć: 'c',
  ž: 'z',
  đ: 'dj',
};

function normalize(text: string): string {
  return toLatin(text)
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function stripDiacritics(text: string): string {
  return text.replace(/[ščćžđ]/g, (char) => DIACRITIC_BASE[char] ?? char);
}

/** "đ" klavyede genelde "dj" ya da "d" yazılır; ikisi de kabul edilir. */
function diacriticVariants(expected: string): string[] {
  const base = stripDiacritics(expected);
  return expected.includes('đ') ? [base, stripDiacritics(expected.replace(/đ/g, 'd'))] : [base];
}

export function levenshtein(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = previous[j];
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[b.length];
}

const TYPO_MIN_LENGTH = 5;

export function gradeTypedAnswer(input: string, expected: string): TypedAnswerGrade {
  const given = normalize(input);
  const target = normalize(expected);
  if (!given) return 'wrong';
  if (given === target) return 'exact';

  const givenBase = stripDiacritics(given);
  if (diacriticVariants(target).includes(givenBase)) return 'diacritics';

  if (target.length >= TYPO_MIN_LENGTH && levenshtein(givenBase, stripDiacritics(target)) === 1) return 'typo';
  return 'wrong';
}

export function isAcceptedGrade(grade: TypedAnswerGrade): boolean {
  return grade !== 'wrong';
}

/** Kullanıcının biçimden önce yazabileceği zamirler ("ja govorim"). */
const PRONOUNS = new Set(['ja', 'ti', 'on', 'ona', 'ono', 'mi', 'vi', 'oni', 'one']);

/**
 * Çekimli biçim yazma (conjugation_typing): işaret eksikliği kabul, yazım
 * hatası toleransı YOK — aynı fiilin biçimleri tek harfle ayrılır
 * (govorim ↔ govoriš ↔ govori), "typo" sayılsa yanlış kişi doğru geçerdi.
 * Biçimin önüne zamir yazılmışsa atılır.
 */
export function gradeConjugatedForm(input: string, expected: string): TypedAnswerGrade {
  const words = normalize(input).split(' ');
  while (words.length > 1 && PRONOUNS.has(words[0])) words.shift();
  const grade = gradeTypedAnswer(words.join(' '), expected);
  return grade === 'typo' ? 'wrong' : grade;
}
