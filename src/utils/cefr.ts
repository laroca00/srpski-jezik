import type { Unit } from '@/types/lesson';
import type { VocabularyLevel } from '@/types/vocabulary';

/** Ünite listesinde bir CEFR bölümü: seviye ve o seviyenin üniteleri, sırası korunarak. */
export interface LevelSection<T> {
  level: VocabularyLevel;
  items: T[];
}

/**
 * Üniteleri (ya da ünite taşıyan durum nesnelerini) ardışık seviye bölümlerine
 * ayırır. Sıra değişmez: bölüm, seviye değiştiği yerde açılır. Boş bölüm
 * üretilmez; yalnızca A1 varken tek bölüm döner (ekran o zaman başlık göstermez).
 */
export function groupByLevel<T>(items: readonly T[], unitOf: (item: T) => Unit): LevelSection<T>[] {
  const sections: LevelSection<T>[] = [];
  for (const item of items) {
    const level = unitOf(item).level;
    const last = sections[sections.length - 1];
    if (last && last.level === level) last.items.push(item);
    else sections.push({ level, items: [item] });
  }
  return sections;
}

/**
 * Sıradaki yerinden ünitenin seviyesi: A2'nin ilk ünitesi ve sonrası A2.
 * `firstA2Index` -1 ise (A2 ünitesi henüz yok) hepsi A1.
 */
export function levelAtIndex(unitIndex: number, firstA2Index: number): VocabularyLevel {
  return firstA2Index >= 0 && unitIndex >= firstA2Index ? 'A2' : 'A1';
}
