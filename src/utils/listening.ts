import type { Lesson } from '@/types/lesson';

/**
 * Dinleyerek anlama modu (bkz. screens/ListeningStoryScreen): hikâye metni
 * gizli, cümleler TTS ile sırayla çalınır, sorular sesten sonra gelir.
 */

/** Normal hız: kelime sesinin TTS hızıyla aynı (bkz. hooks/useAudio). */
export const LISTENING_RATE = 0.85;
/** "Yavaş" düğmesi. Oynatma hızı ayarından bağımsız bir üst sınır: yavaş her zaman normalden yavaştır. */
export const LISTENING_SLOW_RATE = 0.6;
/** İki cümle arasındaki sessizlik: dinleyen cümleyi kafasında bitirebilsin. */
export const LISTENING_GAP_MS = 700;

/** TTS hızı: normalde ayardaki oynatma hızıyla çarpılır; yavaşta ikisinden küçüğü. */
export function listeningRate(playbackRate: number, slow: boolean): number {
  const normal = LISTENING_RATE * playbackRate;
  return slow ? Math.min(normal, LISTENING_SLOW_RATE) : normal;
}

/** Sıradaki cümle; son cümleden sonra null (çalma durur). */
export function nextSentence(index: number, count: number): number | null {
  return index + 1 < count ? index + 1 : null;
}

/** Dinleme modunda açılan dersler: müfredattaki hikâye dersleri, müfredat sırasıyla. */
export function listeningLessons(lessons: Lesson[]): Lesson[] {
  return lessons.filter((lesson) => lesson.kind === 'story' && lesson.storyId !== undefined);
}
