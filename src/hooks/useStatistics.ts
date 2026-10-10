import { useEffect, useState } from 'react';
import { getAllProgress } from '@services/progressService';
import { getAllQuizHistory } from '@services/quizService';
import { useGamificationContext } from '@context/GamificationContext';

export interface StatisticsSummary {
  wordsKnown: number;
  wordsLearning: number;
  quizzesTaken: number;
  averageAccuracy: number;
  perfectQuizzes: number;
}

const EMPTY_STATS: StatisticsSummary = {
  wordsKnown: 0,
  wordsLearning: 0,
  quizzesTaken: 0,
  averageAccuracy: 0,
  perfectQuizzes: 0,
};

/** İstatistik ekranı gibi yerlerde gösterilecek, kategori bağımsız toplam istatistikler. */
export function useStatistics(): { stats: StatisticsSummary; isLoading: boolean } {
  // Kelime işaretleme/quiz bitişi sonrası tazelenmek için (bkz. GamificationContext.dataVersion).
  const { dataVersion } = useGamificationContext();
  const [stats, setStats] = useState<StatisticsSummary>(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAllProgress(), getAllQuizHistory()]).then(([progressResults, history]) => {
      if (cancelled) return;

      const wordsKnown = Array.from(progressResults).filter((p) => p.status === 'known').length;
      const wordsLearning = Array.from(progressResults).filter((p) => p.status === 'learning').length;
      const quizzesTaken = history.length;
      const averageAccuracy =
        quizzesTaken > 0 ? Math.round(history.reduce((sum, entry) => sum + entry.accuracy, 0) / quizzesTaken) : 0;
      const perfectQuizzes = history.filter((entry) => entry.isPerfect).length;

      setStats({ wordsKnown, wordsLearning, quizzesTaken, averageAccuracy, perfectQuizzes });
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  return { stats, isLoading };
}
