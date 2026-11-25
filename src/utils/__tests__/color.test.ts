import { mixHex } from '@utils/color';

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
