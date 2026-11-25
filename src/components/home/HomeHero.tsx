import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, identityTone, ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import type { LessonState, UnitState } from '@/types/lesson';
import type { Colors } from '@design/colors';

interface HomeHeroProps {
  date: string;
  greeting: string;
  /** Sıradaki ders yoksa (hepsi bitti) hero yalnızca selam + kutlama metni gösterir. */
  next?: { unitState: UnitState; lessonState: LessonState };
  onContinue: () => void;
}

/** Bundan fazla dersi olan ünitede parçalar okunmayacak kadar incelir; düz çubuğa dönülür. */
const MAX_SEGMENTS = 12;

/**
 * Ana Sayfa'nın tepesi: ekranın tek dolu renkli bloğu, kenardan kenara ve durum
 * çubuğunun altına kadar. Zemin sıradaki ünitenin kilim rengi.
 *
 * 25 Kasım revizyonu: büyük selam başlıkla yarışıyordu; selam, tarih ve
 * "Sıradaki ders" etiketi küçük soluk satırlar, tek iri yazı ders başlığı. Ünitenin
 * harfi köşeden kesik taşıyor ve düğmenin arkasına giriyordu, kırık bir şekil gibi
 * okunuyordu: artık sağ üstte bütün duruyor. İlerleme ders sayısı kadar parça.
 * Düğme boydan boya kalas değil, içeriği kadar.
 */
export function HomeHero({ date, greeting, next, onContinue }: HomeHeroProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t, language } = useLocale();
  const order = next ? next.unitState.unit.order : 1;
  const tone = next ? identityTone(colors, order - 1) : colors.brand.primary;

  return (
    <View style={[styles.hero, { backgroundColor: tone, paddingTop: insets.top + spacing.lg }]}>
      <Text
        style={[styles.glyph, { top: insets.top + spacing.xs }]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {identityGlyph(order - 1)}
      </Text>
      <Text style={styles.meta}>{date}</Text>
      <Text style={styles.greeting} numberOfLines={1}>
        {greeting}
      </Text>

      {next ? (
        <NextLesson tone={tone} next={next} onContinue={onContinue} styles={styles} t={t} language={language} />
      ) : (
        <View style={styles.block}>
          <Text style={styles.title} accessibilityRole="header">
            {t.home.allDone}
          </Text>
          <Text style={styles.meta}>{t.home.allDoneBody}</Text>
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
  const total = unitState.totalCount;
  const segmented = total > 0 && total <= MAX_SEGMENTS;

  return (
    <View style={styles.block}>
      <Text style={styles.meta}>{t.units.nextLesson}</Text>
      <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.unitLine} numberOfLines={1}>
        {t.home.unitLine(unitState.unit.order, unitTitle)}
      </Text>

      <View
        style={styles.progressRow}
        accessible
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, total)}
      >
        {segmented ? (
          <View style={styles.segments}>
            {Array.from({ length: total }, (_, index) => (
              <View key={index} style={[styles.segment, index < unitState.completedCount && styles.segmentDone]} />
            ))}
          </View>
        ) : (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(unitState.ratio * 100)}%` }]} />
          </View>
        )}
        <Text style={styles.progressText}>{t.home.heroProgress(unitState.completedCount, total)}</Text>
      </View>

      <LedgePressable
        onPress={onContinue}
        faceColor={colors.text.onAccent}
        ledgeColor={ledgeOf(colors.text.onAccent)}
        borderRadius={radius.md}
        depth={4}
        style={styles.button}
        containerStyle={styles.buttonWrap}
        accessibilityRole="button"
        accessibilityLabel={t.units.nextLessonA11y(title)}
      >
        <Text style={[styles.buttonText, { color: tone }]}>{action}</Text>
        <Ionicons name="arrow-forward" size={18} color={tone} />
      </LedgePressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  const onAccent = colors.text.onAccent;
  return {
    hero: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
      overflow: 'hidden' as const,
    },
    glyph: {
      position: 'absolute' as const,
      right: spacing.lg,
      fontFamily: fontFamily.display,
      fontSize: 148,
      lineHeight: 168,
      color: onAccent,
      opacity: 0.14,
    },
    greeting: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      lineHeight: lineHeight.body,
      color: onAccent,
      opacity: 0.85,
      maxWidth: '62%' as const,
    },
    block: { marginTop: spacing.xl, gap: spacing.xs },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: onAccent,
      maxWidth: '88%' as const,
    },
    meta: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: onAccent, opacity: 0.85 },
    unitLine: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: onAccent, opacity: 0.9 },
    progressRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, marginTop: spacing.md },
    segments: { flexDirection: 'row' as const, flexGrow: 1, flexShrink: 1, gap: spacing.xs },
    segment: { flexGrow: 1, flexShrink: 1, flexBasis: 0, height: 6, borderRadius: 3, backgroundColor: `${onAccent}33` },
    segmentDone: { backgroundColor: onAccent },
    track: { flexShrink: 1, flexGrow: 1, height: 6, borderRadius: 3, backgroundColor: `${onAccent}33`, overflow: 'hidden' as const },
    fill: { height: 6, borderRadius: 3, backgroundColor: onAccent },
    progressText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: onAccent, fontVariant: ['tabular-nums' as const] },
    buttonWrap: { marginTop: spacing.lg, alignSelf: 'flex-start' as const },
    button: {
      minHeight: 52,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    buttonText: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
  };
}
