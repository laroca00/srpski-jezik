import type { QuizQuestionType } from '@/types/quiz';
import type { VocabularyItem } from '@/types/vocabulary';
import type { AppLanguage } from '@/types/profile';
import { meaningOf } from '@utils/localize';

/**
 * "Sık karıştırdıkların" — saf fonksiyonlar.
 *
 * Yanlış cevapta seçilen şık BAŞKA BİR KELİMEYE aitse (kafa sorusunda "Su"
 * seçildiyse voda) bu bir karıştırmadır. Yalnızca şıkları kelime olan
 * tiplerde aranır: çekim/cinsiyet şıkları aynı kelimenin biçimleridir, yazma
 * cevabı serbest metindir — orada "hangi kelimeyle karıştırdı" sorusu anlamsız.
 */
const CONFUSABLE_TYPES: ReadonlySet<QuizQuestionType> = new Set([
  'multiple_choice',
  'translate_choice',
  'pronunciation',
  'fill_blank',
]);

export function isConfusableType(type: QuizQuestionType): boolean {
  return CONFUSABLE_TYPES.has(type);
}

/** Seçilen şıkkın ait olduğu diğer kelime; yoksa null. */
export function findConfusedWordId(
  type: QuizQuestionType,
  targetWordId: string,
  selected: string | undefined,
  vocabulary: readonly VocabularyItem[],
  language: AppLanguage,
): string | null {
  if (!selected || !isConfusableType(type)) return null;
  const match = vocabulary.find(
    (word) => word.id !== targetWordId && (word.serbian === selected || meaningOf(word, language) === selected),
  );
  return match?.id ?? null;
}

export interface ConfusionRecord {
  wordId: string;
  confusedWith: string;
  count: number;
  lastAt: number;
}

export interface ConfusionPair {
  /** Sıralı çift — [a, b] ile [b, a] aynı karıştırmadır. */
  wordIds: [string, string];
  count: number;
  lastAt: number;
}

/**
 * Yönlü kayıtları yönsüz çiftlere toplar; en çok karıştırılan önce, eşitlikte
 * en yeni önce. "kafa → voda" ve "voda → kafa" aynı çifttir.
 */
export function rankConfusionPairs(records: ConfusionRecord[], limit: number): ConfusionPair[] {
  const pairs = new Map<string, ConfusionPair>();
  for (const record of records) {
    const wordIds = [record.wordId, record.confusedWith].sort() as [string, string];
    const key = wordIds.join('|');
    const existing = pairs.get(key);
    pairs.set(key, {
      wordIds,
      count: (existing?.count ?? 0) + record.count,
      lastAt: Math.max(existing?.lastAt ?? 0, record.lastAt),
    });
  }
  return Array.from(pairs.values())
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt)
    .slice(0, limit);
}
