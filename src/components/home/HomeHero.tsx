import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { landmarkFor } from '@components/home/Landmark';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { HERO_HILL, heroShapePath } from '@utils/heroShape';
import type { LessonState, UnitState } from '@/types/lesson';
import type { Colors } from '@design/colors';

interface HomeHeroProps {
  /** Sıradaki ünitenin kilim rengi: düğme, ilerleme ve harf bu renkte, kart zemini onun açık tonu. */
  tone: string;
  /** Sıradaki ders yoksa (hepsi bitti) kart yalnızca kutlama metni gösterir. */
  next?: { unitState: UnitState; lessonState: LessonState };
  onContinue: () => void;
}

/**
 * Ana Sayfa'nın öne çıkan kartı (25 Kasım, sahibin verdiği referans görselden,
 * parlama efektleri olmadan). Düz dikdörtgen değil, organik bir şekil
 * (utils/heroShape: sağ üstte tepe, sağ altta geniş kavis), ünite renginin açık
 * tonunda zemin ve ince çerçeve. Tepede ünitenin harfi, arkasında bir
 * Yugoslavya simge yapısının düz silueti (Landmark). İçinde "Sıradaki ders"
 * etiketi, iri başlık, ünite satırı, ilerleme ve hap biçimli düğme.
 * Ekranın tek dolu renkli öğesi düğme; selam ve tarih kartın üstünde (HomeHeader).
 */
export function HomeHero({ tone, next, onContinue }: HomeHeroProps) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const unitIndex = (next ? next.unitState.unit.order : 1) - 1;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const shape = heroShapePath(size.width, size.height);
  // Siluet kartın sağ üstündeki tepede durur, tabanının önünde ünite harfi; ikisi aynı eksende.
  // Kart şekliyle kırpılır, sağ kenardan taşan parça görünmez.
  const scale = Math.min((size.height * 0.62) / 200, (size.width * 0.52) / 200);
  const landmarkX = size.width - ART / 2 - 100 * scale;
  const landmarkY = spacing.xs;
  // Harfin alt çizgisi yapının tabanında: harf yapının önünde "yerde durur", kubbe ve haç üstünde kalır.
  const glyphTop = landmarkY + 200 * scale - GLYPH_BOX;

  return (
    <View style={styles.card} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <Svg style={StyleSheet.absoluteFill} width={size.width} height={size.height} pointerEvents="none">
        <Defs>
          <ClipPath id="homeHeroShape">
            <Path d={shape} />
          </ClipPath>
        </Defs>
        <Path d={shape} fill={`${tone}1F`} />
        {scale > 0 ? (
          <G clipPath="url(#homeHeroShape)">
            <Path d={landmarkFor(unitIndex).path} fill={`${tone}33`} transform={`translate(${landmarkX} ${landmarkY}) scale(${scale})`} />
          </G>
        ) : null}
        <Path d={shape} fill="none" stroke={`${tone}40`} strokeWidth={1} />
      </Svg>
      <View style={[styles.art, { top: glyphTop }]} pointerEvents="none">
        <Text style={[styles.glyph, { color: tone }]} accessibilityElementsHidden importantForAccessibility="no">
          {identityGlyph(unitIndex)}
        </Text>
      </View>
      {next ? (
        <NextLesson tone={tone} next={next} onContinue={onContinue} styles={styles} t={t} language={language} />
      ) : (
        <View style={styles.body}>
          <Text style={styles.title} accessibilityRole="header">
            {t.home.allDone}
          </Text>
          <Text style={styles.unitText}>{t.home.allDoneBody}</Text>
        </View>
      )}
    </View>
  );
}

type Styles = ReturnType<typeof createStyles>;

function NextLesson({
  tone,
  next,
  onContinue,
  styles,
  t,
  language,
}: {
  tone: string;
  next: NonNullable<HomeHeroProps['next']>;
  onContinue: () => void;
  styles: Styles;
  t: ReturnType<typeof useLocale>['t'];
  language: ReturnType<typeof useLocale>['language'];
}) {
  const colors = useThemeColors();
  const { unitState, lessonState } = next;
  const title = localized(lessonState.lesson, 'title', language);
  const unitTitle = localized(unitState.unit, 'title', language);
  const action = lessonState.level > 0 ? t.home.continueLesson : t.home.startLesson;

  return (
    <View style={styles.body}>
      <View style={styles.pill}>
        <View style={[styles.dot, { backgroundColor: colors.feedback.success }]} />
        <Text style={styles.pillText}>{t.units.nextLesson}</Text>
      </View>

      <Text style={styles.title} numberOfLines={3} accessibilityRole="header">
        {title}
      </Text>

      <View style={styles.unitRow}>
        <Ionicons name="book-outline" size={18} color={colors.text.secondary} />
        <Text style={styles.unitText} numberOfLines={1}>
          {t.home.unitLine(unitState.unit.order, unitTitle)}
        </Text>
      </View>

      <View
        style={styles.progressRow}
        accessible
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, unitState.totalCount)}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { backgroundColor: tone, width: `${Math.round(unitState.ratio * 100)}%` }]} />
        </View>
        <Text style={styles.progressText}>{t.home.heroProgress(unitState.completedCount, unitState.totalCount)}</Text>
      </View>

      <LedgePressable
        onPress={onContinue}
        faceColor={tone}
        ledgeColor={ledgeOf(tone)}
        borderRadius={radius.full}
        depth={4}
        style={styles.button}
        containerStyle={styles.buttonWrap}
        accessibilityRole="button"
        accessibilityLabel={t.units.nextLessonA11y(title)}
      >
        <Ionicons name="play" size={18} color={colors.text.onAccent} />
        <Text style={styles.buttonText}>{action}</Text>
        <Ionicons name="arrow-forward" size={18} color={colors.text.onAccent} />
      </LedgePressable>
    </View>
  );
}

const GLYPH = 104;
/** Harfin satır kutusu: alt kenarı yapının tabanına hizalanır. */
const GLYPH_BOX = GLYPH + 8;
/** Harfin durduğu sağ üst alan (kartın tepesi). */
const ART = 176;

function createStyles(colors: Colors) {
  return {
    card: {
      padding: spacing.lg,
      paddingTop: HERO_HILL + spacing.lg,
      paddingBottom: spacing.xl,
    },
    // Harf sağda, siluetin gövdesinin önünde; dikey yeri render'da (glyphTop).
    art: {
      position: 'absolute' as const,
      right: 0,
      width: ART,
      height: GLYPH_BOX,
      alignItems: 'center' as const,
      justifyContent: 'flex-end' as const,
    },
    glyph: { fontFamily: fontFamily.display, fontSize: GLYPH, lineHeight: GLYPH_BOX },
    body: { gap: spacing.md },
    // Zemin yok (sahibin isteği): yalnızca nokta + yazı.
    pill: { alignSelf: 'flex-start' as const, flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    dot: { width: 8, height: 8, borderRadius: 4 },
    pillText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: colors.text.primary,
      maxWidth: '62%' as const,
    },
    unitRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    unitText: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    progressRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, marginTop: spacing.xs },
    track: {
      flexGrow: 1,
      flexShrink: 1,
      height: 8,
      borderRadius: 4,
      backgroundColor: `${colors.text.primary}1A`,
      overflow: 'hidden' as const,
    },
    fill: { height: 8, borderRadius: 4 },
    progressText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    buttonWrap: { alignSelf: 'flex-start' as const, marginTop: spacing.xs },
    button: {
      minHeight: 52,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    buttonText: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.onAccent },
  };
}
