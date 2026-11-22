import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomTabNavigator } from './BottomTabNavigator';
import { SplashScreen } from '@screens/SplashScreen';
import { StartupErrorScreen } from '@screens/StartupErrorScreen';
import { OnboardingScreen } from '@screens/OnboardingScreen';
import { PlacementFlow } from '@components/placement/PlacementFlow';
import { AchievementUnlockOverlay } from '@components/AchievementUnlockOverlay';
import { CelebrationOverlay } from '@components/CelebrationOverlay';
import { initializeDatabase } from '@services/databaseService';
import { cleanOldQuizHistory } from '@services/quizService';
import { settleDailyStreak } from '@services/gamificationService';
import { rescheduleReminders } from '@services/notificationService';
import { completeOnboarding, hasCompletedOnboarding, type OnboardingChoices } from '@services/onboardingService';
import { getProfile } from '@services/profileService';
import type { UserProfile } from '@/types/profile';
import { ThemeProvider } from '@context/ThemeContext';
import { AudioProvider } from '@context/AudioContext';
import { GamificationProvider, useGamificationContext } from '@context/GamificationContext';
import { SettingsProvider } from '@context/SettingsContext';
import { PremiumProvider } from '@context/PremiumContext';
import { LocaleProvider, useLocale } from '@context/LocaleContext';
import { SPLASH_MIN_DURATION_MS } from '@utils/constants';
import type { MainTabParamList } from './types';

interface StartupResult {
  needsOnboarding: boolean;
  /** Onboarding bekleyen kurulumda null: dil henüz seçilmedi, cihaz dili önizlemede kalır. */
  profile: UserProfile | null;
}

/**
 * Açılışta bir kere çalışan bakım işleri: veritabanını açma + eski quiz
 * geçmişi temizliği + kaçırılan günlerin seriye işlenmesi. Sadece `initializeDatabase` fatal
 * kabul edilir (veritabanı açılamazsa hiçbir ilerleme okunup yazılamaz) —
 * diğer ikisi kendi içinde yakalanıp yok sayılır, kritik değiller.
 */
async function runStartupTasks(): Promise<StartupResult> {
  await initializeDatabase();
  const onboardingDone = await hasCompletedOnboarding();
  await cleanOldQuizHistory().catch((error) => console.warn('Eski quiz geçmişi temizlenemedi:', error));
  await settleDailyStreak().catch((error) => console.warn('Günlük seri kapatılamadı:', error));
  return { needsOnboarding: !onboardingDone, profile: onboardingDone ? await getProfile() : null };
}

export const navigationRef = createNavigationContainerRef<MainTabParamList>();

/**
 * `useNavigation()` hook'una erişimi olmayan yerlerden (ör. push notification
 * handler, deep link listener) imperative navigasyon için.
 */
export function navigate<RouteName extends keyof MainTabParamList>(
  ...args: MainTabParamList[RouteName] extends undefined
    ? [screen: RouteName]
    : [screen: RouteName, params: MainTabParamList[RouteName]]
) {
  if (navigationRef.isReady()) {
    // @ts-expect-error -- generic spread; React Navigation'ın kendi navigate overload'larıyla birebir uyumlu
    navigationRef.navigate(...args);
  }
}

type StartupStatus = 'loading' | 'ready' | 'error';

/**
 * RootNavigator koşullu render yapar: Splash/Onboarding birer route değildir,
 * `status` 'loading' iken NavigationContainer hiç mount edilmeden SplashScreen
 * gösterilir. Veritabanı açılışı (bkz. databaseService.initializeDatabase)
 * splash süresiyle paralel çalışır. Açılış BAŞARISIZ olursa (ör. SQLite
 * dosyasının bozulması) sessizce boş bir uygulama göstermek yerine
 * `status = 'error'`'a geçilir:
 * kullanıcı "Tekrar Dene" ile aynı akışı yeniden tetikleyebilir.
 *
 * GestureHandlerRootView + SafeAreaProvider bilinçli olarak EN DIŞTA: splash,
 * hata ve tanıtım ekranları da güvenli alana ihtiyaç duyuyor ve uygulamaya
 * geçerken bu kabuğun yeniden mount olmaması gerekiyor.
 */
export function RootNavigator() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <GestureHandlerRootView style={styles.flex}>
          <SafeAreaProvider>
            <AudioProvider>
              <AppContent />
            </AudioProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </LocaleProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { preview } = useLocale();
  const [status, setStatus] = useState<StartupStatus>('loading');
  const [startupError, setStartupError] = useState<unknown>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  // Yalnızca tanıtımı az önce bitiren kurulumda: isteğe bağlı seviye testi.
  // Kalıcı değil; uygulama burada kapanırsa test Ayarlar'dan yapılır.
  const [offerPlacement, setOfferPlacement] = useState(false);

  // Senkron setState çağrısı YOK — effect'in kendisi sadece bu promise
  // zincirini kurar, setState'ler .then()/.catch() içinde (yani effect'in
  // senkron gövdesi dışında) çalışır.
  const performStartup = useCallback(() => {
    let isMounted = true;
    const minSplashDelay = new Promise<void>((resolve) => setTimeout(resolve, SPLASH_MIN_DURATION_MS));

    Promise.all([runStartupTasks(), minSplashDelay])
      .then(([result]) => {
        if (!isMounted) return;
        if (result.profile) preview(result.profile);
        setNeedsOnboarding(result.needsOnboarding);
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Açılış hazırlığı hatası:', error);
        if (isMounted) {
          setStartupError(error);
          setStatus('error');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [preview]);

  useEffect(() => performStartup(), [performStartup]);

  /** "Tekrar Dene" butonundan (bir event handler'dan) çağrılır — burada senkron setState serbest. */
  const handleRetry = useCallback(() => {
    setStatus('loading');
    setStartupError(null);
    performStartup();
  }, [performStartup]);

  // Seçimler yazılmadan SettingsProvider mount edilirse ilk okumada
  // varsayılanları görür; bu yüzden geçiş kayıttan sonra yapılır.
  const handleOnboardingComplete = useCallback((choices: OnboardingChoices) => {
    completeOnboarding(choices)
      .catch((error) => console.warn('Tanıtım durumu kaydedilemedi:', error))
      .finally(() => {
        setOfferPlacement(true);
        setNeedsOnboarding(false);
      });
  }, []);

  if (status === 'loading') return <SplashScreen />;
  if (status === 'error') return <StartupErrorScreen error={startupError} onRetry={handleRetry} />;
  if (needsOnboarding) return <OnboardingScreen onComplete={handleOnboardingComplete} />;

  // Seviye testi SettingsProvider'ın içinde (Sırpça metin alfabe tercihini okur),
  // GamificationProvider'dan ÖNCE: test bitince tamamlanan dersler, sağlayıcı
  // mount olurken ilk okumada görünür.
  return (
    <SettingsProvider>
      {offerPlacement ? (
        <PlacementFlow entry="onboarding" onDone={() => setOfferPlacement(false)} />
      ) : (
        <PremiumProvider>
          <GamificationProvider>
            <NavigationContainer ref={navigationRef}>
              <BottomTabNavigator />
            </NavigationContainer>
            <CelebrationOverlay />
            <AchievementUnlockOverlay />
            <ReminderSync />
          </GamificationProvider>
        </PremiumProvider>
      )}
    </SettingsProvider>
  );
}

/**
 * Kelime çalışıldıkça (dataVersion) bugünkü hatırlatmanın metni ("5 kelime
 * kaldı") güncel kalsın, hedef tamamlanınca bugünkü hatırlatma silinsin.
 */
function ReminderSync() {
  const { dataVersion } = useGamificationContext();
  useEffect(() => {
    rescheduleReminders().catch((error) => console.warn('Hatırlatmalar kurulamadı:', error));
  }, [dataVersion]);
  return null;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
