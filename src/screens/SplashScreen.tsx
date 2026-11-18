import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { lightColors } from '@design/colors';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useT } from '@context/LocaleContext';

/**
 * Yerel splash'in (app.json → expo-splash-screen: marka yeşili zemin, ortada
 * 200 px genişliğinde işaret) birebir devamı: aynı zemin, aynı görsel, aynı
 * konum. Böylece yerelden JS'e geçişte sıçrama olmaz. Bilinçli olarak tema
 * takip etmez; yerel splash build zamanında sabit.
 *
 * Zemin rengi app.json'daki `backgroundColor` (#0F7355) ile aynı olmalı —
 * o dosya JSON olduğu için buradan okunamıyor, değişirse ikisi birlikte değişir.
 */
const colors = lightColors;
const MARK_WIDTH = 200;

export function SplashScreen() {
  const t = useT();
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/splash-icon.png')}
        style={styles.mark}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        accessibilityLabel="Srpski Jezik"
      />

      <View style={styles.progress}>
        <ActivityIndicator color={colors.text.onAccent} />
        <Text style={styles.progressText}>{t.startup.preparing}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand.primary },
  mark: { width: MARK_WIDTH, height: MARK_WIDTH },
  progress: {
    position: 'absolute',
    bottom: spacing['2xl'],
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressText: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.caption,
    color: colors.text.onAccent,
    opacity: 0.85,
  },
});
