import { Pressable, Text, View } from 'react-native';
import { UpperText } from '@components/common/UpperText';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { usePremium } from '@context/PremiumContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

/**
 * Ücretsiz plandaki reklam alanı — yalnızca oturum SONUNDA (sonuç ekranları),
 * asla alıştırmanın ortasında. Şimdilik "ev reklamı": ağ reklamı
 * (`react-native-google-mobile-ads`) native modül ister ve Expo Go'yu kapatır.
 * Reklam SDK'sı bağlanınca bu bileşenin içi banner'a döner; Pro'da hiç çizilmez.
 */
export function AdSlot() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { isPremium, isLoading, monetizationEnabled, openPaywall } = usePremium();
  const t = useT();
  const copy = t.premium.ad;

  if (!monetizationEnabled || isPremium || isLoading) return null;

  return (
    <Pressable style={styles.card} onPress={() => openPaywall('ads')} accessibilityRole="button" accessibilityLabel={`${copy.label}: ${copy.title}`}>
      <UpperText style={styles.label}>{copy.label}</UpperText>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Ionicons name="diamond" size={18} color={colors.text.onAccent} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.body}>{copy.body}</Text>
        </View>
      </View>
      <Text style={styles.cta}>{copy.cta}</Text>
    </Pressable>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border.default,
      padding: spacing.md,
      gap: spacing.sm,
    },
    label: {
      alignSelf: 'flex-start' as const,
      fontFamily: fontFamily.semiBold,
      fontSize: 10,
      letterSpacing: 0.8,
      color: colors.text.placeholder,
    },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    icon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.brand.secondary,
    },
    text: { flexShrink: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    body: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    cta: { alignSelf: 'flex-end' as const, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
