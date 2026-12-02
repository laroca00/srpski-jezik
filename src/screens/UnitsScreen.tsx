import { TabScrollView } from '@components/layout/TabScrollView';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { Label } from '@components/common/Label';
import { ContinueCard } from '@components/home/ContinueCard';
import { identityTone } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useTextStyles, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLessons } from '@hooks/useLessons';
import { localized } from '@utils/localize';
import { useLocale } from '@context/LocaleContext';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getUnitExamBests } from '@services/unitExamService';
import { examPercent } from '@utils/topicExam';
import type { ExamScore } from '@utils/unitExam';
import { groupByLevel } from '@utils/cefr';

/**
 * Dersler kökü: sıradaki ders, araçlar (sözlük, serbest çalışma) ve üniteler.
 * Dersler burada listelenmez; her ünite kendi sayfasını açar (UnitScreen).
 * 75 dersi tek kaydırmada göstermek yerine iki seviyeli gezinme (HIG:
 * progressive disclosure over density).
 */
export function UnitsScreen({ navigation }: LessonsStackScreenProps<'Units'>) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { units, nextLesson, completedCount, totalCount, isLoading } = useLessons();
  const { t, language } = useLocale();
  const copy = t.units;
  // Ünite satırında ünite sınavının en iyi puanı (Ö6); ekrana her dönüşte yeniden okunur.
  const [examBests, setExamBests] = useState<Map<string, ExamScore>>(new Map());
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getUnitExamBests()
        .then((value) => {
          if (!cancelled) setExamBests(value);
        })
        .catch((error) => console.warn('Ünite sınavı puanları okunamadı:', error));
      return () => {
        cancelled = true;
      };
    }, []),
  );
  // A1 / A2 bölümleri; yalnızca A1 varken tek bölüm, başlıksız (eski görünüm).
  const sections = groupByLevel(units, (state) => state.unit);
  const nextUnit = nextLesson ? units.find((state) => state.lessons.includes(nextLesson)) : undefined;

  const examMeta = (best: ExamScore | undefined) => (best ? t.unitExam.unitRow(examPercent(best.correct, best.total)) : '');

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={['top']}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TabScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]} showsVerticalScrollIndicator={false}>
        <Text style={textStyles.heading1}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.completed(completedCount, totalCount)}</Text>

        {nextLesson && nextUnit && (
          <View style={styles.block}>
            <ContinueCard
              unitState={nextUnit}
              lessonState={nextLesson}
              onPress={() => navigation.navigate('LessonDetail', { lessonId: nextLesson.lesson.id })}
            />
          </View>
        )}

        <ListGroup style={styles.block}>
          <ListRow
            icon="book-outline"
            title={copy.dictionaryTitle}
            meta={copy.dictionarySubtitle(INITIAL_VOCABULARY.length)}
            onPress={() => navigation.navigate('Dictionary')}
          />
          <ListRow icon="search-outline" title={copy.browseTitle} meta={copy.browseSubtitle} onPress={() => navigation.navigate('Browse')} />
          <ListRow
            icon="bookmark-outline"
            title={copy.savedTitle}
            meta={copy.savedSubtitle}
            onPress={() => navigation.navigate('SavedWords')}
          />
          <ListRow
            icon="globe-outline"
            title={copy.cultureTitle}
            meta={copy.cultureSubtitle}
            onPress={() => navigation.navigate('CultureHub')}
          />
        </ListGroup>

        {sections.map((section) => (
          <View key={section.level} style={styles.units}>
            {sections.length > 1 && (
              <Label style={styles.sectionLabel} accessibilityRole="header">
                {copy.levelSection(section.level)}
              </Label>
            )}
            <ListGroup>
              {section.items.map(({ unit, completedCount: done, totalCount: total, isLocked }) => (
                <ListRow
                  key={unit.id}
                  icon={(isLocked ? 'lock-closed' : unit.icon) as keyof typeof Ionicons.glyphMap}
                  badgeColor={isLocked ? colors.border.strong : identityTone(colors, unit.order - 1)}
                  title={`${unit.order}. ${localized(unit, 'title', language)}`}
                  meta={localized(unit, 'subtitle', language) + examMeta(examBests.get(unit.id))}
                  trailing={
                    <View style={styles.trailing}>
                      <Text style={styles.count}>
                        {done}/{total}
                      </Text>
                      <Ionicons name="chevron-forward" size={18} color={colors.text.placeholder} />
                    </View>
                  }
                  onPress={() => navigation.navigate('Unit', { unitId: unit.id })}
                />
              ))}
            </ListGroup>
          </View>
        ))}
      </TabScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { padding: spacing.lg },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: spacing.xs },
    block: { marginTop: spacing.lg },
    units: { marginTop: spacing.xl },
    sectionLabel: { marginBottom: spacing.sm },
    trailing: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
  };
}
