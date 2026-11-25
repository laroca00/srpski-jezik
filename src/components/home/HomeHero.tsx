import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { LessonPath } from '@components/home/LessonPath';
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
 * çubuğunun altına kadar. Zemin sıradaki ünitenin kilim rengi.
 *
 * 25 Kasım yeniden tasarımı ("ders yolu", sahibin seçimi): ilerleme çubuğu
 * yerine ünitenin dersleri yatay bir patika. Sıradaki ders iri düğümde ünitenin
 * harfiyle durur (eskiden köşede dekor olan harf artık bir yeri işaret ediyor),
 * başlık onun altında ortada. Tarih, selam ve ünite küçük soluk satırlar.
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
      <Text style={styles.meta}>{date}</Text>
      <Text style={styles.greeting} numberOfLines={1}>
        {greeting}
      </Text>

      {next ? (
        <NextLesson tone={tone} next={next} onContinue={onContinue} styles={styles} t={t} language={language} />
      ) : (
        <View style={styles.doneBlock}>
          <Text style={styles.title} accessibilityRole="header">
            {t.home.allDone}
          </Text>
          <Text style={styles.unitLine}>{t.home.allDoneBody}</Text>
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
  const currentIndex = Math.max(
    unitState.lessons.findIndex((state) => state.lesson.id === lessonState.lesson.id),
    0,
  );

  return (
    <View style={styles.block}>
      <Text style={[styles.unitLine, styles.centered]} numberOfLines={1}>
        {t.home.unitLine(unitState.unit.order, unitTitle)}
      </Text>

      <LessonPath
        lessons={unitState.lessons}
        currentIndex={currentIndex}
        tone={tone}
        glyph={identityGlyph(unitState.unit.order - 1)}
        accessibilityLabel={t.home.heroProgress(unitState.completedCount, unitState.totalCount)}
      />

      <View style={styles.lessonText}>
        <Text style={styles.label}>{t.units.nextLesson}</Text>
        <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
          {title}
        </Text>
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
    meta: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: onAccent, opacity: 0.85 },
    greeting: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: onAccent, opacity: 0.85 },
    block: { marginTop: spacing.lg, gap: spacing.md },
    centered: { textAlign: 'center' as const },
    doneBlock: { marginTop: spacing.xl, gap: spacing.xs },
    unitLine: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: onAccent, opacity: 0.9 },
    lessonText: { alignItems: 'center' as const, gap: spacing.xs },
    label: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: onAccent, opacity: 0.85 },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      color: onAccent,
      textAlign: 'center' as const,
    },
    buttonWrap: { marginTop: spacing.sm },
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
