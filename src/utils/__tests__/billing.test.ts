import {
  activeProPurchase,
  chooseOffer,
  isoPeriodDays,
  planOfPurchase,
  PRO_PRODUCT_ID,
  savingsPercent,
  type PricePhaseLike,
  type StoreOfferLike,
} from '@utils/billing';

/** Play'in fiyat aşamaları: deneme 0 mikro, sonra yenilenen fiyat. */
const phase = (billingPeriod: string, micros: number, label: string): PricePhaseLike => ({
  billingPeriod,
  formattedPrice: label,
  priceAmountMicros: String(micros),
  priceCurrencyCode: 'EUR',
});

const offer = (basePlan: string, token: string, phases: PricePhaseLike[]): StoreOfferLike => ({
  basePlanIdAndroid: basePlan,
  offerTokenAndroid: token,
  pricingPhasesAndroid: { pricingPhaseList: phases },
});

const monthlyBase = offer('monthly', 'tok-m', [phase('P1M', 4_990_000, '€4.99')]);
const monthlyTrial = offer('monthly', 'tok-m-trial', [phase('P7D', 0, 'Free'), phase('P1M', 4_990_000, '€4.99')]);
const yearlyBase = offer('yearly', 'tok-y', [phase('P1Y', 29_990_000, '€29.99')]);

describe('Play aboneliği', () => {
  it('deneme hakkı varsa deneme teklifi seçilir, fiyat yenilenen aşamadan okunur', () => {
    expect(chooseOffer([monthlyBase, monthlyTrial, yearlyBase], 'monthly')).toEqual({
      plan: 'monthly',
      offerToken: 'tok-m-trial',
      priceLabel: '€4.99',
      priceMicros: 4_990_000,
      currency: 'EUR',
      trialDays: 7,
    });
  });

  it('deneme teklifi gelmediyse (hak kullanılmış) temel plan, deneme 0 gün', () => {
    expect(chooseOffer([monthlyBase, yearlyBase], 'monthly')).toMatchObject({ offerToken: 'tok-m', trialDays: 0 });
    expect(chooseOffer([monthlyBase, monthlyTrial, yearlyBase], 'yearly')).toMatchObject({ offerToken: 'tok-y', priceLabel: '€29.99' });
  });

  it('planın teklifi yoksa null', () => {
    expect(chooseOffer([monthlyBase], 'yearly')).toBeNull();
    expect(chooseOffer([offer('yearly', '', [phase('P1Y', 1, 'x')])], 'yearly')).toBeNull();
  });

  it('ISO süreleri güne çevrilir', () => {
    expect(isoPeriodDays('P7D')).toBe(7);
    expect(isoPeriodDays('P1W')).toBe(7);
    expect(isoPeriodDays('P3D')).toBe(3);
    expect(isoPeriodDays('P1M')).toBe(30);
    expect(isoPeriodDays('garbage')).toBe(0);
  });

  it('yıllık tasarruf: 4,99 × 12 = 59,88 yerine 29,99 → %50', () => {
    expect(savingsPercent(4_990_000, 29_990_000)).toBe(50);
    expect(savingsPercent(4_990_000, 70_000_000)).toBeUndefined();
    expect(savingsPercent(0, 29_990_000)).toBeUndefined();
  });

  it('yalnızca tamamlanmış fica_pro satın alımı Pro açar', () => {
    const pending = { productId: PRO_PRODUCT_ID, purchaseState: 'pending' as const };
    const other = { productId: 'something_else', purchaseState: 'purchased' as const };
    const done = { productId: PRO_PRODUCT_ID, purchaseState: 'purchased' as const, currentPlanId: 'yearly' };
    expect(activeProPurchase([pending, other])).toBeNull();
    expect(activeProPurchase([pending, other, done])).toBe(done);
    expect(planOfPurchase(done)).toBe('yearly');
    expect(planOfPurchase({ ...done, currentPlanId: null })).toBe('monthly');
  });
});
