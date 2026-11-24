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

/**
 * Ana Sayfa'nın tepesi: ekranın tek dolu renkli bloğu, kenardan kenara ve durum
 * çubuğunun altına kadar. Zemin sıradaki ünitenin kilim rengi, köşeden ünitenin
 * harfi taşar. Blok bilgi taşır (selam, ders, ünite ilerlemesi); basılan tek şey
 * eşikli "Devam et" düğmesi. Eskiden bütün kart basılıyordu ve selam kartın
 * dışında, düz zeminde kalıyordu: ekranın ilk bakışı iki ayrı parçaya bölünüyordu.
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
      <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
        {identityGlyph(order - 1)}
      </Text>
      <Text style={styles.date}>{date}</Text>
      <Text style={styles.greeting} accessibilityRole="header">
        {greeting}
      </Text>

      {next ? (
        <NextLesson tone={tone} next={next} onContinue={onContinue} styles={styles} t={t} language={language} />
      ) : (
        <View style={styles.block}>
          <Text style={styles.title}>{t.home.allDone}</Text>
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

  return (
    <View style={styles.block}>
      <Text style={styles.label}>{t.units.nextLesson}</Text>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        {t.home.unitLine(unitState.unit.order, unitTitle)}
      </Text>

      <View
        style={styles.progressRow}
        accessible
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, unitState.totalCount)}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(unitState.ratio * 100)}%` }]} />
        </View>
        <Text style={styles.progressText}>{t.home.heroProgress(unitState.completedCount, unitState.totalCount)}</Text>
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
      gap: spacing.xs,
    },
    glyph: {
      position: 'absolute' as const,
      right: -spacing.lg,
      bottom: -spacing['2xl'],
      fontFamily: fontFamily.display,
      fontSize: 240,
      lineHeight: 260,
      color: onAccent,
      opacity: 0.12,
    },
    date: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: onAccent, opacity: 0.85 },
    greeting: { fontFamily: fontFamily.display, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2, color: onAccent },
    block: { marginTop: spacing.lg, gap: spacing.xs },
    label: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: onAccent, opacity: 0.85 },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: onAccent,
      maxWidth: '88%' as const,
    },
    meta: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: onAccent, opacity: 0.9 },
    progressRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, marginTop: spacing.md },
    track: { flexShrink: 1, flexGrow: 1, height: 6, borderRadius: 3, backgroundColor: `${onAccent}40`, overflow: 'hidden' as const },
    fill: { height: 6, borderRadius: 3, backgroundColor: onAccent },
    progressText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: onAccent, fontVariant: ['tabular-nums' as const] },
    buttonWrap: { marginTop: spacing.lg },
    button: {
      minHeight: 52,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    buttonText: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
  };
}
