import type { ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface ScreenContainerProps extends ViewProps {
  edges?: readonly Edge[];
  /** Standart yatay/dikey kenar boşluğu ekler (varsayılan true). Tam-genişlik içerik (ör. yatay kaydırılan liste) için false ver. */
  padded?: boolean;
}

/** Çoğu ekranın kullandığı standart kalıp: safe area + arka plan rengi + tutarlı padding. */
export function ScreenContainer({ edges = ['top'], padded = true, style, children, ...rest }: ScreenContainerProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <SafeAreaView style={[styles.container, padded && styles.padded, style]} edges={edges} {...rest}>
      {children}
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    padded: { padding: spacing.lg },
  };
}
