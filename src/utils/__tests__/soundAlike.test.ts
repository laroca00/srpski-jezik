import { foldForSound, soundsLikeMeaning } from '@utils/soundAlike';
import { generateQuizGroups, buildQuizOptions } from '@services/quizService';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('sesteş kelime (D2)', () => {
  it('harfleri ortak kümeye indirger', () => {
    expect(foldForSound('Čokolada')).toBe('cokolada');
    expect(foldForSound('Yoğurt')).toBe('yogurt');
    expect(foldForSound('Jogurt')).toBe('yogurt');
    expect(foldForSound('Doğum günü!')).toBe('dogumgunu');
  });

  // Bağımsız tablo: elle karar verildi, kuraldan türetilmedi.
  it.each<[string, string, boolean]>([
    ['Taksi', 'Taksi', true],
    ['Tenis', 'Tenis', true],
    ['Festival', 'Festival', true],
    ['Muzika', 'Müzik', true],
    ['Jogurt', 'Yoğurt (içilen)', true],
    ['Banka', 'Bank', true],
    ['Telefon', 'Telefon', true],
    ['Model', 'Model (ürün)', true],
    ['Hleb', 'Ekmek', false],
    ['Kafa', 'Kahve', false],
    ['Pas', 'Köpek', false],
    ['Sto', 'Masa', false],
    ['Kuća', 'Ev', false],
    ['Fudbal', 'Futbol', false],
    ['Pica', 'Pizza', false],
    ['Čaj', 'Çay', true],
  ])('%s / %s → %s', (serbian, meaning, expected) => {
    expect(soundsLikeMeaning(serbian, meaning)).toBe(expected);
  });

  it('çok anlamlı karşılıkta her seçenek ayrı denenir', () => {
    expect(soundsLikeMeaning('Terasa', 'Teras; balkon')).toBe(true);
    expect(soundsLikeMeaning('Polje', 'Tarla; çayır')).toBe(false);
  });

  it('üretilen dinleme sorularının hiçbiri sesteş kelimeyle kurulmaz, ama tip yok olmaz', () => {
    let pronunciation = 0;
    for (const language of ['tr', 'en'] as const) {
      for (let run = 0; run < 40; run++) {
        const words = INITIAL_VOCABULARY.slice(run * 30, run * 30 + 30);
        for (const group of generateQuizGroups(words, buildQuizOptions(words, 'latin', { language }))) {
          for (const question of group.questions.filter((item) => item.type === 'pronunciation')) {
            pronunciation++;
            const meaning = language === 'en' ? question.word.english : question.word.turkish;
            expect([question.word.serbian, soundsLikeMeaning(question.word.serbian, meaning)]).toEqual([question.word.serbian, false]);
          }
        }
      }
    }
    expect(pronunciation).toBeGreaterThan(20);
  });
});
