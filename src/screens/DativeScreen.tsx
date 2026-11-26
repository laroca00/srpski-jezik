import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { CaseAgreementSection } from '@components/grammar/CaseAgreementSection';
import { CaseFormRow, CaseSection, CaseSentenceRow, exampleFor, examplesFor, type NounExample } from '@components/grammar/CaseParts';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { toDative } from '@utils/dative';
import { useT } from '@context/LocaleContext';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const MASCULINE_IDS = ['family_005', 'family_007', 'family_014', 'jobs_002', 'restaurant_001', 'places_001', 'places_002', 'places_013'];
const FEMININE_IDS = ['family_006', 'family_010', 'places_003', 'family_013', 'home_019', 'calendar_010'];
const SIBILARIZATION_IDS = ['family_002', 'objects_003', 'places_007', 'body_002'];
const IRREGULAR_IDS = ['family_003', 'family_011', 'family_012', 'family_008', 'family_004', 'places_004'];

function dativeOf({ word, noun }: NounExample): string {
  return toDative(word.serbian, noun).toLowerCase();
}

type Use = 'give' | 'help' | 'write' | 'toward';

/** Kalıpların örnek cümleleri; isimler kuraldan çekilir, ekranda biçim yazılmaz. */
function usageSentences(): { key: Use; sentence: string }[] {
  const d = (id: string) => {
    const example = exampleFor(id);
    return example ? dativeOf(example) : '';
  };
  return [
    { key: 'give', sentence: `Dajem poklon ${d('family_005')}` },
    { key: 'help', sentence: `Pomažem ${d('family_002')}` },
    { key: 'write', sentence: `Pišem pismo ${d('family_014')}` },
    { key: 'toward', sentence: `Idem prema ${d('places_003')}` },
  ];
}

/**
 * Datif başvuru ekranı. Biçimler sabit yazılmaz, `toDative` ile türetilir
 * (GenitiveScreen'deki ilke). Datifin biçimleri lokativle aynı olduğu için
 * ayrı bir "lokativle aynı" bölümü bunu açıkça söyler.
 */
export function DativeScreen(_props: LessonsStackScreenProps<'Dative'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.dativeScreen;
  const brother = exampleFor('family_005');
  const brotherDative = brother ? dativeOf(brother) : '';

  const formRows = (ids: string[], highlight = false) =>
    examplesFor(ids).map((example) => (
      <CaseFormRow key={example.word.id} example={example} form={dativeOf(example)} highlight={highlight} />
    ));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="list-outline" iconColor={colors.brand.primary} title={copy.usesTitle} description={copy.usesDescription}>
          {usageSentences().map((item) => (
            <CaseSentenceRow key={item.key} sentence={item.sentence} caption={copy.uses[item.key]} />
          ))}
        </CaseSection>

        <CaseSection icon="git-compare-outline" iconColor={colors.accent.slateBlue} title={copy.sameAsLocativeTitle} description={copy.sameAsLocativeDescription}>
          <CaseSentenceRow sentence={`Dajem poklon ${brotherDative}`} caption={t.nav.dative} />
          <CaseSentenceRow sentence={`Pričamo o ${brotherDative}`} caption={t.nav.locative} />
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.masculineTitle} description={copy.masculineDescription}>
          {formRows(MASCULINE_IDS)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(FEMININE_IDS)}
        </CaseSection>

        <CaseSection icon="swap-horizontal-outline" iconColor={colors.brand.secondary} title={copy.sibilarizationTitle} description={copy.sibilarizationDescription}>
          {formRows(SIBILARIZATION_IDS, true)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {formRows(IRREGULAR_IDS, true)}
        </CaseSection>

        <CaseAgreementSection singularCase="dative" />

        <GrammarTestButton route="Dative" />
        <TopicExamButton route="Dative" />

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
