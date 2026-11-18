import { StyleSheet, Text, type TextProps } from 'react-native';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { useThemeColors } from '@context/ThemeContext';

/**
 * Bölüm başlığı, kart etiketi, üst başlık gibi küçük etiketler. Ćilim'de bunlar
 * BÜYÜK HARFLİ ve harf aralıklı yazılmaz (şablon kokusu): normal yazım,
 * `caption` + `semiBold`. Gelen stil renk/boyut/kenar boşluğu değiştirebilir
 * ama harf aralığı her zaman sıfırlanır; eski "eyebrow" stilleri 1-2px tracking
 * taşıyordu ve normal yazımda dağınık duruyordu.
 */
export function Label({ style, ...rest }: TextProps) {
  const colors = useThemeColors();
  return <Text {...rest} style={[styles.base, { color: colors.text.secondary }, style, styles.tracking]} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.caption,
    lineHeight: lineHeight.caption,
  },
  tracking: { letterSpacing: 0 },
});
