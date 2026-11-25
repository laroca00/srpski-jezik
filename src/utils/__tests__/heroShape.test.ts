import { HERO_HILL, heroShapePath } from '@utils/heroShape';

const numbers = (path: string) => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const points = (path: string) => {
  const values = numbers(path);
  const result: { x: number; y: number }[] = [];
  for (let i = 0; i + 1 < values.length; i += 2) result.push({ x: values[i], y: values[i + 1] });
  return result;
};

describe('heroShapePath', () => {
  it('kapalı bir yol, sayılar sonlu', () => {
    const path = heroShapePath(360, 420);
    expect(path.startsWith('M ')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    expect(numbers(path).every(Number.isFinite)).toBe(true);
  });

  it('bütün noktalar kartın içinde (çizgi kenardan taşmaz)', () => {
    for (const [w, h] of [
      [360, 420],
      [320, 260],
      [600, 500],
    ]) {
      for (const { x, y } of points(heroShapePath(w, h))) {
        expect([w, h, x >= 0 && x <= w, y >= 0 && y <= h]).toEqual([w, h, true, true]);
      }
    }
  });

  it('sol üst tepenin altında, sağ üst en tepede', () => {
    const path = heroShapePath(360, 420);
    const pts = points(path);
    // İlk nokta sol kenar, tepe yüksekliği + köşe kadar aşağıda; sağ kenarın en üstü y≈0.5.
    expect(pts[0].x).toBeCloseTo(0.5, 1);
    expect(pts[0].y).toBeGreaterThanOrEqual(HERO_HILL);
    const topRight = pts.filter((p) => p.x > 300).map((p) => p.y);
    expect(Math.min(...topRight)).toBeLessThan(1);
  });

  it('ölçü yoksa boş yol', () => {
    expect(heroShapePath(0, 400)).toBe('');
    expect(heroShapePath(360, Number.NaN)).toBe('');
  });

  it('çok alçak kartta tepe küçülür, yol yine sınır içinde', () => {
    for (const { x, y } of points(heroShapePath(320, 120))) {
      expect(x >= 0 && x <= 320 && y >= 0 && y <= 120).toBe(true);
    }
  });
});
