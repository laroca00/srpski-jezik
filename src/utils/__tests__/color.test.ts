import { easedFade, mixHex } from '@utils/color';

describe('mixHex', () => {
  it('uçlarda renklerin kendisi', () => {
    expect(mixHex('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(mixHex('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
  });

  it('ortada kanal kanal ortalama (yuvarlanmış)', () => {
    expect(mixHex('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mixHex('#1A1D33', '#3FB98D', 0.25)).toBe('#23444A'); // 26→63, 29→185, 51→141 dörtte bir: 35, 68, 74
  });

  it('oran sınırlanır, geçersiz renk ilkini bozmadan döner', () => {
    expect(mixHex('#102030', '#FFFFFF', -1)).toBe('#102030');
    expect(mixHex('#102030', '#FFFFFF', 7)).toBe('#FFFFFF');
    expect(mixHex('#102030', 'rgba(1,2,3,0.5)', 0.5)).toBe('#102030');
    expect(mixHex('#102030', '#FFFFFF', Number.NaN)).toBe('#102030');
  });
});

describe('easedFade', () => {
  const alpha = (color: string) => parseInt(color.slice(7), 16);

  it('opak başlar, saydam biter, her adımda azalır', () => {
    const { colors, locations } = easedFade('#123456', 10);
    expect(colors).toHaveLength(10);
    expect(alpha(colors[0])).toBe(255);
    expect(alpha(colors[9])).toBe(0);
    for (let i = 1; i < colors.length; i++) expect(alpha(colors[i])).toBeLessThanOrEqual(alpha(colors[i - 1]));
    expect(locations[0]).toBe(0);
    expect(locations[9]).toBe(1);
    expect(colors.every((color) => color.startsWith('#123456'))).toBe(true);
  });

  it('eğrili: uçlarda yavaş, ortada hızlı (doğrusal değil)', () => {
    const { colors } = easedFade('#000000', 11);
    const drop = (i: number) => alpha(colors[i]) - alpha(colors[i + 1]);
    expect(drop(0)).toBeLessThan(drop(5));
    expect(drop(9)).toBeLessThan(drop(5));
    expect(alpha(colors[5])).toBeGreaterThanOrEqual(127);
    expect(alpha(colors[5])).toBeLessThanOrEqual(128);
  });

  it('en az iki durak', () => {
    expect(easedFade('#000000', 1).colors).toHaveLength(2);
  });
});
