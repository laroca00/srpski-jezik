import { PHRASEBOOK } from '@data/phrasebookData';

const phrases = PHRASEBOOK.flatMap((section) => section.phrases);
const CYRILLIC = /[Ѐ-ӿ]/;

describe('konuşma kılavuzu', () => {
  it('kimlikler tekil ve bölüm önekli', () => {
    expect(new Set(phrases.map((p) => p.id)).size).toBe(phrases.length);
    for (const section of PHRASEBOOK) {
      expect(section.phrases.every((p) => p.id.startsWith(`${section.id}_`))).toBe(true);
    }
  });

  it('her bölümde en az 4 cümle, iki dilde başlık', () => {
    for (const section of PHRASEBOOK) {
      expect(section.phrases.length).toBeGreaterThanOrEqual(4);
      expect(section.titleTr && section.titleEn).toBeTruthy();
    }
  });

  it('Sırpça Latin, çeviriler dolu, aynı cümle iki kez yok', () => {
    for (const p of phrases) {
      expect(CYRILLIC.test(p.serbian)).toBe(false);
      expect(p.turkish.trim() && p.english.trim()).toBeTruthy();
    }
    expect(new Set(phrases.map((p) => p.serbian)).size).toBe(phrases.length);
  });

  it('konuşanın cinsiyetine göre çekilen geçmiş zaman yok (-o sam / -la sam)', () => {
    expect(phrases.filter((p) => /\b\w+(o|la) sam\b/.test(p.serbian)).map((p) => p.serbian)).toEqual([]);
  });
});
