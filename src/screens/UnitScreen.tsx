import { useLayoutEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup } from '@components/common/ListGroup';
import { LessonRow } from '@components/lessons/LessonRow';
import { UnitExamButton } from '@components/exam/UnitExamButton';
import { identityGlyph, identityTone, ledgeOf } from '@design/identity';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useLessons } from '@hooks/useLessons';
import { localized } from '@utils/localize';
import { hasUnitExam } from '@utils/unitExam';
import type { Colors } from '@design/colors';

/**
 * Tek bir ünitenin sayfası: dolu ünite rengi başlık (harf + ilerleme), kilitliyse
 * "sınavla atla", altında dersler. Dersler ekranı artık yalnızca üniteleri
 * listeler; 75 ders tek kaydırmada değil, ünite başına bir sayfada.
 */
export function UnitScreen({ route, navigation }: LessonsStackScreenProps<'Unit'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units } = useLessons();
  const { t, language } = useLocale();
  const unitState = units.find((state) => state.unit.id === route.params.unitId);

  useLayoutEffect(() => {
    if (unitState) navigation.setOptions({ title: t.home.unitLine(unitState.unit.order, '').replace(/:\s*$/, '') });
  }, [navigation, t, unitState]);

  if (!unitState) return null;

  const { unit, lessons, completedCount, totalCount, ratio, isLocked } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const title = localized(unit, 'title', language);
  // Her ünite bir tekrar dersiyle biter (müfredat testi bunu sabitler); sınav o dersin kelimeleriyle yapılır.
  const reviewLesson = unit.lessons[unit.lessons.length - 1];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: tone }]}>
        <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
          {identityGlyph(unit.order - 1)}
        </Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{localized(unit, 'subtitle', language)}</Text>
        <View style={styles.progressRow}>
          <View style={[styles.track, { backgroundColor: ledgeOf(tone) }]}>
            <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
          </View>
          <Text style={styles.count}>
            {completedCount}/{totalCount}
          </Text>
        </View>
      </View>

      {isLocked && reviewLesson?.kind === 'review' && (
        <Pressable
          style={styles.skipTest}
          onPress={() => navigation.navigate('LessonQuiz', { lessonId: reviewLesson.id, mode: 'test' })}
          accessibilityRole="button"
          accessibilityLabel={t.units.skipTestA11y(title)}
        >
          <Ionicons name="play-skip-forward" size={16} color={colors.brand.primary} />
          <Text style={styles.skipTestText}>{t.units.skipTest}</Text>
        </Pressable>
      )}

      <ListGroup>
        {lessons.map((lessonState) => (
          <LessonRow
            key={lessonState.lesson.id}
            lessonState={lessonState}
            unitColor={tone}
            onPress={() => navigation.navigate('LessonDetail', { lessonId: lessonState.lesson.id })}
          />
        ))}
      </ListGroup>

      {hasUnitExam(unit) && (
        <UnitExamButton unitId={unit.id} reviewCompleted={lessons.some((state) => state.lesson.kind === 'review' && state.isCompleted)} />
      )}
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.md },
    hero: { borderRadius: radius.xl, padding: spacing.lg, gap: spacing.xs, overflow: 'hidden' as const },
    glyph: {
      position: 'absolute' as const,
      right: -spacing.md,
      bottom: -spacing.xl - spacing.md,
      fontFamily: fontFamily.display,
      fontSize: 200,
      lineHeight: 220,
      color: colors.text.onAccent,
      opacity: 0.14,
    },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.onAccent, maxWidth: '80%' as const },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.onAccent, opacity: 0.9, maxWidth: '80%' as const },
    progressRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, marginTop: spacing.md },
    track: { flexGrow: 1, height: 6, borderRadius: radius.full, overflow: 'hidden' as const },
    fill: { height: 6, borderRadius: radius.full, backgroundColor: colors.text.onAccent },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.onAccent, fontVariant: ['tabular-nums' as const] },
    skipTest: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs, minHeight: 44 },
    skipTestText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
