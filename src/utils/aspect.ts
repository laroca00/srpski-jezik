import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Fiil görünüşü (vid) çiftleri, 29 Kasım (`aspect` partisi). Çiftin iki üyesi
 * (pisati / napisati, kupovati / kupiti) aynı `aspect:<bitmemiş mastar>` etiketini
 * taşır; etiket elle yazılır, mastardan türetilmez (önek tahmin edilemez:
 * na-pisati, pro-čitati, s-kuvati, uraditi / raditi; kupovati / kupiti öneksiz).
 *
 * Neden ayrı bir bağ: çiftin iki üyesi aynı Türkçe / İngilizce karşılığı taşır,
 * yalnızca "(bitmiş)" / "(süren, tekrarlanan)" notuyla ayrılır. Aynı soruda iki
 * üye şık olursa öğrenci ince bir ayrımı tahmin etmek zorunda kalır; kalite
 * ilkesi 3 ("tek doğru cevap") gereği şık üreticisi eşi çeldirici yapmaz.
 */
export const ASPECT_TAG_PREFIX = 'aspect:';

type Tagged = Pick<VocabularyItem, 'id' | 'tags'>;

/** Çiftin ortak anahtarı (bitmemiş üyenin mastarı) ya da çifti yoksa null. */
export function aspectPairKey(word: Tagged): string | null {
  const tag = word.tags.find((item) => item.startsWith(ASPECT_TAG_PREFIX));
  return tag ? tag.slice(ASPECT_TAG_PREFIX.length) : null;
}

/** İki farklı kelime aynı görünüş çiftinin üyeleri mi. */
export function areAspectPartners(a: Tagged, b: Tagged): boolean {
  if (a.id === b.id) return false;
  const key = aspectPairKey(a);
  return key !== null && key === aspectPairKey(b);
}

/** Kelimenin görünüş eşleri (bugün her çiftte tek eş). */
export function aspectPartners<T extends Tagged>(word: Tagged, words: readonly T[]): T[] {
  return words.filter((other) => areAspectPartners(word, other));
}
