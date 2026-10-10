import type { AnswerOutcome } from '@/types/quiz';

/**
 * Kelime başına quiz performansı ve "zayıf kelime" kuralı — saf fonksiyonlar,
 * kalıcı kayıt wordStatsService'te.
 *
 * Bir kelime en az bir kez yanlış cevaplandıysa (ya da atlandıysa) zayıftır;
 * art arda WEAK_GRADUATION_STREAK kez doğru bilinince listeden çıkar. Yalnızca
 * toplam yanlış sayısına bakmak kelimeyi sonsuza kadar listede tutardı —
 * öğrenci onu artık bilse bile.
 */
export const WEAK_GRADUATION_STREAK = 2;

export interface WordStat {
  wordId: string;
  correctCount: number;
  incorrectCount: number;
  consecutiveCorrect: number;
  lastIncorrectAt: number | null;
}

export function emptyWordStat(wordId: string): WordStat {
  return { wordId, correctCount: 0, incorrectCount: 0, consecutiveCorrect: 0, lastIncorrectAt: null };
}

/** Atlamak "bilmiyorum" demektir — yanlış gibi işlenir. */
export function applyOutcome(stat: WordStat, outcome: AnswerOutcome, at: number): WordStat {
  if (outcome === 'correct') {
    return { ...stat, correctCount: stat.correctCount + 1, consecutiveCorrect: stat.consecutiveCorrect + 1 };
  }
  return { ...stat, incorrectCount: stat.incorrectCount + 1, consecutiveCorrect: 0, lastIncorrectAt: at };
}

export function isWeak(stat: WordStat): boolean {
  return stat.incorrectCount > 0 && stat.consecutiveCorrect < WEAK_GRADUATION_STREAK;
}

/** En çok yanlış yapılan önce; eşitlikte en son yanlış yapılan önce. */
export function rankWeakWords(stats: WordStat[], limit: number): string[] {
  return stats
    .filter(isWeak)
    .sort((a, b) => b.incorrectCount - a.incorrectCount || (b.lastIncorrectAt ?? 0) - (a.lastIncorrectAt ?? 0))
    .slice(0, limit)
    .map((stat) => stat.wordId);
}

