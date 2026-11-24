import { buildDrill, DRILL_LENGTH } from '@utils/drill';
import { PHRASEBOOK } from '@data/phrasebookData';
import { IDIOMS } from '@data/idiomsData';
import { TURKISMS } from '@data/turkismsData';

const sources = {
  phrasebook: PHRASEBOOK.flatMap((s) => s.phrases).map((p) => ({ id: p.id, serbian: p.serbian, answer: p.turkish })),
  idioms: IDIOMS.map((i) => ({ id: i.id, serbian: i.serbian, answer: i.equivalentTr })),
  turkisms: TURKISMS.flatMap((s) => s.words).map((w) => ({ id: w.id, serbian: w.serbian, answer: w.meaningTr })),
};

describe('hızlı test', () => {
  it.each(Object.entries(sources))('%s: 8 tekrarsız soru, 4 farklı şık, doğru cevap şıklarda', (_name, items) => {
    for (let run = 0; run < 30; run++) {
      const drill = buildDrill(items);
      expect(drill).toHaveLength(DRILL_LENGTH);
      expect(new Set(drill.map((q) => q.item.id)).size).toBe(DRILL_LENGTH);
      for (const q of drill) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.item.answer);
      }
    }
  });

  it('kısa listede liste kadar soru', () => {
    const items = sources.idioms.slice(0, 5);
    expect(buildDrill(items)).toHaveLength(5);
  });
});
