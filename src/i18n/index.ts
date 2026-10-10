import { tr, type Messages } from './tr';
import { en } from './en';
import type { AppLanguage } from '@/types/profile';

export type { Messages };

const DICTIONARIES: Record<AppLanguage, Messages> = { tr, en };

/**
 * React dışından (bildirim metni, servisler) erişim için. Bileşenler
 * `useT()` kullanır ki dil değişince yeniden render olsunlar.
 */
export function getMessages(language: AppLanguage): Messages {
  return DICTIONARIES[language];
}
