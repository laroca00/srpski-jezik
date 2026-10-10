import { PLAYBACK_RATES, type PlaybackRate } from '@context/AudioContext';

export function isPlaybackRate(value: number): value is PlaybackRate {
  return (PLAYBACK_RATES as readonly number[]).includes(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Arama kutusu gibi kullanıcı girdilerinde sorguya geçmeden önce boşlukları temizler. */
export function sanitizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}
