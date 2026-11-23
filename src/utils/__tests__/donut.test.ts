import {
  MIN_FLAT_ARC_PX,
  arcPath,
  computeSlices,
  fitsLabel,
  labelledSlices,
  layoutSlices,
  newWordCount,
  polarToCartesian,
  ringCap,
  ringSegments,
  roundedPercents,
} from '@utils/donut';

const GEOMETRY = { cx: 100, cy: 100, radius: 80, thickness: 24, gap: 4 };

describe('halka grafiği', () => {
  describe('yüzdeler', () => {
    it('toplam her zaman tam 100 (33.3 × 3 → 34 + 33 + 33)', () => {
      expect(roundedPercents([1, 1, 1])).toEqual([34, 33, 33]);
      expect(roundedPercents([2, 1, 1])).toEqual([50, 25, 25]);
      for (const values of [[12, 30, 440], [1, 2, 997], [7, 7, 7, 7, 7, 7], [333, 333, 334]]) {
        expect(roundedPercents(values).reduce((a, b) => a + b, 0)).toBe(100);
      }
    });

    it('boş veride hepsi 0, bozuk sayılar 0 sayılır', () => {
      expect(roundedPercents([0, 0, 0])).toEqual([0, 0, 0]);
      expect(roundedPercents([Number.NaN, -5, 10])).toEqual([0, 0, 100]);
    });
  });

  describe('dilimler', () => {
    it('saat 12\'den başlar, saat yönünde art arda dizilir ve 360\'ta biter', () => {
      const slices = computeSlices([
        { key: 'known', value: 1 },
        { key: 'learning', value: 1 },
        { key: 'new', value: 2 },
      ]);
      expect(slices.map((s) => [s.startDeg, s.endDeg])).toEqual([
        [0, 90],
        [90, 180],
        [180, 360],
      ]);
      expect(slices.map((s) => s.percent)).toEqual([25, 25, 50]);
    });

    it('boş veri: pay ve açı 0, çizilecek parça yok', () => {
      const slices = computeSlices([
        { key: 'a', value: 0 },
        { key: 'b', value: 0 },
      ]);
      expect(slices.every((s) => s.fraction === 0 && s.endDeg === 0)).toBe(true);
      expect(ringSegments(slices, GEOMETRY)).toEqual([]);
    });

    it('tek dolu dilim (%100) boşluksuz tam halkadır, boş dilimler çizilmez', () => {
      const slices = computeSlices([
        { key: 'known', value: 0 },
        { key: 'learning', value: 0 },
        { key: 'new', value: 482 },
      ]);
      expect(slices[2].percent).toBe(100);
      expect(ringSegments(slices, GEOMETRY)).toEqual([{ key: 'new', kind: 'full' }]);
    });

    it('yay, boşluk ve yuvarlak uç payı kadar kısaltılır; komşu yaylar çakışmaz', () => {
      const slices = computeSlices([
        { key: 'a', value: 1 },
        { key: 'b', value: 1 },
      ]);
      const segments = ringSegments(slices, GEOMETRY);
      const degPerPx = 360 / (2 * Math.PI * GEOMETRY.radius);
      const trim = (GEOMETRY.gap / 2 + GEOMETRY.thickness / 2) * degPerPx;
      expect(segments).toHaveLength(2);
      const [first, second] = segments;
      if (first.kind !== 'arc' || second.kind !== 'arc') throw new Error('yay bekleniyordu');
      expect(first.startDeg).toBeCloseTo(trim);
      expect(first.endDeg).toBeCloseTo(180 - trim);
      // Görünür boşluk: ilk yayın bittiği yer + uç taşması ile ikincinin başladığı yer - uç taşması arasında gap kadar.
      const visibleGapDeg = second.startDeg - first.endDeg - GEOMETRY.thickness * degPerPx;
      expect(visibleGapDeg).toBeCloseTo(GEOMETRY.gap * degPerPx);
    });

    it('yuvarlak uçlara sığmayan küçük dilim varsa halka düz uçla çizilir: nokta yok, dilim kaybolmaz', () => {
      const slices = computeSlices([
        { key: 'tiny', value: 1 },
        { key: 'big', value: 999 },
      ]);
      expect(ringCap(slices, GEOMETRY)).toBe('butt');
      const segments = ringSegments(slices, GEOMETRY);
      expect(segments.map((segment) => segment.kind)).toEqual(['arc', 'arc']);
    });

    it('her dilim yeterince büyükse uçlar yuvarlak kalır', () => {
      const slices = computeSlices([
        { key: 'a', value: 1 },
        { key: 'b', value: 1 },
        { key: 'c', value: 2 },
      ]);
      expect(ringCap(slices, GEOMETRY)).toBe('round');
      expect(ringCap(computeSlices([{ key: 'only', value: 5 }]), GEOMETRY)).toBe('round');
    });

    it('nokta olmayacak kadar ama yay gibi okunmayacak kadar küçük dilim (≈40 px, kalınlık 24) de düz uç ister', () => {
      // %8 × 2π·80 ≈ 40 px: yuvarlak uçta yalnızca ~12 px düz kısım kalırdı, hap değil nokta gibi okunur.
      const slices = computeSlices([
        { key: 'small', value: 8 },
        { key: 'big', value: 92 },
      ]);
      expect(ringCap(slices, GEOMETRY)).toBe('butt');
    });
  });

  it('küçük dilimler düz uçta en az MIN_FLAT_ARC_PX + boşluk kadar yer alır, üst üste binmez (3 / 10 / 469)', () => {
    const slices = computeSlices([
      { key: 'known', value: 3 },
      { key: 'learning', value: 10 },
      { key: 'new', value: 469 },
    ]);
    const laid = layoutSlices(slices, GEOMETRY);
    const degPerPx = 360 / (2 * Math.PI * GEOMETRY.radius);
    const minSweep = (MIN_FLAT_ARC_PX + GEOMETRY.gap) * degPerPx;
    for (const slice of laid) expect(slice.endDeg - slice.startDeg).toBeGreaterThanOrEqual(minSweep - 1e-9);
    for (let i = 1; i < laid.length; i++) expect(laid[i].startDeg).toBeCloseTo(laid[i - 1].endDeg);
    expect(laid[laid.length - 1].endDeg).toBeCloseTo(360);
    // Yüzdeler görünüm ayarından etkilenmez.
    expect(laid.map((slice) => slice.percent)).toEqual([1, 2, 97]);
  });

  it('sahibinin gördüğü durum (5 / 15 / 962, ekrandaki geometri): düz uç, görünür şeritler, boşluklu, tek etiket yok', () => {
    // WordDonut: SIZE 184, THICKNESS 26, GAP 4, MIN_LABEL_ARC 34.
    const geometry = { cx: 92, cy: 92, radius: (184 - 26) / 2, thickness: 26, gap: 4 };
    const slices = computeSlices([
      { key: 'known', value: 5 },
      { key: 'learning', value: 15 },
      { key: 'new', value: 962 },
    ]);
    expect(ringCap(slices, geometry)).toBe('butt');
    const segments = ringSegments(slices, geometry);
    const degPerPx = 360 / (2 * Math.PI * geometry.radius);
    const arcs = segments.flatMap((segment) => (segment.kind === 'arc' ? [segment] : []));
    expect(arcs).toHaveLength(3);
    for (const arc of arcs) expect((arc.endDeg - arc.startDeg) / degPerPx).toBeGreaterThanOrEqual(MIN_FLAT_ARC_PX - 1e-6);
    for (let i = 1; i < arcs.length; i++) expect((arcs[i].startDeg - arcs[i - 1].endDeg) / degPerPx).toBeCloseTo(geometry.gap);
    // Yalnızca "962" sığardı: tek başına halkanın dibinde durmasın.
    expect(labelledSlices(layoutSlices(slices, geometry), geometry.radius, 34)).toEqual([]);
  });

  describe('SVG geometrisi', () => {
    it('0° tepede, 90° sağda', () => {
      const top = polarToCartesian(100, 100, 50, 0);
      expect(top.x).toBeCloseTo(100);
      expect(top.y).toBeCloseTo(50);
      const right = polarToCartesian(100, 100, 50, 90);
      expect(right.x).toBeCloseTo(150);
      expect(right.y).toBeCloseTo(100);
    });

    it('180°\'den büyük yayda large-arc bayrağı 1, küçükte 0', () => {
      expect(arcPath(100, 100, 50, 0, 90)).toBe('M 100 50 A 50 50 0 0 1 150 100');
      expect(arcPath(100, 100, 50, 0, 270)).toContain('A 50 50 0 1 1');
    });
  });

  it('dilime sayı yalnızca yay yeterince uzunsa yazılır', () => {
    const [small, big] = computeSlices([
      { key: 'a', value: 2 },
      { key: 'b', value: 98 },
    ]);
    expect(fitsLabel(small, 80, 28)).toBe(false);
    expect(fitsLabel(big, 80, 28)).toBe(true);
  });

  it('tek dolu dilimde sayı yazılmaz (ortadaki toplamla aynı olurdu)', () => {
    const onlyNew = computeSlices([
      { key: 'known', value: 0 },
      { key: 'learning', value: 0 },
      { key: 'new', value: 982 },
    ]);
    expect(labelledSlices(onlyNew, 80, 28)).toEqual([]);
    const mixed = computeSlices([
      { key: 'known', value: 300 },
      { key: 'learning', value: 5 },
      { key: 'new', value: 677 },
    ]);
    expect(labelledSlices(mixed, 80, 28).map((slice) => slice.key)).toEqual(['known', 'new']);
  });

  it('yeni kelime sayısı eksiye inmez', () => {
    expect(newWordCount(482, 12, 30)).toBe(440);
    expect(newWordCount(10, 8, 5)).toBe(0);
  });
});
