// SDK 54+ ile expo-file-system'in kök export'u File/Directory API'sine geçti ve eski
// fonksiyonlar çağrıldıklarında exception fırlatıyor. Kalıcı çözüm File/Directory'ye
// taşımak; şimdilik resmî legacy alt yolu kullanılıyor (aynı davranış, deprecation yok).
import * as FileSystem from 'expo-file-system/legacy';
import { AUDIO_CACHE_MAX_AGE_DAYS } from '@utils/constants';

const AUDIO_CACHE_DIR = `${FileSystem.documentDirectory}audio-cache/`;

function cacheFilePath(wordId: string): string {
  return `${AUDIO_CACHE_DIR}${wordId}.mp3`;
}

async function ensureCacheDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(AUDIO_CACHE_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(AUDIO_CACHE_DIR, { intermediates: true });
  }
}

/** Kelime daha önce indirilmiş mi — indirmeden önce her zaman bu kontrol edilir. */
export async function getCachedAudioUri(wordId: string): Promise<string | null> {
  const path = cacheFilePath(wordId);
  const info = await FileSystem.getInfoAsync(path);
  return info.exists ? path : null;
}

async function downloadAndCacheAudio(wordId: string, remoteUrl: string): Promise<string> {
  await ensureCacheDir();
  const path = cacheFilePath(wordId);
  const result = await FileSystem.downloadAsync(remoteUrl, path);
  return result.uri;
}

/**
 * Bir kelimenin çalınabilir URI'sini döndürür: önce yerel cache, yoksa
 * (remoteUrl verilmişse) indirip cache'ler. `remoteUrl` yoksa null döner —
 * çağıran taraf (useAudio) bu durumda expo-speech TTS fallback'e düşer.
 */
export async function resolveAudioUri(wordId: string, remoteUrl?: string): Promise<string | null> {
  if (!remoteUrl) return null;

  const cached = await getCachedAudioUri(wordId);
  if (cached) return cached;

  try {
    return await downloadAndCacheAudio(wordId, remoteUrl);
  } catch (error) {
    console.warn(`[audioService] "${wordId}" için ses indirilemedi, TTS'e düşülüyor:`, error);
    return null;
  }
}

/** 30 günden eski cache dosyalarını siler — app açılışında bir kere çağrılır (bkz. AudioProvider). */
export async function cleanOldCache(maxAgeDays: number = AUDIO_CACHE_MAX_AGE_DAYS): Promise<void> {
  const dirInfo = await FileSystem.getInfoAsync(AUDIO_CACHE_DIR);
  if (!dirInfo.exists) return;

  const files = await FileSystem.readDirectoryAsync(AUDIO_CACHE_DIR);
  const cutoffEpochSeconds = Date.now() / 1000 - maxAgeDays * 24 * 60 * 60;

  await Promise.all(
    files.map(async (fileName) => {
      const path = `${AUDIO_CACHE_DIR}${fileName}`;
      const fileInfo = await FileSystem.getInfoAsync(path);
      const modifiedAt = fileInfo.exists && !fileInfo.isDirectory ? fileInfo.modificationTime : undefined;
      if (modifiedAt !== undefined && modifiedAt < cutoffEpochSeconds) {
        await FileSystem.deleteAsync(path, { idempotent: true });
      }
    }),
  );
}

/** Ayarlar ekranında "Önbelleği temizle" gibi bir seçenek için — cache boyutunu byte cinsinden verir. */
export async function getAudioCacheSizeBytes(): Promise<number> {
  const dirInfo = await FileSystem.getInfoAsync(AUDIO_CACHE_DIR);
  if (!dirInfo.exists) return 0;

  const files = await FileSystem.readDirectoryAsync(AUDIO_CACHE_DIR);
  const sizes = await Promise.all(
    files.map(async (fileName) => {
      const fileInfo = await FileSystem.getInfoAsync(`${AUDIO_CACHE_DIR}${fileName}`);
      return fileInfo.exists && !fileInfo.isDirectory ? fileInfo.size : 0;
    }),
  );
  return sizes.reduce((sum: number, size) => sum + (size ?? 0), 0);
}

export async function clearAudioCache(): Promise<void> {
  await FileSystem.deleteAsync(AUDIO_CACHE_DIR, { idempotent: true });
}
