import { getAllSettings, saveSetting } from './settingsService';
import { isAvatarId } from '@data/avatars';
import type { AppLanguage, UserProfile } from '@/types/profile';

export const PROFILE_NAME_KEY = 'profile.name';
export const PROFILE_LANGUAGE_KEY = 'profile.language';
export const PROFILE_BILINGUAL_KEY = 'profile.bilingual';
export const PROFILE_AVATAR_KEY = 'profile.avatar';

/** İsim karşılamada tek satıra sığsın diye; ad-soyad değil, hitap. */
export const PROFILE_NAME_MAX_LENGTH = 24;

/**
 * Kayıtta dil yoksa Türkçe: bu anahtar eklenmeden önce kurulmuş her kopya
 * Türkçe arayüzle kullanılıyordu. Cihaz diline bakmak yalnızca ilk açılışın
 * (onboarding) varsayılanıdır, bkz. `detectDeviceLanguage`.
 */
const FALLBACK_LANGUAGE: AppLanguage = 'tr';

export function parseLanguage(raw: string | null | undefined): AppLanguage {
  return raw === 'tr' || raw === 'en' ? raw : FALLBACK_LANGUAGE;
}

export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, PROFILE_NAME_MAX_LENGTH);
}

/** Onboarding'in ilk seçimi: telefon Türkçeyse Türkçe, değilse İngilizce. */
export function detectDeviceLanguage(): AppLanguage {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    return locale.startsWith('tr') ? 'tr' : 'en';
  } catch {
    return FALLBACK_LANGUAGE;
  }
}

export function profileFromSettings(settings: Record<string, string | undefined>): UserProfile {
  return {
    name: settings[PROFILE_NAME_KEY] ?? '',
    language: parseLanguage(settings[PROFILE_LANGUAGE_KEY]),
    bilingual: settings[PROFILE_BILINGUAL_KEY] === 'true',
    // Bilinmeyen (silinmiş) avatar kimliği seçilmemiş sayılır.
    avatar: isAvatarId(settings[PROFILE_AVATAR_KEY]) ? (settings[PROFILE_AVATAR_KEY] ?? null) : null,
  };
}

export async function getProfile(): Promise<UserProfile> {
  return profileFromSettings(await getAllSettings());
}

export async function saveProfile(patch: Partial<UserProfile>): Promise<void> {
  if (patch.name !== undefined) await saveSetting(PROFILE_NAME_KEY, normalizeName(patch.name));
  if (patch.language !== undefined) await saveSetting(PROFILE_LANGUAGE_KEY, patch.language);
  if (patch.bilingual !== undefined) await saveSetting(PROFILE_BILINGUAL_KEY, String(patch.bilingual));
  if (patch.avatar !== undefined) await saveSetting(PROFILE_AVATAR_KEY, patch.avatar ?? '');
}
