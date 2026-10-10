import { useCallback, useEffect, useRef, useState } from 'react';
import { createAudioPlayer, type AudioPlayer, type AudioStatus } from 'expo-audio';
import * as Speech from 'expo-speech';
import { resolveAudioUri } from '@services/audioService';
import { useAudioSettings } from '@context/AudioContext';

interface UseAudioParams {
  /** Cache dosya adı ve "aynı sesi tekrar indirme" anahtarı olarak kullanılır. */
  wordId: string;
  /** Kayıtlı telaffuz dosyasının uzak URL'si (varsa). */
  audioUrl?: string;
  /** audioUrl yoksa (veya indirilemezse) expo-speech TTS fallback için Sırpça metin. */
  fallbackText: string;
}

interface UseAudioResult {
  play: () => Promise<void>;
  pause: () => Promise<void>;
  replay: () => Promise<void>;
  isLoading: boolean;
  isPlaying: boolean;
  isPaused: boolean;
}

/**
 * A1 kelime verisinde henüz kayıtlı telaffuz dosyası (audio_url) olmayan
 * kelimeler için expo-speech TTS fallback devreye girer. Gerçek dosyalar
 * audioService üzerinden cihaza indirilip cache'lenir (bkz. audioService.ts).
 *
 * expo-av SDK 55'te kaldırıldığı için burada expo-audio'nun imperative
 * `createAudioPlayer` API'si kullanılıyor (bileşen render döngüsüne bağlı
 * `useAudioPlayer` hook'u değil — çünkü kaynak URI ancak async çözümleme/
 * indirme SONRASI belli oluyor).
 */
export function useAudio({ wordId, audioUrl, fallbackText }: UseAudioParams): UseAudioResult {
  const { playbackRate, registerActivePlayer } = useAudioSettings();

  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const playerRef = useRef<AudioPlayer | null>(null);
  const isMountedRef = useRef(true);
  const usingTtsRef = useRef(false);

  useEffect(
    () => () => {
      isMountedRef.current = false;
      try {
        playerRef.current?.remove();
      } catch {
        // zaten serbest bırakılmış olabilir
      }
      Speech.stop();
    },
    [],
  );

  const resetPlaybackState = useCallback(() => {
    if (!isMountedRef.current) return;
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  const playRecording = useCallback(
    async (uri: string) => {
      setIsLoading(true);
      try {
        if (playerRef.current) {
          try {
            playerRef.current.remove();
          } catch {
            // no-op
          }
          playerRef.current = null;
        }

        const player = createAudioPlayer({ uri });
        if (!isMountedRef.current) {
          player.remove();
          return;
        }

        player.setPlaybackRate(playbackRate);
        playerRef.current = player;
        usingTtsRef.current = false;
        registerActivePlayer(player);

        player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
          if (status.didJustFinish) {
            resetPlaybackState();
          }
        });

        player.play();
        setIsPlaying(true);
        setIsPaused(false);
      } finally {
        if (isMountedRef.current) setIsLoading(false);
      }
    },
    [playbackRate, registerActivePlayer, resetPlaybackState],
  );

  const playTts = useCallback(
    async (text: string) => {
      usingTtsRef.current = true;
      registerActivePlayer(null);
      setIsPlaying(true);
      setIsPaused(false);
      Speech.speak(text, {
        language: 'sr-RS',
        rate: 0.85 * playbackRate,
        onDone: resetPlaybackState,
        onStopped: resetPlaybackState,
        onError: resetPlaybackState,
      });
    },
    [playbackRate, registerActivePlayer, resetPlaybackState],
  );

  const play = useCallback(async () => {
    if (isLoading) return;

    if (isPaused && playerRef.current) {
      playerRef.current.play();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    const uri = await resolveAudioUri(wordId, audioUrl);
    if (uri) {
      await playRecording(uri);
    } else {
      await playTts(fallbackText);
    }
  }, [audioUrl, fallbackText, isLoading, isPaused, playRecording, playTts, wordId]);

  const pause = useCallback(async () => {
    if (usingTtsRef.current) {
      Speech.stop();
      resetPlaybackState();
      return;
    }
    if (playerRef.current) {
      playerRef.current.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  }, [resetPlaybackState]);

  const replay = useCallback(async () => {
    if (usingTtsRef.current) {
      Speech.stop();
      await playTts(fallbackText);
      return;
    }
    if (playerRef.current) {
      playerRef.current.seekTo(0);
      playerRef.current.play();
      setIsPlaying(true);
      setIsPaused(false);
    } else {
      await play();
    }
  }, [fallbackText, play, playTts]);

  return { play, pause, replay, isLoading, isPlaying, isPaused };
}
