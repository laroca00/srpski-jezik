import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseAgreementSection } from '@components/grammar/CaseAgreementSection';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge } from '@components/GenderBadge';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { toLocative } from '@utils/locative';
import { toAccusative } from '@utils/accusative';
import { getNounGender } from '@data/nounData';
import { locativePreposition, WORKPLACES, NA_PLACE_IDS } from '@data/locativeData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { NounGender } from '@/types/grammar';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import type { VocabularyItem } from '@/types/vocabulary';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const MASCULINE_NEUTER_IDS = ['places_001', 'places_006', 'travel_011', 'places_002', 'places_013'];
const FEMININE_IDS = ['places_003', 'objects_001', 'jobs_015', 'shopping_002'];
const SOUND_CHANGE_IDS = ['places_007', 'health_003', 'jobs_018', 'objects_003', 'places_014'];
const NA_IDS = [...NA_PLACE_IDS];
const IRREGULAR_IDS = ['objects_006', 'places_004', 'family_011', 'calendar_005', 'family_012'];
const WORKER_IDS = ['jobs_006', 'health_001', 'jobs_002', 'jobs_001', 'jobs_007', 'jobs_005'];
const CONTRAST_ID = 'places_003';

interface NounExample {
  word: VocabularyItem;
  noun: NounGender;
}

function exampleFor(id: string): NounExample | undefined {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  return word && noun ? { word, noun } : undefined;
}

function examplesFor(ids: string[]): NounExample[] {
  return ids.flatMap((id) => exampleFor(id) ?? []);
}

function locativeOf({ word, noun }: NounExample): string {
  return toLocative(word.serbian, noun).toLowerCase();
}

function placePhrase(example: NounExample): string {
  return `${locativePreposition(example.word.id)} ${locativeOf(example)}`;
}

/** "Pekar radi u pekari": meslek ve iş yeri eşleşmesi veriden, biçim kuraldan. */
function workSentences(): { id: string; sentence: string }[] {
  return WORKER_IDS.flatMap((jobId) => {
    const job = INITIAL_VOCABULARY.find((item) => item.id === jobId);
    const place = exampleFor(WORKPLACES[jobId] ?? '');
    return job && place ? [{ id: jobId, sentence: `${job.serbian} radi ${placePhrase(place)}` }] : [];
  });
}

/**
 * Lokativ başvuru ekranı. Biçimler sabit yazılmaz, `toLocative` ile türetilir
 * (bkz. AccusativeScreen'deki aynı ilke): kural ya da istisna listesi değişirse
 * ekran ondan ayrı düşmesin.
 */
export function LocativeScreen(_props: LessonsStackScreenProps<'Locative'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.locativeScreen;
  const contrast = exampleFor(CONTRAST_ID);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{copy.intro}</Text>

        <Section icon="location-outline" iconColor={colors.brand.primary} title={copy.masculineNeuterTitle}>
          <Text style={styles.sectionDescription}>{copy.masculineNeuterDescription}</Text>
          <View style={styles.list}>
            {examplesFor(MASCULINE_NEUTER_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="location-outline" iconColor={colors.brand.primary} title={copy.feminineTitle}>
          <Text style={styles.sectionDescription}>{copy.feminineDescription}</Text>
          <View style={styles.list}>
            {examplesFor(FEMININE_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="swap-horizontal-outline" iconColor={colors.brand.secondary} title={copy.soundTitle}>
          <Text style={styles.sectionDescription}>{copy.soundDescription}</Text>
          <View style={styles.list}>
            {examplesFor(SOUND_CHANGE_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} highlight />
            ))}
          </View>
        </Section>

        <Section icon="help-circle-outline" iconColor={colors.text.secondary} title={copy.prepositionTitle}>
          <Text style={styles.sectionDescription}>{copy.prepositionDescription}</Text>
          <View style={styles.pillRow}>
            {examplesFor(NA_IDS).map((example) => (
              <View key={example.word.id} style={styles.pill}>
                <SerbianText style={styles.pillText} inline>
                  {placePhrase(example)}
                </SerbianText>
              </View>
            ))}
          </View>
        </Section>

        {contrast ? (
          <Section icon="navigate-outline" iconColor={colors.brand.secondary} title={copy.contrastTitle}>
            <Text style={styles.sectionDescription}>{copy.contrastDescription}</Text>
            <View style={styles.list}>
              <ContrastRow
                question="Gde?"
                sentence={`Ja sam ${placePhrase(contrast)}`}
                meaning={copy.contrastWhere}
              />
              <ContrastRow
                question="Kuda?"
                sentence={`Idem ${locativePreposition(contrast.word.id)} ${toAccusative(contrast.word.serbian, contrast.noun).toLowerCase()}`}
                meaning={copy.contrastWhither}
              />
            </View>
          </Section>
        ) : null}

        <Section icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle}>
          <Text style={styles.sectionDescription}>{copy.irregularDescription}</Text>
          <View style={styles.list}>
            {examplesFor(IRREGULAR_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} withPreposition={false} highlight />
            ))}
          </View>
        </Section>

        <Section icon="briefcase-outline" iconColor={colors.text.secondary} title={copy.workTitle}>
          <Text style={styles.sectionDescription}>{copy.workDescription}</Text>
          <View style={styles.list}>
            {workSentences().map((item) => (
              <View key={item.id} style={styles.formRow}>
                <SerbianText style={styles.formNominative} inline>
                  {item.sentence}
                </SerbianText>
              </View>
            ))}
          </View>
        </Section>

        <CaseAgreementSection singularCase="locative" />

        <GrammarTestButton route="Locative" />
        <TopicExamButton route="Locative" />

        <View style={{ height: tabBarHeight + spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  icon,
  iconColor,
  title,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  children: ReactNode;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={iconColor} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function FormRow({
  example,
  highlight = false,
  withPreposition = true,
}: {
  example: NounExample;
  highlight?: boolean;
  /** Düzensizlerde edat gösterilmez: "sto" bir yer değil, "u stolu" yanlış öğretirdi. */
  withPreposition?: boolean;
}) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { combinedMeaning } = useWordText();

  return (
    <View style={styles.formRow}>
      <View style={styles.formWordBlock}>
        <SerbianText style={styles.formNominative} inline>
          {example.word.serbian.toLowerCase()}
        </SerbianText>
        <Text style={styles.formTr}>{combinedMeaning(example.word)}</Text>
      </View>
      <Ionicons name="arrow-forward" size={16} color={colors.text.placeholder} />
      <SerbianText style={[styles.formLocative, highlight && styles.formLocativeChanged]} inline>
        {withPreposition ? placePhrase(example) : locativeOf(example)}
      </SerbianText>
      <GenderBadge gender={example.noun.gender} pluralOnly={example.noun.pluralOnly} />
    </View>
  );
}

function ContrastRow({ question, sentence, meaning }: { question: string; sentence: string; meaning: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.formRow}>
      <SerbianText style={styles.contrastQuestion} inline>
        {question}
      </SerbianText>
      <View style={styles.formWordBlock}>
        <SerbianText style={styles.formNominative} inline>
          {sentence}
        </SerbianText>
        <Text style={styles.formTr}>{meaning}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      lineHeight: 20,
    },

    section: { marginTop: spacing.xl },
    sectionHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    sectionTitle: {
      flexShrink: 1,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
    },
    sectionDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },

    list: {
      marginTop: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      paddingHorizontal: spacing.md,
    },
    formRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: 52,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.default,
    },
    formWordBlock: { flexGrow: 1, flexShrink: 1 },
    formNominative: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.primary },
    formTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    formLocative: {
      minWidth: 72,
      textAlign: 'right' as const,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.secondary,
    },
    formLocativeChanged: { color: colors.brand.primary },
    contrastQuestion: {
      minWidth: 56,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.brand.primary,
    },

    pillRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm, marginTop: spacing.md },
    pill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
    },
    pillText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
  };
}
