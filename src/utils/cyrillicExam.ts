import type { VocabularyItem } from '@/types/vocabulary';
import { LOOKALIKES } from './cyrillicBuilder';
import { toCyrillic, toLatin } from './transliterate';

/**
 * Kiril alfabesi konu sınavı (Ö5). Saf katman: kelime okuma ve yazma sorularının
 * şıkları. Soru nesnesi quizService'te kurulur.
 *
 * Okuma (Kiril → Latin) şıkları yeni başlayanın tipik yanlış okuması: harfi
 * benzediği Latin harf gibi okumak (В → b, Н → h, Р → p, П → n) ya da Türk
 * kulağının karıştırdığı çiftler (ч / ћ, ђ / џ, љ / њ). Rastgele başka kelime
 * şık olsaydı ilk harfe bakıp cevaplanırdı (eski script_match sorusu öyle).
 */
export const CYRILLIC_MISREADINGS: Readonly<Record<string, readonly string[]>> = {
  в: ['b'],
  н: ['h'],
  р: ['p'],
  с: ['c'],
  п: ['n'],
  и: ['n'],
  ч: ['ć'],
  ћ: ['č'],
  ђ: ['dž'],
  џ: ['đ'],
  љ: ['nj'],
  њ: ['lj'],
  ж: ['š'],
  ш: ['ž'],
};

const capitalizeLike = (source: string, value: string) => (source !== source.toLowerCase() ? value.charAt(0).toUpperCase() + value.slice(1) : value);

/** Sınavda okunabilecek / yazılabilecek kelime: tek kelime, 4-8 harf, kolay, hepsi Kiril'e döner. */
export function isScriptExamWord(word: VocabularyItem): boolean {
  if (word.serbian.includes(' ') || word.difficulty > 2) return false;
  const letters = Array.from(toCyrillic(word.serbian));
  return letters.length >= 4 && letters.length <= 8 && letters.every((letter) => /[Ѐ-ӿ]/.test(letter));
}

/**
 * Harf harf hizalama: Kiril harfleri ve her birinin Latin karşılığı. Birleşimi
 * kelimenin kendisi değilse (digraf istisnası) null: şık kurulamaz.
 */
function aligned(latin: string): { cyrillic: string[]; latin: string[] } | null {
  const cyrillic = Array.from(toCyrillic(latin));
  const parts = cyrillic.map((letter) => toLatin(letter));
  return parts.join('') === latin ? { cyrillic, latin: parts } : null;
}

/** "вода" okunuşunun yanlış şıkları: bir harf yanlış okunmuş ("boda"). Doğruyla aynı olan düşer. */
export function readingDistractors(latin: string): string[] {
  const letters = aligned(latin);
  if (!letters) return [];
  const out = new Set<string>();
  letters.cyrillic.forEach((letter, index) => {
    for (const wrong of CYRILLIC_MISREADINGS[letter.toLowerCase()] ?? []) {
      const parts = [...letters.latin];
      parts[index] = capitalizeLike(letter, wrong);
      out.add(parts.join(''));
    }
  });
  out.delete(latin);
  return [...out];
}

/** "voda" yazımının yanlış şıkları: bir harf benzeriyle değişmiş ("бода", "вона"). */
export function writingDistractors(latin: string): string[] {
  const letters = aligned(latin);
  if (!letters) return [];
  const correct = letters.cyrillic.join('');
  const out = new Set<string>();
  letters.cyrillic.forEach((letter, index) => {
    for (const wrong of LOOKALIKES[letter.toLowerCase()] ?? []) {
      const parts = [...letters.cyrillic];
      parts[index] = letter !== letter.toLowerCase() ? wrong.toUpperCase() : wrong;
      out.add(parts.join(''));
    }
  });
  out.delete(correct);
  return [...out];
}

/** İki yazımın farklı olduğu ilk harf: "кућа" / "куча" → ["ћ", "ч"]. Açıklama bu harfi söyler. */
export function firstDifference(right: string, wrong: string): [string, string] | null {
  const a = Array.from(right);
  const b = Array.from(wrong);
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    if (a[index] !== b[index]) return [a[index] ?? '', b[index] ?? ''];
  }
  return null;
}
