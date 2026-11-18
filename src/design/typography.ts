import type { TextStyle } from 'react-native';
import type { Colors } from './colors';

/**
 * Tek aile: Sofia Sans (Balkanlarda, Kiril için çizilmiş; š č ć ž đ ve
 * ћ ђ љ њ џ glifleri tam). Başlıklar aynı ailenin DAR kesimiyle (Condensed)
 * afiş gibi dizilir: uzun Türkçe başlıklar telefon genişliğine sığar, büyük
 * Kiril harfler grafik öğe olarak kullanılabilir. App.tsx'te useFonts ile yüklenir.
 *
 * `serifBold` anahtarı eski adıyla duruyor (onlarca dosya kullanıyor); artık
 * serif değil, dar ekstra kalın kesimdir. Yeni kodda `display` kullan.
 */
export const fontFamily = {
  regular: 'SofiaSans_400Regular',
  medium: 'SofiaSans_500Medium',
  semiBold: 'SofiaSans_600SemiBold',
  bold: 'SofiaSans_700Bold',
  display: 'SofiaSansCondensed_800ExtraBold',
  displayMedium: 'SofiaSansCondensed_600SemiBold',
  serifBold: 'SofiaSansCondensed_800ExtraBold',
} as const;

export const fontSize = {
  display: 42,
  heading1: 30,
  heading2: 19,
  body: 17,
  caption: 15,
  micro: 13,
  serifAccent: 34,
} as const;

export const lineHeight = {
  display: 44,
  heading1: 34,
  heading2: 25,
  body: 25,
  caption: 21,
  micro: 17,
  serifAccent: 38,
} as const;

/** Dar kesim zaten sıkı; negatif tracking yalnızca en büyük boyda. */
export const letterSpacing = {
  display: -0.4,
  heading1: -0.2,
  heading2: 0,
  body: 0,
  caption: 0,
  micro: 0.1,
  serifAccent: -0.2,
} as const;

export type TextStyleName = 'display' | 'heading1' | 'heading2' | 'body' | 'caption' | 'micro' | 'serifAccent';

/**
 * Hazır metin stilleri — `colors` argümanı aldığı için aktif temaya göre
 * üretilir (bkz. context/ThemeContext.tsx -> useTextStyles). `color` her
 * zaman override edilebilir:
 *   <Text style={[textStyles.body, { color: colors.feedback.error }]} />
 *
 * `display`/`heading1` dar ekstra kalın kesimle (afiş başlığı), `heading2` ve
 * altı normal genişlikte dizilir.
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
