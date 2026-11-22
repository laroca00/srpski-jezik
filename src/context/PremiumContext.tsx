import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert, Linking } from 'react-native';
import { endTestSubscription, getEntitlement, purchase as persistPurchase, restorePurchases } from '@services/purchaseService';
import { getDailyUsage, recordLessonUsage, recordSpeakingUsage } from '@services/usageService';
import { activateLicense, readLicense, removeLicense as forgetLicense } from '@services/licenseService';
import { useT } from '@context/LocaleContext';
import { formatLicenseDay, type LicenseResult } from '@utils/license';
import { PaywallModal } from '@components/premium/PaywallModal';
import { MONETIZATION_ENABLED } from '@/config/features';
import { toLocalDateKey } from '@utils/streak';
import {
  canSpeak,
  canStartLesson,
  isEntitlementActive,
  NO_ENTITLEMENT,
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
  /** Kayıtlı aktivasyon kodunun durumu (hocalar / test); kod yoksa null. */
  license: LicenseResult | null;
  /** Aktivasyon kodu geçerli ve süresi dolmamış mı. */
  licenseActive: boolean;
  activateLicense: (input: string) => Promise<LicenseResult>;
  removeLicense: () => Promise<void>;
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
  /** Sayaçları sunucudan yeniden okur (ders başlamadan önce). */
  refreshUsage: () => Promise<void>;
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
  // Sayaçların günü SUNUCUNUN günü: cihaz gününe göre sıfırlamak saati ileri
  // alarak günlük hakkı yenilemeye izin verirdi.
  const [usage, setUsage] = useState<DailyUsage>({ day: '', lessons: 0, speaking: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [paywallReason, setPaywallReason] = useState<PaywallReason | null>(null);
  // Süre ve gün kontrolü render'da saat okumasın diye: her okuma/yazma ile ve
  // paywall açılırken tazelenir.
  const [checkedAt, setCheckedAt] = useState(() => Date.now());
  const [license, setLicense] = useState<LicenseResult | null>(null);
  const t = useT();

  useEffect(() => {
    Promise.all([getEntitlement(), getDailyUsage(), readLicense(toLocalDateKey(new Date()))])
      .then(([savedEntitlement, savedUsage, savedLicense]) => {
        setEntitlement(savedEntitlement);
        setUsage(savedUsage);
        setLicense(savedLicense);
        setCheckedAt(Date.now());
      })
      .catch((error) => console.warn('[PremiumContext] Plan okunamadı:', error))
      .finally(() => setIsLoading(false));
  }, []);

  // Satış kapalıyken kayıtlı (ör. test modundan kalma) hak sayılmaz: canlar herkes için aynı kural.
  const todayKey = toLocalDateKey(new Date(checkedAt));
  // Kod yüklenirken doğrulandı; açık kalan uygulamada son gün geçerse burada düşer.
  const licenseActive = license?.ok === true && license.license.lastDay >= todayKey;
  const isPremium = MONETIZATION_ENABLED && (isEntitlementActive(entitlement, checkedAt) || licenseActive);
  const hasFullAccess = isPremium || !MONETIZATION_ENABLED;
  const todayUsage = usage;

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

  const activate = useCallback(async (input: string) => {
    const now = Date.now();
    const result = await activateLicense(input, toLocalDateKey(new Date(now)));
    if (result.ok) setLicense(result);
    setCheckedAt(now);
    return result;
  }, []);

  const removeLicense = useCallback(async () => {
    await forgetLicense();
    setLicense(null);
  }, []);

  // Hocaya giden link (fica://pro?k=…): uygulamayı açar ve kodu etkinleştirir.
  useEffect(() => {
    const handleUrl = (url: string | null) => {
      if (!url || !/^fica:\/\/pro(\/|\?|$)/.test(url)) return;
      activate(url)
        .then((result) => {
          const copy = t.premium.license;
          if (result.ok) {
            Alert.alert(t.premium.brand, copy.success(result.license.name, formatLicenseDay(result.license.lastDay, t.format.dateLocale)));
          } else {
            Alert.alert(copy.title, copy.errors[result.reason]);
          }
        })
        .catch((error) => console.warn('[PremiumContext] Kod etkinleştirilemedi:', error));
    };
    Linking.getInitialURL().then(handleUrl).catch(() => undefined);
    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => subscription.remove();
  }, [activate, t]);

  const recordLesson = useCallback(async () => {
    setUsage(await recordLessonUsage());
    setCheckedAt(Date.now());
  }, []);

  const recordSpeaking = useCallback(async (count: number) => {
    setUsage(await recordSpeakingUsage(count));
    setCheckedAt(Date.now());
  }, []);

  const refreshUsage = useCallback(async () => {
    setUsage(await getDailyUsage());
    setCheckedAt(Date.now());
  }, []);

  const value = useMemo<PremiumContextValue>(
    () => ({
      isPremium,
      hasFullAccess,
      monetizationEnabled: MONETIZATION_ENABLED,
      entitlement,
      license,
      licenseActive,
      activateLicense: activate,
      removeLicense,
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
      refreshUsage,
    }),
    [
      isPremium,
      hasFullAccess,
      entitlement,
      license,
      licenseActive,
      activate,
      removeLicense,
      todayUsage,
      isLoading,
      openPaywall,
      purchase,
      restore,
      endTest,
      recordLesson,
      recordSpeaking,
      refreshUsage,
    ],
  );

  return (
    <PremiumContext.Provider value={value}>
      {children}
      <PaywallModal
        reason={paywallReason}
        onClose={closePaywall}
        onPurchase={purchase}
        onRestore={restore}
        license={license}
        onActivateLicense={activate}
      />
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
