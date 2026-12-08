import { TabScrollView } from '@components/layout/TabScrollView';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow, SectionHeader } from '@components/common/ListGroup';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { CATEGORIES } from '@data/categoriesData';
import { ALL_LESSONS } from '@data/lessonData';
import { getDialogueById } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';
import { getListeningStory } from '@data/listeningData';
import { ROLEPLAY_SCENES } from '@data/roleplayData';
import { roleplayReplyRange } from '@utils/roleplay';
import { listeningLessons, listeningSourceId } from '@utils/listening';
import { areAudioExercisesEnabled } from '@services/audioPreferenceService';
import type { GrammarRoute } from '@/types/lesson';
import { useLocale } from '@context/LocaleContext';
import { categoryNameOf, localized } from '@utils/localize';

/** Serbest çalışmadan ulaşılan dilbilgisi ekranları; başlıklar navigasyon başlıklarıyla aynı (t.nav). */
const GRAMMAR_ENTRIES: { route: GrammarRoute; navKey: 'alphabet' | 'conjugation' | 'gender' | 'accusative' | 'locative' | 'genitive' | 'instrumental' | 'dative' | 'vocative' | 'future' | 'pronouns' | 'numbers' | 'negation' | 'plural' | 'pluralCases' | 'adjectivePlural' | 'caseAgreement' | 'pastTense' | 'adjective' | 'comparison'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { route: 'Alphabet', navKey: 'alphabet', icon: 'text-outline' },
  { route: 'Conjugation', navKey: 'conjugation', icon: 'swap-horizontal-outline' },
  { route: 'Gender', navKey: 'gender', icon: 'male-female-outline' },
  { route: 'Accusative', navKey: 'accusative', icon: 'arrow-redo-outline' },
  { route: 'Locative', navKey: 'locative', icon: 'location-outline' },
  { route: 'Genitive', navKey: 'genitive', icon: 'exit-outline' },
  { route: 'Instrumental', navKey: 'instrumental', icon: 'people-outline' },
  { route: 'Dative', navKey: 'dative', icon: 'gift-outline' },
  { route: 'Vocative', navKey: 'vocative', icon: 'megaphone-outline' },
  { route: 'Future', navKey: 'future', icon: 'arrow-forward-circle-outline' },
  { route: 'Pronouns', navKey: 'pronouns', icon: 'person-outline' },
  { route: 'Numbers', navKey: 'numbers', icon: 'calculator-outline' },
  { route: 'Negation', navKey: 'negation', icon: 'help-circle-outline' },
  { route: 'Plural', navKey: 'plural', icon: 'albums-outline' },
  { route: 'PluralCases', navKey: 'pluralCases', icon: 'git-network-outline' },
  { route: 'AdjectivePlural', navKey: 'adjectivePlural', icon: 'color-filter-outline' },
  { route: 'CaseAgreement', navKey: 'caseAgreement', icon: 'layers-outline' },
  { route: 'PastTense', navKey: 'pastTense', icon: 'time-outline' },
  { route: 'Adjective', navKey: 'adjective', icon: 'color-palette-outline' },
  { route: 'Comparison', navKey: 'comparison', icon: 'podium-outline' },
];

/** Okuma dersleri müfredat sırasıyla; kural ekranları gibi burada kilitsizdir. */
const READING_LESSONS = ALL_LESSONS.filter((lesson) => lesson.kind === 'story' || lesson.kind === 'dialogue');
/** Dinleyerek anlama: aynı hikâyeler, metinsiz. */
const LISTENING_LESSONS = listeningLessons(ALL_LESSONS);

/**
 * Müfredat dışı serbest gezinme. Kelime araması artık Sözlük'te: eskiden
 * burada ikinci, daha zayıf bir arama vardı (işaret duyarlı, Kiril'i
 * tanımıyordu). Arama kutusu görünümü korunur ama Sözlük'ü açar.
 */
export function LessonsScreen({ navigation }: LessonsStackScreenProps<'Browse'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.browse;
  // "Şu an dinleyemiyorum" açıkken dinleme modu gösterilmez; ekrana her dönüşte yeniden okunur.
  const [audioEnabled, setAudioEnabled] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      areAudioExercisesEnabled()
        .then((enabled) => {
          if (!cancelled) setAudioEnabled(enabled);
        })
        .catch(() => {
          if (!cancelled) setAudioEnabled(true);
        });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <TabScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        <Pressable
          style={styles.searchField}
          onPress={() => navigation.navigate('Dictionary')}
          accessibilityRole="button"
          accessibilityLabel={copy.searchA11y}
        >
          <Ionicons name="search" size={18} color={colors.text.placeholder} />
          <Text style={styles.searchPlaceholder}>{copy.searchPlaceholder}</Text>
        </Pressable>

        <View style={styles.sectionSpacer} />

        <SectionHeader
          icon="reader-outline"
          iconColor={colors.accent.wine}
          title={copy.readingTitle}
          subtitle={copy.readingSubtitle}
          trailingLabel={`${READING_LESSONS.length}`}
        />
        <ListGroup style={styles.group}>
          {READING_LESSONS.map((lesson) => {
            const dialogue = lesson.dialogueId ? getDialogueById(lesson.dialogueId) : undefined;
            const story = lesson.storyId ? getStoryById(lesson.storyId) : undefined;
            return (
              <ListRow
                key={lesson.id}
                title={localized(lesson, 'title', language)}
                meta={
                  dialogue
                    ? t.units.dialogueMeta(dialogue.lines.length)
                    : t.reading.storyMeta(story?.sentences.length ?? 0, story?.questions.length ?? 0)
                }
                icon={dialogue ? 'chatbubbles-outline' : 'reader-outline'}
                badgeColor={colors.accent.wine}
                onPress={() =>
                  dialogue
                    ? navigation.navigate('Dialogue', { dialogueId: dialogue.id })
                    : story && navigation.navigate('Story', { storyId: story.id })
                }
              />
            );
          })}
        </ListGroup>

        <View style={styles.sectionSpacer} />

        {audioEnabled && (
          <>
            <SectionHeader
              icon="headset-outline"
              iconColor={colors.accent.slateBlue}
              title={copy.listeningTitle}
              subtitle={copy.listeningSubtitle}
              trailingLabel={`${LISTENING_LESSONS.length}`}
            />
            <ListGroup style={styles.group}>
              {LISTENING_LESSONS.map((lesson) => {
                const story = getListeningStory(listeningSourceId(lesson) ?? '');
                return (
                  <ListRow
                    key={lesson.id}
                    title={localized(lesson, 'title', language)}
                    meta={t.reading.storyMeta(story?.sentences.length ?? 0, story?.questions.length ?? 0)}
                    icon="headset-outline"
                    badgeColor={colors.accent.slateBlue}
                    onPress={() => story && navigation.navigate('ListeningStory', { storyId: story.id })}
                  />
                );
              })}
            </ListGroup>

            <View style={styles.sectionSpacer} />
          </>
        )}

        <SectionHeader
          icon="people-outline"
          iconColor={colors.accent.clay}
          title={copy.roleplayTitle}
          subtitle={copy.roleplaySubtitle}
          trailingLabel={`${ROLEPLAY_SCENES.length}`}
        />
        <ListGroup style={styles.group}>
          {ROLEPLAY_SCENES.map((scene) => {
            const replies = roleplayReplyRange(scene);
            return (
              <ListRow
                key={scene.id}
                title={localized(scene, 'title', language)}
                meta={copy.roleplayMeta(replies.min, replies.max)}
                icon={scene.icon as keyof typeof Ionicons.glyphMap}
                badgeColor={colors.accent.clay}
                onPress={() => navigation.navigate('Roleplay', { sceneId: scene.id })}
              />
            );
          })}
        </ListGroup>

        <View style={styles.sectionSpacer} />

        <SectionHeader
          icon="book-outline"
          iconColor={colors.brand.primary}
          title={copy.grammarTitle}
          subtitle={copy.grammarSubtitle}
        />
        <ListGroup style={styles.group}>
          {GRAMMAR_ENTRIES.map((entry) => (
            <ListRow
              key={entry.route}
              title={t.nav[entry.navKey]}
              meta={copy.grammarMeta[entry.route]}
              icon={entry.icon}
              badgeColor={colors.brand.primary}
              onPress={() => navigation.navigate(entry.route)}
            />
          ))}
        </ListGroup>

        <View style={styles.sectionSpacer} />

        <SectionHeader
          icon="albums-outline"
          iconColor={colors.accent.slateBlue}
          title={copy.categoriesTitle}
          subtitle={copy.categoriesSubtitle}
          trailingLabel={`${CATEGORIES.length}`}
        />
        <ListGroup style={styles.group}>
          {CATEGORIES.map((category) => (
            <ListRow
              key={category.id}
              title={categoryNameOf(category, language)}
              meta={t.units.words(category.wordCount)}
              icon={category.icon as keyof typeof Ionicons.glyphMap}
              badgeColor={categoryTone(colors, category.id)}
              onPress={() =>
                navigation.navigate('Flashcard', { categoryId: category.id, categoryName: categoryNameOf(category, language) })
              }
            />
          ))}
        </ListGroup>
      </TabScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.xl },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      marginTop: spacing.xs,
    },
    searchField: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: minTouchSize,
      marginTop: spacing.lg,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border.subtle,
    },
    searchPlaceholder: { fontFamily: fontFamily.regular, fontSize: fontSize.body, color: colors.text.placeholder },
    group: { marginTop: spacing.sm },
    sectionSpacer: { height: spacing.xl },
  };
}
