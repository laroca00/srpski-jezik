import { LANDMARKS, landmarkForUnit } from '@data/landmarks';

describe('hero fotoğrafları', () => {
  it('her fotoğrafın fotoğrafçısı, CC lisansı (ya da kamu malı) ve Commons kaynağı var (CC BY-SA atıf şartı)', () => {
    for (const item of LANDMARKS) {
      expect([item.id, item.author.length > 0]).toEqual([item.id, true]);
      expect([item.id, /^(CC BY(-SA)? \d\.\d|Public domain)$/.test(item.license)]).toEqual([item.id, true]);
      expect([item.id, item.sourceUrl.startsWith('https://commons.wikimedia.org/wiki/File:')]).toEqual([item.id, true]);
    }
    expect(new Set(LANDMARKS.map((item) => item.id)).size).toBe(LANDMARKS.length);
  });

  it('ünite sırasına göre döner, geçersiz indekste ilk fotoğraf', () => {
    expect(landmarkForUnit(0).id).toBe(LANDMARKS[0].id);
    expect(landmarkForUnit(LANDMARKS.length).id).toBe(LANDMARKS[0].id);
    expect(landmarkForUnit(1).id).toBe(LANDMARKS[1 % LANDMARKS.length].id);
    expect(landmarkForUnit(-4).id).toBe(LANDMARKS[0].id);
    expect(landmarkForUnit(Number.NaN).id).toBe(LANDMARKS[0].id);
  });
});
