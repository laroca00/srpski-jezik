import { relatedWords, RELATED_COUNT } from '@utils/relatedWords';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('aynı konudan kelimeler', () => {
  const word = INITIAL_VOCABULARY.find((w) => w.id === 'food_010')!;

  it('aynı kategori, kendisi yok, en fazla 6', () => {
    const related = relatedWords(word, INITIAL_VOCABULARY);
    expect(related).toHaveLength(RELATED_COUNT);
    expect(related.every((w) => w.category === word.category && w.id !== word.id)).toBe(true);
  });

  it('en yakın komşular önce ve her seferinde aynı', () => {
    const ids = relatedWords(word, INITIAL_VOCABULARY).map((w) => w.id);
    expect(ids.slice(0, 2).sort()).toEqual(['food_009', 'food_011']);
    expect(relatedWords(word, INITIAL_VOCABULARY).map((w) => w.id)).toEqual(ids);
  });
});
