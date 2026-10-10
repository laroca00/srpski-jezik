import { calculateLevel, xpToAdvance } from '@utils/xpCalculator';

describe('seviye eğrisi', () => {
  it('seviye eşikleri 200, 300, 400… diye artar', () => {
    expect([1, 2, 3, 4].map(xpToAdvance)).toEqual([200, 300, 400, 500]);
  });

  it('eşiklerde doğru seviyeye geçer', () => {
    expect(calculateLevel(0)).toMatchObject({ level: 1, xpIntoLevel: 0, xpForNextLevel: 200 });
    expect(calculateLevel(199).level).toBe(1);
    expect(calculateLevel(200)).toMatchObject({ level: 2, xpIntoLevel: 0, xpForNextLevel: 300 });
    expect(calculateLevel(499).level).toBe(2);
    expect(calculateLevel(500)).toMatchObject({ level: 3, xpIntoLevel: 0 });
    expect(calculateLevel(650)).toMatchObject({ level: 3, xpIntoLevel: 150, progressRatio: 150 / 400 });
  });

  it('negatif XP seviye 1 sayılır', () => {
    expect(calculateLevel(-50)).toMatchObject({ level: 1, xpIntoLevel: 0 });
  });
});
