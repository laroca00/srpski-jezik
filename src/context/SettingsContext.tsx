import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getAllSettings, saveSetting } from '@services/settingsService';

interface SettingsContextValue {
  settings: Record<string, string>;
  isLoading: boolean;
  get: (key: string) => string | undefined;
  set: (key: string, value: string) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/**
 * Genel amaçlı (ses-dışı) uygulama ayarları için settings tablosu
 * üzerinde ince bir context katmanı. Ses ayarları (oynatma hızı, otomatik
 * oynatma) kasıtlı olarak burada DEĞİL — kendi tipli `AudioContext`'inde,
 * çünkü onlar validasyon gerektiren (PlaybackRate) tipli değerler; burası
 * gelecekte eklenecek serbest biçimli ayarlar (tema, dil vb.) içindir.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllSettings().then((all) => {
      setSettings(all);
      setIsLoading(false);
    });
  }, []);

  const set = useCallback(async (key: string, value: string) => {
    await saveSetting(key, value);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const get = useCallback((key: string) => settings[key], [settings]);

  const value = useMemo<SettingsContextValue>(() => ({ settings, isLoading, get, set }), [settings, isLoading, get, set]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettingsContext(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettingsContext, <SettingsProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}
