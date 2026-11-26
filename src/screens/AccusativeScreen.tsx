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
import { ACCUSATIVE_FRAMES, toAccusative } from '@utils/accusative';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { NounGender } from '@/types/grammar';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import type { VocabularyItem } from '@/types/vocabulary';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const CHANGING_IDS = ['food_003', 'objects_003', 'food_002', 'food_019'];
const UNCHANGED_IDS = ['food_001', 'objects_014', 'food_005', 'food_025', 'food_021'];
const TRAP_IDS = ['objects_008', 'objects_030'];

interface NounExample {
  word: VocabularyItem;
  noun: NounGender;
}

function examplesFor(ids: string[]): NounExample[] {
  return ids.flatMap((id) => {
    const word = INITIAL_VOCABULARY.find((item) => item.id === id);
    const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
    return word && noun ? [{ word, noun }] : [];
  });
}

/**
 * Akuzatif başvuru ekranı. Örneklerin akuzatif biçimleri sabit yazılmaz,
 * `toAccusative` ile türetilir — ekranda anlatılan şey kuralın kendisi; kural
 * değişirse ekran ondan ayrı düşmesin.
 */
export function AccusativeScreen(_props: LessonsStackScreenProps<'Accusative'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.accusativeScreen;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{copy.intro}</Text>

        <Section icon="arrow-redo-outline" iconColor={colors.brand.primary} title={copy.changingTitle}>
          <Text style={styles.sectionDescription}>{copy.changingDescription}</Text>
          <View style={styles.list}>
            {examplesFor(CHANGING_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} highlight />
            ))}
          </View>
        </Section>

        <Section icon="remove-circle-outline" iconColor={colors.text.secondary} title={copy.unchangedTitle}>
          <Text style={styles.sectionDescription}>{copy.unchangedDescription}</Text>
          <View style={styles.list}>
            {examplesFor(UNCHANGED_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="warning-outline" iconColor={colors.feedback.error} title={copy.trapTitle}>
          <Text style={styles.sectionDescription}>{copy.trapDescription}</Text>
          <View style={styles.list}>
            {examplesFor(TRAP_IDS).map((example) => (
              <FormRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="chatbubble-ellipses-outline" iconColor={colors.brand.secondary} title={copy.framesTitle}>
          <Text style={styles.sectionDescription}>{copy.framesDescription}</Text>
          <View style={styles.frameRow}>
            {ACCUSATIVE_FRAMES.map((frame) => (
              <View key={frame.verb} style={styles.framePill}>
                <SerbianText style={styles.frameVerb} inline>
                  {`${frame.verb} ${toAccusative('kafa', { gender: 'f' })}`}
                </SerbianText>
                <Text style={styles.frameTr}>{copy.frameMeanings[frame.verb]}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section icon="paw-outline" iconColor={colors.text.secondary} title={copy.animateTitle}>
          <Text style={styles.sectionDescription}>
            {copy.animateDescription(toAccusative('brat', { gender: 'm', animate: true }))}
          </Text>
        </Section>

        <CaseAgreementSection singularCase="accusative" />

        <GrammarTestButton route="Accusative" />
        <TopicExamButton route="Accusative" />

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

function FormRow({ example, highlight = false }: { example: NounExample; highlight?: boolean }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { combinedMeaning } = useWordText();
  const accusative = toAccusative(example.word.serbian, example.noun).toLowerCase();

  return (
    <View style={styles.formRow}>
      <View style={styles.formWordBlock}>
        <SerbianText style={styles.formNominative} inline>
          {example.word.serbian.toLowerCase()}
        </SerbianText>
        <Text style={styles.formTr}>{combinedMeaning(example.word)}</Text>
      </View>
      <Ionicons name="arrow-forward" size={16} color={colors.text.placeholder} />
      <SerbianText style={[styles.formAccusative, highlight && styles.formAccusativeChanged]} inline>
        {accusative}
      </SerbianText>
      <GenderBadge gender={example.noun.gender} pluralOnly={example.noun.pluralOnly} />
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
    formAccusative: {
      minWidth: 72,
      textAlign: 'right' as const,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.secondary,
    },
    formAccusativeChanged: { color: colors.brand.primary },

    frameRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm, marginTop: spacing.md },
    framePill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
    },
    frameVerb: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    frameTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
