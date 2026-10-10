import { useCallback, useMemo } from 'react';
import { useSettingsContext } from '@context/SettingsContext';
import {
  DEFAULT_SCRIPT_PREFERENCE,
  SCRIPT_PREFERENCE_KEY,
  parseScriptPreference,
} from '@services/scriptService';
import { toCyrillic } from '@utils/transliterate';
import type { ScriptPreference } from '@/types/alphabet';

interface UseScriptPreferenceResult {
  preference: ScriptPreference;
  isLoading: boolean;
  setPreference: (value: ScriptPreference) => Promise<void>;
  /**
   * Latin yazımlı bir Sırpça metni, kullanıcının tercihine göre gösterilecek
   * biçime çevirir. 'both' tercihinde iki yazım da döner (ikincisi ayrı satırda
   * gösterilsin diye bileşen karar verir).
   */
  render: (latin: string) => { primary: string; secondary?: string };
}

/**
 * Alfabe tercihi. SettingsContext üzerine kuruludur — ayrı bir provider
 * eklenmedi, çünkü tercih değişince Sırpça metin gösteren TÜM ekranların
 * yeniden render olması gerekiyor ve context bunu zaten sağlıyor.
 */
export function useScriptPreference(): UseScriptPreferenceResult {
  const { get, set, isLoading } = useSettingsContext();
  const preference = parseScriptPreference(get(SCRIPT_PREFERENCE_KEY) ?? DEFAULT_SCRIPT_PREFERENCE);

  const setPreference = useCallback(
    async (value: ScriptPreference) => {
      await set(SCRIPT_PREFERENCE_KEY, value);
    },
    [set],
  );

  const render = useCallback(
    (latin: string) => {
      switch (preference) {
        case 'cyrillic':
          return { primary: toCyrillic(latin) };
        case 'both':
          return { primary: latin, secondary: toCyrillic(latin) };
        default:
          return { primary: latin };
      }
    },
    [preference],
  );

  return useMemo(
    () => ({ preference, isLoading, setPreference, render }),
    [preference, isLoading, setPreference, render],
  );
}
