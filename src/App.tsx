import { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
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
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlayfairDisplay_700Bold,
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
