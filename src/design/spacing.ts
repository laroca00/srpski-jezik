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
 * Border radius skalası. Bilinçli olarak dar tutuldu — büyük yarıçaplar
 * (20px+) "oyuncu/uygulama mağazası" hissi verir; burada amaç daha keskin,
 * editoryal bir görünüm. Component bazlı varsayılanlar (Button: md, Card: lg,
 * Badge: full, Input: sm) design/components.ts içinde tanımlanır.
 */
export const radius = {
  sm: 4,
  md: 8,
  lg: 10,
  xl: 14,
  full: 9999,
} as const;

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
