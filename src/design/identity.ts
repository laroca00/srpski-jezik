import type { Colors } from './colors';
import { CATEGORIES } from '@data/categoriesData';

const CATEGORY_ORDER: readonly string[] = CATEGORIES.map((category) => category.id);

/**
 * Ünite ve kategori kimliği: kilim ailesinin dört dolu rengi sırayla döner.
 *
 * Veride (lessonData, categoriesData) duran `color` hex'leri artık okunmuyor:
 * temayla dönmüyorlardı (koyu temada koyu blok koyu zeminde kayboluyordu) ve
 * Ćilim paletinin dışındaydılar. Aşı sarısı (`brand.secondary`) bilerek yok:
 * seri ve ödüle ayrıldı, beyaz metinle kontrastı da 4.5:1'in altında kalıyor.
 * Dört rengin hepsi `text.onAccent` ile iki temada da okunur.
 */
export function identityTone(colors: Colors, index: number): string {
  const tones = [colors.brand.primary, colors.accent.clay, colors.accent.slateBlue, colors.accent.wine];
  const safe = Number.isFinite(index) && index >= 0 ? Math.floor(index) : 0;
  return tones[safe % tones.length];
}

/**
 * Dolu renkli eşikli yüzeyin eşiği: yüzün siyaha doğru karıştırılmış tonu.
 * Gri eşik renkli bloğun altında yapıştırılmış gibi duruyordu; dokumada da
 * gölge aynı ipliğin koyusudur. `#RRGGBB` dışındaki girdiler olduğu gibi döner.
 */
export function ledgeOf(hex: string, amount = 0.28): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return hex;
  const value = parseInt(match[1], 16);
  const channel = (shift: number) => Math.round(((value >> shift) & 0xff) * (1 - amount));
  const out = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return `#${out.toString(16).padStart(6, '0')}`;
}

/** `#RRGGBB` rengin saydam hâli (0-1). Başka biçimler olduğu gibi döner. */
export function tint(hex: string, opacity: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return hex;
  const alpha = Math.round(Math.min(1, Math.max(0, opacity)) * 255);
  return `#${match[1]}${alpha.toString(16).padStart(2, '0')}`;
}

/**
 * Öne çıkan kartta köşeden taşan dev harf. Latin'de karşılığı tek harf olmayan
 * ya da Türkçede olmayan Kiril harfler seçildi: grafik olarak tanınırlar ve
 * "bu alfabe başka" duygusunu taşırlar.
 */
const GLYPHS = ['Ћ', 'Ж', 'Љ', 'Ш', 'Џ', 'Њ', 'Ђ', 'Ч', 'Ц', 'Ф', 'Д'] as const;

export function identityGlyph(index: number): string {
  const safe = Number.isFinite(index) && index >= 0 ? Math.floor(index) : 0;
  return GLYPHS[safe % GLYPHS.length];
}

/**
 * Kategorinin kimlik rengi: kategori listesindeki sırasından. Bilinmeyen
 * kimlik (pratik, hata quizi gibi sahte kategoriler) marka yeşilini alır.
 */
export function categoryTone(colors: Colors, categoryId: string): string {
  const index = CATEGORY_ORDER.indexOf(categoryId);
  return index < 0 ? colors.brand.primary : identityTone(colors, index);
}
