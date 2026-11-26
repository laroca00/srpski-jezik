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
import { DECLENSION_EXAMPLES, DETERMINERS, determinerForm, type DeterminerId } from '@data/caseAgreementData';
import { PRONOUNS, PRONOUN_CASES, type PronounId } from '@data/pronounData';
import { declensionExample } from '@utils/caseAgreement';
import { SINGULAR_CASES } from '@utils/adjectiveCase';
import type { Gender } from '@/types/grammar';

const GENDERS: Gender[] = ['m', 'f', 'n'];
const TABLE_DETERMINERS: DeterminerId[] = ['ovaj', 'moj', 'naš'];
const TABLE_PRONOUNS: PronounId[] = ['ja', 'ti', 'on', 'ona', 'mi', 'vi', 'oni'];

/**
 * Hâllerde sıfat ve zamir başvuru ekranı (43. ünite): bir öbeğin altı hâli
 * tek tabloda, işaret / iyelik zamirlerinin ve şahıs zamirlerinin bütün
 * hâlleri. Hâl ekranlarındaki bölüm tek hâli gösterir; burası hepsini yan
 * yana koyar. Biçimler kuraldan ya da elle yazılmış tablolardan gelir.
 */
export function CaseAgreementScreen(_props: LessonsStackScreenProps<'CaseAgreement'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.caseAgreementScreen;
  const caseName = t.grammar.caseAgreement.caseName;
  const caseLabel = (singularCase: (typeof SINGULAR_CASES)[number]) => (singularCase === 'nominative' ? copy.nominative : caseName[singularCase]);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        {DECLENSION_EXAMPLES.flatMap((example) => {
          const solved = declensionExample(example);
          if (!solved) return [];
          return [
            <CaseSection
              key={solved.nominative}
              icon="color-palette-outline"
              iconColor={colors.brand.primary}
              title={solved.nominative}
              description={copy.tableDescription[solved.gender === 'm' && solved.animate ? 'animate' : solved.gender]}
            >
              {SINGULAR_CASES.map((singularCase) => (
                <CaseSentenceRow key={singularCase} sentence={solved.forms[singularCase]} caption={caseLabel(singularCase)} />
              ))}
            </CaseSection>,
          ];
        })}

        {TABLE_DETERMINERS.map((id) => {
          const determiner = DETERMINERS.find((item) => item.id === id);
          if (!determiner) return null;
          return (
            <CaseSection
              key={id}
              icon="hand-right-outline"
              iconColor={colors.brand.secondary}
              title={`${id} (${language === 'en' ? determiner.english : determiner.turkish})`}
              description={copy.determinerDescription[id === 'moj' ? 'moj' : id === 'ovaj' ? 'ovaj' : 'regular']}
            >
              {SINGULAR_CASES.map((singularCase) => (
                <CaseSentenceRow
                  key={singularCase}
                  sentence={GENDERS.map((gender) => determinerForm(id, gender, singularCase)).join(' / ')}
                  caption={caseLabel(singularCase)}
                />
              ))}
            </CaseSection>
          );
        })}

        <CaseSection icon="person-outline" iconColor={colors.accent.slateBlue} title={copy.pronounsTitle} description={copy.pronounsDescription}>
          {TABLE_PRONOUNS.map((id) => {
            const pronoun = PRONOUNS.find((item) => item.id === id);
            if (!pronoun) return null;
            return (
              <CaseSentenceRow
                key={id}
                lead={pronoun.nominative}
                sentence={PRONOUN_CASES.map((pronounCase) => pronoun.forms[pronounCase].long).join(' / ')}
                caption={copy.pronounOrder}
              />
            );
          })}
        </CaseSection>

        <GrammarTestButton route="CaseAgreement" />
        <TopicExamButton route="CaseAgreement" />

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
