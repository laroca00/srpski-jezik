import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Günün kelimesi: tarih anahtarından (YYYY-AA-GG, yerel gün; `toLocalDateKey`) belirlenimci seçim. Aynı gün
 * her açılışta aynı kelime, ertesi gün başka. Zorluk 3 (nadir) kelimeler ve iki kelimeden
 * uzun ifadeler dışarıda: ana sayfada ilk bakışta okunabilir olmalı.
 */
/** FNV-1a: küçük, bağımlılıksız, tarih anahtarları arasında iyi dağılır. */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
}

export function isWordOfDayCandidate(word: VocabularyItem): boolean {
  return word.difficulty <= 2 && word.serbian.split(' ').length <= 2;
}

export function wordOfDay(words: readonly VocabularyItem[], dateKey: string): VocabularyItem | null {
  const candidates = words.filter(isWordOfDayCandidate);
  if (candidates.length === 0) return null;
  return candidates[hash(dateKey) % candidates.length];
}
