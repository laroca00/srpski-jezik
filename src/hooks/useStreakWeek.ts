import { useEffect, useState } from 'react';
import { getDailyActivity, type DayStatus } from '@services/gamificationService';
import { useGamificationContext } from '@context/GamificationContext';
import { addDaysToKey, buildStreakWeek, toLocalDateKey, type StreakWeekDay } from '@utils/streak';

/** İçinde bulunulan haftanın seri şeridi — her oturumdan sonra (dataVersion) tazelenir. */
export function useStreakWeek(): StreakWeekDay[] {
  const { dataVersion } = useGamificationContext();
  const today = toLocalDateKey(new Date());
  const [activity, setActivity] = useState<Record<string, DayStatus>>({});

  useEffect(() => {
    let cancelled = false;
    getDailyActivity(addDaysToKey(today, -6), addDaysToKey(today, 6))
      .then((rows) => {
        if (!cancelled) setActivity(rows);
      })
      .catch((error) => console.warn('[useStreakWeek] Aktivite okunamadı:', error));
    return () => {
      cancelled = true;
    };
  }, [dataVersion, today]);

  return buildStreakWeek(today, activity);
}
