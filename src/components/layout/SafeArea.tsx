import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

interface SafeAreaProps {
  edges?: readonly Edge[];
  children: ReactNode;
}

/**
 * Stil görüşü olmayan minimal SafeAreaView sarmalayıcı — arka plan/padding
 * ekranın kendisine bırakılır (ör. tam ekran gradient sayfalar: Splash,
 * FlashcardScreen deck alanı). Arka plan + padding de istiyorsan
 * `ScreenContainer`'ı kullan.
 */
export function SafeArea({ edges = ['top', 'bottom'], children }: SafeAreaProps) {
  return (
    <SafeAreaView style={styles.flex} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
