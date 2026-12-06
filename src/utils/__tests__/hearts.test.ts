import { getMessages } from '@/i18n';
import {
  HEART_REFILL_MS,
  MAX_HEARTS,
  formatRefillCountdown,
  heartsStatus,
  fullHearts,
  gainHearts,
  loseHeart,
  resolveHearts,
} from '@utils/hearts';

const tr = getMessages('tr');
const en = getMessages('en');
const T0 = 1_800_000_000_000;
const H = HEART_REFILL_MS;

describe('canlar', () => {
  it('tam canla başlar, dolum sayacı yoktur', () => {
    expect(resolveHearts(fullHearts(T0), T0 + 10 * H)).toMatchObject({ state: { hearts: MAX_HEARTS }, nextRefillAt: null });
  });

  it('tam candan düşünce dolum sayacı o an başlar', () => {
    const state = loseHeart(fullHearts(T0 - 99 * H), T0);
    expect(state).toEqual({ hearts: MAX_HEARTS - 1, anchor: T0 });
    expect(resolveHearts(state, T0 + H - 1).state.hearts).toBe(MAX_HEARTS - 1);
    expect(resolveHearts(state, T0 + H).state.hearts).toBe(MAX_HEARTS);
  });

  it('birden çok dolum birikir, sayaç kalan süreyi korur', () => {
    let state = fullHearts(T0);
    for (let i = 0; i < 4; i++) state = loseHeart(state, T0);
    const resolved = resolveHearts(state, T0 + 2 * H + 1000);
    expect(resolved.state.hearts).toBe(3);
    expect(resolved.nextRefillAt).toBe(T0 + 3 * H);
  });

  it('can 0\'ın altına inmez', () => {
    let state = fullHearts(T0);
    for (let i = 0; i < 10; i++) state = loseHeart(state, T0);
    expect(state.hearts).toBe(0);
  });

  it('pratik ödülü MAX\'ı aşmaz; doluysa sayaç sıfırlanır', () => {
    let state = fullHearts(T0);
    state = loseHeart(loseHeart(state, T0), T0);
    state = gainHearts(state, T0 + 1000, 1);
    expect(state.hearts).toBe(MAX_HEARTS - 1);
    expect(state.anchor).toBe(T0); // yarım kalan dolum korunur
    state = gainHearts(state, T0 + 2000, 5);
    expect(state).toEqual({ hearts: MAX_HEARTS, anchor: T0 + 2000 });
  });

  it('saat geri alınırsa can dolmaz', () => {
    const state = loseHeart(fullHearts(T0), T0);
    expect(resolveHearts(state, T0 - 10 * H).state.hearts).toBe(MAX_HEARTS - 1);
  });

  it('geri sayım etiketi', () => {
    expect(formatRefillCountdown(tr, 3 * 60 * 60 * 1000 + 12 * 60 * 1000)).toBe('3 sa 12 dk');
    expect(formatRefillCountdown(tr, 2 * 60 * 60 * 1000)).toBe('2 sa');
    expect(formatRefillCountdown(tr, 30 * 1000)).toBe('1 dk');
    expect(formatRefillCountdown(en, 3 * 60 * 60 * 1000 + 12 * 60 * 1000)).toBe('3 h 12 min');
  });
});

describe('heartsStatus — can alt sayfasının durumu', () => {
  const NOW = 1_000_000_000;
  // Elle: (can, sonraki can anı, sınırsız) → beklenen durum.
  it.each([
    ['Premium sayıya bakmaz', 0, NOW + 60_000, true, { kind: 'unlimited' }],
    ['can tam', 5, null, false, { kind: 'full' }],
    ['can tam, eski dolum anı kalmış', 5, NOW + 60_000, false, { kind: 'full' }],
    ['eksik ama dolum anı bilinmiyor', 3, null, false, { kind: 'full' }],
    ['eksik, 90 dakika kaldı', 3, NOW + 90 * 60_000, false, { kind: 'refilling', msLeft: 90 * 60_000 }],
    ['sıfır can, 4 saat kaldı', 0, NOW + 4 * 3_600_000, false, { kind: 'refilling', msLeft: 4 * 3_600_000 }],
    ['dolum anı geçmiş: eksi değil 0', 4, NOW - 5_000, false, { kind: 'refilling', msLeft: 0 }],
  ] as const)('%s', (_label, hearts, nextHeartAt, unlimited, expected) => {
    expect(heartsStatus(hearts, nextHeartAt, NOW, unlimited)).toEqual(expected);
  });
});

describe('Dersler üst çubuğu — can kuralı metni', () => {
  it('dolum süresi sabitten gelir, iki dilde', () => {
    const hours = HEART_REFILL_MS / 3_600_000;
    expect(getMessages('tr').units.heartsRule(hours)).toContain('4 saatte bir');
    expect(getMessages('en').units.heartsRule(hours)).toContain('every 4 hours');
  });
});
