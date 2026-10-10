import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { lightColors } from '@design/colors';
import { createTextStyles, fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useT } from '@context/LocaleContext';

/**
 * Bilinçli olarak `useThemeColors()` KULLANMIYOR — native splash (bkz.
 * app.json'daki expo-splash-screen `backgroundColor`) build zamanında sabit,
 * tema takip etmiyor. JS splash'in koyu/açık moda göre renk değiştirmesi,
 * native->JS geçişinde göz kırpma (flash) yaratır; bu yüzden burası her
 * zaman aynı (koyu) görünümde sabit tutuluyor.
 */
const colors = lightColors;
const textStyles = createTextStyles(colors);

export function SplashScreen() {
  const t = useT();
  return (
    <View style={styles.container}>
      <Text style={[textStyles.serifAccent, styles.title]}>Srpski</Text>
      <Text style={[textStyles.body, styles.subtitle]}>{t.startup.splashSubtitle}</Text>

      <View style={styles.progress}>
        <ActivityIndicator color={colors.text.inverse} />
        <Text style={styles.progressText}>{t.startup.preparing}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background.inverse },
  title: { color: colors.text.inverse },
  subtitle: { color: colors.text.inverse, marginTop: 8, opacity: 0.85 },
  progress: {
    position: 'absolute',
    bottom: spacing['2xl'],
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressText: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.caption,
    color: colors.text.inverse,
    opacity: 0.85,
  },
});
