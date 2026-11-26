import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { cleanOldCache } from '@services/audioService';
import { setAnswerSoundsEnabled as applyAnswerSounds } from '@services/answerSounds';
import { getSetting, saveSetting } from '@services/settingsService';
import { voiceStatus, type VoiceStatus } from '@utils/voicePick';

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

const SETTING_KEY_PLAYBACK_RATE = 'audio.playbackRate';
const SETTING_KEY_AUTOPLAY = 'audio.autoPlayEnabled';
const SETTING_KEY_ANSWER_SOUNDS = 'audio.answerSoundsEnabled';

function isPlaybackRate(value: number): value is PlaybackRate {
  return (PLAYBACK_RATES as readonly number[]).includes(value);
}

interface AudioContextValue {
  playbackRate: PlaybackRate;
  setPlaybackRate: (rate: PlaybackRate) => void;
  /** Flashcard ön yüzü açıldığında sesin otomatik çalıp çalmayacağı — Ayarlar ekranından değiştirilir. */
  autoPlayEnabled: boolean;
  setAutoPlayEnabled: (enabled: boolean) => void;
  /** Cevap kontrolünde doğru / yanlış sesi (services/answerSounds). */
  answerSoundsEnabled: boolean;
  setAnswerSoundsEnabled: (enabled: boolean) => void;
  /**
   * Aynı anda tek ses çalması için: yeni bir ses başlatmadan önce çağrılır,
   * önceki aktif `AudioPlayer`'ı (varsa) durdurup belleğini serbest bırakır.
   */
  registerActivePlayer: (player: AudioPlayer | null) => void;
  /** Cihaz TTS'inde seçilen ses (sr → hr → bs) ya da yokluğu; bkz. utils/voicePick. */
  voice: VoiceStatus;
  /** Speech.speak'e verilecek dil + ses: tek yerden, her çağıran aynı sesi kullansın. */
  ttsOptions: { language: string; voice?: string };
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
  const [answerSoundsEnabled, setAnswerSoundsEnabledState] = useState(true);
  const activePlayerRef = useRef<AudioPlayer | null>(null);
  const [voice, setVoice] = useState<VoiceStatus>({ kind: 'unknown' });

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'duckOthers',
      allowsRecording: false,
    }).catch((error) => console.warn('[AudioContext] Ses modu ayarlanamadı:', error));

    // Android'de TTS motoru açılışta hazır olmayabilir: boş liste gelirse bir kez daha sorulur.
    let cancelled = false;
    const loadVoices = (retry: boolean) =>
      Speech.getAvailableVoicesAsync()
        .then((voices) => {
          if (cancelled) return;
          const status = voiceStatus(voices);
          setVoice(status);
          if (status.kind === 'unknown' && retry) setTimeout(() => loadVoices(false), 3000);
        })
        .catch((error) => console.warn('[AudioContext] TTS sesleri okunamadı:', error));
    loadVoices(true);

    cleanOldCache().catch((error) => console.warn('[AudioContext] Eski cache temizlenemedi:', error));

    Promise.all([getSetting(SETTING_KEY_PLAYBACK_RATE), getSetting(SETTING_KEY_AUTOPLAY), getSetting(SETTING_KEY_ANSWER_SOUNDS)])
      .then(([savedRate, savedAutoPlay, savedAnswerSounds]) => {
        const parsedRate = savedRate ? Number(savedRate) : NaN;
        if (isPlaybackRate(parsedRate)) setPlaybackRateState(parsedRate);
        if (savedAutoPlay !== null) setAutoPlayEnabledState(savedAutoPlay === 'true');
        if (savedAnswerSounds !== null) {
          setAnswerSoundsEnabledState(savedAnswerSounds === 'true');
          applyAnswerSounds(savedAnswerSounds === 'true');
        }
      })
      .catch((error) => console.warn('[AudioContext] Kayıtlı ses ayarları yüklenemedi:', error));
    return () => {
      cancelled = true;
    };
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

  const setAnswerSoundsEnabled = useCallback((enabled: boolean) => {
    setAnswerSoundsEnabledState(enabled);
    applyAnswerSounds(enabled);
    saveSetting(SETTING_KEY_ANSWER_SOUNDS, String(enabled)).catch((error) =>
      console.warn('[AudioContext] Cevap sesi ayarı kaydedilemedi:', error),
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

  const ttsOptions = useMemo(
    () => (voice.kind === 'ok' ? { language: voice.voice.language, voice: voice.voice.identifier } : { language: 'sr-RS' }),
    [voice],
  );

  const value = useMemo<AudioContextValue>(
    () => ({
      playbackRate,
      setPlaybackRate,
      autoPlayEnabled,
      setAutoPlayEnabled,
      answerSoundsEnabled,
      setAnswerSoundsEnabled,
      registerActivePlayer,
      voice,
      ttsOptions,
    }),
    [playbackRate, setPlaybackRate, autoPlayEnabled, setAutoPlayEnabled, answerSoundsEnabled, setAnswerSoundsEnabled, registerActivePlayer, voice, ttsOptions],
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
