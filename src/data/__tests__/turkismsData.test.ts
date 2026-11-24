import { TURKISMS } from '@data/turkismsData';

const words = TURKISMS.flatMap((section) => section.words);
const CYRILLIC = /[Ѐ-ӿ]/;

describe('tanıdık kelimeler', () => {
  it('kimlikler tekil ve bölüm önekli', () => {
    expect(new Set(words.map((w) => w.id)).size).toBe(words.length);
    for (const section of TURKISMS) expect(section.words.every((w) => w.id.startsWith(`${section.id}_`))).toBe(true);
  });

  it('Sırpça Latin, aynı kelime iki kez yok, iki dilde anlam', () => {
    for (const w of words) {
      expect(CYRILLIC.test(w.serbian)).toBe(false);
      expect(w.origin && w.meaningTr && w.meaningEn).toBeTruthy();
    }
    expect(new Set(words.map((w) => w.serbian)).size).toBe(words.length);
  });

  it('not varsa iki dilde', () => {
    for (const w of words) expect(Boolean(w.noteTr)).toBe(Boolean(w.noteEn));
  });

  it('sahte dostlar bölümü var ve çoğunun açıklaması var', () => {
    const falseFriends = TURKISMS.filter((s) => s.falseFriends).flatMap((s) => s.words);
    expect(falseFriends.length).toBeGreaterThanOrEqual(4);
    expect(falseFriends.filter((w) => w.noteTr).length).toBeGreaterThanOrEqual(falseFriends.length - 1);
  });
});
