import { formatSeconds, houseAdRemaining, houseAdSlideIndex, HOUSE_AD_SLIDE_SECONDS } from '@utils/houseAd';

describe('kendi reklam sayfamız', () => {
  const start = 1_000_000;

  it('kalan süre saniye saniye azalır ve 0 da durur', () => {
    expect(houseAdRemaining(start, start, 120)).toBe(120);
    expect(houseAdRemaining(start, start + 999, 120)).toBe(120);
    expect(houseAdRemaining(start, start + 1_000, 120)).toBe(119);
    expect(houseAdRemaining(start, start + 120_000, 120)).toBe(0);
    expect(houseAdRemaining(start, start + 500_000, 120)).toBe(0);
  });

  it('cümleler sırayla değişir ve başa döner', () => {
    const step = HOUSE_AD_SLIDE_SECONDS * 1_000;
    expect(houseAdSlideIndex(start, start, 3)).toBe(0);
    expect(houseAdSlideIndex(start, start + step - 1, 3)).toBe(0);
    expect(houseAdSlideIndex(start, start + step, 3)).toBe(1);
    expect(houseAdSlideIndex(start, start + 3 * step, 3)).toBe(0);
    expect(houseAdSlideIndex(start, start + step, 0)).toBe(0);
  });

  it('süre dakika:saniye yazılır', () => {
    expect(formatSeconds(120)).toBe('2:00');
    expect(formatSeconds(65)).toBe('1:05');
    expect(formatSeconds(0)).toBe('0:00');
  });
});
