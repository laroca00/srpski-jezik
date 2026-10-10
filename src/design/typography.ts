import type { TextStyle } from 'react-native';
import type { Colors } from './colors';

/**
 * Font aileleri @expo-google-fonts/inter ve @expo-google-fonts/playfair-display
 * paket isimlendirme konvansiyonunu takip eder. Kullanmadan önce App kökünde
 * useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
 * PlayfairDisplay_700Bold }) ile yüklenmelidir.
 */
export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  serifBold: 'PlayfairDisplay_700Bold',
} as const;

export const fontSize = {
  display: 34,
  heading1: 25,
  heading2: 18,
  body: 16,
  caption: 14,
  micro: 12,
  serifAccent: 30,
} as const;

export const lineHeight = {
  display: 38, // yoğun, "editoryal başlık" satır yüksekliği — havadar 1.25 oranı yerine ~1.1
  heading1: 30,
  heading2: 25,
  body: 25, // gövde metni biraz daha ferah (1.55 oranı) — okunabilirlik için
  caption: 20,
  micro: 16,
  serifAccent: 34,
} as const;

/**
 * Mikro-tipografi: büyük başlıklarda sıkı (negatif) tracking "keskin" bir
 * hiyerarşi verir; küçük etiketlerde hafif açık tracking okunabilirliği korur.
 */
export const letterSpacing = {
  display: -0.8,
  heading1: -0.4,
  heading2: -0.1,
  body: 0,
  caption: 0.1,
  micro: 0.4,
  serifAccent: -0.2,
} as const;

export type TextStyleName = 'display' | 'heading1' | 'heading2' | 'body' | 'caption' | 'micro' | 'serifAccent';

/**
 * Hazır metin stilleri — `colors` argümanı aldığı için aktif temaya göre
 * üretilir (bkz. context/ThemeContext.tsx -> useTextStyles). `color` her
 * zaman override edilebilir:
 *   <Text style={[textStyles.body, { color: colors.feedback.error }]} />
 *
 * `display`/`heading1` her ekranın "gazete manşeti" anı — bilinçli olarak serif
 * (Playfair) kullanır. `heading2` ve altı (liste öğesi başlıkları, UI chrome)
 * her zaman Inter sans kalır. Bu ayrım tek başına, uygulamayı tek-fontlu
 * jenerik bir "SaaS grotesk" görünümünden ayırıyor.
 */
export function createTextStyles(colors: Colors): Record<TextStyleName, TextStyle> {
  return {
    display: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      letterSpacing: letterSpacing.display,
      color: colors.text.primary,
    },
    heading1: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      letterSpacing: letterSpacing.heading1,
      color: colors.text.primary,
    },
    heading2: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      lineHeight: lineHeight.heading2,
      letterSpacing: letterSpacing.heading2,
      color: colors.text.primary,
    },
    body: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      letterSpacing: letterSpacing.body,
      color: colors.text.primary,
    },
    caption: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      letterSpacing: letterSpacing.caption,
      color: colors.text.secondary,
    },
    micro: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      lineHeight: lineHeight.micro,
      letterSpacing: letterSpacing.micro,
      color: colors.text.secondary,
    },
    serifAccent: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.serifAccent,
      lineHeight: lineHeight.serifAccent,
      letterSpacing: letterSpacing.serifAccent,
      color: colors.text.primary,
    },
  };
}
