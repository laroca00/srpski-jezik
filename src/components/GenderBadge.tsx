import { Text, View } from 'react-native';
import { fontFamily } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';
import type { Gender } from '@/types/grammar';

/**
 * Cinsiyet renkleri tek yerde: rozet, öğretim ekranı ve quiz aynı rengi
 * kullansın diye. Renkler `accent` ailesinden seçildi — marka yeşili (brand)
 * "doğru/ilerleme" anlamını taşıdığı için cinsiyet ayrımına karıştırılmadı.
 */
export function genderColor(colors: Colors, gender: Gender): string {
  switch (gender) {
    case 'm':
      return colors.accent.slateBlue;
    case 'f':
      return colors.accent.wine;
    case 'n':
      return colors.accent.clay;
  }
}

interface GenderBadgeProps {
  gender: Gender;
  /** Çoğul-only isimlerde etikete "çoğul" eklenir. */
  pluralOnly?: boolean;
  size?: 'sm' | 'md';
}

export function GenderBadge({ gender, pluralOnly = false, size = 'sm' }: GenderBadgeProps) {
  const colors = useThemeColors();
  const color = genderColor(colors, gender);
  const isMedium = size === 'md';
  const t = useT();
  const label = t.grammar.genderLabel[gender];

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: isMedium ? spacing.md : spacing.sm,
        paddingVertical: isMedium ? spacing.xs : 2,
        borderRadius: radius.full,
        backgroundColor: color,
      }}
      accessibilityLabel={`${label}${pluralOnly ? t.genderBadge.pluralA11y : ''}`}
    >
      <Text
        style={{
          fontFamily: fontFamily.semiBold,
          fontSize: isMedium ? 13 : 11,
          color: colors.text.onAccent,
        }}
      >
        {label}
      </Text>
      {pluralOnly && (
        <Text style={{ fontFamily: fontFamily.regular, fontSize: isMedium ? 12 : 10, color: colors.text.onAccent, opacity: 0.85 }}>
          {t.genderBadge.plural}
        </Text>
      )}
    </View>
  );
}
