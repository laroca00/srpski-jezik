import { useEffect, useState } from 'react';
import { areAudioExercisesEnabled } from '@services/audioPreferenceService';
import { useGamificationContext } from '@context/GamificationContext';
import { useScriptPreference } from '@hooks/useScriptPreference';

type Gate = 'loading' | 'ready' | 'blocked' | 'offline';

/**
 * Bir oturum başlamadan önce okunması gereken her şey: alfabe tercihi, ses
 * tercihi ("Şu an dinleyemiyorum") ve can. Oturum soruları İLK render'da bir
 * kez ürettiği için bunlar yüklenmeden başlatılamaz — yoksa ör. Kiril sorusu
 * sessizce hiç eklenmez (eski QuizScreen notu).
 *
 * Can kapısı YALNIZCA başlangıçta değerlendirilir: oturum ortasında can
 * biterse bunu oturumun kendisi yönetir; kapı yeniden kapanıp oturumu
 * silmemeli.
 *
 * `requiresServer`: ücretsiz kullanıcı oturumu yalnızca sunucuya ulaşılabilirken
 * başlatır (can, günlük hak ve ödül sunucuda; bkz. docs/dev/server.md). Pro
 * için false: Pro çevrimdışı çalışır. Ulaşılamazsa kapı 'offline'.
 */
export function useSessionPrerequisites(consumesHearts: boolean, requiresServer: boolean) {
  const { hearts, heartsOnline, refreshHearts } = useGamificationContext();
  const checksServer = consumesHearts || requiresServer;
  const { preference, isLoading: isScriptLoading } = useScriptPreference();
  const [audioEnabled, setAudioEnabled] = useState<boolean | null>(null);
  const [heartsChecked, setHeartsChecked] = useState(!checksServer);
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
    if (checksServer) {
      refreshHearts()
        .catch((error) => console.warn('Can okunamadı:', error))
        .finally(() => {
          if (!cancelled) setHeartsChecked(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [checksServer, refreshHearts]);

  const loaded = !isScriptLoading && audioEnabled !== null && heartsChecked;
  if (gate === 'loading' && loaded) {
    if (requiresServer && !heartsOnline) setGate('offline');
    else setGate(consumesHearts && hearts <= 0 ? 'blocked' : 'ready');
  }

  return { gate, scriptPreference: preference, audioEnabled: audioEnabled ?? true };
}
