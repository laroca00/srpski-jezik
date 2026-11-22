import { useCallback, useEffect, useState } from 'react';
import { PlacementFlow } from '@components/placement/PlacementFlow';
import { useGamificationContext } from '@context/GamificationContext';
import { getPlacementRecord, type PlacementRecord } from '@services/placementService';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Ayarlar > Seviye testi: testi yeniden yapma. Tanıtım sonrası giriş RootNavigator'da. */
export function PlacementScreen({ navigation }: SettingsStackScreenProps<'SettingsPlacement'>) {
  const { refresh } = useGamificationContext();
  const [lastRecord, setLastRecord] = useState<PlacementRecord | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPlacementRecord()
      .then((record) => {
        if (!cancelled) setLastRecord(record);
      })
      .catch((error) => console.warn('Seviye testi sonucu okunamadı:', error));
    return () => {
      cancelled = true;
    };
  }, []);

  // Tamamlanan dersler Dersler sekmesinde hemen görünsün (useLessons dataVersion'ı izler).
  const handleApplied = useCallback(() => {
    refresh().catch((error) => console.warn('İlerleme tazelenemedi:', error));
  }, [refresh]);

  return <PlacementFlow entry="settings" lastRecord={lastRecord} onApplied={handleApplied} onDone={() => navigation.goBack()} />;
}
