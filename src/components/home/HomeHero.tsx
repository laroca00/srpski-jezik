import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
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
 * parlama efektleri olmadan). Kenarlardan içeride, ünite renginin açık tonunda
 * zemin ve ince çerçeve; içinde "Sıradaki ders" etiketi, iri başlık, ünite
 * satırı, ilerleme ve hap biçimli düğme. Sağ üstte ünitenin harfi düz renkte.
 * Ekranın tek dolu renkli öğesi düğme; selam ve tarih kartın üstünde (HomeHeader).
 */
export function HomeHero({ tone, next, onContinue }: HomeHeroProps) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const glyph = identityGlyph((next ? next.unitState.unit.order : 1) - 1);

  return (
    <View style={[styles.card, { backgroundColor: `${tone}1F`, borderColor: `${tone}40` }]}>
      <Text style={[styles.glyph, { color: tone }]} accessibilityElementsHidden importantForAccessibility="no">
        {glyph}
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

const GLYPH = 132;

function createStyles(colors: Colors) {
  return {
    card: {
      borderRadius: 28,
      borderWidth: 1,
      padding: spacing.lg,
      paddingTop: spacing.lg,
      overflow: 'hidden' as const,
    },
    glyph: {
      position: 'absolute' as const,
      top: spacing.md,
      right: spacing.lg,
      fontFamily: fontFamily.display,
      fontSize: GLYPH,
      lineHeight: GLYPH + 16,
    },
    body: { gap: spacing.md },
    pill: {
      alignSelf: 'flex-start' as const,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingVertical: spacing.xs + 2,
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      backgroundColor: `${colors.text.primary}12`,
    },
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
