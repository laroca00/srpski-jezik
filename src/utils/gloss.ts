import { inflectedForms, normalizeForSearch } from './dictionary';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Okuma metninde kelime açıklaması: cümledeki her kelimeyi sözlükteki karşılığına bağlar,
 * çekimli biçimler dahil ("pljeskavicu" → Pljeskavica). Yalnızca tam eşleşme: önek
 * eşleşmesi okuma sırasında yanlış kelime gösterirdi. Dizin bir kez kurulur.
 */
export interface GlossEntry {
  token: string;
  word: VocabularyItem;
}

let index: { words: readonly VocabularyItem[]; map: Map<string, VocabularyItem> } | null = null;

function formIndex(words: readonly VocabularyItem[]): Map<string, VocabularyItem> {
  if (index && index.words === words) return index.map;
  const map = new Map<string, VocabularyItem>();
  // Önce sözlük biçimleri: aynı biçim hem bir kelimenin kendisi hem başkasının çekimiyse kendisi kazanır.
  for (const word of words) {
    if (!word.serbian.includes(' ')) map.set(normalizeForSearch(word.serbian), word);
  }
  for (const word of words) {
    if (word.serbian.includes(' ')) continue;
    for (const entry of inflectedForms(word)) {
      const key = normalizeForSearch(entry.form);
      if (!map.has(key)) map.set(key, word);
    }
  }
  index = { words, map };
  return map;
}

/** Cümledeki tanınan kelimeler, metindeki sırayla, her kelime bir kez. */
export function glossSentence(sentence: string, words: readonly VocabularyItem[]): GlossEntry[] {
  const map = formIndex(words);
  const seen = new Set<string>();
  const result: GlossEntry[] = [];
  // Hermes \p{…} sınıflarını desteklemiyor: Sırpça Latin harfleri açıkça yazılır.
  for (const token of sentence.split(/[^A-Za-zČĆŽŠĐčćžšđ]+/)) {
    if (token.length < 2) continue;
    const word = map.get(normalizeForSearch(token));
    if (!word || seen.has(word.id)) continue;
    seen.add(word.id);
    result.push({ token, word });
  }
  return result;
}
