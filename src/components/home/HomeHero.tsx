import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, ledgeOf } from '@design/identity';
import { darkColors } from '@design/colors';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { mixHex } from '@utils/color';
import { landmarkForUnit } from '@data/landmarks';
import type { LessonState, UnitState } from '@/types/lesson';

interface HomeHeroProps {
  /** Sıradaki ünitenin kilim rengi: kartın zemini bu renge çalar; düğme, ilerleme ve harf bu renkte. */
  tone: string;
  /** Sıradaki ders yoksa (hepsi bitti) kart yalnızca kutlama metni gösterir. */
  next?: { unitState: UnitState; lessonState: LessonState };
  onContinue: () => void;
}

const CARD_RADIUS = 32;
/** Fotoğrafların en/boy oranı (assets/landmarks hepsi dikey, ~0,78). */
const PHOTO_ASPECT = 0.78;
const GLYPH = 112;

/**
 * Kart her iki temada da koyu: referans görsel koyu bir yüzey, fotoğraf gece/gök
 * tonlarında. Bu yüzden metin renkleri temadan değil koyu temanın token'larından
 * gelir (statik `darkColors`, bilinçli istisna).
 */
const ON_CARD = darkColors.text;

/**
 * Ana Sayfa'nın öne çıkan kartı (25 Kasım, sahibin referans görselinden, parlama
 * efektleri olmadan). Koyu dolu yüzey, ünite rengine çalan; sağ yarıda bir
 * Yugoslavya simge yapısının gerçek fotoğrafı (data/landmarks, CC BY-SA), sola ve
 * aşağı doğru kartın rengine erir. Referanstaki "çerçeveyi kıran" taşma denendi:
 * gökyüzü olan gerçek fotoğrafta kartın üstünde kutu gibi bir kenar bırakıyordu. Önünde ünitenin harfi,
 * sağ altta ünite renginde iki dalga çizgisi. İçinde "Sıradaki ders", başlık,
 * ünite, ilerleme ve hap biçimli düğme.
 *
 * Degrade burada bilinçli bir istisna (design.md "degrade yok"): fotoğrafın kartın
 * zeminine erimesi için gerekli; dekor değil, fotoğrafın kenarı.
 */
export function HomeHero({ tone, next, onContinue }: HomeHeroProps) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const unitIndex = (next ? next.unitState.unit.order : 1) - 1;
  const landmark = landmarkForUnit(unitIndex);
  const cardColor = mixHex(darkColors.background.surface, tone, 0.16);
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
    <View style={styles.wrapper} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View style={[styles.cardBackground, { backgroundColor: cardColor, borderColor: `${tone}55` }]} />

      <View style={styles.photo} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {/* Sağ kenara yaslı, kart yüksekliğinde; taşan sol parça kırpılır (yapı fotoğrafın sağ-ortasında). */}
        <Image
          source={landmark.image}
          style={[styles.photoImage, { width: size.height * PHOTO_ASPECT, height: size.height }]}
          resizeMode="cover"
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: `${cardColor}40` }]} />
        <LinearGradient colors={[cardColor, `${cardColor}00`]} start={{ x: 0, y: 0.5 }} end={{ x: 0.3, y: 0.5 }} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={[`${cardColor}00`, cardColor]} start={{ x: 0.5, y: 0.86 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
      </View>

      <View style={styles.waveLayer} pointerEvents="none">
        <Svg width={size.width} height={size.height}>
          <Path d={wavePath(size.width, size.height, 0)} stroke={tone} strokeWidth={2} fill="none" strokeOpacity={0.9} />
          <Path d={wavePath(size.width, size.height, 14)} stroke={tone} strokeWidth={1.5} fill="none" strokeOpacity={0.45} />
        </Svg>
      </View>

      <Text style={[styles.glyph, { color: tone }]} accessibilityElementsHidden importantForAccessibility="no">
        {identityGlyph(unitIndex)}
      </Text>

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

/** Sağ alt köşeden yükselen dalga: kartın alt kenarının ortasından sağ kenarın ortasına. */
function wavePath(width: number, height: number, offset: number): string {
  if (!(width > 0) || !(height > 0)) return '';
  const startX = width * 0.42 + offset;
  const endY = height * 0.5 + offset;
  return `M ${startX} ${height} C ${width * 0.7 + offset} ${height * 0.88} ${width * 0.86} ${height * 0.72} ${width} ${endY}`;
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
  const { unitState, lessonState } = next;
  const title = localized(lessonState.lesson, 'title', language);
  const unitTitle = localized(unitState.unit, 'title', language);
  const action = lessonState.level > 0 ? t.home.continueLesson : t.home.startLesson;

  return (
    <View style={styles.body}>
      <View style={styles.pill}>
        <View style={[styles.dot, { backgroundColor: darkColors.feedback.success }]} />
        <Text style={styles.pillText}>{t.units.nextLesson}</Text>
      </View>

      <Text style={styles.title} numberOfLines={3} accessibilityRole="header">
        {title}
      </Text>

      <View style={styles.unitRow}>
        <Ionicons name="book-outline" size={18} color={ON_CARD.secondary} />
        <Text style={styles.unitText} numberOfLines={1}>
          {t.home.unitLine(unitState.unit.order, unitTitle)}
        </Text>
      </View>

      <View
        style={styles.progressRow}
        accessible
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, unitState.totalCount)}
      >
        <Text style={styles.progressText}>{t.home.heroProgress(unitState.completedCount, unitState.totalCount)}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { backgroundColor: tone, width: `${Math.round(unitState.ratio * 100)}%` }]} />
        </View>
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
        <Ionicons name="play" size={18} color={darkColors.text.onAccent} />
        <Text style={styles.buttonText}>{action}</Text>
        <Ionicons name="arrow-forward" size={18} color={darkColors.text.onAccent} />
      </LedgePressable>
    </View>
  );
}

function createStyles() {
  return {
    wrapper: {},
    cardBackground: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: CARD_RADIUS,
      borderWidth: 1,
    },
    // Fotoğraf sağ yarıda; sağ köşeler kartla aynı yuvarlaklıkta.
    photo: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      width: '60%' as const,
      overflow: 'hidden' as const,
      borderTopRightRadius: CARD_RADIUS,
      borderBottomRightRadius: CARD_RADIUS,
    },
    photoImage: { position: 'absolute' as const, top: 0, right: 0 },
    waveLayer: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: CARD_RADIUS,
      overflow: 'hidden' as const,
    },
    glyph: {
      position: 'absolute' as const,
      top: spacing.sm,
      right: spacing.lg,
      fontFamily: fontFamily.display,
      fontSize: GLYPH,
      lineHeight: GLYPH + 12,
    },
    body: { gap: spacing.md, padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xl },
    pill: { alignSelf: 'flex-start' as const, flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    dot: { width: 8, height: 8, borderRadius: 4 },
    pillText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: ON_CARD.primary },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: ON_CARD.primary,
      maxWidth: '60%' as const,
    },
    unitRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    unitText: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: ON_CARD.secondary },
    // Sayaç çubuğun üstünde, ikisi de kartın sol yarısında: fotoğrafın aydınlık cephesine binmesin.
    progressRow: { gap: spacing.xs, marginTop: spacing.xs, maxWidth: '56%' as const },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: `${ON_CARD.primary}1F`,
      overflow: 'hidden' as const,
    },
    fill: { height: 8, borderRadius: 4 },
    progressText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: ON_CARD.primary, fontVariant: ['tabular-nums' as const] },
    buttonWrap: { alignSelf: 'flex-start' as const, marginTop: spacing.xs },
    button: {
      minHeight: 52,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    buttonText: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: darkColors.text.onAccent },
  };
}
