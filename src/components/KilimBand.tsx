import { useMemo, useState } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useThemeColors } from '@context/ThemeContext';

/** Bir motifin kenarı kaç "ilmek" (hücre): tek sayı olmalı, ortası tek hücre. */
const CELLS = 7;
const CENTER = (CELLS - 1) / 2;

interface KilimBandProps {
  /** Bant yüksekliği (px). Motif kare olduğu için genişliği de budur. */
  height?: number;
  /**
   * Dıştan içe halka renkleri (en fazla 4: dış halka → göbek). Verilmezse
   * marka yeşili + aşı sarısı + kilim kırmızısı.
   */
  tones?: readonly string[];
  /** Motifler arasındaki boş üçgenlerin rengi; verilmezse şeffaf. */
  ground?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Uygulamanın imza öğesi: Pirot kilimlerindeki basamaklı baklava (stepped
 * rhombus) motifi. Dokuma gibi hücre hücre çizilir; eğri yok, degrade yok.
 *
 * Kullanım ölçülü olmalı: ekran başına EN FAZLA bir bant (öne çıkan kartın
 * kenarı, kutlama, boş durum). Her kartın üstüne konursa imza olmaktan çıkar.
 * Yalnızca süs: erişilebilirlik ağacından gizlenir.
 */
export function KilimBand({ height = 28, tones, ground, style }: KilimBandProps) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);

  const palette = tones ?? [colors.brand.primary, colors.brand.secondary, colors.accent.clay, colors.brand.primary];
  const cell = height / CELLS;
  const count = width > 0 ? Math.ceil(width / height) : 0;

  const paths = useMemo(() => {
    const byRing: string[] = ['', '', '', ''];
    let groundPath = '';
    for (let tile = 0; tile < count; tile++) {
      for (let row = 0; row < CELLS; row++) {
        for (let col = 0; col < CELLS; col++) {
          const distance = Math.abs(col - CENTER) + Math.abs(row - CENTER);
          const x = tile * height + col * cell;
          const y = row * cell;
          // Hücreler arasında kılcal boşluk kalmasın diye yarım piksel taşırılır.
          const rect = `M${x} ${y}h${cell + 0.5}v${cell + 0.5}h${-(cell + 0.5)}z`;
          if (distance > CENTER) {
            groundPath += rect;
          } else {
            byRing[CENTER - distance] += rect;
          }
        }
      }
    }
    return { byRing, groundPath };
  }, [count, height, cell]);

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      style={[{ height, overflow: 'hidden' }, style]}
      onLayout={onLayout}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {count > 0 && (
        <Svg width={count * height} height={height}>
          {ground ? <Path d={paths.groundPath} fill={ground} /> : null}
          {paths.byRing.map((d, ring) => (
            <Path key={ring} d={d} fill={palette[ring % palette.length]} />
          ))}
        </Svg>
      )}
    </View>
  );
}
