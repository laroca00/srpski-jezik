import { findConfusedWordId, rankConfusionPairs } from '@utils/confusions';
import { INITIAL_VOCABULARY } from '@data/initialData';

const byTurkish = (turkish: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.turkish === turkish);
  if (!word) throw new Error(`Kelime yok: ${turkish}`);
  return word;
};

describe('karıştırılan kelime tespiti', () => {
  const coffee = byTurkish('Kahve');
  const water = byTurkish('Su');

  it('seçilen anlam başka bir kelimeye aitse o kelime', () => {
    expect(findConfusedWordId('multiple_choice', coffee.id, water.turkish, INITIAL_VOCABULARY, 'tr')).toBe(water.id);
    expect(findConfusedWordId('multiple_choice', coffee.id, water.english, INITIAL_VOCABULARY, 'en')).toBe(water.id);
  });

  it('seçilen Sırpça biçim başka bir kelimeye aitse o kelime', () => {
    expect(findConfusedWordId('translate_choice', coffee.id, water.serbian, INITIAL_VOCABULARY, 'tr')).toBe(water.id);
  });

  it('dilbilgisi ve yazma sorularında karıştırma aranmaz', () => {
    expect(findConfusedWordId('conjugation', coffee.id, water.serbian, INITIAL_VOCABULARY, 'tr')).toBeNull();
    expect(findConfusedWordId('typing', coffee.id, water.serbian, INITIAL_VOCABULARY, 'tr')).toBeNull();
  });

  it('kelimenin kendisi ya da tanınmayan metin karıştırma değildir', () => {
    expect(findConfusedWordId('multiple_choice', coffee.id, coffee.turkish, INITIAL_VOCABULARY, 'tr')).toBeNull();
    expect(findConfusedWordId('multiple_choice', coffee.id, 'olmayan bir şık', INITIAL_VOCABULARY, 'tr')).toBeNull();
    expect(findConfusedWordId('multiple_choice', coffee.id, undefined, INITIAL_VOCABULARY, 'tr')).toBeNull();
  });
});

describe('karıştırma çiftleri', () => {
  it('iki yön tek çifttir; en çok karıştırılan önce, eşitlikte en yeni önce', () => {
    const pairs = rankConfusionPairs(
      [
        { wordId: 'kafa', confusedWith: 'voda', count: 2, lastAt: 10 },
        { wordId: 'voda', confusedWith: 'kafa', count: 1, lastAt: 30 },
        { wordId: 'hleb', confusedWith: 'mleko', count: 3, lastAt: 5 },
        { wordId: 'so', confusedWith: 'sto', count: 3, lastAt: 20 },
      ],
      10,
    );
    expect(pairs.map((pair) => [pair.wordIds.join('|'), pair.count])).toEqual([
      ['kafa|voda', 3],
      ['so|sto', 3],
      ['hleb|mleko', 3],
    ]);
    expect(pairs[0].lastAt).toBe(30);
  });

  it('sınır uygulanır', () => {
    const records = Array.from({ length: 5 }, (_, i) => ({ wordId: `a${i}`, confusedWith: `b${i}`, count: 1, lastAt: i }));
    expect(rankConfusionPairs(records, 2)).toHaveLength(2);
  });
});
