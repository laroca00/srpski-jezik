/**
 * Cihaz TTS'inde hangi ses kullanılır. Eskiden her zaman `sr-RS` isteniyordu; telefonda
 * Sırpça ses yoksa motor ya varsayılan dilde (İngilizce aksanla) okuyor ya da susuyordu.
 * Hırvatça ve Boşnakça aynı dilin standartları: A1 kelimelerinde telaffuz aynı (ekavski
 * yazım ijekavski okunmaz, harf harf okunur), bu yüzden Sırpça yoksa onlara düşülür.
 */

export interface VoiceLike {
  identifier: string;
  language: string;
  quality?: string;
}

export type VoiceFamily = 'sr' | 'hr' | 'bs';

export interface PickedVoice {
  identifier: string;
  language: string;
  family: VoiceFamily;
}

const FAMILY_ORDER: readonly VoiceFamily[] = ['sr', 'hr', 'bs'];

function familyOf(language: string): VoiceFamily | null {
  const primary = language.toLowerCase().split(/[-_]/)[0];
  return (FAMILY_ORDER as readonly string[]).includes(primary) ? (primary as VoiceFamily) : null;
}

/** Latin yazımlı Sırpça ses (sr-Latn) Kiril olandan önce: veri Latin. */
function rank(voice: VoiceLike): number {
  const lang = voice.language.toLowerCase();
  let score = 0;
  if (voice.quality === 'Enhanced') score += 2;
  if (lang.includes('latn')) score += 1;
  return score;
}

/** Uygun ses yoksa null: çağıran taraf kullanıcıya söyler, sessiz kalmaz. */
export function pickVoice(voices: readonly VoiceLike[]): PickedVoice | null {
  for (const family of FAMILY_ORDER) {
    const candidates = voices.filter((voice) => familyOf(voice.language) === family);
    if (candidates.length === 0) continue;
    const best = [...candidates].sort((a, b) => rank(b) - rank(a))[0];
    return { identifier: best.identifier, language: best.language, family };
  }
  return null;
}

/**
 * Ses listesinin durumu. Android bazen motor hazır olmadan boş liste döner; boş liste
 * "ses yok" değil "bilinmiyor" sayılır, yoksa her açılışta yanlış uyarı çıkardı.
 */
export type VoiceStatus = { kind: 'unknown' } | { kind: 'none' } | { kind: 'ok'; voice: PickedVoice };

export function voiceStatus(voices: readonly VoiceLike[]): VoiceStatus {
  if (voices.length === 0) return { kind: 'unknown' };
  const voice = pickVoice(voices);
  return voice ? { kind: 'ok', voice } : { kind: 'none' };
}
