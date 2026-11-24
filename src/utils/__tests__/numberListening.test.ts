import { drawNumbers, isNumberAnswerCorrect, NUMBER_ROUNDS } from '@utils/numberListening';
import { numeralWord } from '@utils/numbers';

describe('drawNumbers', () => {
  it('on tur, tekrarsız, zorluk sırasıyla', () => {
    for (let run = 0; run < 50; run++) {
      const numbers = drawNumbers();
      expect(numbers).toHaveLength(NUMBER_ROUNDS);
      expect(new Set(numbers).size).toBe(NUMBER_ROUNDS);
      expect(numbers.slice(0, 4).every((n) => n >= 1 && n <= 20)).toBe(true);
      expect(numbers.slice(4, 6).every((n) => n % 10 === 0 && n >= 10 && n <= 100)).toBe(true);
      expect(numbers.slice(6).every((n) => n > 20 && n < 100 && n % 10 !== 0)).toBe(true);
    }
  });

  it('her sayının Sırpça okunuşu var', () => {
    for (let run = 0; run < 20; run++) {
      for (const n of drawNumbers()) expect(numeralWord(n, 'm').length).toBeGreaterThan(0);
    }
  });
});

describe('isNumberAnswerCorrect', () => {
  it('rakamları karşılaştırır, boşluk ve noktayı yok sayar', () => {
    expect(isNumberAnswerCorrect('47', 47)).toBe(true);
    expect(isNumberAnswerCorrect(' 47. ', 47)).toBe(true);
    expect(isNumberAnswerCorrect('74', 47)).toBe(false);
    expect(isNumberAnswerCorrect('', 0)).toBe(false);
  });
});
