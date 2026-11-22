/**
 * Eşleştirme sorusunda dokun-seç-dokun-eşle akışı (sürüklemeye ek; ekran
 * okuyucu kullanıcısı sürükleyemez). Saf: bileşen yalnızca sonucu uygular.
 *
 * - Soldaki (Sırpça) kutuya dokunmak onu seçer; seçili kutuya yeniden
 *   dokunmak seçimi kaldırır; eşleşmiş kutu yok sayılır.
 * - Sağdaki (anlam) kutuya dokunmak, seçili kelime varsa eşleştirme denemesi
 *   olur — sürüklemedeki bırakma ile aynı karar (`isCorrectMatch`). Seçim
 *   yoksa ya da kutu zaten eşleşmişse hiçbir şey olmaz.
 * - Yanlış denemede seçim KALIR (başka bir anlam denenebilir), doğruda düşer.
 */
export type MatchTap = { side: 'left'; word: string } | { side: 'right'; translation: string };

export type MatchTapResult =
  | { kind: 'select'; word: string }
  | { kind: 'deselect' }
  | { kind: 'attempt'; word: string; translation: string }
  | { kind: 'ignore' };

export interface MatchTapState {
  selected: string | null;
  /** Eşleşmiş Sırpça kelimeler. */
  matchedWords: ReadonlySet<string>;
  /** Eşleşmiş anlamlar. */
  matchedTranslations: ReadonlySet<string>;
}

export function resolveMatchTap(state: MatchTapState, tap: MatchTap): MatchTapResult {
  if (tap.side === 'left') {
    if (state.matchedWords.has(tap.word)) return { kind: 'ignore' };
    return state.selected === tap.word ? { kind: 'deselect' } : { kind: 'select', word: tap.word };
  }
  if (!state.selected || state.matchedTranslations.has(tap.translation)) return { kind: 'ignore' };
  return { kind: 'attempt', word: state.selected, translation: tap.translation };
}

/** Bırakma ya da dokunma denemesi: yalnızca sorunun doğru cevabı eşleşir. */
export function isCorrectMatch(correctAnswer: string, translation: string): boolean {
  return correctAnswer === translation;
}

/** Deneme sonrası seçim: doğruda düşer, yanlışta kalır. */
export function selectionAfterAttempt(selected: string, correct: boolean): string | null {
  return correct ? null : selected;
}
