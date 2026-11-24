import type { VocabularyItem } from '@/types/vocabulary';

/**
 * "Č mi, Ć mi?" oyunu: kelime duyulur, harfi gizlenmiş hâli görünür ("Ku_a"), öğrenci
 * duyduğu harfi seçer. Türk öğrencinin kulağında č/ć ve dž/đ tek ses (ç, c); Sırpçada
 * anlam ayırır ve yazımda her gün karşısına çıkar. Kelime çiftin yalnızca bir harfini
 * içermeli (hem č hem ć olan kelime iki cevaplı olurdu).
 */
export const SOUND_PAIRS = [
  ['č', 'ć'],
  ['dž', 'đ'],
] as const;

export const SOUND_ROUNDS = 10;
/** dž/đ kelimesi az (sözlükte ~20); turların bu kadarı o çiftten. */
const SOFT_D_ROUNDS = 3;

export interface SoundRound {
  word: VocabularyItem;
  /** Harfi boşlukla (_) değiştirilmiş kelime; büyük harf korunur. */
  masked: string;
  answer: string;
  options: readonly [string, string];
}

export function soundRoundFor(word: VocabularyItem): SoundRound | null {
  if (word.serbian.includes(' ') || word.difficulty > 2) return null;
  const lower = word.serbian.toLowerCase();
  for (const pair of SOUND_PAIRS) {
    // "dž" içindeki ž tek başına ayrı harf değil; önce iki harfli olan aranır.
    const present = pair.filter((letter) => lower.includes(letter));
    if (present.length !== 1) continue;
    // Harflerde regex özel karakteri yok (č, ć, dž, đ); kaçış gerekmez.
    const answer = present[0];
    const masked = word.serbian.replace(new RegExp(answer, 'gi'), '_');
    return { word, masked, answer, options: pair };
  }
  return null;
}

type Random = () => number;

function shuffled<T>(items: T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function drawSoundRounds(words: readonly VocabularyItem[], random: Random = Math.random): SoundRound[] {
  const rounds = words.map(soundRoundFor).filter((round): round is SoundRound => round !== null);
  const soft = shuffled(rounds.filter((r) => r.options[0] === 'dž'), random).slice(0, SOFT_D_ROUNDS);
  const hard = shuffled(rounds.filter((r) => r.options[0] === 'č'), random).slice(0, SOUND_ROUNDS - soft.length);
  return shuffled([...hard, ...soft], random);
}
