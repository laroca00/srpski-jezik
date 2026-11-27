import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge, genderColor } from '@components/GenderBadge';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { GENDER_LABEL_SR, GENDER_PRONOUN, GENDER_RULES, predictGenderFromEnding } from '@utils/gender';
import { GENDER_EXCEPTION_IDS, getGenderException } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { Gender } from '@/types/grammar';
import { useLocale } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { localized } from '@utils/localize';

export function GenderScreen(_props: LessonsStackScreenProps<'Gender'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const { combinedMeaning } = useWordText();
  const copy = t.genderScreen;

  const exceptions = GENDER_EXCEPTION_IDS.map((id) => {
    const word = INITIAL_VOCABULARY.find((item) => item.id === id);
    const exception = getGenderException(id);
    return word && exception ? { word, exception } : null;
  }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{copy.intro}</Text>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkmark-circle-outline" size={18} color={colors.brand.primary} />
            <Text style={styles.sectionTitle}>{copy.ruleTitle}</Text>
          </View>
          <Text style={styles.sectionDescription}>{copy.ruleDescription}</Text>

          <View style={styles.ruleList}>
            {GENDER_RULES.map((rule) => (
              <RuleCard
                key={rule.gender}
                gender={rule.gender}
                ending={copy.endings[rule.gender]}
                exampleLatin={rule.exampleLatin}
                exampleMeaning={localized(rule, 'example', language)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="warning-outline" size={18} color={colors.feedback.error} />
            <Text style={styles.sectionTitle}>{copy.exceptionsTitle}</Text>
            <Text style={styles.sectionCount}>{exceptions.length}</Text>
          </View>
          <Text style={styles.sectionDescription}>{copy.exceptionsDescription}</Text>

          <View style={styles.exceptionList}>
            {exceptions.map(({ word, exception }) => (
              <View key={word.id} style={styles.exceptionCard}>
                <View style={styles.exceptionHeader}>
                  <View style={styles.exceptionWordBlock}>
                    <SerbianText style={styles.exceptionWord} inline>
                      {word.serbian}
                    </SerbianText>
                    <Text style={styles.exceptionTr}>{combinedMeaning(word)}</Text>
                  </View>
                  <GenderBadge gender={exception.gender} pluralOnly={exception.pluralOnly} />
                </View>
                <Text style={styles.exceptionNote}>{localized(exception, 'note', language)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb-outline" size={18} color={colors.brand.secondary} />
            <Text style={styles.sectionTitle}>{copy.whyTitle}</Text>
          </View>
          <Text style={styles.sectionDescription}>{copy.whyDescription}</Text>
          <View style={styles.pronounRow}>
            {(['m', 'f', 'n'] as Gender[]).map((gender) => (
              <View key={gender} style={[styles.pronounCard, { borderColor: genderColor(colors, gender) }]}>
                <Text style={[styles.pronounValue, { color: genderColor(colors, gender) }]}>
                  {GENDER_PRONOUN[gender]}
                </Text>
                <Text style={styles.pronounLabel}>{GENDER_LABEL_SR[gender]}</Text>
              </View>
            ))}
          </View>
        </View>

        <GrammarTestButton route="Gender" />

        <TopicExamButton route="Gender" />

        <View style={{ height: tabBarHeight + spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------

function RuleCard({
  gender,
  ending,
  exampleLatin,
  exampleMeaning,
}: {
  gender: Gender;
  ending: string;
  exampleLatin: string;
  exampleMeaning: string;
}) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();

  // Örnek kelimenin cinsiyetini SAF KURALDAN türet: ekranda anlatılan şey
  // kuralın kendisi, istisna listesi değil. Sabit yazılsaydı içerik kayınca
  // ekran yanlış öğretmeye devam ederdi.
  const ruleGender = predictGenderFromEnding(exampleLatin);

  return (
    <View style={[styles.ruleCard, { borderLeftColor: genderColor(colors, gender) }]}>
      <View style={styles.ruleTop}>
        <Text style={styles.ruleEnding}>{ending}</Text>
        <GenderBadge gender={ruleGender} />
      </View>
      <View style={styles.ruleExample}>
        <SerbianText style={styles.ruleExampleWord} inline>
          {exampleLatin}
        </SerbianText>
        <Text style={styles.ruleExampleTr}>{exampleMeaning}</Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------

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
      flex: 1,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
    },
    sectionCount: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.placeholder },
    sectionDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },

    ruleList: { marginTop: spacing.md, gap: spacing.sm },
    ruleCard: {
      padding: spacing.md,
      borderRadius: radius.xl,
      borderLeftWidth: 3,
      backgroundColor: colors.background.secondary,
      gap: spacing.sm,
    },
    ruleTop: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    ruleEnding: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    ruleExample: { flexDirection: 'row' as const, alignItems: 'baseline' as const, gap: spacing.sm },
    ruleExampleWord: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary },
    ruleExampleTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },

    exceptionList: { marginTop: spacing.md, gap: spacing.sm },
    exceptionCard: {
      padding: spacing.md,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.feedback.error,
      backgroundColor: colors.background.secondary,
      gap: spacing.sm,
    },
    exceptionHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: spacing.sm },
    exceptionWordBlock: { flex: 1 },
    exceptionWord: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    exceptionTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    exceptionNote: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      lineHeight: 17,
    },

    pronounRow: { flexDirection: 'row' as const, gap: spacing.sm, marginTop: spacing.md },
    pronounCard: {
      flex: 1,
      alignItems: 'center' as const,
      paddingVertical: spacing.md,
      borderRadius: radius.xl,
      borderWidth: 1,
      gap: 2,
    },
    pronounValue: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2 },
    pronounLabel: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },
  };
}
