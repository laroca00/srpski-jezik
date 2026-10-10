import { getSetting, saveSetting } from './settingsService';
import { SCRIPT_PREFERENCE_KEY } from './scriptService';
import { setDailyGoal } from './goalService';
import { saveProfile } from './profileService';
import type { ScriptPreference } from '@/types/alphabet';
import type { UserProfile } from '@/types/profile';

const KEY_ONBOARDING_COMPLETED = 'onboarding.completed';

export interface OnboardingChoices {
  profile: UserProfile;
  dailyGoal: number;
  script: ScriptPreference;
}

/**
 * Tanıtım akışı bir kere gösterilir; "gösterildi" bilgisi diğer tercihlerle
 * aynı yerde (settings tablosu) tutulur — ayrı bir şemaya gerek yok.
 * Ayarlar > "Tüm verileri sıfırla" bu kaydı da sildiği için, veri sıfırlayan
 * kullanıcı uygulamayı ilk açılış gibi yeniden karşılar.
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  return (await getSetting(KEY_ONBOARDING_COMPLETED)) === 'true';
}

/**
 * Seçimler tamamlanma işaretinden ÖNCE yazılır: arada uygulama kapanırsa
 * tanıtım tekrar gösterilir ve sorular yeniden sorulur, tercih sessizce kaybolmaz.
 */
export async function completeOnboarding({ profile, dailyGoal, script }: OnboardingChoices): Promise<void> {
  await saveProfile(profile);
  await setDailyGoal(dailyGoal);
  await saveSetting(SCRIPT_PREFERENCE_KEY, script);
  await saveSetting(KEY_ONBOARDING_COMPLETED, 'true');
}
