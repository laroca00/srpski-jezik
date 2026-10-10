import { applyOutcome, emptyWordStat, isWeak, rankWeakWords, type WordStat } from '@utils/weakWords';

describe('zayıf kelimeler', () => {
  it('hiç yanlış yapılmamış kelime zayıf değildir', () => {
    const stat = applyOutcome(emptyWordStat('a'), 'correct', 1);
    expect(isWeak(stat)).toBe(false);
  });

  it('yanlış ve atlama zayıf yapar, doğru seriyi sıfırlar', () => {
    const wrong = applyOutcome(emptyWordStat('a'), 'incorrect', 10);
    expect(isWeak(wrong)).toBe(true);
    expect(wrong.lastIncorrectAt).toBe(10);

    const skipped = applyOutcome(emptyWordStat('b'), 'skipped', 20);
    expect(isWeak(skipped)).toBe(true);
    expect(skipped.incorrectCount).toBe(1);
  });

  it('art arda 2 doğru ile listeden çıkar, araya giren yanlış sayacı sıfırlar', () => {
    let stat = applyOutcome(emptyWordStat('a'), 'incorrect', 1);
    stat = applyOutcome(stat, 'correct', 2);
    expect(isWeak(stat)).toBe(true);
    stat = applyOutcome(stat, 'incorrect', 3);
    stat = applyOutcome(stat, 'correct', 4);
    expect(isWeak(stat)).toBe(true);
    stat = applyOutcome(stat, 'correct', 5);
    expect(isWeak(stat)).toBe(false);
  });

  it('en çok yanlış önce, eşitlikte en son yanlış önce sıralanır', () => {
    const stats: WordStat[] = [
      { wordId: 'az', correctCount: 0, incorrectCount: 1, consecutiveCorrect: 0, lastIncorrectAt: 100 },
      { wordId: 'cok', correctCount: 0, incorrectCount: 4, consecutiveCorrect: 0, lastIncorrectAt: 50 },
      { wordId: 'yeni', correctCount: 0, incorrectCount: 1, consecutiveCorrect: 0, lastIncorrectAt: 200 },
      { wordId: 'ogrenildi', correctCount: 3, incorrectCount: 5, consecutiveCorrect: 2, lastIncorrectAt: 300 },
    ];
    expect(rankWeakWords(stats, 10)).toEqual(['cok', 'yeni', 'az']);
    expect(rankWeakWords(stats, 2)).toEqual(['cok', 'yeni']);
  });
});
