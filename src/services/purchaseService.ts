import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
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
import { activeProPurchase, chooseOffer, planOfPurchase, PRO_PRODUCT_ID, savingsPercent, type ChosenOffer } from '@utils/billing';
import type { AppLanguage } from '@/types/profile';

// ---------------------------------------------------------------------------
// Satın alma katmanı. İki sağlayıcı:
//
// - MAĞAZA (Google Play Faturalandırma, expo-iap): native modül derlenmiş
//   sürümde (APK/AAB, dev build). Hak her açılışta Play'deki aktif
//   aboneliklerden okunur; çevrimdışı açılış için son bilinen durum
//   STORE_GRACE_MS boyunca settings'te önbellekte durur.
// - TEST: modül yokken (Expo Go). Satın alma yoktur; paywall yalnızca
//   aktivasyon kodu alanını gösterir (bkz. PaywallModal). Eski yerel test
//   satın alma kodu bu yolda kalır ama arayüzden açılmaz.
//
// expo-iap üstten import EDİLMEZ: Expo modülü yokken requireNativeModule
// hata fırlatır ve Expo Go'da uygulama açılmaz. Önce modülün varlığına
// bakılır, kütüphane dinamik import ile yüklenir (rewardedAdService ile aynı).
//
// Anahtarlar `premium.` önekli: "Verileri Sıfırla" bu öneki SİLMEZ.
// ---------------------------------------------------------------------------

const KEY_PLAN = 'premium.plan';
const KEY_EXPIRES_AT = 'premium.expiresAt';
const KEY_SOURCE = 'premium.source';
const KEY_TRIAL = 'premium.trial';
/** Yalnızca test yolunda: deneme kullanıldı mı (mağazada Play tutar). */
const KEY_TRIAL_USED = 'premium.trialUsed';

/** Mağazadan doğrulanan hakkın çevrimdışı geçerlilik süresi (her açılışta tazelenir). */
const STORE_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

/** Play Faturalandırma bu sürümde var mı (native modül derlenmiş, Android). */
export function isStoreAvailable(): boolean {
  return Platform.OS === 'android' && requireOptionalNativeModule('ExpoIap') != null;
}

export interface Offering {
  plan: PlanId;
  /** Mağazanın yerelleştirdiği fiyat metni (yenilenen fiyat). */
  priceLabel: string;
  /** Yalnızca yıllık planda: aylık karşılığı. */
  monthlyEquivalentLabel?: string;
  /** Yalnızca yıllık planda: aylık plana göre tasarruf. */
  savingsPercent?: number;
  /** Bu kullanıcıya açık ücretsiz deneme günü; deneme hakkı yoksa 0. */
  trialDays: number;
}

/** Kullanıcı satın alma penceresini kapattı: hata değil, uyarı gösterilmez. */
export class PurchaseCancelledError extends Error {
  constructor() {
    super('Satın alma kullanıcı tarafından iptal edildi');
  }
}

/** Ödeme beklemede (ör. nakit ödeme): hak ancak tamamlanınca açılır. */
export class PurchasePendingError extends Error {
  constructor() {
    super('Ödeme beklemede');
  }
}

// --- Mağaza bağlantısı ---------------------------------------------------------

type Iap = typeof import('expo-iap');
let iapModule: Promise<Iap> | null = null;
let connected: Promise<unknown> | null = null;
/** Son okunan teklifler: satın alırken offerToken buradan alınır. */
let lastOffers: ChosenOffer[] = [];

async function iap(): Promise<Iap> {
  iapModule ??= import('expo-iap');
  const module = await iapModule;
  connected ??= module.initConnection().catch((error: unknown) => {
    connected = null;
    throw error;
  });
  await connected;
  return module;
}

function formatMicros(micros: number, currency: string, language: AppLanguage): string | undefined {
  try {
    return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-GB', { style: 'currency', currency }).format(micros / 1_000_000);
  } catch {
    return undefined;
  }
}

async function storeOfferings(language: AppLanguage): Promise<Offering[]> {
  const module = await iap();
  const products = (await module.fetchProducts({ skus: [PRO_PRODUCT_ID], type: 'subs' })) ?? [];
  const product = products.find((item) => item.id === PRO_PRODUCT_ID && item.type === 'subs');
  const offers = (product && 'subscriptionOffers' in product ? product.subscriptionOffers : null) ?? [];
  const monthly = chooseOffer(offers, 'monthly');
  const yearly = chooseOffer(offers, 'yearly');
  lastOffers = [yearly, monthly].filter((offer): offer is ChosenOffer => offer !== null);
  const result: Offering[] = [];
  if (yearly) {
    result.push({
      plan: 'yearly',
      priceLabel: yearly.priceLabel,
      monthlyEquivalentLabel: formatMicros(yearly.priceMicros / 12, yearly.currency, language),
      savingsPercent: monthly ? savingsPercent(monthly.priceMicros, yearly.priceMicros) : undefined,
      trialDays: yearly.trialDays,
    });
  }
  if (monthly) result.push({ plan: 'monthly', priceLabel: monthly.priceLabel, trialDays: monthly.trialDays });
  return result;
}

function storeEntitlement(plan: PlanId, now: number): Entitlement {
  return { plan, source: 'store', isTrial: false, expiresAt: now + STORE_GRACE_MS };
}

/**
 * Play'deki aktif aboneliği okur ve onaylanmamış satın alımı onaylar: Android
 * 3 gün içinde onaylanmayan satın alımı iade eder (ör. uygulama satın alma
 * sırasında kapandıysa onay burada yetişir).
 */
async function refreshFromStore(now: number): Promise<Entitlement> {
  const module = await iap();
  const purchases = await module.getAvailablePurchases();
  const active = activeProPurchase(purchases);
  if (!active) {
    await writeEntitlement(NO_ENTITLEMENT);
    return NO_ENTITLEMENT;
  }
  if ('isAcknowledgedAndroid' in active && active.isAcknowledgedAndroid === false) {
    await module.finishTransaction({ purchase: active, isConsumable: false });
  }
  const entitlement = storeEntitlement(planOfPurchase(active), now);
  await writeEntitlement(entitlement);
  return entitlement;
}

async function storePurchase(plan: PlanId, now: number): Promise<Entitlement> {
  const module = await iap();
  const offer = lastOffers.find((item) => item.plan === plan);
  if (!offer) throw new Error(`Plan için teklif yok: ${plan}`);

  return new Promise<Entitlement>((resolve, reject) => {
    const subscriptions: { remove: () => void }[] = [];
    const settle = (finish: () => void) => {
      subscriptions.forEach((subscription) => subscription.remove());
      finish();
    };

    subscriptions.push(
      module.purchaseUpdatedListener((purchase) => {
        if (purchase.productId !== PRO_PRODUCT_ID) return;
        if (purchase.purchaseState === 'pending') {
          settle(() => reject(new PurchasePendingError()));
          return;
        }
        module
          .finishTransaction({ purchase, isConsumable: false })
          .then(async () => {
            const entitlement = storeEntitlement(planOfPurchase(purchase), now);
            await writeEntitlement(entitlement);
            settle(() => resolve(entitlement));
          })
          .catch((error: unknown) => settle(() => reject(error)));
      }),
      module.purchaseErrorListener((error) => {
        settle(() => reject(module.isUserCancelledError(error) ? new PurchaseCancelledError() : error));
      }),
    );

    module
      .requestPurchase({
        request: { google: { skus: [PRO_PRODUCT_ID], subscriptionOffers: [{ sku: PRO_PRODUCT_ID, offerToken: offer.offerToken }] } },
        type: 'subs',
      })
      .catch((error: unknown) => settle(() => reject(error)));
  });
}

// --- Ortak API (PremiumContext bunları çağırır) --------------------------------

export async function isTrialEligible(): Promise<boolean> {
  return (await getSetting(KEY_TRIAL_USED)) !== 'true';
}

export async function getOfferings(language: AppLanguage): Promise<Offering[]> {
  if (isStoreAvailable()) return storeOfferings(language);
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

async function readCachedEntitlement(): Promise<Entitlement> {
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

/**
 * Kayıtlı hak. Mağaza varken Play'den tazelenir; Play'e ulaşılamazsa (çevrimdışı)
 * önbellekteki hak STORE_GRACE_MS boyunca geçerli kalır.
 */
export async function getEntitlement(now: number = Date.now()): Promise<Entitlement> {
  if (!isStoreAvailable()) return readCachedEntitlement();
  try {
    return await refreshFromStore(now);
  } catch (error) {
    console.warn('[purchaseService] Play okunamadı, önbellek kullanılıyor:', error);
    return readCachedEntitlement();
  }
}

async function writeEntitlement(entitlement: Entitlement): Promise<void> {
  await saveSetting(KEY_PLAN, entitlement.plan ?? '');
  await saveSetting(KEY_EXPIRES_AT, entitlement.expiresAt ? String(entitlement.expiresAt) : '');
  await saveSetting(KEY_SOURCE, entitlement.source ?? '');
  await saveSetting(KEY_TRIAL, String(entitlement.isTrial));
}

/**
 * Mağazada gerçek satın alma (sonuç Play'in dinleyicisinden gelir). Test
 * yolunda yerel hak yazılır; o yol arayüzden açılmaz (paywall yalnızca kod).
 */
export async function purchase(plan: PlanId, now: number = Date.now()): Promise<Entitlement> {
  if (isStoreAvailable()) return storePurchase(plan, now);
  const withTrial = await isTrialEligible();
  const entitlement = grantEntitlement(plan, 'test', now, withTrial);
  await writeEntitlement(entitlement);
  if (withTrial) await saveSetting(KEY_TRIAL_USED, 'true');
  return entitlement;
}

/** "Satın alımları geri yükle": mağazada Play'den yeniden okur. */
export async function restorePurchases(): Promise<Entitlement> {
  if (!isStoreAvailable()) return readCachedEntitlement();
  return refreshFromStore(Date.now());
}

/** Play'in abonelik yönetim sayfası (iptal, plan değiştirme). */
export async function openSubscriptionManagement(): Promise<void> {
  const module = await iap();
  await module.deepLinkToSubscriptions({ skuAndroid: PRO_PRODUCT_ID, packageNameAndroid: 'com.laroca.fica' });
}

/** Yalnızca test yolunda: aboneliği bitirir (gerçek abonelik Play'den iptal edilir). */
export async function endTestSubscription(): Promise<Entitlement> {
  await writeEntitlement(NO_ENTITLEMENT);
  return NO_ENTITLEMENT;
}
