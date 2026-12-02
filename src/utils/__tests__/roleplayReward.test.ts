import { roleplayReward } from '@utils/roleplayReward';

describe('roleplayReward', () => {
  // Elle: ilk denemede 10 XP, düzeltmeden sonra 5 XP.
  it.each([
    [[], 0, 0, 0],
    [[true], 10, 1, 1],
    [[false], 5, 0, 1],
    [[true, true, true, true], 40, 4, 4],
    [[true, false, false, true], 30, 2, 4],
    [[false, false, false], 15, 0, 3],
  ])('%j → %i XP', (replies, xp, firstTry, total) => {
    expect(roleplayReward(replies)).toEqual({ xp, firstTry, replies: total });
  });
});
