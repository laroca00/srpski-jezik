/**
 * 4px tabanlı spacing skalası. Sabit piksel değeri yerine her zaman bu token'lar
 * kullanılır — yeni bir ara değer gerekiyorsa önce bu skalanın genişletilip
 * genişletilmemesi gerektiği tartışılır.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export type SpacingToken = keyof typeof spacing;

/**
 * Köşe yarıçapları. Kilim geometrik bir dil: köşeler yumuşak ama "hap" değil.
 * Basılabilen yüzeyler (buton, şık) md, kartlar lg, öne çıkan kart xl.
 */
export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;

/** Basılabilen yüzeylerin alt eşiği (ledge): basınca yüz bu kadar aşağı iner. */
export const ledgeDepth = 4;

export type RadiusToken = keyof typeof radius;

/**
 * Dokunma alanı minimumu (44x44) altında kalan interaktif elemanlar için hitSlop.
 */
export const hitSlop = {
  top: 8,
  bottom: 8,
  left: 8,
  right: 8,
} as const;

export const minTouchSize = 44;
