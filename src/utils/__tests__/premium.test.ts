import {
  canSpeak,
  canStartLesson,
  FREE_DAILY_LESSONS,
  FREE_DAILY_SPEAKING,
  formatEuro,
  TRIAL_DAYS,
  grantEntitlement,
  isEntitlementActive,
  levelRequiresPremium,
  NO_ENTITLEMENT,
  usageForDay,
  yearlySavingsPercent,
} from '@utils/premium';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 8, 29, 12);

describe('Pro hakkı', () => {
  it('hiç satın alınmadıysa aktif değil', () => {
    expect(isEntitlementActive(NO_ENTITLEMENT, NOW)).toBe(false);
  });

  it('aylık 30, yıllık 365 gün sürer ve süresi dolunca kapanır', () => {
    const monthly = grantEntitlement('monthly', 'test', NOW);
    expect(isEntitlementActive(monthly, NOW + 29 * DAY)).toBe(true);
    expect(isEntitlementActive(monthly, NOW + 30 * DAY)).toBe(false);
    const yearly = grantEntitlement('yearly', 'store', NOW);
    expect(isEntitlementActive(yearly, NOW + 364 * DAY)).toBe(true);
    expect(yearly.source).toBe('store');
  });
});

describe('ücretsiz plan sınırları', () => {
  const today = '2026-09-29';

  it('başka güne ait sayaç bugün sıfırdan başlar', () => {
    expect(usageForDay({ day: '2026-09-28', lessons: 5, speaking: 5 }, today)).toEqual({ day: today, lessons: 0, speaking: 0 });
    const current = { day: today, lessons: 2, speaking: 1 };
    expect(usageForDay(current, today)).toBe(current);
    expect(usageForDay(null, today)).toEqual({ day: today, lessons: 0, speaking: 0 });
  });

  it('günlük ders hakkı dolunca yeni ders başlamaz; Pro sınırsız', () => {
    const almost = { day: today, lessons: FREE_DAILY_LESSONS - 1, speaking: 0 };
    const full = { day: today, lessons: FREE_DAILY_LESSONS, speaking: 0 };
    expect(canStartLesson(almost, false)).toBe(true);
    expect(canStartLesson(full, false)).toBe(false);
    expect(canStartLesson({ ...full, lessons: 100 }, true)).toBe(true);
  });

  it('konuşma hakkı ayrı sayılır', () => {
    expect(canSpeak({ day: today, lessons: FREE_DAILY_LESSONS, speaking: 0 }, false)).toBe(true);
    expect(canSpeak({ day: today, lessons: 0, speaking: FREE_DAILY_SPEAKING }, false)).toBe(false);
    expect(canSpeak({ day: today, lessons: 0, speaking: FREE_DAILY_SPEAKING }, true)).toBe(true);
  });

  it('seviye 1-3 ücretsiz, 4-5 Pro', () => {
    expect([1, 2, 3, 4, 5].map(levelRequiresPremium)).toEqual([false, false, false, true, true]);
  });
});

it('yıllık tasarruf yüzdesi', () => {
  expect(yearlySavingsPercent(149.99, 899.99)).toBe(50);
  expect(yearlySavingsPercent(4.99, 29.99)).toBe(50);
  expect(yearlySavingsPercent(10, 200)).toBe(0);
});

describe('ücretsiz deneme', () => {
  it('deneme 7 gün sürer ve deneme olarak işaretlenir; normal satın alma işaretlenmez', () => {
    const trial = grantEntitlement('monthly', 'test', NOW, true);
    expect(trial.isTrial).toBe(true);
    expect(isEntitlementActive(trial, NOW + (TRIAL_DAYS - 1) * DAY)).toBe(true);
    expect(isEntitlementActive(trial, NOW + TRIAL_DAYS * DAY)).toBe(false);
    expect(grantEntitlement('monthly', 'test', NOW).isTrial).toBe(false);
  });


  it('euro biçimi dile göre', () => {
    expect(formatEuro(4.99, 'tr')).toBe('4,99 €');
    expect(formatEuro(4.99, 'en')).toBe('€4.99');
  });
});
