import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Günün kelimesi: tarih anahtarından (YYYY-AA-GG, yerel gün; `toLocalDateKey`) belirlenimci seçim. Aynı gün
 * her açılışta aynı kelime, ertesi gün başka. Zorluk 3 (nadir) kelimeler ve iki kelimeden
 * uzun ifadeler dışarıda: ana sayfada ilk bakışta okunabilir olmalı.
 */
/**
 * FNV-1a + murmur3 fmix32 karıştırması. Tarih anahtarları yalnızca son hanelerde
 * ayrıştığı için çıplak FNV-1a ardışık günleri mod N'de kümeliyordu (26 Kasım: liste
 * 1532 kelimeye çıkınca Aralık'ta 30 günün 22'si farklıydı, aynı kelime art arda geldi).
 */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  value ^= value >>> 16;
  value = Math.imul(value, 0x85ebca6b);
  value ^= value >>> 13;
  value = Math.imul(value, 0xc2b2ae35);
  value ^= value >>> 16;
  return value >>> 0;
}

export function isWordOfDayCandidate(word: VocabularyItem): boolean {
  return word.difficulty <= 2 && word.serbian.split(' ').length <= 2;
}

export function wordOfDay(words: readonly VocabularyItem[], dateKey: string): VocabularyItem | null {
  const candidates = words.filter(isWordOfDayCandidate);
  if (candidates.length === 0) return null;
  return candidates[hash(dateKey) % candidates.length];
}
