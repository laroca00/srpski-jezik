import { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  SofiaSans_400Regular,
  SofiaSans_500Medium,
  SofiaSans_600SemiBold,
  SofiaSans_700Bold,
} from '@expo-google-fonts/sofia-sans';
import {
  SofiaSansCondensed_600SemiBold,
  SofiaSansCondensed_800ExtraBold,
} from '@expo-google-fonts/sofia-sans-condensed';
// Kiril metin için (Sofia Sans küçük Kiril'i Bulgar biçimiyle çiziyor; bkz. design/typography.ts).
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { RootNavigator } from '@navigation/RootNavigator';

// Native (statik) splash, fontlar yüklenene kadar ekranda kalır — App.tsx
// render edilmeden ÖNCE, modül seviyesinde çağrılmalı.
SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * Kök bileşen: sadece font yükleme + native splash → JS splash geçişini
 * yönetir. Gerçek "hazırlanıyor" işi (veritabanı açılışı, ses ayarları vb.)
 * RootNavigator'ın kendi splash akışında yapılır — burada tekrarlanmaz.
 */
export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    SofiaSans_400Regular,
    SofiaSans_500Medium,
    SofiaSans_600SemiBold,
    SofiaSans_700Bold,
    SofiaSansCondensed_600SemiBold,
    SofiaSansCondensed_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    // Native splash hâlâ görünür durumda — burada hiçbir şey render etmeye gerek yok.
    return null;
  }

  return (
    <View style={styles.flex} onLayout={onLayoutRootView}>
      <RootNavigator />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
