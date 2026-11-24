import { isWordOfDayCandidate, wordOfDay } from '@utils/wordOfDay';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('wordOfDay', () => {
  it('aynı gün aynı kelime', () => {
    expect(wordOfDay(INITIAL_VOCABULARY, '2026-11-24')?.id).toBe(wordOfDay(INITIAL_VOCABULARY, '2026-11-24')?.id);
  });

  it('bir ayda günler farklı kelimelere dağılır', () => {
    const ids = Array.from({ length: 30 }, (_, i) => wordOfDay(INITIAL_VOCABULARY, `2026-12-${String(i + 1).padStart(2, '0')}`)?.id);
    expect(new Set(ids).size).toBeGreaterThanOrEqual(25);
  });

  it('yalnızca kısa ve zor olmayan kelimeler', () => {
    for (let i = 1; i <= 28; i++) {
      const word = wordOfDay(INITIAL_VOCABULARY, `2027-02-${String(i).padStart(2, '0')}`);
      expect(word && isWordOfDayCandidate(word)).toBe(true);
      expect(word!.difficulty).toBeLessThanOrEqual(2);
    }
  });

  it('boş listede null', () => {
    expect(wordOfDay([], '2026-11-24')).toBeNull();
  });

});
