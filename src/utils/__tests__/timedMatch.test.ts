import { drawBoard } from '@utils/timedMatch';
import { INITIAL_VOCABULARY } from '@data/initialData';

describe('hızlı eşleştirme tahtası', () => {
  it('havuz bitene kadar kelime tekrar gelmez', () => {
    const pool = INITIAL_VOCABULARY.slice(0, 20);
    let used = new Set<string>();
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      const result = drawBoard(pool, used, 5, 'tr');
      used = result.usedIds;
      seen.push(...result.board.words.map((word) => word.id));
    }
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('havuz bitince baştan başlar', () => {
    const pool = INITIAL_VOCABULARY.slice(0, 6);
    const first = drawBoard(pool, new Set(), 5, 'tr');
    const second = drawBoard(pool, first.usedIds, 5, 'tr');
    expect(second.board.words).toHaveLength(5);
  });

  it('aynı Türkçe karşılık bir tahtada iki kez olmaz; iki sütun aynı kelimeleri taşır', () => {
    for (let i = 0; i < 50; i++) {
      const { board } = drawBoard(INITIAL_VOCABULARY, new Set(), 5, 'tr');
      const meanings = board.words.map((word) => word.turkish.toLocaleLowerCase('tr'));
      expect(new Set(meanings).size).toBe(meanings.length);
      expect([...board.left].map((w) => w.id).sort()).toEqual([...board.right].map((w) => w.id).sort());
    }
  });

  it('İngilizce arayüzde aynı İngilizce karşılık bir tahtada iki kez olmaz', () => {
    for (let i = 0; i < 50; i++) {
      const { board } = drawBoard(INITIAL_VOCABULARY, new Set(), 5, 'en');
      const meanings = board.words.map((word) => word.english.toLowerCase());
      expect(new Set(meanings).size).toBe(meanings.length);
    }
  });
});
