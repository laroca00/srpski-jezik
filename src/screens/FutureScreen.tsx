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
import { CONJUGATIONS, PERSONS } from '@data/conjugationData';
import { futurePhrase, fusedFuture } from '@utils/future';
import { useLocale } from '@context/LocaleContext';

/** Ekrandaki örnek fiiller (wordId). Biçimler kuraldan türetilir, ekranda yazılmaz. */
const RADITI = 'verbs_007';
const FUSED_IDS = ['verbs_034', 'verbs_014', 'actions_023'];
const SEPARATE_IDS = ['verbs_003', 'verbs_021'];
const JESTI = 'verbs_004';
const IGRATI_SE = 'verbs_020';

function verb(wordId: string) {
  return CONJUGATIONS.find((entry) => entry.wordId === wordId);
}

/**
 * Gelecek zaman başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı
 * `CaseParts` düzeni). Her biçim `utils/future` kuralından gelir.
 */
export function FutureScreen(_props: LessonsStackScreenProps<'Future'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.futureScreen;
  const meaning = (wordId: string) => {
    const entry = verb(wordId);
    return entry ? (language === 'en' ? entry.english : entry.turkish) : '';
  };
  const raditi = verb(RADITI);
  const igrati = verb(IGRATI_SE);
  const jesti = verb(JESTI);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        {raditi && (
          <CaseSection icon="list-outline" iconColor={colors.brand.primary} title={copy.auxiliaryTitle} description={copy.auxiliaryDescription}>
            {PERSONS.map((item) => (
              <CaseSentenceRow key={item.person} sentence={futurePhrase(item.person, raditi.infinitive)} caption={meaning(RADITI)} />
            ))}
          </CaseSection>
        )}

        {raditi && (
          <CaseSection icon="link-outline" iconColor={colors.brand.secondary} title={copy.fusedTitle} description={copy.fusedDescription}>
            {PERSONS.map((item) => (
              <CaseSentenceRow key={item.person} sentence={fusedFuture(RADITI, raditi.infinitive, item.person) ?? ''} caption={item.pronoun} />
            ))}
            {FUSED_IDS.map((id) => {
              const entry = verb(id);
              return entry ? (
                <CaseSentenceRow key={id} sentence={`${entry.infinitive.toLowerCase()} → ${fusedFuture(id, entry.infinitive, 'mi') ?? ''}`} caption={meaning(id)} />
              ) : null;
            })}
          </CaseSection>
        )}

        <CaseSection icon="remove-outline" iconColor={colors.accent.slateBlue} title={copy.separateTitle} description={copy.separateDescription}>
          {SEPARATE_IDS.map((id) => {
            const entry = verb(id);
            return entry ? <CaseSentenceRow key={id} sentence={fusedFuture(id, entry.infinitive, 'ja') ?? ''} caption={meaning(id)} /> : null;
          })}
        </CaseSection>

        {igrati && (
          <CaseSection icon="repeat-outline" iconColor={colors.brand.primary} title={copy.reflexiveTitle} description={copy.reflexiveDescription}>
            <CaseSentenceRow sentence={futurePhrase('ja', igrati.infinitive)} caption={meaning(IGRATI_SE)} />
            <CaseSentenceRow sentence={fusedFuture(IGRATI_SE, igrati.infinitive, 'ja') ?? ''} caption={meaning(IGRATI_SE)} />
          </CaseSection>
        )}

        {jesti && (
          <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
            <CaseSentenceRow sentence={`${jesti.infinitive.toLowerCase()} → ${fusedFuture(JESTI, jesti.infinitive, 'ja') ?? ''}`} caption={meaning(JESTI)} />
          </CaseSection>
        )}

        <GrammarTestButton route="Future" />

        <TopicExamButton route="Future" />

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
