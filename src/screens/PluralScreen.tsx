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
  FEMININE_NEUTER_EXAMPLES,
  IRREGULAR_PLURAL_EXAMPLES,
  LONG_MASCULINE_EXAMPLES,
  PLURAL_SENTENCES,
  SHORT_MASCULINE_EXAMPLES,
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
 * Çoğul yalın ve akuzatif başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı
 * `CaseParts` düzeni). Her biçim `utils/plural` kuralından ya da veri
 * istisnasından kurulur: ekranda hiçbir biçim elle yazılmaz.
 */
export function PluralScreen(_props: LessonsStackScreenProps<'Plural'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.pluralScreen;

  const formRows = (ids: string[], show: (forms: PluralForms) => string) =>
    ids.flatMap((id) => {
      const example = exampleFor(id);
      return example ? [<CaseFormRow key={id} example={example} form={show(formsOf(id))} highlight />] : [];
    });

  const bothForms = (forms: PluralForms) =>
    forms.nominative === forms.accusative ? forms.nominative : `${forms.nominative} / ${forms.accusative}`;

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="flower-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(FEMININE_NEUTER_EXAMPLES, (forms) => forms.nominative)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.shortTitle} description={copy.shortDescription}>
          {formRows(SHORT_MASCULINE_EXAMPLES, (forms) => forms.nominative)}
        </CaseSection>

        <CaseSection icon="albums-outline" iconColor={colors.brand.primary} title={copy.longTitle} description={copy.longDescription}>
          {formRows(LONG_MASCULINE_EXAMPLES, (forms) => forms.nominative)}
        </CaseSection>

        <CaseSection icon="arrow-redo-outline" iconColor={colors.brand.secondary} title={copy.accusativeTitle} description={copy.accusativeDescription}>
          {[...SHORT_MASCULINE_EXAMPLES.slice(0, 2), ...LONG_MASCULINE_EXAMPLES.slice(0, 4)].map((id) => {
            const forms = formsOf(id);
            return (
              <CaseSentenceRow
                key={id}
                lead={forms.nominative}
                sentence={fillPluralSentence('Vidim ___.', forms.accusative)}
                caption={`${copy.nominativeLabel} → ${copy.accusativeLabel}`}
              />
            );
          })}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {formRows(IRREGULAR_PLURAL_EXAMPLES, bothForms)}
        </CaseSection>

        <CaseSection icon="chatbubble-ellipses-outline" iconColor={colors.accent.slateBlue} title={copy.sentencesTitle} description={copy.sentencesDescription}>
          {PLURAL_SENTENCES.map((sentence) => (
            <CaseSentenceRow
              key={`${sentence.template}-${sentence.id}`}
              sentence={fillPluralSentence(sentence.template, formsOf(sentence.id)[sentence.case])}
              caption={language === 'en' ? sentence.english : sentence.turkish}
            />
          ))}
        </CaseSection>

        <GrammarTestButton route="Plural" />

        <TopicExamButton route="Plural" />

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
