import { Text, View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { fontFamily, fontSize } from '@design/typography';
import { radius as cornerRadius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';
import { formatPercentage } from '@utils/formatters';
import { computeSlices, fitsLabel, layoutSlices, ringSegments, sliceLabelPoint, type DonutSlice } from '@utils/donut';

type WordState = 'known' | 'learning' | 'new';

const SIZE = 184;
const THICKNESS = 26;
const RING_RADIUS = (SIZE - THICKNESS) / 2;
const CENTER = SIZE / 2;
/** Dilimler arası görünür boşluk (px). Mark spec: dolgular arasında yüzey rengi boşluk. */
const GAP = 4;
/** Dilime sayı yazmak için gereken en kısa yay (px); daha kısasının sayısı yalnızca lejantta. */
const MIN_LABEL_ARC = 34;

/**
 * Kelimelerin durumu halka grafiği (issue #6): bilinen / öğreniliyor / yeni.
 *
 * Ćilim: düz yüzey, gölge ve degrade yok, giriş animasyonu yok. Renkler kimlik
 * tonlarından (marka yeşili = ilerleme, çivit = öğreniliyor) ve "yeni" nötr
 * kenarlık tonu: henüz başlanmamış kısım halkanın izi gibi okunur, üçüncü bir
 * vurgu rengi eklenmez. Anlam renge bağlı değil: lejantta her dilimin adı,
 * sayısı ve yüzdesi yazılı; ekran okuyucu tek cümlelik özeti okur.
 */
export function WordDonut({ known, learning, fresh }: { known: number; learning: number; fresh: number }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  const copy = t.stats;

  const slices = computeSlices<WordState>([
    { key: 'known', value: known },
    { key: 'learning', value: learning },
    { key: 'new', value: fresh },
  ]);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const geometry = { cx: CENTER, cy: CENTER, radius: RING_RADIUS, thickness: THICKNESS, gap: GAP };
  const segments = ringSegments(slices, geometry);
  const laidOut = layoutSlices(slices, geometry);

  const fill: Record<WordState, string> = {
    known: colors.brand.primary,
    learning: colors.accent.slateBlue,
    new: colors.border.strong,
  };
  /** Dilim üstündeki sayı: dolu renkte onAccent, nötr izde birincil metin (metin token'ı, seri rengi değil). */
  const ink: Record<WordState, string> = {
    known: colors.text.onAccent,
    learning: colors.text.onAccent,
    new: colors.text.primary,
  };
  const label: Record<WordState, string> = {
    known: copy.wordSplitKnown,
    learning: copy.wordSplitLearning,
    new: copy.wordSplitNew,
  };
  const percentText = (slice: DonutSlice<WordState>) => formatPercentage(t, slice.percent);
  const summary = copy.wordSplitA11y(
    total,
    slices.map((slice) => copy.wordSplitPart(label[slice.key], slice.value, percentText(slice))).join(', '),
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        {copy.wordSplitTitle}
      </Text>
      <View style={styles.chartRow} accessible accessibilityRole="image" accessibilityLabel={summary}>
        <View style={styles.chart} importantForAccessibility="no-hide-descendants">
          <Svg width={SIZE} height={SIZE}>
            {segments.length === 0 && (
              <Circle cx={CENTER} cy={CENTER} r={RING_RADIUS} stroke={colors.border.default} strokeWidth={THICKNESS} fill="none" />
            )}
            {segments.map((segment) => {
              if (segment.kind === 'full') {
                return <Circle key={segment.key} cx={CENTER} cy={CENTER} r={RING_RADIUS} stroke={fill[segment.key]} strokeWidth={THICKNESS} fill="none" />;
              }
              if (segment.kind === 'dot') {
                return <Circle key={segment.key} cx={segment.x} cy={segment.y} r={THICKNESS / 2} fill={fill[segment.key]} />;
              }
              return (
                <Path key={segment.key} d={segment.path} stroke={fill[segment.key]} strokeWidth={THICKNESS} strokeLinecap="round" fill="none" />
              );
            })}
            {laidOut
              .filter((slice) => fitsLabel(slice, RING_RADIUS, MIN_LABEL_ARC))
              .map((slice) => {
                const point = sliceLabelPoint(slice, CENTER, CENTER, RING_RADIUS);
                return (
                  <SvgText
                    key={slice.key}
                    x={point.x}
                    y={point.y + 4}
                    textAnchor="middle"
                    fontFamily={fontFamily.semiBold}
                    fontSize={fontSize.micro}
                    fill={ink[slice.key]}
                  >
                    {String(slice.value)}
                  </SvgText>
                );
              })}
          </Svg>
          <View style={styles.center} pointerEvents="none">
            <Text style={styles.centerValue}>{total}</Text>
            <Text style={styles.centerLabel}>{copy.wordSplitUnit}</Text>
          </View>
        </View>

        <View style={styles.legend} importantForAccessibility="no-hide-descendants">
          {slices.map((slice) => (
            <View key={slice.key} style={styles.legendRow}>
              <View style={[styles.swatch, { backgroundColor: fill[slice.key] }]} />
              <View style={styles.legendText}>
                <Text style={styles.legendLabel}>{label[slice.key]}</Text>
                <Text style={styles.legendValue}>
                  {slice.value} · {percentText(slice)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      backgroundColor: colors.background.secondary,
      borderRadius: cornerRadius.lg,
      padding: spacing.md,
      gap: spacing.sm,
    },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    chartRow: { flexDirection: 'row' as const, alignItems: 'center' as const, flexWrap: 'wrap' as const, gap: spacing.md },
    chart: { width: SIZE, height: SIZE },
    center: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    centerValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.text.primary },
    centerLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    legend: { flexGrow: 1, flexShrink: 1, minWidth: 120, gap: spacing.sm },
    legendRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    swatch: { width: 12, height: 12, borderRadius: 3 },
    legendText: { flexShrink: 1 },
    legendLabel: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    legendValue: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
