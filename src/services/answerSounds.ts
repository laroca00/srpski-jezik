import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

/**
 * Cevap kontrolünde kısa doğru / yanlış sesi (26 Kasım, sahibin isteği). Sesler
 * kayıt değil, `scripts/make-answer-sounds.py` ile sentezlendi (lisans derdi yok;
 * tını değişecekse betik değişir, dosyalar yeniden üretilir).
 *
 * Neden AudioContext'in "aynı anda tek ses" düzeninde değil: o düzen yeni sesi
 * başlatınca öncekini durdurur; cevap sesi telaffuzu kesmemeli, üstüne karışmalı.
 * Bu yüzden iki oyuncu ayrı tutulur, bir kez yaratılır ve her çalışta başa sarılır.
 */
export type AnswerSound = 'correct' | 'wrong';

const SOURCES: Record<AnswerSound, number> = {
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
};

// Telaffuzun önüne geçmesin: ses arka planda kalır.
const VOLUME: Record<AnswerSound, number> = { correct: 0.55, wrong: 0.5 };

let enabled = true;
const players: Partial<Record<AnswerSound, AudioPlayer>> = {};

/** Ayarlar > Ses > Cevap sesleri. AudioContext kayıtlı değeri açılışta buraya yazar. */
export function setAnswerSoundsEnabled(value: boolean): void {
  enabled = value;
}

export function answerSoundsEnabled(): boolean {
  return enabled;
}

function playerFor(kind: AnswerSound): AudioPlayer {
  const existing = players[kind];
  if (existing) return existing;
  const created = createAudioPlayer(SOURCES[kind]);
  created.volume = VOLUME[kind];
  players[kind] = created;
  return created;
}

/** Ses kapalıysa ya da oyuncu yaratılamazsa sessizce düşer; akışı asla bozmaz. */
export function playAnswerSound(correct: boolean): void {
  if (!enabled) return;
  try {
    const player = playerFor(correct ? 'correct' : 'wrong');
    // Biten oyuncu baştan çalmaz: önce başa sar, sonra çal.
    player.seekTo(0).then(
      () => player.play(),
      () => player.play(),
    );
  } catch (error) {
    console.warn('[answerSounds] Cevap sesi çalınamadı:', error);
  }
}
