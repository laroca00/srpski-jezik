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
import {
  LONG_EXAMPLES,
  MI_EXAMPLES,
  SHORT_EXAMPLES,
  getPronoun,
  type PronounCase,
  type PronounExample,
  type PronounId,
} from '@data/pronounData';
import { fillPronounTemplate, joinClitics, pronounForm } from '@utils/pronouns';

/** Tablodaki satırlar: aynı biçimleri alan zamirler (on / ono, oni / one) tek satırda. */
const ROWS: PronounId[][] = [['ja'], ['ti'], ['on', 'ono'], ['ona'], ['mi'], ['vi'], ['oni', 'one'], ['sebe']];

type OrderKey = 'give' | 'mama' | 'past' | 'like';

/** Klitik sırası örnekleri: sıra `joinClitics` kuralından gelir, ekranda elle dizilmez. */
function orderSentences(): { key: OrderKey; sentence: string }[] {
  const it = { form: pronounForm('on', 'accusative', 'short'), role: 'accusative' as const };
  const toMe = { form: pronounForm('ja', 'dative', 'short'), role: 'dative' as const };
  return [
    { key: 'give', sentence: `Dajem ${joinClitics([it, { form: pronounForm('ti', 'dative', 'short'), role: 'dative' }])}.` },
    { key: 'mama', sentence: `Mama ${joinClitics([it, toMe])} daje.` },
    { key: 'past', sentence: `Dao ${joinClitics([{ form: 'je', role: 'auxiliary_je' }, it, toMe])}.` },
    { key: 'like', sentence: `Sviđa ${joinClitics([{ form: pronounForm('sebe', 'accusative', 'short'), role: 'reflexive' }, toMe])}.` },
  ];
}

/**
 * Şahıs zamirleri başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı
 * `CaseParts` düzeni). Biçimler `data/pronounData` tablosundan, örnek
 * cümleler şablondan doldurulur: ekranda hiçbir biçim elle yazılmaz.
 */
export function PronounScreen(_props: LessonsStackScreenProps<'Pronouns'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.pronounScreen;

  const caption = (ids: PronounId[]) =>
    ids.map((id) => (language === 'en' ? getPronoun(id).english : getPronoun(id).turkish)).join(' / ');
  const lead = (ids: PronounId[]) => ids.join(' / ');

  const pair = (id: PronounId, pronounCase: PronounCase) => {
    const forms = getPronoun(id).forms[pronounCase];
    return forms.short && forms.short !== forms.long ? `${forms.long} · ${forms.short}` : forms.long;
  };

  const tableRows = (pronounCase: PronounCase) =>
    ROWS.map((ids) => {
      const first = ids[0];
      const genitive = getPronoun(first).forms.genitive.long;
      const note =
        pronounCase === 'accusative' && genitive !== getPronoun(first).forms.accusative.long ? ` (${copy.genitiveNote(genitive)})` : '';
      return <CaseSentenceRow key={first} lead={lead(ids)} sentence={`${pair(first, pronounCase)}${note}`} caption={caption(ids)} />;
    });

  const exampleRows = (examples: PronounExample[]) =>
    examples.map((example) => (
      <CaseSentenceRow
        key={example.template}
        sentence={fillPronounTemplate(example.template)}
        caption={language === 'en' ? example.english : example.turkish}
      />
    ));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="arrow-redo-outline" iconColor={colors.brand.primary} title={copy.accusativeTitle} description={copy.accusativeDescription}>
          {tableRows('accusative')}
        </CaseSection>

        <CaseSection icon="gift-outline" iconColor={colors.brand.primary} title={copy.dativeTitle} description={copy.dativeDescription}>
          {tableRows('dative')}
        </CaseSection>

        <CaseSection icon="people-outline" iconColor={colors.brand.primary} title={copy.instrumentalTitle} description={copy.instrumentalDescription}>
          {tableRows('instrumental')}
        </CaseSection>

        <CaseSection icon="flash-outline" iconColor={colors.brand.secondary} title={copy.shortTitle} description={copy.shortDescription}>
          {exampleRows(SHORT_EXAMPLES)}
        </CaseSection>

        <CaseSection icon="megaphone-outline" iconColor={colors.brand.secondary} title={copy.longTitle} description={copy.longDescription}>
          {exampleRows(LONG_EXAMPLES)}
        </CaseSection>

        <CaseSection icon="list-outline" iconColor={colors.accent.slateBlue} title={copy.orderTitle} description={copy.orderDescription}>
          {orderSentences().map((item) => (
            <CaseSentenceRow key={item.key} sentence={item.sentence} caption={copy.orderCaptions[item.key]} />
          ))}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.miTitle} description={copy.miDescription}>
          {exampleRows(MI_EXAMPLES)}
        </CaseSection>

        <GrammarTestButton route="Pronouns" />

        <TopicExamButton route="Pronouns" />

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
