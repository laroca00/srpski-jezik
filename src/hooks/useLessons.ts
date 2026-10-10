import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildUnitStates, completeLesson, findNextLesson, getAllLessonProgress } from '@services/lessonService';
import { useGamificationContext } from '@context/GamificationContext';
import type { LessonProgressEntry, LessonState, UnitState } from '@/types/lesson';

interface UseLessonsResult {
  units: UnitState[];
  /** Sırada çalışılacak ilk ders — hepsi bittiyse undefined. */
  nextLesson: LessonState | undefined;
  completedCount: number;
  totalCount: number;
  isLoading: boolean;
  /** Dersi tamamlar ve listeyi tazeler. */
  markCompleted: (lessonId: string, accuracy?: number) => Promise<void>;
}

/**
 * Ünite/ders durumu. `dataVersion` değişince (kelime işaretlendi, quiz bitti)
 * yeniden okur — ders tamamlama da gamification'ı tetiklediği için liste
 * kendiliğinden güncel kalır.
 */
export function useLessons(): UseLessonsResult {
  const { dataVersion, refresh } = useGamificationContext();
  const [progress, setProgress] = useState<LessonProgressEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllLessonProgress()
      .then((entries) => {
        if (cancelled) return;
        setProgress(entries);
        setIsLoading(false);
      })
      .catch((error) => console.warn('[useLessons] Ders ilerlemesi okunamadı:', error));

    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  const units = useMemo(() => buildUnitStates(progress), [progress]);

  const markCompleted = useCallback(
    async (lessonId: string, accuracy?: number) => {
      await completeLesson(lessonId, accuracy);
      setProgress(await getAllLessonProgress());
      refresh();
    },
    [refresh],
  );

  const completedCount = units.reduce((sum, unit) => sum + unit.completedCount, 0);
  const totalCount = units.reduce((sum, unit) => sum + unit.totalCount, 0);

  return {
    units,
    nextLesson: findNextLesson(units),
    completedCount,
    totalCount,
    isLoading,
    markCompleted,
  };
}
