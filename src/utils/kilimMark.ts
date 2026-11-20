/**
 * Cevap panelindeki durum işareti: Pirot kilimindeki basamaklı baklava,
 * KilimBand ile aynı hücre ızgarasında. Doğru cevapta iç içe baklava (dış
 * halka + göbek), yanlışta aynı baklava ortadan dikey bölünmüş.
 *
 * İki durum renk dışında ŞEKİLLE de ayrılır: renk körlüğünde ya da gri tonlu
 * ekranda "bölünmüş" işaret yine yanlış demektir.
 */
export type KilimMarkState = 'correct' | 'wrong';

/** Izgaranın kenarı (hücre). Tek sayı olmalı: ortada tek hücre. */
export const KILIM_MARK_CELLS = 7;

/** Dolu hücreler, [satır, sütun] olarak. */
export function kilimMarkCells(state: KilimMarkState, cells: number = KILIM_MARK_CELLS): [number, number][] {
  const center = (cells - 1) / 2;
  const filled: [number, number][] = [];
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const distance = Math.abs(row - center) + Math.abs(col - center);
      // Dış halka ve göbek dolu, aradaki halka boş: dokuma motifinin iç içe baklavası.
      const inMotif = distance === center || distance <= 1;
      if (!inMotif) continue;
      if (state === 'wrong' && col === center) continue;
      filled.push([row, col]);
    }
  }
  return filled;
}
