import { drawSoundRounds, soundRoundFor, SOUND_ROUNDS } from '@utils/soundPairs';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { VocabularyItem } from '@/types/vocabulary';

const word = (serbian: string): VocabularyItem => ({ ...INITIAL_VOCABULARY[0], id: `t_${serbian}`, serbian, difficulty: 1 });

describe('soundRoundFor', () => {
  it('harfi gizler, büyük harfi ve öteki harfleri korur', () => {
    expect(soundRoundFor(word('Kuća'))).toMatchObject({ masked: 'Ku_a', answer: 'ć', options: ['č', 'ć'] });
    expect(soundRoundFor(word('Ćao'))).toMatchObject({ masked: '_ao', answer: 'ć' });
    expect(soundRoundFor(word('Džem'))).toMatchObject({ masked: '_em', answer: 'dž', options: ['dž', 'đ'] });
    expect(soundRoundFor(word('Rođendan'))).toMatchObject({ masked: 'Ro_endan', answer: 'đ' });
  });

  it('çiftin iki harfini birden içeren kelime sorulmaz', () => {
    expect(soundRoundFor(word('Čokoladić'))).toBeNull();
    expect(soundRoundFor(word('Hleb'))).toBeNull();
  });
});

describe('drawSoundRounds', () => {
  it('on tur, tekrarsız, hepsinde tek doğru cevap', () => {
    for (let run = 0; run < 30; run++) {
      const rounds = drawSoundRounds(INITIAL_VOCABULARY);
      expect(rounds).toHaveLength(SOUND_ROUNDS);
      expect(new Set(rounds.map((r) => r.word.id)).size).toBe(SOUND_ROUNDS);
      for (const r of rounds) {
        expect(r.options).toContain(r.answer);
        expect(r.masked).toContain('_');
        expect(r.masked.replace(/_/g, r.answer).toLowerCase()).toBe(r.word.serbian.toLowerCase());
      }
      expect(rounds.some((r) => r.options[0] === 'dž')).toBe(true);
    }
  });
});
