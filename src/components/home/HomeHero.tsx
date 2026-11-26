import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, ledgeOf } from '@design/identity';
import { darkColors, type Colors } from '@design/colors';
import { useTheme, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import { easedFade } from '@utils/color';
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
 * Kartın renkleri. Koyu temada koyu yüzeyin ünite tonlu hali (referans görsel),
 * vurgular ünite renginde. Açık temada kart ünite renginin kendisi, yazı ve
 * vurgular onun üstünde `text.onAccent` (beyaz), düğme beyaz yüzlü. Açık temada
 * önce de koyu kart (sert durdu), sonra beyaz tonlu kart denendi (sol yarı bomboş
 * beyaz kaldı); ikisi de sahibin geri bildirimiyle bırakıldı.
 * `card` opak olmalı: fotoğrafın üstündeki geçiş katmanı bu renge birebir erir.
 */
interface HeroLook {
  card: string;
  border: string;
  text: string;
  muted: string;
  /** Harf, dalga, ilerleme dolgusu, "sıradaki" noktası. */
  accent: string;
  track: string;
  buttonFace: string;
  buttonText: string;
  /** Fotoğrafın üstündeki renk katmanları: ton ve kart rengi, alfa hex. */
  photoTone: string;
  photoWash: string;
  /** Sol geçişin bittiği yer (fotoğraf alanının genişliğine oranla). */
  fadeEnd: number;
}

function heroLook(isDark: boolean, tone: string, colors: Colors): HeroLook {
  if (isDark) {
    return {
      // Nötr grafit kart (27 Kasım): ünite tonuna çalan yüzey yeşilimsi/renkli okunuyordu; ton vurgularda.
      card: darkColors.background.surface,
      border: colors.border.default,
      text: colors.text.primary,
      muted: colors.text.secondary,
      accent: tone,
      track: `${colors.text.primary}1F`,
      buttonFace: tone,
      buttonText: colors.text.onAccent,
      // Gece fotoğrafının göğü kart renginden koyu: geçiş kartın renginden daha karanlık
      // bir banda iniyor, gölge gibi okunuyordu. Yıkama fotoğrafı kart rengine yaklaştırır,
      // daha uzun geçiş kalan farkı yayar.
      photoTone: '00',
      photoWash: '66',
      fadeEnd: 0.8,
    };
  }
  const onTone = colors.text.onAccent;
  return {
    card: tone,
    border: tone,
    text: onTone,
    muted: `${onTone}D9`,
    accent: onTone,
    track: `${onTone}40`,
    buttonFace: onTone,
    buttonText: tone,
    // Mavi gökyüzü ünite renginin altında mora çalıyordu (kırmızıdan mora degrade gibi okundu, 27 Kasım):
    // ünite tonu fotoğrafı biraz daha boyar, geçiş biraz daha uzun.
    photoTone: '26',
    photoWash: '66',
    fadeEnd: 0.7,
  };
}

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
 * zeminine erimesi için gerekli; dekor değil, fotoğrafın kenarı. Geçişler kosinüs
 * eğrili çok duraklı (utils/color.easedFade): iki duraklı doğrusal geçişte kenar
 * görünüyordu. Fotoğrafın üstünde ünite renginde hafif bir ton, iki renk dünyasını bağlar.
 */
export function HomeHero({ tone, next, onContinue }: HomeHeroProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { scheme } = useTheme();
  const { t, language } = useLocale();
  const unitIndex = (next ? next.unitState.unit.order : 1) - 1;
  const landmark = landmarkForUnit(unitIndex);
  const isDark = scheme === 'dark';
  const look = heroLook(isDark, tone, colors);
  const cardColor = look.card;
  const sideFade = easedFade(cardColor, 14);
  const bottomFade = easedFade(cardColor, 8);
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
    <View style={styles.wrapper} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View style={[styles.cardBackground, { backgroundColor: cardColor, borderColor: look.border }]} />

      <View style={styles.photo} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {/* Sağ kenara yaslı, kart yüksekliğinde; taşan sol parça kırpılır (yapı fotoğrafın sağ-ortasında). */}
        <Image
          source={landmark.image}
          style={[styles.photoImage, { width: size.height * PHOTO_ASPECT, height: size.height }]}
          resizeMode="cover"
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: `${tone}${look.photoTone}` }]} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: `${cardColor}${look.photoWash}` }]} />
        <LinearGradient
          colors={sideFade.colors as [string, string, ...string[]]}
          locations={sideFade.locations as [number, number, ...number[]]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: look.fadeEnd, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={bottomFade.colors as [string, string, ...string[]]}
          locations={bottomFade.locations as [number, number, ...number[]]}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0.7 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={styles.waveLayer} pointerEvents="none">
        <Svg width={size.width} height={size.height}>
          <Path d={wavePath(size.width, size.height, 0)} stroke={look.accent} strokeWidth={2} fill="none" strokeOpacity={0.9} />
          <Path d={wavePath(size.width, size.height, 14)} stroke={look.accent} strokeWidth={1.5} fill="none" strokeOpacity={0.45} />
        </Svg>
      </View>

      <Text style={[styles.glyph, { color: look.accent }]} accessibilityElementsHidden importantForAccessibility="no">
        {identityGlyph(unitIndex)}
      </Text>

      {next ? (
        <NextLesson look={look} next={next} onContinue={onContinue} styles={styles} t={t} language={language} />
      ) : (
        <View style={styles.body}>
          <Text style={[styles.title, { color: look.text }]} accessibilityRole="header">
            {t.home.allDone}
          </Text>
          <Text style={[styles.unitText, { color: look.muted }]}>{t.home.allDoneBody}</Text>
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
  look,
  next,
  onContinue,
  styles,
  t,
  language,
}: {
  look: HeroLook;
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
        <View style={[styles.dot, { backgroundColor: look.accent }]} />
        <Text style={[styles.pillText, { color: look.text }]}>{t.units.nextLesson}</Text>
      </View>

      <Text style={[styles.title, { color: look.text }]} numberOfLines={3} accessibilityRole="header">
        {title}
      </Text>

      <View style={styles.unitRow}>
        <Ionicons name="book-outline" size={18} color={look.muted} />
        <Text style={[styles.unitText, { color: look.muted }]} numberOfLines={1}>
          {t.home.unitLine(unitState.unit.order, unitTitle)}
        </Text>
      </View>

      <View
        style={styles.progressRow}
        accessible
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, unitState.totalCount)}
      >
        <Text style={[styles.progressText, { color: look.text }]}>{t.home.heroProgress(unitState.completedCount, unitState.totalCount)}</Text>
        <View style={[styles.track, { backgroundColor: look.track }]}>
          <View style={[styles.fill, { backgroundColor: look.accent, width: `${Math.round(unitState.ratio * 100)}%` }]} />
        </View>
      </View>

      <LedgePressable
        onPress={onContinue}
        faceColor={look.buttonFace}
        ledgeColor={ledgeOf(look.buttonFace)}
        borderRadius={radius.full}
        depth={4}
        style={styles.button}
        containerStyle={styles.buttonWrap}
        accessibilityRole="button"
        accessibilityLabel={t.units.nextLessonA11y(title)}
      >
        <Ionicons name="play" size={18} color={look.buttonText} />
        <Text style={[styles.buttonText, { color: look.buttonText }]}>{action}</Text>
      </LedgePressable>
    </View>
  );
}

function createStyles(colors: Colors) {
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
    // Çerçevenin 1 px içinde: fotoğraf kartın kenar çizgisini örtmesin.
    photo: {
      position: 'absolute' as const,
      top: 1,
      right: 1,
      bottom: 1,
      width: '66%' as const,
      overflow: 'hidden' as const,
      borderTopRightRadius: CARD_RADIUS - 1,
      borderBottomRightRadius: CARD_RADIUS - 1,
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
    pillText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: colors.text.primary,
      maxWidth: '60%' as const,
    },
    unitRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    unitText: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    // Sayaç çubuğun üstünde, ikisi de kartın sol yarısında: fotoğrafın aydınlık cephesine binmesin.
    progressRow: { gap: spacing.xs, marginTop: spacing.xs, maxWidth: '56%' as const },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: `${colors.text.primary}1F`,
      overflow: 'hidden' as const,
    },
    fill: { height: 8, borderRadius: 4 },
    progressText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary, fontVariant: ['tabular-nums' as const] },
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
