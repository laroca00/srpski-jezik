/**
 * Ücretsiz / Pro planın kuralları — saf, veritabanına ve mağazaya dokunmaz.
 *
 * Sınırlar CEZA değil yönlendirme: ücretsiz kullanıcı her gün ders yapabilir,
 * pratik (can kazandıran tekrar) HER ZAMAN serbesttir ve uygulama tamamen
 * çevrimdışı çalışmaya devam eder. Pro; sınırsızlığı (ders, can, konuşma),
 * derinliği (seviye 4-5, hata incelemesi, ayrıntılı istatistik) ve
 * reklamsızlığı satar.
 */

export type PlanId = 'monthly' | 'yearly';

/** 'test': mağaza bağlı değilken (Expo Go / geliştirme) yerel sahte satın alma. */
export type EntitlementSource = 'test' | 'store';

export interface Entitlement {
  plan: PlanId | null;
  /** Epoch ms; null = hiç satın alınmadı. */
  expiresAt: number | null;
  source: EntitlementSource | null;
  /** Ücretsiz deneme süresinde mi (expiresAt deneme bitişidir). */
  isTrial: boolean;
}

export const NO_ENTITLEMENT: Entitlement = { plan: null, expiresAt: null, source: null, isTrial: false };

/**
 * Ücretsiz deneme: seçilen plan TRIAL_DAYS boyunca bedava, sonra o planın
 * fiyatı. Kişi başına bir kez — kullanıldığı bilgisi sıfırlamada da korunur
 * (premium.* anahtarı), yoksa "Verileri Sıfırla" sınırsız deneme demek olurdu.
 */
export const TRIAL_DAYS = 7;

export const FREE_DAILY_LESSONS = 5;
export const FREE_DAILY_SPEAKING = 5;
/** Bu seviye ve üstü (üretim, ustalık) Pro. */
export const PREMIUM_LESSON_LEVEL = 4;

export const PLAN_DURATION_DAYS: Record<PlanId, number> = { monthly: 30, yearly: 365 };

/** Yer tutucu fiyatlar (EUR). Gerçek, bölgeye göre yerelleştirilmiş fiyat mağazadan okunur. */
export const PLAN_PRICES_EUR: Record<PlanId, number> = { monthly: 4.99, yearly: 29.99 };

export function isEntitlementActive(entitlement: Entitlement, now: number): boolean {
  return entitlement.plan !== null && entitlement.expiresAt !== null && entitlement.expiresAt > now;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function grantEntitlement(plan: PlanId, source: EntitlementSource, now: number, trial = false): Entitlement {
  const days = trial ? TRIAL_DAYS : PLAN_DURATION_DAYS[plan];
  return { plan, source, isTrial: trial, expiresAt: now + days * MS_PER_DAY };
}

/** Günlük kullanım sayaçları; `day` yerel "YYYY-MM-DD". */
export interface DailyUsage {
  day: string;
  lessons: number;
  speaking: number;
}

/** Kayıt başka bir güne aitse bugün için sıfırdan başlar — gece yarısı sıfırlama ayrı iş gerektirmez. */
export function usageForDay(usage: DailyUsage | null, today: string): DailyUsage {
  return usage && usage.day === today ? usage : { day: today, lessons: 0, speaking: 0 };
}

export function canStartLesson(usage: DailyUsage, isPremium: boolean): boolean {
  return isPremium || usage.lessons < FREE_DAILY_LESSONS;
}

export function canSpeak(usage: DailyUsage, isPremium: boolean): boolean {
  return isPremium || usage.speaking < FREE_DAILY_SPEAKING;
}

export function levelRequiresPremium(level: number): boolean {
  return level >= PREMIUM_LESSON_LEVEL;
}

/** Yıllık planın aylığa göre tasarrufu (tam sayı yüzde). */
export function yearlySavingsPercent(monthlyPrice: number, yearlyPrice: number): number {
  if (monthlyPrice <= 0) return 0;
  return Math.max(0, Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100));
}

/** Paywall'ın hangi bağlamda açıldığı — alt başlık buna göre seçilir. */
export type PaywallReason = 'generic' | 'lessons' | 'hearts' | 'speaking' | 'advanced' | 'mistakes' | 'stats' | 'ads';

/** "4,99 €" / "€4.99" — mağaza bağlanınca fiyat metni mağazadan gelir, bu yalnızca yer tutucu fiyatlar için. */
export function formatEuro(value: number, language: 'tr' | 'en'): string {
  return language === 'tr' ? `${value.toFixed(2).replace('.', ',')} €` : `€${value.toFixed(2)}`;
}
