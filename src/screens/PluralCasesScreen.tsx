import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseFormRow, CaseSection, CaseSentenceRow, exampleFor } from '@components/grammar/CaseParts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLocale } from '@context/LocaleContext';
import {
  OBLIQUE_COLLECTIVE_EXAMPLES,
  OBLIQUE_FEMININE_A_EXAMPLES,
  OBLIQUE_MASCULINE_EXAMPLES,
  OBLIQUE_OTHER_EXAMPLES,
  PLURAL_OBLIQUE_SENTENCES,
} from '@data/pluralData';
import type { PluralForms } from '@data/pluralData';
import { fillPluralSentence, pluralFor } from '@utils/plural';

/** Veri testle sabit (plural.test): her örnek kimliği çoğulu olan bir isim. */
function formsOf(id: string): PluralForms {
  const forms = pluralFor(id);
  if (!forms) throw new Error(`Çoğulu olan isim değil: ${id}`);
  return forms;
}

/**
 * Datif / lokativ / instrumental çoğul başvuru ekranı (PluralScreen ile aynı
 * `CaseParts` düzeni). Biçimler `utils/plural` kuralından ya da veri
 * istisnasından kurulur: ekranda hiçbir biçim elle yazılmaz.
 */
export function PluralCasesScreen(_props: LessonsStackScreenProps<'PluralCases'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.pluralCasesScreen;

  const formRows = (ids: string[], show: (forms: PluralForms) => string) =>
    ids.flatMap((id) => {
      const example = exampleFor(id);
      return example ? [<CaseFormRow key={id} example={example} form={show(formsOf(id))} highlight />] : [];
    });

  const oblique = (forms: PluralForms) => forms.dativeLocative;
  const fromNominative = (forms: PluralForms) => `${forms.nominative} → ${forms.dativeLocative}`;
  const bothOblique = (forms: PluralForms) => `${forms.dativeLocative} / ${forms.instrumental}`;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="flower-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(OBLIQUE_FEMININE_A_EXAMPLES, oblique)}
        </CaseSection>

        <CaseSection icon="leaf-outline" iconColor={colors.brand.primary} title={copy.otherTitle} description={copy.otherDescription}>
          {formRows(OBLIQUE_OTHER_EXAMPLES, oblique)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.masculineTitle} description={copy.masculineDescription}>
          {formRows(OBLIQUE_MASCULINE_EXAMPLES, fromNominative)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.collectiveTitle} description={copy.collectiveDescription}>
          {formRows(OBLIQUE_COLLECTIVE_EXAMPLES, bothOblique)}
        </CaseSection>

        <CaseSection icon="chatbubble-ellipses-outline" iconColor={colors.accent.slateBlue} title={copy.sentencesTitle} description={copy.sentencesDescription}>
          {PLURAL_OBLIQUE_SENTENCES.map((sentence) => (
            <CaseSentenceRow
              key={`${sentence.template}-${sentence.id}`}
              sentence={fillPluralSentence(sentence.template, formsOf(sentence.id)[sentence.case])}
              caption={language === 'en' ? sentence.english : sentence.turkish}
            />
          ))}
        </CaseSection>

        <GrammarTestButton route="PluralCases" />

        <TopicExamButton route="PluralCases" />

        <View style={{ height: tabBarHeight + spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { padding: spacing.lg },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, lineHeight: 20 },
  };
}
