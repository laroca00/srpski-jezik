import { IDIOMS } from '@data/idiomsData';

const CYRILLIC = /[Ѐ-ӿ]/;

describe('deyimler', () => {
  it('kimlikler tekil, Sırpça Latin, alanlar dolu', () => {
    expect(new Set(IDIOMS.map((i) => i.id)).size).toBe(IDIOMS.length);
    for (const idiom of IDIOMS) {
      expect(CYRILLIC.test(idiom.serbian)).toBe(false);
      expect(idiom.literalTr && idiom.literalEn && idiom.equivalentTr && idiom.equivalentEn).toBeTruthy();
    }
  });

  it('aynı Sırpça deyim iki kez yok; Türkçede birebir olanlardan birkaç tane var', () => {
    expect(new Set(IDIOMS.map((i) => i.serbian)).size).toBe(IDIOMS.length);
    expect(IDIOMS.filter((i) => i.same).length).toBeGreaterThanOrEqual(3);
  });
});
