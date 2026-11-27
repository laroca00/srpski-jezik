import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import type { Person } from '@/types/grammar';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseSection, CaseSentenceRow } from '@components/grammar/CaseParts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useLocale } from '@context/LocaleContext';
import { getConjugation } from '@data/conjugationData';
import { BITI_ID, FUSED_NEGATIVES, HTETI_ID, IMATI_ID, NEGATION_FRAMES, type NegationFrame } from '@data/negationData';
import { fillNegationFrame, hasFusedNegative } from '@utils/negation';

const PERSONS: Person[] = ['ja', 'ti', 'on', 'mi', 'vi', 'oni'];
const FUSED_ORDER = [BITI_ID, IMATI_ID, HTETI_ID];

const isShortAnswer = (frame: NegationFrame) => frame.sentence.includes('—');

/**
 * Olumsuzluk ve soru başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı
 * `CaseParts` düzeni). Tablo `data/negationData`dan, örnek cümleler
 * kalıplardan `utils/negation` kuralıyla doldurulur: ekranda hiçbir biçim
 * elle yazılmaz.
 */
export function NegationScreen(_props: LessonsStackScreenProps<'Negation'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.negationScreen;

  const frameRows = (filter: (frame: NegationFrame) => boolean) =>
    NEGATION_FRAMES.filter(filter).map((frame) => (
      <CaseSentenceRow
        key={`${frame.kind}-${frame.sentence}`}
        sentence={fillNegationFrame(frame)}
        caption={language === 'en' ? frame.english : frame.turkish}
      />
    ));

  const fusedRows = PERSONS.map((person) => (
    <CaseSentenceRow
      key={person}
      lead={person}
      sentence={FUSED_ORDER.map((id) => FUSED_NEGATIVES[id][person]).join(' · ')}
      caption={FUSED_ORDER.map((id) => getConjugation(id)?.forms[person] ?? '').join(' · ')}
    />
  ));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="close-circle-outline" iconColor={colors.brand.primary} title={copy.fusedTitle} description={copy.fusedDescription}>
          {fusedRows}
          {frameRows((frame) => frame.kind === 'negative' && hasFusedNegative(frame.verbId) && !isShortAnswer(frame))}
        </CaseSection>

        <CaseSection icon="remove-circle-outline" iconColor={colors.brand.primary} title={copy.separateTitle} description={copy.separateDescription}>
          {frameRows((frame) => frame.kind === 'negative' && !hasFusedNegative(frame.verbId) && !isShortAnswer(frame))}
        </CaseSection>

        <CaseSection icon="chatbubbles-outline" iconColor={colors.brand.secondary} title={copy.answerTitle} description={copy.answerDescription}>
          {frameRows((frame) => frame.kind === 'negative' && isShortAnswer(frame))}
        </CaseSection>

        <CaseSection icon="help-circle-outline" iconColor={colors.brand.secondary} title={copy.liTitle} description={copy.liDescription}>
          {frameRows((frame) => frame.kind === 'li')}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.daLiTitle} description={copy.daLiDescription}>
          {frameRows((frame) => frame.kind === 'da_li')}
        </CaseSection>

        <CaseSection icon="search-outline" iconColor={colors.accent.slateBlue} title={copy.whTitle} description={copy.whDescription}>
          {frameRows((frame) => frame.kind === 'wh')}
        </CaseSection>

        <GrammarTestButton route="Negation" />

        <TopicExamButton route="Negation" />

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
