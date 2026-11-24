import { replayRate, SLOW_REPLAY_MIN } from '@utils/replayRate';

describe('replayRate', () => {
  it('ilk dinleme ayarlanan hızda', () => {
    expect(replayRate(1, 0)).toBe(1);
    expect(replayRate(1.5, 0)).toBe(1.5);
  });

  it('tekrarlar daha yavaş, ama hızlı dinleyen için de hâlâ akıcı', () => {
    expect(replayRate(1, 1)).toBe(0.75);
    expect(replayRate(1, 3)).toBe(0.75);
    expect(replayRate(1.5, 1)).toBeCloseTo(1.125);
  });

  it('en yavaş ayarda alt sınırın altına inmez', () => {
    expect(replayRate(0.75, 1)).toBe(SLOW_REPLAY_MIN);
  });
});
