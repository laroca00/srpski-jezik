import { useEffect, useState } from 'react';
import { areAudioExercisesEnabled } from '@services/audioPreferenceService';
import { useGamificationContext } from '@context/GamificationContext';
import { useScriptPreference } from '@hooks/useScriptPreference';

type Gate = 'loading' | 'ready' | 'blocked';

/**
 * Bir oturum başlamadan önce okunması gereken her şey: alfabe tercihi, ses
 * tercihi ("Şu an dinleyemiyorum") ve can. Oturum soruları İLK render'da bir
 * kez ürettiği için bunlar yüklenmeden başlatılamaz — yoksa ör. Kiril sorusu
 * sessizce hiç eklenmez (eski QuizScreen notu).
 *
 * Can kapısı YALNIZCA başlangıçta değerlendirilir: oturum ortasında can
 * biterse bunu oturumun kendisi yönetir; kapı yeniden kapanıp oturumu
 * silmemeli.
 */
export function useSessionPrerequisites(consumesHearts: boolean) {
  const { hearts, refreshHearts } = useGamificationContext();
  const { preference, isLoading: isScriptLoading } = useScriptPreference();
  const [audioEnabled, setAudioEnabled] = useState<boolean | null>(null);
  const [heartsChecked, setHeartsChecked] = useState(!consumesHearts);
  const [gate, setGate] = useState<Gate>('loading');

  useEffect(() => {
    let cancelled = false;
    areAudioExercisesEnabled()
      .then((enabled) => {
        if (!cancelled) setAudioEnabled(enabled);
      })
      .catch(() => {
        if (!cancelled) setAudioEnabled(true);
      });
    if (consumesHearts) {
      refreshHearts()
        .catch((error) => console.warn('Can okunamadı:', error))
        .finally(() => {
          if (!cancelled) setHeartsChecked(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [consumesHearts, refreshHearts]);

  const loaded = !isScriptLoading && audioEnabled !== null && heartsChecked;
  if (gate === 'loading' && loaded) {
    setGate(consumesHearts && hearts <= 0 ? 'blocked' : 'ready');
  }

  return { gate, scriptPreference: preference, audioEnabled: audioEnabled ?? true };
}
