import { buildRound, cyrillicLetters, drawCyrillicRounds, drawRounds, isBuildable, latinLetters, CYRILLIC_ROUNDS } from '@utils/cyrillicBuilder';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { ALPHABET_LETTERS } from '@data/alphabetData';
import type { VocabularyItem } from '@/types/vocabulary';

const word = (serbian: string): VocabularyItem => ({ ...INITIAL_VOCABULARY[0], id: `t_${serbian}`, serbian, difficulty: 1 });

describe('Kiril harf taşları', () => {
  it('digraflar tek harf: lj, nj, dž', () => {
    expect(cyrillicLetters('Ljubav')).toEqual(['љ', 'у', 'б', 'а', 'в']);
    expect(cyrillicLetters('Konj')).toEqual(['к', 'о', 'њ']);
    expect(cyrillicLetters('Džep')).toEqual(['џ', 'е', 'п']);
  });

  it('taşlar hedef harfleri (tekrarlar dahil) ve 3 hedef dışı tuzak içerir', () => {
    for (let run = 0; run < 30; run++) {
      const round = buildRound(word('Mama'));
      const counts = (letters: string[]) => letters.reduce<Record<string, number>>((acc, l) => ({ ...acc, [l]: (acc[l] ?? 0) + 1 }), {});
      const tileCounts = counts(round.tiles);
      for (const [letter, n] of Object.entries(counts(round.target))) expect(tileCounts[letter]).toBe(n);
      expect(round.tiles.length).toBe(round.target.length + 3);
      expect(round.tiles.filter((l) => !round.target.includes(l))).toHaveLength(3);
    }
  });

  it('tuzaklar karışan harflerden gelir (в için б)', () => {
    const seen = new Set<string>();
    for (let run = 0; run < 40; run++) buildRound(word('Voda')).tiles.forEach((l) => seen.add(l));
    expect(seen.has('б')).toBe(true);
  });

  it('on tur, tekrarsız, hepsi kurulabilir kelimelerden', () => {
    const rounds = drawCyrillicRounds(INITIAL_VOCABULARY);
    expect(rounds).toHaveLength(CYRILLIC_ROUNDS);
    expect(new Set(rounds.map((r) => r.word.id)).size).toBe(CYRILLIC_ROUNDS);
    expect(rounds.every((r) => isBuildable(r.word))).toBe(true);
  });
});

it('taşlar yalnızca Sırpça alfabenin harfleri (Rusça й, щ, ь yok)', () => {
  const serbian = new Set(ALPHABET_LETTERS.map((letter) => letter.cyrillic.toLowerCase()));
  for (let run = 0; run < 20; run++) {
    for (const round of drawCyrillicRounds(INITIAL_VOCABULARY)) {
      expect(round.tiles.filter((l) => !serbian.has(l))).toEqual([]);
    }
  }
});

describe('Hecele (Latin taşlar)', () => {
  it('digraflar tek taş, birleşince kelimenin kendisi', () => {
    expect(latinLetters('Ljubav')).toEqual(['lj', 'u', 'b', 'a', 'v']);
    expect(latinLetters('Džep')).toEqual(['dž', 'e', 'p']);
    expect(latinLetters('Konj')).toEqual(['k', 'o', 'nj']);
    for (const round of drawRounds(INITIAL_VOCABULARY, 'latin')) {
      expect(round.target.join('')).toBe(round.word.serbian.toLowerCase());
    }
  });

  it('tuzaklar işaretli harf karışıklıklarından (č için ć ya da c)', () => {
    const seen = new Set<string>();
    for (let run = 0; run < 40; run++) buildRound(word('Čaj'), Math.random, 'latin').tiles.forEach((l) => seen.add(l));
    expect(seen.has('ć') || seen.has('c')).toBe(true);
    expect([...seen].every((l) => /^[a-zčćžšđ]+$/.test(l))).toBe(true);
  });
});
