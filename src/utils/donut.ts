/**
 * Halka grafiğin saf hesapları (İstatistik ekranı, issue #6): dilim payları,
 * toplamı tam 100 olan yüzdeler ve SVG yay geometrisi. Çizim
 * `components/stats/WordDonut.tsx`'te; burada React ya da SVG yok, test edilir.
 *
 * Geometri: her dilim halkanın orta yarıçapında çizilen kalın bir yaydır
 * (`stroke`). Uçlar normalde yuvarlaktır (`strokeLinecap="round"`): yuvarlak
 * uç yayın iki ucundan kalınlığın yarısı kadar taşar; bu yüzden yay, taşma
 * payı ve dilimler arası boşluk kadar kısaltılır. Bir dilim yuvarlak uçlarla
 * yay gibi okunamayacak kadar küçükse bütün halka DÜZ uçla çizilir (`ringCap`):
 * 5 / 15 / 962 verisinde küçük dilimler iki nokta gibi görünüyordu. Açılar
 * saat 12'den başlar, saat yönünde artar (derece).
 */

export interface DonutInput<K extends string> {
  key: K;
  value: number;
}

export interface DonutSlice<K extends string> {
  key: K;
  value: number;
  /** 0-1 arası pay. Toplam 0 ise hepsi 0. */
  fraction: number;
  /** Tam sayı yüzde; dolu dilimlerde toplam tam 100 (en büyük kalan yöntemi). */
  percent: number;
  startDeg: number;
  endDeg: number;
}

/** Negatif, NaN ya da sonsuz değerler 0 sayılır: veritabanından bozuk sayı gelirse grafik çökmesin. */
function clean(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * Yüzdeleri en büyük kalan yöntemiyle yuvarlar: 33.3 + 33.3 + 33.3 → 34 + 33 + 33.
 * Düz `Math.round` 99 ya da 101 verebilir; erişilebilirlik özetinde ve
 * lejantta toplamın 100 tutmaması güven kaybettirir.
 */
export function roundedPercents(values: number[]): number[] {
  const safe = values.map(clean);
  const total = safe.reduce((sum, value) => sum + value, 0);
  if (total === 0) return safe.map(() => 0);
  const raw = safe.map((value) => (value / total) * 100);
  const floors = raw.map(Math.floor);
  let missing = 100 - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of order) {
    if (missing <= 0) break;
    floors[index] += 1;
    missing -= 1;
  }
  return floors;
}

export function computeSlices<K extends string>(inputs: DonutInput<K>[]): DonutSlice<K>[] {
  const values = inputs.map((input) => clean(input.value));
  const total = values.reduce((sum, value) => sum + value, 0);
  const percents = roundedPercents(values);
  let cursor = 0;
  return inputs.map((input, index) => {
    const fraction = total === 0 ? 0 : values[index] / total;
    const startDeg = cursor;
    cursor += fraction * 360;
    return { key: input.key, value: values[index], fraction, percent: percents[index], startDeg, endDeg: cursor };
  });
}

export function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const radians = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

/** Yay yolu (yalnızca çizgi; kalınlık stroke ile). 360°'ye yakın yay SVG'de çizilemez, çağıran tam halka için daire çizer. */
export function arcPath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  const fmt = (n: number) => Number(n.toFixed(3));
  return `M ${fmt(start.x)} ${fmt(start.y)} A ${fmt(radius)} ${fmt(radius)} 0 ${largeArc} 1 ${fmt(end.x)} ${fmt(end.y)}`;
}

/** Düz uçlu halkada en küçük dilimin görünür uzunluğu (px): ince ama seçilebilir bir şerit. */
export const MIN_FLAT_ARC_PX = 8;

export type RingCap = 'round' | 'butt';

export type RingSegment<K extends string> =
  | { key: K; kind: 'full' }
  | { key: K; kind: 'arc'; path: string; startDeg: number; endDeg: number }
  /** Yuvarlak uçlarla bile sığmayan küçük dilim: tek bir nokta (kalınlık çapında daire). */
  | { key: K; kind: 'dot'; x: number; y: number; midDeg: number };

export interface RingGeometry {
  cx: number;
  cy: number;
  /** Halkanın orta çizgisinin yarıçapı. */
  radius: number;
  /** Halka kalınlığı. */
  thickness: number;
  /** Dilimler arasındaki görünür boşluk, piksel (yay boyunca). */
  gap: number;
}

/**
 * Uç biçimi: her dolu dilim yuvarlak uçlarla en az bir kalınlık boyu düz
 * kısım gösterebiliyorsa (yay ≥ 2 × kalınlık + boşluk) yuvarlak, yoksa düz.
 * Karışık uç (bir dilim yuvarlak, öteki düz) kullanılmaz: halka tek biçimde
 * okunur. Tek dolu dilim tam halkadır, uç yoktur.
 */
export function ringCap<K extends string>(slices: DonutSlice<K>[], geometry: RingGeometry): RingCap {
  const filled = slices.filter((slice) => slice.fraction > 0);
  if (filled.length <= 1) return 'round';
  const degPerPx = 360 / (2 * Math.PI * geometry.radius);
  const roundMinDeg = (2 * geometry.thickness + geometry.gap) * degPerPx;
  return filled.every((slice) => slice.fraction * 360 >= roundMinDeg) ? 'round' : 'butt';
}

/**
 * Çizim için açıları ayarlar: dolu her dilim en az bir yuvarlak uç + boşluk
 * kadar yer kaplar (yoksa %1'lik dilim komşusunun ucunun altında kaybolur,
 * önizlemede 3 / 10 / 469 verisinde iki küçük dilim üst üste biniyordu).
 * Eksik açı, en küçük payı aşan dilimlerden payları oranında alınır. Yalnızca
 * görünümü etkiler: yüzde ve sayılar `computeSlices`'taki gibi kalır.
 */
export function layoutSlices<K extends string>(slices: DonutSlice<K>[], geometry: RingGeometry): DonutSlice<K>[] {
  const filled = slices.filter((slice) => slice.fraction > 0);
  if (filled.length <= 1) return filled;
  const degPerPx = 360 / (2 * Math.PI * geometry.radius);
  // Yuvarlak uçta en az bir uç + boşluk; düz uçta en az MIN_FLAT_ARC_PX + boşluk.
  const minPx = ringCap(slices, geometry) === 'round' ? geometry.thickness + geometry.gap : MIN_FLAT_ARC_PX + geometry.gap;
  const minSweep = Math.min(minPx * degPerPx, 360 / filled.length);
  const sweeps = filled.map((slice) => slice.fraction * 360);
  const deficit = sweeps.reduce((sum, sweep) => sum + Math.max(0, minSweep - sweep), 0);
  const surplus = sweeps.reduce((sum, sweep) => sum + Math.max(0, sweep - minSweep), 0);
  const adjusted = sweeps.map((sweep) =>
    sweep <= minSweep ? minSweep : sweep - (surplus > 0 ? (deficit * (sweep - minSweep)) / surplus : 0),
  );
  let cursor = 0;
  return filled.map((slice, index) => {
    const startDeg = cursor;
    cursor += adjusted[index];
    return { ...slice, startDeg, endDeg: cursor };
  });
}

/**
 * Dilimleri çizilecek parçalara çevirir. Boş dilim çizilmez; tek dolu dilim
 * (%100) boşluksuz tam halkadır.
 */
export function ringSegments<K extends string>(slices: DonutSlice<K>[], geometry: RingGeometry): RingSegment<K>[] {
  const laid = layoutSlices(slices, geometry);
  if (laid.length === 1) return [{ key: laid[0].key, kind: 'full' }];
  const { cx, cy, radius, thickness, gap } = geometry;
  const degPerPx = 360 / (2 * Math.PI * radius);
  // Her uçta: boşluğun yarısı + (yuvarlak uçta) ucun taşması, kalınlığın yarısı.
  const overhang = ringCap(slices, geometry) === 'round' ? thickness / 2 : 0;
  const trimDeg = (gap / 2 + overhang) * degPerPx;
  return laid.map((slice) => {
    const startDeg = slice.startDeg + trimDeg;
    const endDeg = slice.endDeg - trimDeg;
    if (endDeg - startDeg < 1e-6) {
      const midDeg = (slice.startDeg + slice.endDeg) / 2;
      const point = polarToCartesian(cx, cy, radius, midDeg);
      return { key: slice.key, kind: 'dot', x: point.x, y: point.y, midDeg };
    }
    return { key: slice.key, kind: 'arc', path: arcPath(cx, cy, radius, startDeg, endDeg), startDeg, endDeg };
  });
}

/**
 * Dilimin üstüne sayı yazılacak mı: yay, yazının sığacağı kadar uzun olmalı.
 * Küçük dilimin sayısı yalnızca lejantta görünür (her şeye etiket yazmak
 * okunmaz; lejant her dilimi zaten sayısıyla verir).
 */
export function fitsLabel(slice: DonutSlice<string>, radius: number, minArcPx: number): boolean {
  const arcPx = ((slice.endDeg - slice.startDeg) / 360) * 2 * Math.PI * radius;
  return slice.fraction > 0 && arcPx >= minArcPx;
}

/**
 * Üstüne sayı yazılacak dilimler. Tek dolu dilim varsa (yeni kullanıcıda
 * %100 "yeni") hiçbirine yazılmaz: ortadaki toplamla aynı sayıyı tekrar ederdi.
 * Yalnızca BİR dilime sayı sığıyorsa da hiçbirine yazılmaz: 5 / 15 / 962'de
 * tek başına "962" halkanın dibinde, ortadaki 982'nin altında yanlış yere
 * konmuş bir başlık gibi duruyordu; sayılar lejantta zaten var.
 */
export function labelledSlices<K extends string>(slices: DonutSlice<K>[], radius: number, minArcPx: number): DonutSlice<K>[] {
  const filled = slices.filter((slice) => slice.fraction > 0);
  if (filled.length < 2) return [];
  const fitting = filled.filter((slice) => fitsLabel(slice, radius, minArcPx));
  return fitting.length >= 2 ? fitting : [];
}

/** Etiketin konumu: dilimin ortası, halkanın orta çizgisinde. Çizimle aynı açılar için `layoutSlices` sonucu verilir. */
export function sliceLabelPoint(slice: DonutSlice<string>, cx: number, cy: number, radius: number): { x: number; y: number } {
  return polarToCartesian(cx, cy, radius, (slice.startDeg + slice.endDeg) / 2);
}

/** Yeni (hiç görülmemiş) kelime sayısı: toplamdan bilinen ve öğrenilen düşülür, eksiye inmez. */
export function newWordCount(total: number, known: number, learning: number): number {
  return Math.max(0, clean(total) - clean(known) - clean(learning));
}
