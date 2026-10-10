import { useCallback, useEffect, useState } from 'react';
import { getAllSettings, saveSetting } from '@services/settingsService';

interface UseSettingsResult {
  settings: Record<string, string>;
  isLoading: boolean;
  get: (key: string) => string | undefined;
  set: (key: string, value: string) => Promise<void>;
}

/**
 * Genel amaçlı key-value ayar erişimi (settings tablosu üzerinden).
 * Uygulamanın kendi ses ayarları (oynatma hızı, otomatik oynatma) için
 * doğrudan AudioProvider bu servisi kullanır — bu hook, ileride eklenecek
 * diğer ayarlar (tema, bildirim vb.) için genel amaçlı arayüzdür.
 */
export function useSettings(): UseSettingsResult {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllSettings().then((all) => {
      if (cancelled) return;
      setSettings(all);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const set = useCallback(async (key: string, value: string) => {
    await saveSetting(key, value);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const get = useCallback((key: string) => settings[key], [settings]);

  return { settings, isLoading, get, set };
}
