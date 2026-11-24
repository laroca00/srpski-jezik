import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow } from '@components/common/ListGroup';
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
  const nextUnit = nextLesson ? units.find((state) => state.lessons.includes(nextLesson)) : undefined;

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={['top']}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]} showsVerticalScrollIndicator={false}>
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
            icon="chatbubbles-outline"
            title={copy.phrasebookTitle}
            meta={copy.phrasebookSubtitle}
            onPress={() => navigation.navigate('Phrasebook')}
          />
          <ListRow
            icon="bookmark-outline"
            title={copy.savedTitle}
            meta={copy.savedSubtitle}
            onPress={() => navigation.navigate('SavedWords')}
          />
          <ListRow
            icon="heart-outline"
            title={copy.turkismsTitle}
            meta={copy.turkismsSubtitle}
            onPress={() => navigation.navigate('Turkisms')}
          />
          <ListRow
            icon="sparkles-outline"
            title={copy.idiomsTitle}
            meta={copy.idiomsSubtitle}
            onPress={() => navigation.navigate('Idioms')}
          />
        </ListGroup>

        <ListGroup style={styles.units}>
          {units.map(({ unit, completedCount: done, totalCount: total, isLocked }) => (
            <ListRow
              key={unit.id}
              icon={(isLocked ? 'lock-closed' : unit.icon) as keyof typeof Ionicons.glyphMap}
              badgeColor={isLocked ? colors.border.strong : identityTone(colors, unit.order - 1)}
              title={`${unit.order}. ${localized(unit, 'title', language)}`}
              meta={localized(unit, 'subtitle', language)}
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
      </ScrollView>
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
    trailing: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
  };
}
