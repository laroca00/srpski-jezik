import type { ReactNode } from 'react';
import { View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';

export type CardIconName = keyof typeof MaterialCommunityIcons.glyphMap;

/**
 * Kart başlığının önündeki küçük ikon (25 Kasım, sahibin isteği: haftalık hedefler
 * kartındaki dart düzeni bütün bilgi kartlarına yayılsın). Başlık metni çocuk olarak
 * gelir (Label ya da kendi Text'i), ikon onun önünde aynı satırda durur.
 * Renk verilmezse marka rengi.
 */
export function CardTitle({
  icon,
  color,
  children,
  style,
}: {
  icon: CardIconName;
  color?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.row, style]}>
      <MaterialCommunityIcons name={icon} size={22} color={color ?? colors.brand.primary} importantForAccessibility="no" />
      {children}
    </View>
  );
}

/**
 * Kartın sağ alt köşesindeki büyük, soluk ikon: kartın ne olduğunu bir bakışta
 * söyleyen tek dekor. Metnin arkasında kalır (opaklık 0.1), dokunmayı engellemez.
 * Kartın `overflow: 'hidden'` olması gerekir; köşeden taşan kısım kırpılır.
 */
export function CardMark({
  icon,
  color,
  size = 128,
  style,
}: {
  icon: CardIconName;
  color?: string;
  size?: number;
  /** Kısa kartlarda yer ayarı (ör. aşağı kaydırmak); varsayılan sağ alt. */
  style?: StyleProp<TextStyle>;
}) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <MaterialCommunityIcons
      name={icon}
      size={size}
      color={color ?? colors.brand.primary}
      style={[styles.mark, style]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

function createStyles() {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexShrink: 1 },
    // Alt kenardan biraz taşar: kısa kartlarda (tek satırlık açıklama) ikon tepeye yapışıp üstten kesilmesin.
    mark: { position: 'absolute' as const, right: -spacing.md, bottom: -spacing.md, opacity: 0.1 },
  };
}
