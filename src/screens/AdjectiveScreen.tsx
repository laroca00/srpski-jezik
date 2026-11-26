import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge } from '@components/GenderBadge';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { adjectivePhrase, type AdjectiveForms } from '@utils/adjective';
import { ADJECTIVE_EXCEPTION_IDS, ADJECTIVE_IDS, getAdjectiveException, getAdjectiveForms } from '@data/adjectiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { pick } from '@utils/localize';
import type { Gender } from '@/types/grammar';
import type { VocabularyItem } from '@/types/vocabulary';

/** Üç cinsin örneği: telefon (eril), knjiga (dişil), jaje (nötr). */
const GENDER_EXAMPLE_NOUN_IDS = ['objects_004', 'objects_003', 'food_016'];
const SHOWCASE_ID = 'adjectives_005'; // Nov
const FLEETING_IDS = ['adjectives_003', 'adjectives_015', 'adjectives_016']; // Dobar, Srećan, Umoran
const SOFT_IDS = ['adjectives_004']; // Loš
/** Sonu yanıltan isimler: deda (eril, -a), auto (eril, -o), jesen (dişil, ünsüz). */
const TRAP_PAIRS: [adjectiveId: string, nounId: string][] = [
  ['adjectives_016', 'family_013'],
  ['adjectives_005', 'objects_005'],
  ['adjectives_007', 'calendar_010'],
];

interface AdjectiveExample {
  word: VocabularyItem;
  forms: AdjectiveForms;
}

const byId = (id: string) => INITIAL_VOCABULARY.find((item) => item.id === id);

function examplesFor(ids: string[]): AdjectiveExample[] {
  return ids.flatMap((id) => {
    const word = byId(id);
    const forms = word ? getAdjectiveForms(word.id, word.serbian) : undefined;
    return word && forms ? [{ word, forms }] : [];
  });
}

/**
 * Sıfat uyumu başvuru ekranı. Biçimler sabit yazılmaz, `agreeAdjective` ile
 * türetilir (bkz. AccusativeScreen'deki aynı ilke): kural değişirse ekran
 * ondan ayrı düşmesin.
 */
export function AdjectiveScreen(_props: LessonsStackScreenProps<'Adjective'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.adjectiveScreen;
  const showcase = examplesFor([SHOWCASE_ID])[0];

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{copy.intro}</Text>

        <Section icon="color-palette-outline" iconColor={colors.brand.primary} title={copy.threeTitle}>
          <Text style={styles.sectionDescription}>{copy.threeDescription}</Text>
          {showcase && (
            <View style={styles.list}>
              {GENDER_EXAMPLE_NOUN_IDS.map((nounId) => {
                const nounWord = byId(nounId);
                const noun = nounWord ? getNounGender(nounWord.id, nounWord.serbian, nounWord.category) : undefined;
                if (!nounWord || !noun) return null;
                return (
                  <PhraseRow
                    key={nounId}
                    phrase={adjectivePhrase(showcase.forms, noun.gender, nounWord.serbian)}
                    gender={noun.gender}
                  />
                );
              })}
            </View>
          )}
        </Section>

        <Section icon="cut-outline" iconColor={colors.brand.secondary} title={copy.fleetingTitle}>
          <Text style={styles.sectionDescription}>{copy.fleetingDescription}</Text>
          <View style={styles.list}>
            {examplesFor(FLEETING_IDS).map((example) => (
              <FormsRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="swap-vertical-outline" iconColor={colors.brand.secondary} title={copy.softTitle}>
          <Text style={styles.sectionDescription}>{copy.softDescription}</Text>
          <View style={styles.list}>
            {examplesFor(SOFT_IDS).map((example) => (
              <FormsRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <Section icon="bookmark-outline" iconColor={colors.feedback.error} title={copy.irregularTitle}>
          <Text style={styles.sectionDescription}>{copy.irregularDescription}</Text>
          <View style={styles.list}>
            {examplesFor(ADJECTIVE_EXCEPTION_IDS).map((example) => {
              const exception = getAdjectiveException(example.word.id);
              return (
                <FormsRow
                  key={example.word.id}
                  example={example}
                  note={exception ? pick(language, exception.noteTr, exception.noteEn) : undefined}
                />
              );
            })}
          </View>
        </Section>

        <Section icon="warning-outline" iconColor={colors.feedback.error} title={copy.trapTitle}>
          <Text style={styles.sectionDescription}>{copy.trapDescription}</Text>
          <View style={styles.list}>
            {TRAP_PAIRS.map(([adjectiveId, nounId]) => {
              const adjective = examplesFor([adjectiveId])[0];
              const nounWord = byId(nounId);
              const noun = nounWord ? getNounGender(nounWord.id, nounWord.serbian, nounWord.category) : undefined;
              if (!adjective || !nounWord || !noun) return null;
              return (
                <PhraseRow
                  key={nounId}
                  phrase={adjectivePhrase(adjective.forms, noun.gender, nounWord.serbian)}
                  gender={noun.gender}
                />
              );
            })}
          </View>
        </Section>

        <Section icon="list-outline" iconColor={colors.text.secondary} title={copy.allTitle(ADJECTIVE_IDS.length)}>
          <View style={styles.list}>
            {examplesFor(ADJECTIVE_IDS).map((example) => (
              <FormsRow key={example.word.id} example={example} />
            ))}
          </View>
        </Section>

        <GrammarTestButton route="Adjective" />

        <TopicExamButton route="Adjective" />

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

/** Sıfat + anlam solda, üç cins biçim sağda. */
function FormsRow({ example, note }: { example: AdjectiveExample; note?: string }) {
  const styles = useThemedStyles(createStyles);
  const { combinedMeaning } = useWordText();
  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <View style={styles.wordBlock}>
          <SerbianText style={styles.word} inline>
            {example.forms.m}
          </SerbianText>
          <Text style={styles.meaning}>{combinedMeaning(example.word)}</Text>
        </View>
        <SerbianText style={styles.forms} inline>
          {`${example.forms.f} · ${example.forms.n}`}
        </SerbianText>
      </View>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );
}

/** Uyumlu öbek ("crvena jakna") + ismin cinsiyet rozeti. */
function PhraseRow({ phrase, gender }: { phrase: string; gender: Gender }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.row, styles.rowMain]}>
      <SerbianText style={[styles.word, styles.phrase]} inline>
        {phrase}
      </SerbianText>
      <GenderBadge gender={gender} />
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
    row: {
      minHeight: 52,
      justifyContent: 'center' as const,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.default,
    },
    rowMain: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    wordBlock: { flexGrow: 1, flexShrink: 1 },
    word: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.primary },
    phrase: { flexGrow: 1, flexShrink: 1 },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    forms: {
      textAlign: 'right' as const,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.brand.primary,
    },
    note: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },
  };
}
