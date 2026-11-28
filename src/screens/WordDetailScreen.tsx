import { useEffect, useState } from 'react';
import { CardTitle } from '@components/common/CardIcon';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge } from '@components/GenderBadge';
import { AudioButton } from '@components/flashcard/AudioButton';
import { SaveWordButton } from '@components/lessons/SaveWordButton';
import { RelatedWords } from '@components/lessons/RelatedWords';
import { AspectPartner } from '@components/lessons/AspectPartner';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getCategoryById } from '@data/categoriesData';
import { getNounGender } from '@data/nounData';
import { getConjugation, PERSONS } from '@data/conjugationData';
import { ALL_LESSONS } from '@data/lessonData';
import { getParticiple } from '@utils/pastTense';
import { toAccusative } from '@utils/accusative';
import { toLocative } from '@utils/locative';
import { toGenitive } from '@utils/genitive';
import { toInstrumental } from '@utils/instrumental';
import { toDative } from '@utils/dative';
import { toVocative } from '@utils/vocative';
import { VOCATIVE_PERSON_IDS, vocativeInput } from '@data/vocativeData';
import { locativePreposition } from '@data/locativeData';
import { getAdjectiveException, getAdjectiveForms } from '@data/adjectiveData';
import { categoryNameOf, localized, pick } from '@utils/localize';
import { getProgress, type ProgressStatus } from '@services/progressService';
import { getAllWordStats } from '@services/wordStatsService';
import type { WordStat } from '@utils/weakWords';
import type { Colors } from '@design/colors';

/** Sözlükte kelime sayfasında gösterilen dersler: tekrar dersleri her kelimeyi içerdiği için bilgi taşımaz. */
const LINKED_LESSON_KINDS = new Set(['vocabulary', 'dialogue', 'story', 'roleplay']);

/**
 * Tek kelimenin sözlük sayfası. Dilbilgisi bilgisi yeniden yazılmaz, ilgili
 * modüllerden türetilir: cinsiyet `nounData`, nesne hâli `accusative`,
 * çekim `conjugationData`, geçmiş zaman ortacı `pastTense`. Böylece kural ya
 * da istisna değişince sözlük kendiliğinden uyar.
 */
export function WordDetailScreen({ route, navigation }: LessonsStackScreenProps<'WordDetail'>) {
  const { wordId } = route.params;
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const { meaning, secondaryMeaning, example, secondaryExample } = useWordText();
  const copy = t.wordDetail;

  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const [status, setStatus] = useState<ProgressStatus>('new');
  const [stat, setStat] = useState<WordStat | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getProgress(wordId), getAllWordStats()])
      .then(([progress, stats]) => {
        if (cancelled) return;
        setStatus(progress?.status ?? 'new');
        setStat(stats.find((item) => item.wordId === wordId) ?? null);
      })
      .catch((error) => console.warn('Kelime ilerlemesi okunamadı:', error));
    return () => {
      cancelled = true;
    };
  }, [wordId]);

  if (!word) {
    return (
      <SafeAreaView style={[styles.container, styles.center]} edges={[]}>
        <Text style={styles.muted}>{copy.notFound}</Text>
      </SafeAreaView>
    );
  }

  const category = getCategoryById(word.category);
  const noun = getNounGender(word.id, word.serbian, word.category);
  // Özel isimler (Srbija, Beograd) büyük harfini korur: "u Srbiji", *u srbiji değil.
  const caseForm = (form: string) => (word.tags.includes('proper') ? form : form.toLowerCase());
  const conjugation = getConjugation(word.id);
  const participle = conjugation ? getParticiple(word.id, word.serbian) : null;
  const adjective = getAdjectiveForms(word.id, word.serbian);
  const adjectiveException = getAdjectiveException(word.id);
  const secondary = secondaryMeaning(word);
  const lessons = ALL_LESSONS.filter((lesson) => LINKED_LESSON_KINDS.has(lesson.kind) && lesson.wordIds.includes(word.id));
  const statusColor = status === 'known' ? colors.feedback.success : status === 'learning' ? colors.brand.secondary : colors.text.secondary;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.xl }]} showsVerticalScrollIndicator={false}>
        <View style={styles.pills}>
          {category && (
            <View style={styles.categoryPill}>
              <View style={[styles.statusDot, { backgroundColor: categoryTone(colors, category.id) }]} />
              <Text style={styles.categoryText}>{categoryNameOf(category, language)}</Text>
            </View>
          )}
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{t.dictionary.status[status]}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroText}>
            <SerbianText style={styles.word}>{word.serbian}</SerbianText>
            {word.pronunciation ? <Text style={styles.ipa}>[{word.pronunciation}]</Text> : null}
          </View>
          <SaveWordButton wordId={word.id} />
          <AudioButton wordId={word.id} audioUrl={word.audio_url} text={word.serbian} size={56} />
        </View>

        <Text style={styles.meaning}>{meaning(word)}</Text>
        {secondary ? <Text style={styles.secondaryMeaning}>{secondary}</Text> : null}

        {(noun || conjugation || adjective) && (
          <View style={styles.card}>
            <CardTitle icon="table-large">
              <Label style={styles.cardLabel}>{copy.grammar}</Label>
            </CardTitle>
            {noun && (
              <>
                <View style={styles.genderRow}>
                  <GenderBadge gender={noun.gender} pluralOnly={noun.pluralOnly} size="md" />
                  <Text style={styles.cardBody}>
                    {noun.source === 'exception' ? pick(language, noun.noteTr, noun.noteEn) : copy.genderRule}
                  </Text>
                </View>
                <Text style={styles.cardBody}>
                  {copy.accusative(caseForm(toAccusative(word.serbian, noun)))}
                </Text>
                <Text style={styles.cardBody}>
                  {copy.locative(locativePreposition(word.id), caseForm(toLocative(word.serbian, noun)))}
                </Text>
                <Text style={styles.cardBody}>{copy.genitive(caseForm(toGenitive(word.serbian, noun)))}</Text>
                <Text style={styles.cardBody}>{copy.instrumental(caseForm(toInstrumental(word.serbian, noun)))}</Text>
                <Text style={styles.cardBody}>{copy.dative(caseForm(toDative(word.serbian, noun)))}</Text>
                {VOCATIVE_PERSON_IDS.has(word.id) && (
                  <Text style={styles.cardBody}>{copy.vocative(caseForm(toVocative(word.serbian, vocativeInput(word.id, noun))))}</Text>
                )}
              </>
            )}
            {adjective && (
              <>
                <SerbianText style={styles.cardBody}>{copy.adjectiveForms(adjective.m, adjective.f, adjective.n)}</SerbianText>
                {adjectiveException ? (
                  <Text style={styles.cardBody}>{pick(language, adjectiveException.noteTr, adjectiveException.noteEn)}</Text>
                ) : null}
              </>
            )}
            {conjugation && (
              <>
                <Text style={styles.cardSubtitle}>{copy.present}</Text>
                <View style={styles.table}>
                  {PERSONS.map((person) => (
                    <View key={person.person} style={styles.tableCell}>
                      <Text style={styles.pronoun}>{person.pronoun}</Text>
                      <SerbianText style={styles.form} inline>
                        {conjugation.forms[person.person]}
                      </SerbianText>
                    </View>
                  ))}
                </View>
                {participle && <Text style={styles.cardBody}>{copy.past(participle.mSg, participle.fSg)}</Text>}
                {/* push: geri tuşu bir önceki kelimeye döner (RelatedWords gibi). */}
                <AspectPartner word={word} onOpenWord={(partnerId) => navigation.push('WordDetail', { wordId: partnerId })} />
              </>
            )}
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.exampleTop}>
            <CardTitle icon="format-quote-open">
              <Label style={styles.cardLabel}>{copy.example}</Label>
            </CardTitle>
            <AudioButton wordId={`${word.id}_sentence`} text={word.exampleSerbianFull} size={36} />
          </View>
          <SerbianText style={styles.exampleSerbian}>{word.exampleSerbianFull}</SerbianText>
          <Text style={styles.exampleMeaning}>{example(word)}</Text>
          {secondaryExample(word) ? <Text style={styles.muted}>{secondaryExample(word)}</Text> : null}
        </View>

        <View style={styles.card}>
          <CardTitle icon="chart-line">
            <Label style={styles.cardLabel}>{copy.progress}</Label>
          </CardTitle>
          <Text style={styles.cardBody}>
            {stat && stat.correctCount + stat.incorrectCount > 0
              ? copy.quizStats(stat.correctCount, stat.incorrectCount)
              : copy.noQuizStats}
          </Text>
        </View>

        {lessons.length > 0 && (
          <>
            <CardTitle icon="book-open-page-variant-outline" style={styles.groupLabel}>
              <Label style={styles.cardLabel}>{copy.lessons}</Label>
            </CardTitle>
            <ListGroup>
              {lessons.map((lesson) => (
                <ListRow
                  key={lesson.id}
                  title={localized(lesson, 'title', language)}
                  icon={
                    lesson.kind === 'dialogue'
                      ? 'chatbubbles-outline'
                      : lesson.kind === 'story'
                        ? 'reader-outline'
                        : lesson.kind === 'roleplay'
                          ? 'people-outline'
                          : 'layers-outline'
                  }
                  onPress={() => navigation.navigate('LessonDetail', { lessonId: lesson.id })}
                />
              ))}
            </ListGroup>
          </>
        )}

        {/* push: geri tuşu bir önceki kelimeye döner. */}
        <RelatedWords word={word} onOpenWord={(wordId) => navigation.push('WordDetail', { wordId })} />

        {category && (
          <Pressable
            style={styles.cardsButton}
            onPress={() => navigation.navigate('Flashcard', { categoryId: category.id, categoryName: categoryNameOf(category, language) })}
            accessibilityRole="button"
          >
            <Ionicons name="albums-outline" size={18} color={colors.brand.primary} />
            <Text style={styles.cardsButtonText}>{copy.studyCards}</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    center: { alignItems: 'center' as const, justifyContent: 'center' as const },
    content: { padding: spacing.lg, gap: spacing.md },
    muted: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },

    pills: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexWrap: 'wrap' as const },
    // Nötr zemin + kimlik noktası: dolu kategori rengi, aynı sayfadaki cinsiyet rozetinin rengiyle çakışıyordu.
    categoryPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: spacing.xs,
      borderRadius: radius.full,
      backgroundColor: colors.background.secondary,
    },
    categoryText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.text.secondary },
    statusPill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    statusDot: { width: 8, height: 8, borderRadius: 4 },
    statusText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro },

    hero: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    heroText: { flexShrink: 1, flexGrow: 1 },
    word: { fontFamily: fontFamily.serifBold, fontSize: fontSize.display, color: colors.text.primary },
    ipa: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: spacing.xs },
    meaning: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    secondaryMeaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: -spacing.sm },

    card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.background.secondary },
    cardLabel: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    groupLabel: { marginTop: spacing.sm },
    cardSubtitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    cardBody: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.primary },
    genderRow: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: spacing.sm },
    table: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, rowGap: spacing.xs },
    tableCell: { width: '50%' as const, flexDirection: 'row' as const, alignItems: 'baseline' as const, gap: spacing.sm },
    pronoun: { width: 32, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    form: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },

    exampleTop: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    exampleSerbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: 22, color: colors.text.primary },
    exampleMeaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },

    cardsButton: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      minHeight: minTouchSize,
      marginTop: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.brand.primary,
    },
    cardsButtonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
