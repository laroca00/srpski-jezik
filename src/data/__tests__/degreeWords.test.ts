import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';

/**
 * 29 Kasım: `degree` partisi (36 derece ve sıklık zarfı, 58. ünite). Bu kelimelerin
 * çekim tablosu yok; riskleri şıklarda: aynı anlamı taşıyan iki zarf ("ponovo" /
 * "opet") aynı soruda iki doğru cevap olur. Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const DEGREE_BY_LESSON: Record<string, readonly string[]> = {
  u58_l1: ['Prilično', 'Donekle', 'Izuzetno', 'Relativno', 'Strašno', 'Neverovatno', 'Prosto', 'Tako', 'Toliko'],
  u58_l2: ['Najviše', 'Najčešće', 'Češće', 'Bolje', 'Najbolje', 'Sve više', 'Sve manje', 'Jednako', 'Zamalo'],
  u58_l3: ['Stalno', 'Redovno', 'Dnevno', 'Mesečno', 'Godišnje', 'Ceo dan', 'Svake godine', 'Sve vreme', 'Kratko'],
  u58_l4: ['Triput', 'Mnogo puta', 'Nekoliko puta', 'Poslednji put', 'Svaki put', 'Još jednom', 'Odavno', 'Do sada', 'Od tada'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  barem: 'bar',
  gotovo: 'skoro',
  isuviše: 'previše',
  suviše: 'previše',
  iznenada: 'odjednom',
  ponovo: 'opet',
  posebno: 'naročito',
  potpuno: 'sasvim',
  skroz: 'sasvim',
  zaista: 'stvarno',
  vrlo: 'veoma',
  umalo: 'zamalo',
  povremeno: 'ponekad',
  nimalo: 'uopšte',
  'manje-više': 'otprilike',
};

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'degree');
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('derece ve sıklık zarfları (u58)', () => {
  it('36 kelime, dört derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u58')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)?.serbian;
    for (const [lessonId, words] of Object.entries(DEGREE_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect({ lessonId, words: lesson.wordIds.map(serbianOf) }).toEqual({ lessonId, words });
    }
    expect(byCategory).toHaveLength(36);
    expect(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds).toEqual(byCategory.map((word) => word.id));
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
  });

  it('eşanlamlı olduğu için atılan zarflar sözlükte yok, var olan eşleri duruyor', () => {
    const spellings = new Set(INITIAL_VOCABULARY.map((word) => word.serbian.toLowerCase()));
    expect(Object.keys(DROPPED_SYNONYMS).filter((word) => spellings.has(word))).toEqual([]);
    expect(Object.values(DROPPED_SYNONYMS).filter((word) => !spellings.has(word))).toEqual([]);
  });

  it('günde / haftada / ayda / yılda aynı kalıpla çevrilir', () => {
    const gloss = (serbian: string) => INITIAL_VOCABULARY.find((word) => word.serbian === serbian)!;
    const table: [string, string, string][] = [
      ['Dnevno', 'Günde', 'A day'],
      ['Nedeljno', 'Haftada', 'A week'],
      ['Mesečno', 'Ayda', 'A month'],
      ['Godišnje', 'Yılda', 'A year'],
    ];
    for (const [serbian, turkish, english] of table) {
      expect([serbian, gloss(serbian).turkish.split(',')[0], gloss(serbian).english.split(',')[0]]).toEqual([serbian, turkish, english]);
    }
  });

  it('hiçbir zarfın çevirisi başka bir kelimenin çevirisiyle parça paylaşmaz (şıkta iki doğru cevap olmasın)', () => {
    const clashes: string[] = [];
    for (const word of byCategory) {
      for (const other of INITIAL_VOCABULARY) {
        if (other.id === word.id) continue;
        for (const field of ['turkish', 'english'] as const) {
          const shared = glossParts(word[field]).filter((part) => glossParts(other[field]).includes(part));
          if (shared.length > 0) clashes.push(`${word.serbian} / ${other.serbian}: ${shared.join(', ')}`);
        }
      }
    }
    expect(clashes).toEqual([]);
  });
});
