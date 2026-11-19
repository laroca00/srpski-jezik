import { useEffect, useState } from 'react';
import { getAllQuizHistory, getQuizHistoryByCategory } from '@services/quizService';
import type { QuizHistoryEntry } from '@/types/quiz';

interface UseQuizHistoryResult {
  history: QuizHistoryEntry[];
  isLoading: boolean;
}

const EMPTY_HISTORY: QuizHistoryEntry[] = [];

/** categoryId verilmezse tüm kategorilerin quiz geçmişini (en yeni önce) döner. */
export function useQuizHistory(categoryId?: string): UseQuizHistoryResult {
  // Yükleniyor durumu, son yüklenen listenin anahtarından türetilir.
  const key = categoryId ?? '*';
  const [loaded, setLoaded] = useState<{ key: string; entries: QuizHistoryEntry[] } | null>(null);
  const isLoading = loaded?.key !== key;
  const history = loaded && !isLoading ? loaded.entries : EMPTY_HISTORY;

  useEffect(() => {
    let cancelled = false;

    const fetchHistory = categoryId ? getQuizHistoryByCategory(categoryId) : getAllQuizHistory();
    fetchHistory.then((entries) => {
      if (cancelled) return;
      setLoaded({ key: categoryId ?? '*', entries });
    });

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  return { history, isLoading };
}
