import type { PlanId } from './premium';

/**
 * Google Play aboneliğinin saf kuralları (mağaza çağrısı yok, testli). Play
 * Console'daki ürün: abonelik `fica_pro`, temel planlar `monthly` ve `yearly`,
 * her ikisinde "yeni müşteriler" için 7 günlük ücretsiz deneme teklifi.
 *
 * Play deneme teklifini yalnızca hakkı olan kullanıcıya döndürür; "kişi başına
 * bir kez" kuralını mağaza tutar, uygulama tutmaz.
 */
export const PRO_PRODUCT_ID = 'fica_pro';

/** expo-iap'in döndürdüğü fiyat aşaması (yalnızca kullanılan alanlar). */
export interface PricePhaseLike {
  billingPeriod: string;
  formattedPrice: string;
  priceAmountMicros: string;
  priceCurrencyCode: string;
}

/** expo-iap SubscriptionOffer'ının Android alanları. */
export interface StoreOfferLike {
  basePlanIdAndroid?: string | null;
  offerTokenAndroid?: string | null;
  pricingPhasesAndroid?: { pricingPhaseList: PricePhaseLike[] } | null;
}

export interface ChosenOffer {
  plan: PlanId;
  offerToken: string;
  /** Yenilenen fiyat (denemeden sonra ödenen), mağazanın yerelleştirdiği metin. */
  priceLabel: string;
  priceMicros: number;
  currency: string;
  /** Bu kullanıcıya açık ücretsiz deneme günü; yoksa 0. */
  trialDays: number;
}

/** ISO 8601 süresi → gün ("P7D" → 7, "P1W" → 7, "P1M" → 30, "P1Y" → 365). Tanınmazsa 0. */
export function isoPeriodDays(period: string): number {
  const match = /^P(\d+)([DWMY])$/.exec(period);
  if (!match) return 0;
  const count = Number(match[1]);
  const unit = match[2];
  if (unit === 'D') return count;
  if (unit === 'W') return count * 7;
  if (unit === 'M') return count * 30;
  return count * 365;
}

function isFree(phase: PricePhaseLike): boolean {
  return Number(phase.priceAmountMicros) === 0;
}

/**
 * Plan için satın alınacak teklif. Aynı temel planın deneme teklifi varsa o
 * seçilir (kullanıcı uygun demektir); yoksa temel planın kendisi. Fiyat metni
 * her zaman yenilenen (son, ücretli) aşamadan alınır.
 */
export function chooseOffer(offers: StoreOfferLike[], plan: PlanId): ChosenOffer | null {
  const candidates = offers.filter(
    (offer) => offer.basePlanIdAndroid === plan && offer.offerTokenAndroid && offer.pricingPhasesAndroid?.pricingPhaseList.length,
  );
  if (candidates.length === 0) return null;
  const phasesOf = (offer: StoreOfferLike) => offer.pricingPhasesAndroid?.pricingPhaseList ?? [];
  const withTrial = candidates.find((offer) => phasesOf(offer).some(isFree));
  const chosen = withTrial ?? candidates[0];
  const phases = phasesOf(chosen);
  const recurring = [...phases].reverse().find((phase) => !isFree(phase)) ?? phases[phases.length - 1];
  const trialPhase = phases.find(isFree);
  return {
    plan,
    offerToken: chosen.offerTokenAndroid ?? '',
    priceLabel: recurring.formattedPrice,
    priceMicros: Number(recurring.priceAmountMicros),
    currency: recurring.priceCurrencyCode,
    trialDays: trialPhase ? isoPeriodDays(trialPhase.billingPeriod) : 0,
  };
}

/** Yıllık planın aylığa göre tasarrufu (yuvarlanmış yüzde); hesaplanamazsa undefined. */
export function savingsPercent(monthlyMicros: number, yearlyMicros: number): number | undefined {
  if (monthlyMicros <= 0 || yearlyMicros <= 0) return undefined;
  const percent = Math.round((1 - yearlyMicros / (monthlyMicros * 12)) * 100);
  return percent > 0 ? percent : undefined;
}

/** expo-iap Purchase'ının kullanılan alanları. */
export interface PurchaseLike {
  productId: string;
  purchaseState: 'pending' | 'purchased' | 'unknown';
  currentPlanId?: string | null;
  isAcknowledgedAndroid?: boolean | null;
}

/** Aktif Pro aboneliği (Play iptal edilmiş ama süresi bitmemiş aboneliği de döndürür). */
export function activeProPurchase<P extends PurchaseLike>(purchases: P[]): P | null {
  return purchases.find((purchase) => purchase.productId === PRO_PRODUCT_ID && purchase.purchaseState === 'purchased') ?? null;
}

/** Satın alımın planı; Play bildirmezse aylık sayılır (yalnızca görüntü için). */
export function planOfPurchase(purchase: PurchaseLike): PlanId {
  return purchase.currentPlanId === 'yearly' ? 'yearly' : 'monthly';
}
