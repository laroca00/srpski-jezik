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
import { useWordText } from '@hooks/useWordText';
import {
  COMPARATIVE_ADVERB_SENTENCES,
  COMPARISON_USE_SENTENCES,
  IJI_ADJECTIVE_IDS,
  JI_COMPARATIVES,
  SHI_COMPARATIVES,
  SUPPLETIVE_COMPARATIVES,
} from '@data/comparisonData';
import { comparableAdjective, superlativeOf } from '@utils/comparison';

/** Karşılaştırma başvuru ekranı: biçimler kuraldan türetilir, ekranda yazılmaz. */
export function ComparisonScreen(_props: LessonsStackScreenProps<'Comparison'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const { meaning } = useWordText();
  const copy = t.comparisonScreen;

  const rows = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const adjective = comparableAdjective(id);
      if (!adjective) return [];
      return [
        <CaseSentenceRow
          key={id}
          lead={adjective.forms.m}
          sentence={`${adjective.comparative}, ${superlativeOf(adjective.comparative)}`}
          caption={meaning(adjective.word)}
        />,
      ];
    });

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{copy.intro}</Text>

        <CaseSection icon="chatbubble-outline" iconColor={colors.brand.primary} title={copy.useTitle} description={copy.useDescription}>
          {COMPARISON_USE_SENTENCES.map((item) => (
            <CaseSentenceRow key={item.serbian} sentence={item.serbian} caption={language === 'en' ? item.english : item.turkish} />
          ))}
        </CaseSection>

        <CaseSection icon="warning-outline" iconColor={colors.feedback.error} title={copy.irregularTitle} description={copy.irregularDescription}>
          {rows(Object.keys(SUPPLETIVE_COMPARATIVES))}
        </CaseSection>

        <CaseSection icon="resize-outline" iconColor={colors.brand.secondary} title={copy.shiTitle} description={copy.shiDescription}>
          {rows(Object.keys(SHI_COMPARATIVES))}
        </CaseSection>

        <CaseSection icon="git-merge-outline" iconColor={colors.brand.secondary} title={copy.jiTitle} description={copy.jiDescription}>
          {rows(Object.keys(JI_COMPARATIVES))}
        </CaseSection>

        <CaseSection icon="flash-outline" iconColor={colors.brand.primary} title={copy.adverbTitle} description={copy.adverbDescription}>
          {COMPARATIVE_ADVERB_SENTENCES.map((item) => (
            <CaseSentenceRow key={item.serbian} lead={item.lead} sentence={item.serbian} caption={language === 'en' ? item.english : item.turkish} />
          ))}
        </CaseSection>

        <CaseSection icon="list-outline" iconColor={colors.brand.primary} title={copy.ijiTitle} description={copy.ijiDescription}>
          {rows(IJI_ADJECTIVE_IDS)}
        </CaseSection>

        <GrammarTestButton route="Comparison" />

        <TopicExamButton route="Comparison" />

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
