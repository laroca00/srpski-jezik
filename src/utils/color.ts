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

/**
 * Opak renkten saydama "eased" (kosinüs eğrili) degrade durakları. İki duraklı
 * doğrusal alfa geçişinde göz başlangıçta bir kenar görür; eğri hem başta hem
 * sonda yavaşladığı için geçiş fark edilmez. `expo-linear-gradient`'e
 * `colors` + `locations` olarak verilir.
 */
export function easedFade(hex: string, steps = 10): { colors: string[]; locations: number[] } {
  const count = Math.max(2, Math.floor(steps));
  const colors: string[] = [];
  const locations: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const alpha = (1 + Math.cos(Math.PI * t)) / 2;
    colors.push(`${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0').toUpperCase()}`);
    locations.push(Math.round(t * 1000) / 1000);
  }
  return { colors, locations };
}
