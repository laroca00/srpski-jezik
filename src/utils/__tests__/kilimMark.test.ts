import { KILIM_MARK_CELLS, kilimMarkCells } from '@utils/kilimMark';

/** Hücreleri satır satır çizer: '#' dolu, '.' boş. Şekli gözle okunur tutar. */
function draw(cells: [number, number][], size = KILIM_MARK_CELLS): string[] {
  const set = new Set(cells.map(([row, col]) => `${row},${col}`));
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (__, col) => (set.has(`${row},${col}`) ? '#' : '.')).join(''),
  );
}

describe('kilim işareti', () => {
  it('doğru cevapta iç içe baklava: dış halka ve göbek', () => {
    expect(draw(kilimMarkCells('correct'))).toEqual([
      '...#...',
      '..#.#..',
      '.#.#.#.',
      '#.###.#',
      '.#.#.#.',
      '..#.#..',
      '...#...',
    ]);
  });

  it('yanlış cevapta aynı baklava ortadan bölünür', () => {
    expect(draw(kilimMarkCells('wrong'))).toEqual([
      '.......',
      '..#.#..',
      '.#...#.',
      '#.#.#.#',
      '.#...#.',
      '..#.#..',
      '.......',
    ]);
  });

  it('iki durum şekilce ayrışır, yalnız renkle değil', () => {
    expect(draw(kilimMarkCells('correct'))).not.toEqual(draw(kilimMarkCells('wrong')));
  });
});
