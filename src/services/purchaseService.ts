import { getSetting, saveSetting } from './settingsService';
import {
  grantEntitlement,
  NO_ENTITLEMENT,
  formatEuro,
  PLAN_PRICES_EUR,
  TRIAL_DAYS,
  yearlySavingsPercent,
  type Entitlement,
  type EntitlementSource,
  type PlanId,
} from '@utils/premium';
import type { AppLanguage } from '@/types/profile';

// ---------------------------------------------------------------------------
// Satın alma katmanı. Gerçek mağaza (App Store / Google Play) native modül
// ister — RevenueCat (`react-native-purchases`) ya da `expo-iap` — ve bu
// Expo Go'yu kapatır (Realm'den SQLite'a geçişin tek sebebi Expo Go'ydu).
// Bu yüzden şimdilik YEREL TEST sağlayıcısı var: satın alma anında hakkı
// settings'e yazar, ödeme almaz ve arayüz bunu açıkça "Test modu" diye
// gösterir. Mağaza bağlanınca yalnızca bu dosyanın içi değişir; ekranlar
// `PremiumContext` üzerinden aynı fonksiyonları çağırmaya devam eder.
//
// Anahtarlar `premium.` önekli: "Verileri Sıfırla" bu öneki SİLMEZ
// (databaseService.clearAllData) — abonelik öğrenme verisi değil, alınmış bir hak.
// ---------------------------------------------------------------------------

const KEY_PLAN = 'premium.plan';
const KEY_EXPIRES_AT = 'premium.expiresAt';
const KEY_SOURCE = 'premium.source';
const KEY_TRIAL = 'premium.trial';
/** Deneme kullanıldı mı — kişi başına bir kez (sıfırlamada da korunur). */
const KEY_TRIAL_USED = 'premium.trialUsed';

/** Mağaza bağlı değil: satın alma yerel ve ücretsizdir. Mağaza gelince false olur. */
export const IS_TEST_STORE = true;

export interface Offering {
  plan: PlanId;
  /** Mağazadan gelecek yerelleştirilmiş fiyat metni. */
  priceLabel: string;
  /** Yalnızca yıllık planda: aylık karşılığı. */
  monthlyEquivalentLabel?: string;
  /** Yalnızca yıllık planda: aylık plana göre tasarruf. */
  savingsPercent?: number;
  /** Bu kullanıcıya açık ücretsiz deneme günü; deneme hakkı yoksa 0. */
  trialDays: number;
}


export async function isTrialEligible(): Promise<boolean> {
  return (await getSetting(KEY_TRIAL_USED)) !== 'true';
}

export async function getOfferings(language: AppLanguage): Promise<Offering[]> {
  const format = (value: number) => formatEuro(value, language);
  const trialDays = (await isTrialEligible()) ? TRIAL_DAYS : 0;
  return [
    {
      plan: 'yearly',
      priceLabel: format(PLAN_PRICES_EUR.yearly),
      monthlyEquivalentLabel: format(PLAN_PRICES_EUR.yearly / 12),
      savingsPercent: yearlySavingsPercent(PLAN_PRICES_EUR.monthly, PLAN_PRICES_EUR.yearly),
      trialDays,
    },
    { plan: 'monthly', priceLabel: format(PLAN_PRICES_EUR.monthly), trialDays },
  ];
}

export async function getEntitlement(): Promise<Entitlement> {
  const [plan, expiresAt, source, trial] = await Promise.all([
    getSetting(KEY_PLAN),
    getSetting(KEY_EXPIRES_AT),
    getSetting(KEY_SOURCE),
    getSetting(KEY_TRIAL),
  ]);
  if (plan !== 'monthly' && plan !== 'yearly') return NO_ENTITLEMENT;
  return {
    plan,
    expiresAt: expiresAt ? Number(expiresAt) : null,
    source: source === 'store' || source === 'test' ? (source as EntitlementSource) : null,
    isTrial: trial === 'true',
  };
}

async function writeEntitlement(entitlement: Entitlement): Promise<void> {
  await saveSetting(KEY_PLAN, entitlement.plan ?? '');
  await saveSetting(KEY_EXPIRES_AT, entitlement.expiresAt ? String(entitlement.expiresAt) : '');
  await saveSetting(KEY_SOURCE, entitlement.source ?? '');
  await saveSetting(KEY_TRIAL, String(entitlement.isTrial));
}

/**
 * Deneme hakkı varsa plan denemeyle başlar. Test modunda deneme bitince
 * hak kendiliğinden düşer (ödeme yok); mağazada ise plan fiyatına döner —
 * bu, mağaza bağlanınca purchaseService'in içinde değişecek tek davranış.
 */
export async function purchase(plan: PlanId, now: number = Date.now()): Promise<Entitlement> {
  const withTrial = await isTrialEligible();
  const entitlement = grantEntitlement(plan, 'test', now, withTrial);
  await writeEntitlement(entitlement);
  if (withTrial) await saveSetting(KEY_TRIAL_USED, 'true');
  return entitlement;
}

/** Mağaza varken satın alımları geri yükler; test modunda yalnızca kayıtlı hakkı okur. */
export async function restorePurchases(): Promise<Entitlement> {
  return getEntitlement();
}

/** Yalnızca test modunda: aboneliği bitirir (gerçek abonelik mağazadan iptal edilir). */
export async function endTestSubscription(): Promise<Entitlement> {
  await writeEntitlement(NO_ENTITLEMENT);
  return NO_ENTITLEMENT;
}
