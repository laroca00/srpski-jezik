import { Platform, type ViewStyle } from 'react-native';
import type { Colors } from './colors';
import { radius, spacing, minTouchSize, ledgeDepth } from './spacing';

/**
 * Bu dosya component *implementasyonu* değil, stil bazlarıdır. Gerçek
 * Button/Card/Badge/Input/LoadingSpinner bileşenleri bu stilleri ve
 * animations.ts preset'lerini tüketen ayrı .tsx dosyalarında yazılır.
 *
 * Renkten bağımsız (yalnızca layout) sabitler burada düz `export const`
 * olarak kalır. Renge bağlı olanlar `createDesignTokens(colors)` içinde
 * ÜRETİLİR — statik değildir, çünkü dark mode'da aynı bileşenin farklı
 * renklere ihtiyacı var. Tüketen taraf bunu `useDesignTokens()` hook'uyla
 * alır (bkz. context/ThemeContext.tsx), asla doğrudan import etmez.
 */

// ---------------------------------------------------------------------------
// Button — layout sabit, renk değil
// ---------------------------------------------------------------------------

export type ButtonVariant = 'filled' | 'outlined' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const buttonBase: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radius.md,
  minHeight: minTouchSize,
  paddingHorizontal: spacing.lg,
};

export const buttonSizes: Record<ButtonSize, ViewStyle> = {
  sm: { minHeight: 38, paddingHorizontal: spacing.md },
  md: { minHeight: 48, paddingHorizontal: spacing.lg },
  lg: { minHeight: 54, paddingHorizontal: spacing.xl },
};

export const buttonDisabled: ViewStyle = {
  opacity: 0.4,
};

/** Pressable'ın android_ripple prop'una doğrudan geçirilir. */
export const buttonRipple = {
  color: 'rgba(255, 255, 255, 0.24)',
  borderless: false,
} as const;

// ---------------------------------------------------------------------------
// Badge — layout sabit
// ---------------------------------------------------------------------------

export const badgeBase: ViewStyle = {
  alignSelf: 'flex-start',
  flexDirection: 'row',
  alignItems: 'center',
  borderRadius: radius.sm,
  paddingVertical: spacing.xs,
  paddingHorizontal: spacing.sm + 2,
};

// ---------------------------------------------------------------------------
// Glassmorphism
// ---------------------------------------------------------------------------

export const glassBlurIntensity = 40;

// ---------------------------------------------------------------------------
// LoadingSpinner — layout sabit
// ---------------------------------------------------------------------------

export const spinnerLayout = {
  size: 32,
  strokeWidth: 3,
  rotationDurationMs: 1000, // animations.ts -> duration.rotation ile eşleşir
};

// ---------------------------------------------------------------------------
// Renge bağlı token'lar — aktif temaya göre üretilir
// ---------------------------------------------------------------------------

function createShadow(colors: Colors, offsetY: number, opacity: number, blurRadius: number, elevation: number): ViewStyle {
  return Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.text.primary,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: blurRadius,
    },
    android: { elevation },
    default: {},
  }) as ViewStyle;
}

export function createDesignTokens(colors: Colors) {
  // Bilinçli olarak çok hafif — "yumuşak, yüzen pastel kart" hissi yerine ince,
  // neredeyse fark edilmeyen bir kalkış; yüzey ayrımı çoğunlukla hairline
  // kenarlıkla (border.subtle) yapılır, shadow sadece destekleyici.
  const shadows = {
    soft: createShadow(colors, 1, 0.03, 4, 1),
    medium: createShadow(colors, 2, 0.05, 10, 2),
    strong: createShadow(colors, 6, 0.08, 20, 6),
  } as const;

  /**
   * Gerçek blur (backdrop-filter karşılığı) için `expo-blur`'un <BlurView
   * intensity={glassBlurIntensity} tint="light" /> bileşeni Card'ın arkasına
   * konur; bu stil blur'un üzerine gelen yarı saydam katman + kenarlıktır.
   */
  const glass: ViewStyle = {
    backgroundColor: colors.overlay.glass,
    borderWidth: 1,
    borderColor: colors.border.glass,
  };

  const buttonVariants: Record<ButtonVariant, ViewStyle> = {
    filled: { backgroundColor: colors.brand.primary },
    outlined: {
      backgroundColor: colors.background.surface,
      borderWidth: 1.5,
      borderColor: colors.border.strong,
    },
    ghost: { backgroundColor: 'transparent' },
  };

  /** Button'un eşikli yüzeyi (bkz. LedgePressable): yüz, eşik, kenarlık, derinlik. */
  const buttonFace: Record<ButtonVariant, { face: string; ledge: string; border?: string; depth: number }> = {
    filled: { face: colors.brand.primary, ledge: colors.brand.primaryLedge, depth: ledgeDepth },
    outlined: { face: colors.background.surface, ledge: colors.border.ledge, border: colors.border.strong, depth: ledgeDepth },
    ghost: { face: 'transparent', ledge: 'transparent', depth: 0 },
  };

  const buttonTextColor: Record<ButtonVariant, string> = {
    filled: colors.text.onAccent,
    outlined: colors.text.primary,
    ghost: colors.brand.primary,
  };

  // Bilgi kartı DÜZ durur: gölge yok, eşik yok. Eşik yalnızca basılabilen
  // yüzeylerde (LedgePressable) kullanılır.
  const cardBase: ViewStyle = {
    borderRadius: radius.lg,
    padding: spacing.lg,
    backgroundColor: colors.background.surface,
    borderWidth: 1,
    borderColor: colors.border.default,
  };

  const cardGlass: ViewStyle = {
    ...cardBase,
    ...glass,
    shadowOpacity: 0.04, // glass yüzeyde shadow daha hafif hissettirilir
  };

  const badgeTextColor = colors.text.onAccent;

  const inputBase: ViewStyle = {
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    backgroundColor: colors.background.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    minHeight: 48,
  };

  const inputFocused: ViewStyle = {
    borderColor: colors.border.focus,
  };

  const inputError: ViewStyle = {
    borderColor: colors.feedback.error,
  };

  const inputPlaceholderColor = colors.text.placeholder;

  /** react-native-svg ile <Circle> üzerinde bir yayı sürekli döndürüyoruz — düz marka rengi, dekoratif gradient yok. */
  const spinnerConfig = { ...spinnerLayout, color: colors.brand.primary };

  return {
    shadows,
    glass,
    buttonVariants,
    buttonFace,
    buttonTextColor,
    cardBase,
    cardGlass,
    badgeTextColor,
    inputBase,
    inputFocused,
    inputError,
    inputPlaceholderColor,
    spinnerConfig,
  };
}

export type DesignTokens = ReturnType<typeof createDesignTokens>;
