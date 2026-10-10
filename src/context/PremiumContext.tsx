import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { endTestSubscription, getEntitlement, purchase as persistPurchase, restorePurchases } from '@services/purchaseService';
import { getDailyUsage, recordLessonUsage, recordSpeakingUsage } from '@services/usageService';
import { PaywallModal } from '@components/premium/PaywallModal';
import { MONETIZATION_ENABLED } from '@/config/features';
import { toLocalDateKey } from '@utils/streak';
import {
  canSpeak,
  canStartLesson,
  isEntitlementActive,
  NO_ENTITLEMENT,
  usageForDay,
  type DailyUsage,
  type Entitlement,
  type PaywallReason,
  type PlanId,
} from '@utils/premium';

interface PremiumContextValue {
  /** Gerçekten Pro (satın alınmış ya da denemede). Canlar buna bakar. */
  isPremium: boolean;
  /**
   * Pro'ya ait özellikler açık mı (seviye 4-5, hata incelemesi, ayrıntılı
   * istatistik, sınırsız ders…). Monetizasyon kapalıyken herkes için true.
   */
  hasFullAccess: boolean;
  monetizationEnabled: boolean;
  entitlement: Entitlement;
  /** Bugünün sayaçları (ücretsiz plan sınırları için). */
  usage: DailyUsage;
  isLoading: boolean;
  canStartLesson: boolean;
  canSpeak: boolean;
  openPaywall: (reason?: PaywallReason) => void;
  purchase: (plan: PlanId) => Promise<void>;
  restore: () => Promise<boolean>;
  endTestSubscription: () => Promise<void>;
  recordLesson: () => Promise<void>;
  recordSpeaking: (count: number) => Promise<void>;
}

const PremiumContext = createContext<PremiumContextValue | null>(null);

/**
 * Plan durumu (Pro mu), günlük ücretsiz sayaçlar ve paywall. Paywall bir rota
 * değil, kökte duran bir Modal: kilitli bir özelliğe dokunulan her yerden
 * (üç ayrı stack) aynı şekilde açılabilsin ve kapanınca kullanıcı olduğu yere
 * dönsün diye.
 */
export function PremiumProvider({ children }: { children: ReactNode }) {
  const [entitlement, setEntitlement] = useState<Entitlement>(NO_ENTITLEMENT);
  const [usage, setUsage] = useState<DailyUsage>(() => usageForDay(null, toLocalDateKey(new Date())));
  const [isLoading, setIsLoading] = useState(true);
  const [paywallReason, setPaywallReason] = useState<PaywallReason | null>(null);
  // Süre ve gün kontrolü render'da saat okumasın diye: her okuma/yazma ile ve
  // paywall açılırken tazelenir.
  const [checkedAt, setCheckedAt] = useState(() => Date.now());

  useEffect(() => {
    Promise.all([getEntitlement(), getDailyUsage()])
      .then(([savedEntitlement, savedUsage]) => {
        setEntitlement(savedEntitlement);
        setUsage(savedUsage);
        setCheckedAt(Date.now());
      })
      .catch((error) => console.warn('[PremiumContext] Plan okunamadı:', error))
      .finally(() => setIsLoading(false));
  }, []);

  // Satış kapalıyken kayıtlı (ör. test modundan kalma) hak sayılmaz: canlar herkes için aynı kural.
  const isPremium = MONETIZATION_ENABLED && isEntitlementActive(entitlement, checkedAt);
  const hasFullAccess = isPremium || !MONETIZATION_ENABLED;
  // Gece yarısını geçen açık uygulamada dünkü sayaç bugüne taşınmasın.
  const todayUsage = usageForDay(usage, toLocalDateKey(new Date(checkedAt)));

  const openPaywall = useCallback((reason: PaywallReason = 'generic') => {
    // Monetizasyon kapalıyken satış ekranı hiçbir yoldan açılmaz.
    if (!MONETIZATION_ENABLED) return;
    setCheckedAt(Date.now());
    setPaywallReason(reason);
  }, []);
  const closePaywall = useCallback(() => setPaywallReason(null), []);

  const purchase = useCallback(async (plan: PlanId) => {
    setEntitlement(await persistPurchase(plan));
    setCheckedAt(Date.now());
  }, []);

  const restore = useCallback(async () => {
    const restored = await restorePurchases();
    const now = Date.now();
    setEntitlement(restored);
    setCheckedAt(now);
    return isEntitlementActive(restored, now);
  }, []);

  const endTest = useCallback(async () => {
    setEntitlement(await endTestSubscription());
  }, []);

  const recordLesson = useCallback(async () => {
    setUsage(await recordLessonUsage());
    setCheckedAt(Date.now());
  }, []);

  const recordSpeaking = useCallback(async (count: number) => {
    setUsage(await recordSpeakingUsage(count));
    setCheckedAt(Date.now());
  }, []);

  const value = useMemo<PremiumContextValue>(
    () => ({
      isPremium,
      hasFullAccess,
      monetizationEnabled: MONETIZATION_ENABLED,
      entitlement,
      usage: todayUsage,
      isLoading,
      canStartLesson: canStartLesson(todayUsage, hasFullAccess),
      canSpeak: canSpeak(todayUsage, hasFullAccess),
      openPaywall,
      purchase,
      restore,
      endTestSubscription: endTest,
      recordLesson,
      recordSpeaking,
    }),
    [isPremium, hasFullAccess, entitlement, todayUsage, isLoading, openPaywall, purchase, restore, endTest, recordLesson, recordSpeaking],
  );

  return (
    <PremiumContext.Provider value={value}>
      {children}
      <PaywallModal reason={paywallReason} onClose={closePaywall} onPurchase={purchase} onRestore={restore} />
    </PremiumContext.Provider>
  );
}

export function usePremium(): PremiumContextValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) {
    throw new Error('usePremium, <PremiumProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}
