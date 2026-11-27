import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseSection, CaseSentenceRow } from '@components/grammar/CaseParts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLocale } from '@context/LocaleContext';
import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  FEW_EXAMPLES,
  INSERT_A_EXAMPLES,
  IRREGULAR_EXAMPLES,
  MANY_EXAMPLES,
  ONE_EXAMPLES,
  PRICE_SENTENCES,
  TIME_SENTENCES,
  type CountExample,
  type CountSentence,
} from '@data/countData';
import { countNounFor, countPhrase, fillCountSentence, type CountNoun } from '@utils/numbers';

/** Veri testle sabit (numbers.test): her örnek kimliği sayılabilen bir isim. */
function itemOf(id: string): CountNoun {
  const item = countNounFor(id);
  if (!item) throw new Error(`Sayılabilen isim değil: ${id}`);
  return item;
}

/**
 * Sayı + isim başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı `CaseParts`
 * düzeni). Her ifade `utils/numbers` kuralından kurulur: ekranda hiçbir
 * biçim elle yazılmaz.
 */
export function NumbersScreen(_props: LessonsStackScreenProps<'Numbers'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.numbersScreen;

  const meaningOf = (id: string) => {
    const word = INITIAL_VOCABULARY.find((item) => item.id === id);
    return word ? (language === 'en' ? word.english : word.turkish) : '';
  };

  const phraseRows = (examples: CountExample[], withLead: boolean) =>
    examples.map(({ n, id }) => (
      <CaseSentenceRow
        key={`${n}-${id}`}
        lead={withLead ? String(n) : itemOf(id).noun}
        sentence={countPhrase(n, itemOf(id))}
        caption={meaningOf(id)}
      />
    ));

  const sentenceRows = (sentences: CountSentence[]) =>
    sentences.map((sentence) => (
      <CaseSentenceRow
        key={`${sentence.template}-${sentence.n}`}
        sentence={fillCountSentence(sentence.template, sentence.n, itemOf(sentence.id))}
        caption={language === 'en' ? sentence.english : sentence.turkish}
      />
    ));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="ellipse-outline" iconColor={colors.brand.primary} title={copy.oneTitle} description={copy.oneDescription}>
          {phraseRows(ONE_EXAMPLES, true)}
        </CaseSection>

        <CaseSection icon="copy-outline" iconColor={colors.brand.primary} title={copy.fewTitle} description={copy.fewDescription}>
          {phraseRows(FEW_EXAMPLES, true)}
        </CaseSection>

        <CaseSection icon="apps-outline" iconColor={colors.brand.primary} title={copy.manyTitle} description={copy.manyDescription}>
          {phraseRows(MANY_EXAMPLES, true)}
        </CaseSection>

        <CaseSection icon="add-circle-outline" iconColor={colors.brand.secondary} title={copy.insertTitle} description={copy.insertDescription}>
          {phraseRows(INSERT_A_EXAMPLES, false)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {phraseRows(IRREGULAR_EXAMPLES, false)}
        </CaseSection>

        <CaseSection icon="cash-outline" iconColor={colors.accent.slateBlue} title={copy.priceTitle} description={copy.priceDescription}>
          {sentenceRows(PRICE_SENTENCES)}
        </CaseSection>

        <CaseSection icon="time-outline" iconColor={colors.accent.slateBlue} title={copy.timeTitle} description={copy.timeDescription}>
          {sentenceRows(TIME_SENTENCES)}
        </CaseSection>

        <GrammarTestButton route="Numbers" />

        <TopicExamButton route="Numbers" />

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
