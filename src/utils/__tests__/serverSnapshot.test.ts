import {
  applyPending,
  deviceKeyFromDigest,
  NO_PENDING,
  parsePendingOps,
  parseServerSnapshot,
  toLocalTime,
  type ServerSnapshot,
} from '../serverSnapshot';

const HOUR = 60 * 60 * 1000;
const NOW = 1_795_000_000_000;

function raw(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { hearts: 3, next_refill_at: NOW + HOUR, server_now: NOW, day: '2026-11-22', lessons: 2, speaking: 1, ...overrides };
}

describe('parseServerSnapshot', () => {
  it('geçerli cevabı okur', () => {
    expect(parseServerSnapshot(raw())).toEqual({
      hearts: 3,
      nextRefillAt: NOW + HOUR,
      serverNow: NOW,
      day: '2026-11-22',
      lessons: 2,
      speaking: 1,
    });
  });

  it('can tamken dolum anı null', () => {
    expect(parseServerSnapshot(raw({ hearts: 5, next_refill_at: null }))?.nextRefillAt).toBeNull();
  });

  it.each([
    ['nesne değil', 'x'],
    ['null', null],
    ['can 5 üstü', raw({ hearts: 6 })],
    ['can 5 üstü, dolum yok', raw({ hearts: 6, next_refill_at: null })],
    ['can negatif', raw({ hearts: -1 })],
    ['can kesirli', raw({ hearts: 2.5 })],
    ['sayaç eksik', raw({ lessons: undefined })],
    ['gün biçimi', raw({ day: '22.11.2026' })],
    ['sunucu saati ISO metni', raw({ server_now: '2026-11-22T08:00:00.123456+00:00' })],
    ['sunucu saati yok', raw({ server_now: undefined })],
    ['eksik can ama dolum yok', raw({ next_refill_at: null })],
    ['tam can ama dolum var', raw({ hearts: 5 })],
  ])('bozuk cevabı reddeder: %s', (_label, value) => {
    expect(parseServerSnapshot(value)).toBeNull();
  });
});

describe('toLocalTime', () => {
  it('cihaz saati ileri alınmışsa geri sayım yine sunucuya göre', () => {
    const snapshot = { serverNow: NOW };
    // Cihaz 2 gün ileride: cevap cihaz saatine göre NOW + 48 sa'te alındı.
    const localReceivedAt = NOW + 48 * HOUR;
    const local = toLocalTime(NOW + HOUR, snapshot, localReceivedAt);
    expect(local - localReceivedAt).toBe(HOUR);
  });
});

describe('applyPending', () => {
  const base: ServerSnapshot = { hearts: 2, nextRefillAt: NOW + HOUR, serverNow: NOW, day: '2026-11-22', lessons: 1, speaking: 0 };

  it('bekleyen harcamaları ve dersleri uygular', () => {
    expect(applyPending(base, { spends: 1, lessons: 2, speaking: 3 })).toMatchObject({ hearts: 1, lessons: 3, speaking: 3 });
  });

  it('can 0 altına inmez', () => {
    expect(applyPending(base, { ...NO_PENDING, spends: 9 }).hearts).toBe(0);
  });

  it('tam candan harcanınca dolum anı oluşur', () => {
    const full: ServerSnapshot = { ...base, hearts: 5, nextRefillAt: null };
    expect(applyPending(full, { ...NO_PENDING, spends: 1 }).nextRefillAt).toBe(NOW + 4 * HOUR);
  });

  it('bekleyen yoksa aynı görüntü', () => {
    expect(applyPending(base, NO_PENDING)).toEqual(base);
  });

  it('bekleyen işlem dolum yapmaz (cihaz saati güvenilmez)', () => {
    expect(applyPending(base, NO_PENDING).hearts).toBe(2);
  });
});

describe('parsePendingOps', () => {
  it('kayıt yoksa ya da bozuksa sıfır', () => {
    expect(parsePendingOps(null)).toEqual(NO_PENDING);
    expect(parsePendingOps('{')).toEqual(NO_PENDING);
    expect(parsePendingOps('[1]')).toEqual(NO_PENDING);
  });

  it('negatif ya da kesirli değerleri yok sayar', () => {
    expect(parsePendingOps(JSON.stringify({ spends: -2, lessons: 1.5, speaking: 4 }))).toEqual({ spends: 0, lessons: 0, speaking: 4 });
  });
});

describe('deviceKeyFromDigest', () => {
  it('ilk 32 baytı iki haneli hex yazar', () => {
    const digest = new Uint8Array(64).map((_, i) => i);
    const key = deviceKeyFromDigest('android', digest);
    expect(key).toBe(`android:${Array.from({ length: 32 }, (_, i) => i.toString(16).padStart(2, '0')).join('')}`);
    expect(key.length).toBe('android:'.length + 64);
  });
});
