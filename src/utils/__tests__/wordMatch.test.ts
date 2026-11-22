import { isCorrectMatch, resolveMatchTap, selectionAfterAttempt, type MatchTapState } from '@utils/wordMatch';

const state = (selected: string | null, matchedWords: string[] = [], matchedTranslations: string[] = []): MatchTapState => ({
  selected,
  matchedWords: new Set(matchedWords),
  matchedTranslations: new Set(matchedTranslations),
});

describe('eşleştirmede dokunarak seçim', () => {
  it('soldaki kutu seçilir, yeniden dokununca seçim kalkar, başkasına dokununca seçim değişir', () => {
    expect(resolveMatchTap(state(null), { side: 'left', word: 'Kuća' })).toEqual({ kind: 'select', word: 'Kuća' });
    expect(resolveMatchTap(state('Kuća'), { side: 'left', word: 'Kuća' })).toEqual({ kind: 'deselect' });
    expect(resolveMatchTap(state('Kuća'), { side: 'left', word: 'Pas' })).toEqual({ kind: 'select', word: 'Pas' });
  });

  it('eşleşmiş kelime seçilemez', () => {
    expect(resolveMatchTap(state(null, ['Kuća']), { side: 'left', word: 'Kuća' })).toEqual({ kind: 'ignore' });
  });

  it('seçim varken sağdaki kutu eşleştirme denemesi; seçim yokken ya da kutu eşleşmişse yok sayılır', () => {
    expect(resolveMatchTap(state('Kuća'), { side: 'right', translation: 'ev' })).toEqual({
      kind: 'attempt',
      word: 'Kuća',
      translation: 'ev',
    });
    expect(resolveMatchTap(state(null), { side: 'right', translation: 'ev' })).toEqual({ kind: 'ignore' });
    expect(resolveMatchTap(state('Pas', ['Kuća'], ['ev']), { side: 'right', translation: 'ev' })).toEqual({ kind: 'ignore' });
  });

  it('karar sürüklemedekiyle aynı: yalnızca doğru cevap eşleşir', () => {
    expect(isCorrectMatch('ev', 'ev')).toBe(true);
    expect(isCorrectMatch('ev', 'köpek')).toBe(false);
  });

  it('yanlış denemede seçim kalır, doğruda düşer', () => {
    expect(selectionAfterAttempt('Kuća', false)).toBe('Kuća');
    expect(selectionAfterAttempt('Kuća', true)).toBeNull();
  });
});
