import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { getMessages, type Messages } from '@/i18n';
import { detectDeviceLanguage, saveProfile } from '@services/profileService';
import type { AppLanguage, UserProfile } from '@/types/profile';

interface LocaleContextValue {
  profile: UserProfile;
  language: AppLanguage;
  t: Messages;
  /**
   * Kaydetmeden yalnızca bellekteki profili değiştirir: açılışta veritabanından
   * okunan profili yüklemek ve onboarding'de seçim yapılırken önizlemek için.
   */
  preview: (patch: Partial<UserProfile>) => void;
  update: (patch: Partial<UserProfile>) => Promise<void>;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * Profil + arayüz dili. `useScriptPreference` gibi SettingsContext üzerine
 * kurulmadı, çünkü dil SettingsProvider'dan ÖNCE gerekiyor: onboarding ve
 * açılış hata ekranı o provider mount edilmeden gösteriliyor. Bu yüzden
 * RootNavigator'da en dışta durur ve profil anahtarlarının tek sahibidir.
 *
 * Veritabanı açılana kadar cihaz diliyle başlar (splash ve açılış hatası da
 * okunabilir olsun); açılış bitince kayıtlı profil `preview` ile yüklenir.
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(() => ({
    name: '',
    language: detectDeviceLanguage(),
    bilingual: false,
    avatar: null,
  }));

  const preview = useCallback((patch: Partial<UserProfile>) => {
    setProfile((current) => ({ ...current, ...patch }));
  }, []);

  const update = useCallback(async (patch: Partial<UserProfile>) => {
    setProfile((current) => ({ ...current, ...patch }));
    await saveProfile(patch);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ profile, language: profile.language, t: getMessages(profile.language), preview, update }),
    [profile, preview, update],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale, <LocaleProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}

/** Aktif dilin sözlüğü: `const t = useT(); t.home.subtitle`. */
export function useT(): Messages {
  return useLocale().t;
}
