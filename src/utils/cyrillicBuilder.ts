import { toCyrillic } from './transliterate';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * "Kiril'le yaz" oyunu: Latin kelime gösterilir, öğrenci karışık Kiril harf taşlarıyla
 * kelimeyi kurar. Okumayı tanımaktan yazmaya geçirir. Taşlara görünüşü ya da sesi
 * karışan tuzak harfler eklenir (в/б, р/п, н/и, ц/ч, ћ/ђ, љ/л): ezberleyen değil
 * gerçekten okuyan geçer. Digraflar (lj, nj, dž) tek Kiril harfi olduğu için taş da tek.
 */
export const CYRILLIC_ROUNDS = 10;
const MAX_LETTERS = 7;
const DISTRACTOR_COUNT = 3;

/**
 * Karışan çiftler: hem görünüş (в/б, р/п, н/и) hem Türk kulağı (ц/ч, ћ/ч, ђ/џ). Yalnızca
 * Sırpça alfabenin 30 harfi: Rusçadaki й, щ, ь, ы gibi harfler öğrenciye gösterilmez.
 */
export const LOOKALIKES: Readonly<Record<string, readonly string[]>> = {
  в: ['б', 'д'],
  б: ['в', 'д'],
  р: ['п', 'ф'],
  п: ['р', 'н'],
  н: ['и', 'п'],
  и: ['н', 'п'],
  ц: ['ч', 'џ'],
  ч: ['ћ', 'ц'],
  ћ: ['ч', 'ђ'],
  ђ: ['џ', 'ћ'],
  џ: ['ђ', 'ц'],
  љ: ['л', 'њ'],
  њ: ['н', 'љ'],
  л: ['љ', 'д'],
  х: ['ж', 'к'],
  ж: ['х', 'ш'],
  ш: ['ж', 'ч'],
  с: ['ц', 'з'],
  у: ['ч', 'ј'],
  ј: ['у', 'л'],
};
const FALLBACK = ['б', 'д', 'ж', 'ш', 'ћ', 'ђ', 'љ', 'њ'];

/**
 * "Hecele" (Latin) modu: kelime gösterilmez, anlamı ve sesi verilir; Latin taşlarla yazılır.
 * Tuzaklar Türk öğrencinin karıştırdığı işaretli harfler. lj, nj, dž tek harf (tek taş).
 */
export type BuildScript = 'cyrillic' | 'latin';
const LATIN_LOOKALIKES: Record<string, readonly string[]> = {
  č: ['ć', 'c'],
  ć: ['č', 'c'],
  c: ['č', 'ć'],
  š: ['s'],
  s: ['š'],
  ž: ['z'],
  z: ['ž'],
  đ: ['dž', 'd'],
  dž: ['đ', 'ž'],
  d: ['đ'],
  lj: ['l'],
  l: ['lj'],
  nj: ['n'],
  n: ['nj'],
};
const LATIN_FALLBACK = ['č', 'ć', 'š', 'ž', 'đ', 'lj', 'nj'];
const DIGRAPHS = ['lj', 'nj', 'dž'];

/** Latin harfler, digraflar tek birim: "Ljubav" → lj u b a v. */
export function latinLetters(latin: string): string[] {
  const lower = latin.toLowerCase();
  const letters: string[] = [];
  for (let i = 0; i < lower.length; i++) {
    const pair = lower.slice(i, i + 2);
    if (DIGRAPHS.includes(pair)) {
      letters.push(pair);
      i++;
    } else {
      letters.push(lower[i]);
    }
  }
  return letters;
}

export interface CyrillicRound {
  word: VocabularyItem;
  /** Hedef harfler, sırasıyla (küçük harf). */
  target: string[];
  /** Karışık taşlar: hedef harfler + tuzaklar. Aynı harf iki kez geçiyorsa iki taş. */
  tiles: string[];
}

type Random = () => number;

function shuffled<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function cyrillicLetters(latin: string): string[] {
  return Array.from(toCyrillic(latin.toLowerCase()));
}

export function isBuildable(word: VocabularyItem): boolean {
  if (word.serbian.includes(' ') || word.difficulty > 2) return false;
  const letters = cyrillicLetters(word.serbian);
  return letters.length >= 3 && letters.length <= MAX_LETTERS && letters.every((l) => /[Ѐ-ӿ]/.test(l));
}

export function buildRound(word: VocabularyItem, random: Random = Math.random, script: BuildScript = 'cyrillic'): CyrillicRound {
  const latin = script === 'latin';
  const target = latin ? latinLetters(word.serbian) : cyrillicLetters(word.serbian);
  const lookalikes = latin ? LATIN_LOOKALIKES : LOOKALIKES;
  const fallback = latin ? LATIN_FALLBACK : FALLBACK;
  const pool = shuffled(
    [...new Set(target.flatMap((letter) => lookalikes[letter] ?? []).concat(fallback))].filter((l) => !target.includes(l)),
    random,
  );
  return { word, target, tiles: shuffled([...target, ...pool.slice(0, DISTRACTOR_COUNT)], random) };
}

export function drawRounds(words: readonly VocabularyItem[], script: BuildScript, random: Random = Math.random): CyrillicRound[] {
  return shuffled(words.filter(isBuildable), random)
    .slice(0, CYRILLIC_ROUNDS)
    .map((word) => buildRound(word, random, script));
}

export function drawCyrillicRounds(words: readonly VocabularyItem[], random: Random = Math.random): CyrillicRound[] {
  return drawRounds(words, 'cyrillic', random);
}
