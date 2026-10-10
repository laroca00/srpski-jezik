import { useEffect, useState } from 'react';
import { getAllQuizHistory, getQuizHistoryByCategory } from '@services/quizService';
import type { QuizHistoryEntry } from '@/types/quiz';

interface UseQuizHistoryResult {
  history: QuizHistoryEntry[];
  isLoading: boolean;
}

/** categoryId verilmezse tüm kategorilerin quiz geçmişini (en yeni önce) döner. */
export function useQuizHistory(categoryId?: string): UseQuizHistoryResult {
  const [history, setHistory] = useState<QuizHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    const fetchHistory = categoryId ? getQuizHistoryByCategory(categoryId) : getAllQuizHistory();
    fetchHistory.then((entries) => {
      if (cancelled) return;
      setHistory(entries);
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  return { history, isLoading };
}
