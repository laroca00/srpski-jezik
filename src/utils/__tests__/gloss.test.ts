import { glossSentence } from '@utils/gloss';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('okuma metninde kelime açıklaması', () => {
  it('çekimli biçimi sözlük kelimesine bağlar', () => {
    const entries = glossSentence('Jedem pljeskavicu sa lukom.', INITIAL_VOCABULARY);
    const pljeskavica = entries.find((entry) => entry.token === 'pljeskavicu');
    expect(pljeskavica?.word.serbian).toBe('Pljeskavica');
  });

  it('her kelime bir kez, metindeki sırayla; noktalama ve büyük harf sorun değil', () => {
    const entries = glossSentence('Voda, voda i VODA!', INITIAL_VOCABULARY);
    expect(entries.filter((entry) => entry.word.serbian === 'Voda')).toHaveLength(1);
  });

  it('tanınmayan kelime atlanır', () => {
    expect(glossSentence('Xyzqw blabla.', INITIAL_VOCABULARY)).toEqual([]);
  });
});
