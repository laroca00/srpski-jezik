import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Kelime sayfasında "Aynı konudan": aynı kategorideki komşular, sözlükteki sıraya (kimlik
 * numarası) göre en yakın olanlar. Belirlenimci: aynı kelimede hep aynı küme, öğrenci
 * gezinirken tanıdık bir çevre görür. Kategorideki kelimeler genelde konu sırasıyla
 * yazıldığı için komşular anlamca da yakın (kuhinja'nın yanında šporet, frižider).
 */
export const RELATED_COUNT = 6;

function idNumber(id: string): number {
  const match = id.match(/_(\d+)$/);
  return match ? Number(match[1]) : 0;
}

export function relatedWords(word: VocabularyItem, words: readonly VocabularyItem[], count = RELATED_COUNT): VocabularyItem[] {
  const own = idNumber(word.id);
  return words
    .filter((other) => other.category === word.category && other.id !== word.id)
    .map((other) => ({ other, distance: Math.abs(idNumber(other.id) - own) }))
    .sort((a, b) => a.distance - b.distance || idNumber(a.other.id) - idNumber(b.other.id))
    .slice(0, count)
    .map(({ other }) => other);
}
