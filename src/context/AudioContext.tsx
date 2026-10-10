import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { cleanOldCache } from '@services/audioService';
import { getSetting, saveSetting } from '@services/settingsService';

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

const SETTING_KEY_PLAYBACK_RATE = 'audio.playbackRate';
const SETTING_KEY_AUTOPLAY = 'audio.autoPlayEnabled';

function isPlaybackRate(value: number): value is PlaybackRate {
  return (PLAYBACK_RATES as readonly number[]).includes(value);
}

interface AudioContextValue {
  playbackRate: PlaybackRate;
  setPlaybackRate: (rate: PlaybackRate) => void;
  /** Flashcard ön yüzü açıldığında sesin otomatik çalıp çalmayacağı — Ayarlar ekranından değiştirilir. */
  autoPlayEnabled: boolean;
  setAutoPlayEnabled: (enabled: boolean) => void;
  /**
   * Aynı anda tek ses çalması için: yeni bir ses başlatmadan önce çağrılır,
   * önceki aktif `AudioPlayer`'ı (varsa) durdurup belleğini serbest bırakır.
   */
  registerActivePlayer: (player: AudioPlayer | null) => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

/**
 * Uygulama kökünde (RootNavigator) BİR KERE sarmalanır: expo-audio ses modunu
 * başlatır, eski cache dosyalarını (>30 gün) temizler, settings tablosundan
 * kalıcı ses ayarlarını (oynatma hızı, otomatik oynatma) yükler/kaydeder ve
 * tüm AudioButton / useAudio instance'ları arasında "aynı anda tek ses"
 * koordinasyonunu sağlar.
 *
 * NOT: expo-av SDK 55'te kaldırıldı — bu proje expo-audio'nun hook-first /
 * imperative (createAudioPlayer) API'sini kullanır.
 */
export function AudioProvider({ children }: { children: ReactNode }) {
  const [playbackRate, setPlaybackRateState] = useState<PlaybackRate>(1);
  const [autoPlayEnabled, setAutoPlayEnabledState] = useState(true);
  const activePlayerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'duckOthers',
      allowsRecording: false,
    }).catch((error) => console.warn('[AudioContext] Ses modu ayarlanamadı:', error));

    cleanOldCache().catch((error) => console.warn('[AudioContext] Eski cache temizlenemedi:', error));

    Promise.all([getSetting(SETTING_KEY_PLAYBACK_RATE), getSetting(SETTING_KEY_AUTOPLAY)])
      .then(([savedRate, savedAutoPlay]) => {
        const parsedRate = savedRate ? Number(savedRate) : NaN;
        if (isPlaybackRate(parsedRate)) setPlaybackRateState(parsedRate);
        if (savedAutoPlay !== null) setAutoPlayEnabledState(savedAutoPlay === 'true');
      })
      .catch((error) => console.warn('[AudioContext] Kayıtlı ses ayarları yüklenemedi:', error));
  }, []);

  const setPlaybackRate = useCallback((rate: PlaybackRate) => {
    setPlaybackRateState(rate);
    saveSetting(SETTING_KEY_PLAYBACK_RATE, String(rate)).catch((error) =>
      console.warn('[AudioContext] Oynatma hızı kaydedilemedi:', error),
    );
  }, []);

  const setAutoPlayEnabled = useCallback((enabled: boolean) => {
    setAutoPlayEnabledState(enabled);
    saveSetting(SETTING_KEY_AUTOPLAY, String(enabled)).catch((error) =>
      console.warn('[AudioContext] Otomatik oynatma ayarı kaydedilemedi:', error),
    );
  }, []);

  const registerActivePlayer = useCallback((player: AudioPlayer | null) => {
    Speech.stop();
    if (activePlayerRef.current && activePlayerRef.current !== player) {
      try {
        activePlayerRef.current.remove();
      } catch {
        // Player zaten serbest bırakılmış olabilir — sessizce yok say.
      }
    }
    activePlayerRef.current = player;
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({ playbackRate, setPlaybackRate, autoPlayEnabled, setAutoPlayEnabled, registerActivePlayer }),
    [playbackRate, setPlaybackRate, autoPlayEnabled, setAutoPlayEnabled, registerActivePlayer],
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudioSettings(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudioSettings, <AudioProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}
