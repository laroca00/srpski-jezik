import type { VocabularyItem } from '@/types/vocabulary';
import { shuffle } from './randomizers';
import { meaningOf } from './localize';
import type { AppLanguage } from '@/types/profile';

export interface MatchBoard {
  words: VocabularyItem[];
  /** Sol sütun (Sırpça) ve sağ sütun (karşılık) ayrı ayrı karıştırılır. */
  left: VocabularyItem[];
  right: VocabularyItem[];
}

/**
 * Sıradaki tahta: havuz bitene kadar aynı kelime tekrar gelmez, bitince baştan.
 * Aynı karşılığa sahip iki kelime aynı tahtaya konmaz — ikisi de "doğru"
 * olurdu ama yalnızca biri doğru sayılırdı. Karşılık sağ sütunda hangi dilde
 * gösteriliyorsa o dilde karşılaştırılır.
 */
export function drawBoard(
  pool: VocabularyItem[],
  usedIds: Set<string>,
  size: number,
  language: AppLanguage,
): { board: MatchBoard; usedIds: Set<string> } {
  let available = pool.filter((word) => !usedIds.has(word.id));
  let used = usedIds;
  if (available.length < size) {
    available = pool;
    used = new Set();
  }
  const words: VocabularyItem[] = [];
  const meanings = new Set<string>();
  for (const word of shuffle(available)) {
    const meaning = meaningOf(word, language).toLocaleLowerCase(language);
    if (meanings.has(meaning)) continue;
    meanings.add(meaning);
    words.push(word);
    if (words.length === size) break;
  }
  const nextUsed = new Set(used);
  words.forEach((word) => nextUsed.add(word.id));
  return { board: { words, left: shuffle(words), right: shuffle(words) }, usedIds: nextUsed };
}
