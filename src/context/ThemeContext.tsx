import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, type TextStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { lightColors, darkColors, type Colors } from '@design/colors';
import { createTextStyles, type TextStyleName } from '@design/typography';
import { createDesignTokens, type DesignTokens } from '@design/components';
import { getSetting, saveSetting } from '@services/settingsService';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

const SETTING_KEY_THEME_MODE = 'theme.mode';

interface ThemeContextValue {
  /** Kullanıcının tercihi — 'system' ise cihazın temasını takip eder. */
  mode: ThemeMode;
  /** Az önceki tercihin çözümlenmiş hali — bileşenler her zaman bunu okur. */
  scheme: ColorScheme;
  colors: Colors;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Uygulama kökünde (RootNavigator, AudioProvider'dan bile önce — SplashScreen
 * de temalanabilsin diye) BİR KERE sarmalanır. Tercih settings tablosunda
 * kalıcıdır (bkz. AudioContext'teki aynı desen); cihaz teması `useColorScheme`
 * ile izlenir ve mode='system' iken otomatik takip edilir.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    getSetting(SETTING_KEY_THEME_MODE)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setModeState(saved);
        }
      })
      .catch((error) => console.warn('[ThemeContext] Kayıtlı tema tercihi yüklenemedi:', error));
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    saveSetting(SETTING_KEY_THEME_MODE, next).catch((error) =>
      console.warn('[ThemeContext] Tema tercihi kaydedilemedi:', error),
    );
  }, []);

  const scheme: ColorScheme = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
  const colors = scheme === 'dark' ? darkColors : lightColors;

  const value = useMemo<ThemeContextValue>(() => ({ mode, scheme, colors, setMode }), [mode, scheme, colors, setMode]);

  // Native katman (durum çubuğu ikonları, kök pencere zemini) da seçilen temayı
  // izlemeli: yoksa açık temada saat/pil ikonları beyaz kalıp görünmüyordu ve
  // ekran geçişlerinde koyu temada beyaz zemin parlıyordu.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background.primary).catch((error) =>
      console.warn('[ThemeContext] Kök zemin rengi ayarlanamadı:', error),
    );
  }, [colors]);

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme, <ThemeProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}

export function useThemeColors(): Colors {
  return useTheme().colors;
}

export function useTextStyles(): Record<TextStyleName, TextStyle> {
  const colors = useThemeColors();
  return useMemo(() => createTextStyles(colors), [colors]);
}

export function useDesignTokens(): DesignTokens {
  const colors = useThemeColors();
  return useMemo(() => createDesignTokens(colors), [colors]);
}

/**
 * `factory(colors)` renge bağlı bir StyleSheet nesnesi döndürür; aktif tema
 * değişince otomatik yeniden hesaplanır. `factory` component gövdesinin
 * DIŞINDA, modül seviyesinde tanımlanmalı — her render'da yeni bir fonksiyon
 * referansı oluşmasın diye:
 *
 *   function createStyles(colors: Colors) { return { row: { color: colors.text.primary } }; }
 *   function MyComponent() { const styles = useThemedStyles(createStyles); ... }
 */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<unknown>>(
  factory: (colors: Colors) => T,
): T {
  const colors = useThemeColors();
  return useMemo(() => StyleSheet.create(factory(colors)), [factory, colors]);
}
