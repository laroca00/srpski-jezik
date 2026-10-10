import { getSetting, saveSetting } from './settingsService';

const KEY_AUDIO_DISABLED_UNTIL = 'exercise.audioDisabledUntil';
/** Duolingo'daki gibi: "Şu an dinleyemiyorum" bir saatliğine geçerli, sonra kendiliğinden kalkar. */
export const AUDIO_DISABLE_MS = 60 * 60 * 1000;

export async function disableAudioExercises(now: number = Date.now()): Promise<void> {
  await saveSetting(KEY_AUDIO_DISABLED_UNTIL, String(now + AUDIO_DISABLE_MS));
}

export async function areAudioExercisesEnabled(now: number = Date.now()): Promise<boolean> {
  const until = Number(await getSetting(KEY_AUDIO_DISABLED_UNTIL));
  return !(until > now);
}
