import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseFormRow, CaseSection, CaseSentenceRow, exampleFor, examplesFor, type NounExample } from '@components/grammar/CaseParts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { toVocative } from '@utils/vocative';
import { vocativeInput } from '@data/vocativeData';
import { useT } from '@context/LocaleContext';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const MASCULINE_IDS = ['family_005', 'family_007', 'jobs_002', 'schoolwork_030', 'jobs_013', 'schoolwork_001', 'jobs_004', 'jobs_011'];
const SOFT_IDS = ['family_009', 'family_014', 'jobs_001', 'jobs_012', 'restaurant_001', 'jobs_009'];
const FEMININE_IDS = ['family_006', 'family_002', 'family_012', 'family_008', 'schoolwork_002', 'schoolwork_048'];
const UNCHANGED_IDS = ['family_011', 'family_013', 'home_019'];
const IRREGULAR_IDS = ['family_003', 'schoolwork_047'];

function vocativeOf({ word, noun }: NounExample): string {
  return toVocative(word.serbian, vocativeInput(word.id, noun)).toLowerCase();
}

type Use = 'hello' | 'thanks' | 'excuse' | 'night';

/** Kalıpların örnek cümleleri; isimler kuraldan çekilir, ekranda biçim yazılmaz. */
function usageSentences(): { key: Use; sentence: string }[] {
  const v = (id: string) => {
    const example = exampleFor(id);
    return example ? vocativeOf(example) : '';
  };
  return [
    { key: 'hello', sentence: `Zdravo, ${v('family_005')}! Dobar dan, ${v('jobs_002')}!` },
    { key: 'thanks', sentence: `Hvala, ${v('family_006')}!` },
    { key: 'excuse', sentence: `Izvinite, ${v('schoolwork_029')}!` },
    { key: 'night', sentence: `Laku noć, ${v('family_012')}!` },
  ];
}

/**
 * Vokativ başvuru ekranı. Biçimler sabit yazılmaz, `toVocative` ile türetilir
 * (öteki hâl ekranlarındaki ilke). Örnek cümleler selamlaşma kalıplarından:
 * modülün selamlaşma ve aile dersleriyle bağı bu.
 */
export function VocativeScreen(_props: LessonsStackScreenProps<'Vocative'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.vocativeScreen;

  const formRows = (ids: string[], highlight = false) =>
    examplesFor(ids).map((example) => (
      <CaseFormRow key={example.word.id} example={example} form={vocativeOf(example)} highlight={highlight} />
    ));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="chatbubbles-outline" iconColor={colors.brand.primary} title={copy.usesTitle} description={copy.usesDescription}>
          {usageSentences().map((item) => (
            <CaseSentenceRow key={item.key} sentence={item.sentence} caption={copy.uses[item.key]} />
          ))}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.masculineTitle} description={copy.masculineDescription}>
          {formRows(MASCULINE_IDS)}
        </CaseSection>

        <CaseSection icon="swap-horizontal-outline" iconColor={colors.brand.secondary} title={copy.softTitle} description={copy.softDescription}>
          {formRows(SOFT_IDS, true)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(FEMININE_IDS)}
        </CaseSection>

        <CaseSection icon="remove-outline" iconColor={colors.accent.slateBlue} title={copy.unchangedTitle} description={copy.unchangedDescription}>
          {formRows(UNCHANGED_IDS)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {formRows(IRREGULAR_IDS, true)}
        </CaseSection>

        <GrammarTestButton route="Vocative" />
        <TopicExamButton route="Vocative" />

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
