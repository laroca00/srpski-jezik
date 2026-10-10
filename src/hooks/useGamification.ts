import { useEffect, useState } from 'react';
import { getCurrentStreak, getLevelInfo, getTotalXp } from '@services/gamificationService';
import type { LevelInfo } from '@utils/xpCalculator';

interface UseGamificationResult {
  totalXp: number;
  level: LevelInfo | null;
  streak: number;
  isLoading: boolean;
}

/** Ana sayfa gibi yerlerde toplam XP / seviye / güncel seri özetini gösterir. */
export function useGamification(): UseGamificationResult {
  const [totalXp, setTotalXp] = useState(0);
  const [level, setLevel] = useState<LevelInfo | null>(null);
  const [streak, setStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getTotalXp(), getLevelInfo(), getCurrentStreak()]).then(([xp, levelInfo, currentStreak]) => {
      if (cancelled) return;
      setTotalXp(xp);
      setLevel(levelInfo);
      setStreak(currentStreak);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { totalXp, level, streak, isLoading };
}
