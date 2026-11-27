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
import { ADJECTIVE_PLURAL_ITEMS, COLLECTIVE_ADJECTIVE_SENTENCES, type AdjectivePluralCase } from '@data/adjectiveData';
import { solveAdjectivePlural } from '@utils/adjectivePlural';

/**
 * Çoğulda sıfat başvuru ekranı (öteki dilbilgisi ekranlarıyla aynı
 * `CaseParts` düzeni). Cümleler soru çiftlerinden kurulur: ekranda hiçbir
 * biçim elle yazılmaz; açıklama metinlerindeki örnekler testle sabit.
 */
export function AdjectivePluralScreen(_props: LessonsStackScreenProps<'AdjectivePlural'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const copy = t.adjectivePluralScreen;

  const rows = (pluralCase: AdjectivePluralCase, limit: number) =>
    ADJECTIVE_PLURAL_ITEMS.filter((item) => item.case === pluralCase)
      .slice(0, limit)
      .flatMap((item) => {
        const solved = solveAdjectivePlural(item);
        if (!solved) return [];
        return [
          <CaseSentenceRow
            key={`${item.template}-${item.adjectiveId}-${item.nounId}`}
            lead={solved.singular[solved.gender]}
            sentence={solved.sentence}
            caption={t.grammar.genderLabel[solved.gender]}
          />,
        ];
      });

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="color-filter-outline" iconColor={colors.brand.primary} title={copy.nominativeTitle} description={copy.nominativeDescription}>
          {rows('nominative', 6)}
        </CaseSection>

        <CaseSection icon="arrow-redo-outline" iconColor={colors.brand.secondary} title={copy.accusativeTitle} description={copy.accusativeDescription}>
          {rows('accusative', 5)}
        </CaseSection>

        <CaseSection icon="git-network-outline" iconColor={colors.brand.primary} title={copy.obliqueTitle} description={copy.obliqueDescription}>
          {rows('oblique', 5)}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.collectiveTitle} description={copy.collectiveDescription}>
          {COLLECTIVE_ADJECTIVE_SENTENCES.map((sentence) => (
            <CaseSentenceRow
              key={sentence.serbian}
              sentence={sentence.serbian}
              caption={language === 'en' ? sentence.english : sentence.turkish}
            />
          ))}
        </CaseSection>

        <GrammarTestButton route="AdjectivePlural" />

        <TopicExamButton route="AdjectivePlural" />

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
