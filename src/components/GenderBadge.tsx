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

  // Küçük boy listelerde yüzlerce kez tekrar eder: dolu hap yerine renkli
  // nokta + ikincil metin. Dolu renk yalnızca cinsiyetin öğretildiği yerde (md).
  if (!isMedium) {
    return (
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
        accessibilityLabel={`${label}${pluralOnly ? t.genderBadge.pluralA11y : ''}`}
      >
        <View style={{ width: 8, height: 8, borderRadius: radius.full, backgroundColor: color }} />
        <Text style={{ fontFamily: fontFamily.semiBold, fontSize: 13, color: colors.text.secondary }}>
          {label}
          {pluralOnly ? ` ${t.genderBadge.plural}` : ''}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        backgroundColor: color,
      }}
      accessibilityLabel={`${label}${pluralOnly ? t.genderBadge.pluralA11y : ''}`}
    >
      <Text style={{ fontFamily: fontFamily.semiBold, fontSize: 13, color: colors.text.onAccent }}>{label}</Text>
      {pluralOnly && (
        <Text style={{ fontFamily: fontFamily.regular, fontSize: 12, color: colors.text.onAccent, opacity: 0.85 }}>
          {t.genderBadge.plural}
        </Text>
      )}
    </View>
  );
}
