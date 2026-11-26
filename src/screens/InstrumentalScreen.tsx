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
import { toInstrumental } from '@utils/instrumental';
import { useT } from '@context/LocaleContext';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const MASCULINE_IDS = ['places_001', 'travel_011', 'family_005', 'travel_002', 'objects_004', 'objects_005', 'places_002', 'food_005'];
const SOFT_IDS = ['family_014', 'family_009', 'food_004', 'objects_014', 'places_009', 'objects_013', 'places_013', 'body_009'];
const FEMININE_IDS = ['places_003', 'food_003', 'family_006', 'family_002', 'shopping_008'];
const FEMININE_OTHER_IDS = ['calendar_010', 'numbers_028', 'food_021'];
const IRREGULAR_IDS = ['objects_006', 'places_004', 'family_003', 'family_011', 'numbers_029', 'calendar_005'];

function instrumentalOf({ word, noun }: NounExample): string {
  return toInstrumental(word.serbian, noun).toLowerCase();
}

type Use = 'person' | 'transport' | 'tool' | 'pairing' | 'position';

/** Beş kalıbın örnek cümleleri; isimler kuraldan çekilir, ekranda biçim yazılmaz. */
function usageSentences(): { key: Use; sentence: string }[] {
  const i = (id: string) => {
    const example = exampleFor(id);
    return example ? instrumentalOf(example) : '';
  };
  return [
    { key: 'person', sentence: `Idem sa ${i('family_005')}, pričam sa ${i('family_014')}` },
    { key: 'transport', sentence: `Idem ${i('travel_001')}, putujem ${i('travel_002')}` },
    { key: 'tool', sentence: `Pišem ${i('objects_015')}, plaćam ${i('shopping_008')}` },
    { key: 'pairing', sentence: `Kafa sa ${i('food_005')}, čaj sa ${i('produce_013')}` },
    { key: 'position', sentence: `Za ${i('objects_006')}, pred ${i('places_003')}` },
  ];
}

/**
 * İnstrumental başvuru ekranı. Biçimler sabit yazılmaz, `toInstrumental` ile
 * türetilir (GenitiveScreen'deki ilke).
 */
export function InstrumentalScreen(_props: LessonsStackScreenProps<'Instrumental'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.instrumentalScreen;

  const formRows = (ids: string[], highlight = false) =>
    examplesFor(ids).map((example) => (
      <CaseFormRow key={example.word.id} example={example} form={instrumentalOf(example)} highlight={highlight} />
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

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.masculineTitle} description={copy.masculineDescription}>
          {formRows(MASCULINE_IDS)}
        </CaseSection>

        <CaseSection icon="swap-horizontal-outline" iconColor={colors.brand.secondary} title={copy.softTitle} description={copy.softDescription}>
          {formRows(SOFT_IDS, true)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(FEMININE_IDS)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineOtherTitle} description={copy.feminineOtherDescription}>
          {formRows(FEMININE_OTHER_IDS)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {formRows(IRREGULAR_IDS, true)}
        </CaseSection>

        <CaseAgreementSection singularCase="instrumental" />

        <GrammarTestButton route="Instrumental" />
        <TopicExamButton route="Instrumental" />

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
