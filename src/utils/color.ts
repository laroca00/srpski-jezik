/**
 * İki #RRGGBB rengini `amount` oranında karıştırır (0 = a, 1 = b) ve opak bir
 * #RRGGBB döndürür. Saydam ton yerine opak karışım: fotoğrafın üstüne binen
 * geçiş katmanı kartın zeminiyle birebir aynı renge erimeli.
 */
export function mixHex(a: string, b: string, amount: number): string {
  const parse = (hex: string): [number, number, number] | null => {
    const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
    if (!match) return null;
    const value = parseInt(match[1], 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  };
  const from = parse(a);
  const to = parse(b);
  if (!from) return a;
  if (!to) return a;
  const t = Math.min(Math.max(Number.isFinite(amount) ? amount : 0, 0), 1);
  const channel = (index: number) => Math.round(from[index] + (to[index] - from[index]) * t);
  return `#${[0, 1, 2].map((index) => channel(index).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
