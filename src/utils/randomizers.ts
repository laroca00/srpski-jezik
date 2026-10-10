/** Fisher-Yates — yerinde değil, yeni bir dizi döner. */
export function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** `items` içinden, `exclude` ile eşleşmeyen (id bazlı) rastgele `count` eleman seçer. */
export function pickRandomExcluding<T extends { id: string }>(items: T[], excludeId: string, count: number): T[] {
  return shuffle(items.filter((item) => item.id !== excludeId)).slice(0, count);
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
