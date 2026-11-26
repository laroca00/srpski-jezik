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
import { toGenitive } from '@utils/genitive';
import { toLocative } from '@utils/locative';
import { DRINK_MEASURES, originPreposition } from '@data/genitiveData';
import { locativePreposition } from '@data/locativeData';
import { useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';

/** Ekranda örnek olarak gösterilen kelimeler — hepsi kelime havuzundan. */
const MASCULINE_NEUTER_IDS = ['places_001', 'places_006', 'travel_011', 'objects_013', 'places_002', 'places_013'];
const FEMININE_IDS = ['places_003', 'objects_001', 'food_002', 'family_002'];
const FEMININE_OTHER_IDS = ['calendar_010', 'numbers_028', 'food_021'];
const SOUND_IDS = ['places_007', 'objects_003', 'health_003'];
const IRREGULAR_IDS = ['objects_006', 'places_004', 'family_011', 'calendar_005', 'numbers_029', 'family_003'];
const CONTRAST_IDS = ['places_003', 'places_008', 'places_004', 'places_013'];

function genitiveOf({ word, noun }: NounExample): string {
  return toGenitive(word.serbian, noun).toLowerCase();
}

/** Beş kalıbın örnek cümleleri; isimler kuraldan çekilir, ekranda biçim yazılmaz. */
function usageSentences(): { key: 'absence' | 'origin' | 'person' | 'time' | 'amount'; sentence: string }[] {
  const g = (id: string) => {
    const example = exampleFor(id);
    return example ? genitiveOf(example) : '';
  };
  return [
    { key: 'absence', sentence: `Nema ${g('food_001')}, nema ${g('food_021')}` },
    { key: 'origin', sentence: `Dolazim ${originPreposition('places_003')} ${g('places_003')}` },
    { key: 'person', sentence: `Idem kod ${g('health_001')}` },
    { key: 'time', sentence: `Od ${g('calendar_001')} do ${g('calendar_005')}` },
    { key: 'amount', sentence: `${DRINK_MEASURES.food_002} ${g('food_002')}, ${DRINK_MEASURES.food_003.toLowerCase()} ${g('food_003')}` },
  ];
}

/**
 * Genitiv başvuru ekranı. Biçimler sabit yazılmaz, `toGenitive` ile türetilir
 * (LocativeScreen'deki ilke): kural ya da istisna listesi değişirse ekran
 * ondan ayrı düşmesin.
 */
export function GenitiveScreen(_props: LessonsStackScreenProps<'Genitive'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const t = useT();
  const copy = t.genitiveScreen;
  const { combinedMeaning } = useWordText();

  const formRows = (ids: string[], highlight = false) =>
    examplesFor(ids).map((example) => (
      <CaseFormRow key={example.word.id} example={example} form={genitiveOf(example)} highlight={highlight} />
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

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.masculineNeuterTitle} description={copy.masculineNeuterDescription}>
          {formRows(MASCULINE_NEUTER_IDS)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineTitle} description={copy.feminineDescription}>
          {formRows(FEMININE_IDS)}
        </CaseSection>

        <CaseSection icon="cube-outline" iconColor={colors.brand.primary} title={copy.feminineOtherTitle} description={copy.feminineOtherDescription}>
          {formRows(FEMININE_OTHER_IDS)}
        </CaseSection>

        <CaseSection icon="exit-outline" iconColor={colors.brand.secondary} title={copy.contrastTitle} description={copy.contrastDescription}>
          {examplesFor(CONTRAST_IDS).map((example) => (
            <CaseSentenceRow
              key={example.word.id}
              sentence={`${locativePreposition(example.word.id)} ${toLocative(example.word.serbian, example.noun).toLowerCase()} → ${originPreposition(example.word.id)} ${genitiveOf(example)}`}
              caption={combinedMeaning(example.word)}
            />
          ))}
        </CaseSection>

        <CaseSection icon="swap-horizontal-outline" iconColor={colors.brand.secondary} title={copy.soundTitle} description={copy.soundDescription}>
          {formRows(SOUND_IDS, true)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {formRows(IRREGULAR_IDS, true)}
        </CaseSection>

        <CaseAgreementSection singularCase="genitive" />

        <GrammarTestButton route="Genitive" />
        <TopicExamButton route="Genitive" />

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
