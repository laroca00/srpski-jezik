import { useCallback, useEffect, useState } from 'react';
import { getDailyGoal, setDailyGoal as persistDailyGoal, DEFAULT_DAILY_GOAL } from '@services/goalService';
import { getStudiedTodayCount } from '@services/progressService';
import { useGamificationContext } from '@context/GamificationContext';

interface UseDailyGoalResult {
  goal: number;
  studiedToday: number;
  /** 0-1 arası, hedefi aşınca 1'de sabitlenir. */
  ratio: number;
  isCompleted: boolean;
  isLoading: boolean;
  setGoal: (value: number) => Promise<void>;
}

/** Günlük hedef ve bugünkü ilerleme — kelime işaretlendikçe (dataVersion) tazelenir. */
export function useDailyGoal(): UseDailyGoalResult {
  const { dataVersion } = useGamificationContext();
  const [goal, setGoalState] = useState(DEFAULT_DAILY_GOAL);
  const [studiedToday, setStudiedToday] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getDailyGoal(), getStudiedTodayCount()])
      .then(([savedGoal, studied]) => {
        if (cancelled) return;
        setGoalState(savedGoal);
        setStudiedToday(studied);
        setIsLoading(false);
      })
      .catch((error) => console.warn('[useDailyGoal] Hedef okunamadı:', error));

    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  const setGoal = useCallback(async (value: number) => {
    setGoalState(value);
    await persistDailyGoal(value);
  }, []);

  return {
    goal,
    studiedToday,
    ratio: goal > 0 ? Math.min(1, studiedToday / goal) : 0,
    isCompleted: studiedToday >= goal,
    isLoading,
    setGoal,
  };
}
