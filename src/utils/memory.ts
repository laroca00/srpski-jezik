/**
 * Aralıklı tekrar: kelime başına "hafıza gücü" — saf fonksiyonlar.
 *
 * Leitner kutuları: `confidence` (1-6) bir sonraki tekrara kaç gün olduğunu
 * belirler — 1 · 2 · 4 · 7 · 14 · 30 gün. Doğru cevap kelimeyi bir kutu
 * ileri, yanlış cevap İKİ kutu geri götürür (30 günlük kelime 7 güne döner;
 * tek hata onu yarına kadar düşürmez ama bir haftadan uzun bekletmez).
 *
 * Zorlanılan kelime daha sık gelir: yakın geçmişteki hata sayısı aralığı
 * kısaltır (`difficultyFactor`). Hata sayısı art arda doğrularla eriyor, yani
 * sonunda öğrenilen kelime normal hızına döner.
 *
 * Bu dosya aralık tablosunun TEK kaynağıdır (progressService ve pratik seçimi
 * buradan okur).
 */
export const REVIEW_INTERVAL_DAYS = [1, 2, 4, 7, 14, 30] as const;
export const MIN_CONFIDENCE = 1;
export const MAX_CONFIDENCE = REVIEW_INTERVAL_DAYS.length;
/** Yanlış cevapta kaç kutu geri gidilir. */
export const LAPSE_DROP = 2;
/** Aralığı kısaltan hata sayısının tavanı (4 hatada aralık yarıya iner). */
const MAX_COUNTED_LAPSES = 4;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function clampConfidence(confidence: number): number {
  return Math.min(MAX_CONFIDENCE, Math.max(MIN_CONFIDENCE, confidence));
}

/** 0 hata → 1, 1 → 0.8, 2 → 0.67, 4+ → 0.5. */
export function difficultyFactor(lapses: number): number {
  return 1 / (1 + 0.25 * Math.min(MAX_COUNTED_LAPSES, Math.max(0, lapses)));
}

/**
 * "Etkin" hata sayısı: toplam yanlıştan, o günden beri art arda bilinenler
 * düşülür. Kelime öğrenildikçe zorluk cezası kendiliğinden kalkar.
 */
export function activeLapses(incorrectCount: number, consecutiveCorrect: number): number {
  return Math.max(0, incorrectCount - consecutiveCorrect);
}

/** Bir sonraki tekrara gün sayısı (en az 1). */
export function reviewIntervalDays(confidence: number, lapses = 0): number {
  const base = REVIEW_INTERVAL_DAYS[clampConfidence(confidence) - 1];
  return Math.max(1, Math.round(base * difficultyFactor(lapses)));
}

export function nextReviewAt(confidence: number, lastReviewedAt: number, lapses = 0): number {
  return lastReviewedAt + reviewIntervalDays(confidence, lapses) * MS_PER_DAY;
}

/**
 * 0-1 arası. Tekrardan hemen sonra 1, vade anında 0.5, vadenin iki katında 0.
 * Doğrusal: A1 ölçeğinde (130 kelime, 30 gün tavan) üstel unutma eğrisinin
 * getireceği incelik sıralamayı değiştirmiyor.
 */
export function memoryStrength(confidence: number, lastReviewedAt: number, now: number, lapses = 0): number {
  const interval = reviewIntervalDays(confidence, lapses) * MS_PER_DAY;
  const elapsed = Math.max(0, now - lastReviewedAt);
  return Math.min(1, Math.max(0, 1 - elapsed / (2 * interval)));
}

/** Cevabın kutuya etkisi: doğru bir kutu ileri, yanlış LAPSE_DROP kutu geri. */
export function nextConfidence(current: number, correct: boolean): number {
  return clampConfidence(correct ? current + 1 : current - LAPSE_DROP);
}

export interface PracticeCandidate {
  wordId: string;
  confidence: number;
  lastReviewedAt: number;
  /** Quizlerde yanlış yapılmış ve henüz "mezun" olmamış (bkz. weakWords). */
  weak: boolean;
  lapses?: number;
}

/**
 * Pratik oturumuna girecek kelimeler: hafızası en zayıf olan önce. Zayıf
 * kelimeler gücün yarısıyla sayılır — yakın zamanda tekrar edilmiş ama yine
 * de yanlış yapılan kelime, hiç yanlış yapılmamış ama vadesi gelmiş kelimeyle
 * yarışabilmeli.
 */
export function rankForPractice(candidates: PracticeCandidate[], now: number, limit: number): string[] {
  return candidates
    .map((candidate) => ({
      wordId: candidate.wordId,
      score: memoryStrength(candidate.confidence, candidate.lastReviewedAt, now, candidate.lapses ?? 0) * (candidate.weak ? 0.5 : 1),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((entry) => entry.wordId);
}

export interface ReviewForecast {
  /** Vadesi geçmiş ya da bugün. */
  today: number;
  tomorrow: number;
  /** Bugünden sonraki 7 gün içinde (yarın dâhil). */
  thisWeek: number;
}

/** Tekrar takvimi özeti — yerel gün sınırlarına göre (`startOfTomorrow` çağıran tarafta hesaplanır). */
export function forecastReviews(dueTimes: number[], startOfTomorrow: number): ReviewForecast {
  const dayAfter = startOfTomorrow + MS_PER_DAY;
  const weekEnd = startOfTomorrow + 7 * MS_PER_DAY;
  return {
    today: dueTimes.filter((at) => at < startOfTomorrow).length,
    tomorrow: dueTimes.filter((at) => at >= startOfTomorrow && at < dayAfter).length,
    thisWeek: dueTimes.filter((at) => at >= startOfTomorrow && at < weekEnd).length,
  };
}
