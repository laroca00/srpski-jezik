import { useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@context/ThemeContext';
import { AVATAR_GRID, getAvatar, motifRing, type AvatarTone } from '@data/avatars';
import { fontFamily } from '@design/typography';
import type { Colors } from '@design/colors';

interface KilimAvatarProps {
  /** Seçilen avatar; yoksa baş harf (o da yoksa kişi ikonu) nötr zeminde. */
  avatarId: string | null;
  initial?: string;
  size: number;
}

export function toneColor(colors: Colors, tone: AvatarTone): string {
  switch (tone) {
    case 'emerald':
      return colors.brand.primary;
    case 'brass':
      return colors.brand.secondary;
    case 'clay':
      return colors.accent.clay;
    case 'slate':
      return colors.accent.slateBlue;
    case 'wine':
      return colors.accent.wine;
    case 'ink':
      return colors.background.inverse;
  }
}

/**
 * Yuvarlak avatar: kilim madalyonu. Motif ızgarası dairenin ortasında, kenarda
 * zemin payı kalır ki köşe hücreleri kırpılmasın. Yalnızca süs; anlamı çağıran
 * yerin erişilebilirlik etiketi taşır.
 */
export function KilimAvatar({ avatarId, initial, size }: KilimAvatarProps) {
  const colors = useThemeColors();
  const spec = getAvatar(avatarId);

  const paths = useMemo(() => {
    if (!spec) return [];
    const inner = size * 0.64;
    const cell = inner / AVATAR_GRID;
    const offset = (size - inner) / 2;
    const byRing = spec.rings.map(() => '');
    for (let row = 0; row < AVATAR_GRID; row++) {
      for (let col = 0; col < AVATAR_GRID; col++) {
        const ring = motifRing(spec.motif, row, col, spec.rings.length);
        if (ring < 0) continue;
        const x = offset + col * cell;
        const y = offset + row * cell;
        // Hücreler arasında kılcal boşluk kalmasın diye yarım piksel taşırılır.
        byRing[ring] += `M${x} ${y}h${cell + 0.5}v${cell + 0.5}h${-(cell + 0.5)}z`;
      }
    }
    return byRing;
  }, [spec, size]);

  if (!spec) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.background.secondary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {initial ? (
          <Text style={{ fontFamily: fontFamily.display, fontSize: size * 0.46, color: colors.text.primary }}>{initial}</Text>
        ) : (
          <Ionicons name="person" size={size * 0.46} color={colors.text.secondary} />
        )}
      </View>
    );
  }

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={toneColor(colors, spec.ground)} />
        {paths.map((d, ring) => (d ? <Path key={ring} d={d} fill={toneColor(colors, spec.rings[ring])} /> : null))}
      </Svg>
    </View>
  );
}
