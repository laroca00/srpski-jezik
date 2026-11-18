import { ProfileSection } from '@components/settings/ProfileSection';
import { SubscriptionSection } from '@components/settings/SubscriptionSection';
import { SettingsPage } from '@components/settings/SettingsPage';
import type { SettingsStackScreenProps } from '@navigation/types';

/** Profil: isim, arayüz dili, iki dilli gösterim (ve monetizasyon açıksa abonelik). */
export function SettingsProfileScreen(_props: SettingsStackScreenProps<'SettingsProfile'>) {
  return (
    <SettingsPage>
      <ProfileSection />
      <SubscriptionSection />
    </SettingsPage>
  );
}
