// Bu dosyayı scripts/generate-audio.js üretir; elle düzenlenmez.
// Anahtar AudioButton'daki ses kimliği: kelime için `word.id`, örnek cümle için `${word.id}_sentence`.
// Klibi olan ses uygulamaya gömülü dosyadan çalar (çevrimdışı, nöral ses); olmayan cihaz TTS'ine düşer.

export const AUDIO_CLIPS: Readonly<Record<string, number>> = {};
