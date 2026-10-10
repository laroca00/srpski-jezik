import { useCallback, useEffect, useState } from 'react';
import { getProgressMapForWords, resetProgressForWords, updateProgress, type ProgressStatus } from '@services/progressService';
import { useGamificationContext } from '@context/GamificationContext';

export type { ProgressStatus };

interface UseProgressResult {
  /** wordId -> durum. Veritabanında hiç kaydı olmayan kelimeler 'new' olarak görünür. */
  progressMap: Record<string, ProgressStatus>;
  isLoading: boolean;
  markWord: (wordId: string, status: ProgressStatus) => Promise<void>;
  resetProgress: () => Promise<void>;
}

/**
 * Bir kelime kümesinin (tipik olarak bir kategorinin tüm kelimeleri) veritabanında
 * kalıcı olan öğrenme durumunu takip eder. `wordIds` referansı sabit
 * olmalıdır (çağıran taraf `useMemo` ile üretmelidir) — aksi halde her
 * render'da gereksiz yeniden sorgulama tetiklenir.
 */
export function useProgress(wordIds: string[]): UseProgressResult {
  const { checkAchievements } = useGamificationContext();
  const [progressMap, setProgressMap] = useState<Record<string, ProgressStatus>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getProgressMapForWords(wordIds).then((map) => {
      if (cancelled) return;
      setProgressMap(map);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [wordIds]);

  const markWord = useCallback(
    async (wordId: string, status: ProgressStatus) => {
      await updateProgress(wordId, status);
      setProgressMap((prev) => ({ ...prev, [wordId]: status }));
      // "50 kelime" / "kategori ustası" başarımları tam bu anda açılabilir —
      // kullanıcı eşiği geçtiği anda kutlamayı görsün diye her işaretlemede
      // kontrol ediliyor (yerel veritabanı okuması, UI akışını bloklamıyor).
      checkAchievements().catch((error) => console.warn('[useProgress] Başarım kontrolü başarısız:', error));
    },
    [checkAchievements],
  );

  const resetProgress = useCallback(async () => {
    await resetProgressForWords(wordIds);
    setProgressMap(Object.fromEntries(wordIds.map((id) => [id, 'new' as ProgressStatus])));
  }, [wordIds]);

  return { progressMap, isLoading, markWord, resetProgress };
}
