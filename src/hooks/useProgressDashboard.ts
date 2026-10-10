import { useEffect, useState } from 'react';
import { getProgressDashboard, type ProgressDashboard } from '@services/progressDashboardService';
import { useGamificationContext } from '@context/GamificationContext';

/** İlerleme paneli verisi — her oturumdan / kart işaretlemesinden sonra (dataVersion) tazelenir. */
export function useProgressDashboard(): ProgressDashboard | null {
  const { dataVersion } = useGamificationContext();
  const [dashboard, setDashboard] = useState<ProgressDashboard | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProgressDashboard()
      .then((result) => {
        if (!cancelled) setDashboard(result);
      })
      .catch((error) => console.warn('[useProgressDashboard] Panel okunamadı:', error));
    return () => {
      cancelled = true;
    };
  }, [dataVersion]);

  return dashboard;
}
