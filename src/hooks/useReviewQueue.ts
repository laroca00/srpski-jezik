import { useEffect, useState } from 'react';
import { getDueWordIds } from '@services/progressService';
import { getVocabularyByIds } from '@services/databaseService';
import { useGamificationContext } from '@context/GamificationContext';
import type { VocabularyItem } from '@/types/vocabulary';

interface UseReviewQueueResult {
  /** Tekrar sırası gelmiş kelimeler — güveni en düşük olan başta. */
  words: VocabularyItem[];
  isLoading: boolean;
}

/**
 * Aralıklı tekrar kuyruğu (bkz. progressService.getDueWordIds). Kelime
 * işaretlendikçe `dataVersion` arttığı için kuyruk kendiliğinden tazelenir.
 */
export function useReviewQueue(): UseReviewQueueResult {
  const { dataVersion } = useGamificationContext();
  const [words, setWords] = useState<VocabularyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const dueIds = await getDueWordIds();
      if (dueIds.length === 0) {
        if (!cancelled) {
          setWords([]);
          setIsLoading(false);
        }
        return;
      }

      const results = await getVocabularyByIds(dueIds);
      if (cancelled) return;

      // Sorgu sırayı korumaz; "en zayıf kelime önce" sırasını burada geri kuruyoruz.
      const byId = new Map(results.map((word) => [word.id, word]));
      setWords(dueIds.map((id) => byId.get(id)).filter((word): word is VocabularyItem => word !== undefined));
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  return { words, isLoading };
}
