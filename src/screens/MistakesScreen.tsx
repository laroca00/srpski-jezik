import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { HomeStackScreenProps } from '@navigation/types';
import { ScreenContainer } from '@components/layout/ScreenContainer';
import { Button } from '@components/common/Button';
import { ConfusionPairRow } from '@components/progress/ConfusionPairRow';
import { LockedFeature } from '@components/premium/LockedFeature';
import { useProgressDashboard } from '@hooks/useProgressDashboard';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { usePremium } from '@context/PremiumContext';
import { MISTAKES_QUIZ_ID } from '@services/practiceService';
import type { Colors } from '@design/colors';

/**
 * "Sık karıştırdıkların": çiftlerin tamamı herkese görünür (ne yanlış gittiğini
 * görmek öğrenmenin parçası); bunlardan kurulan hata pratiği Pro.
 */
export function MistakesScreen({ navigation }: HomeStackScreenProps<'Mistakes'>) {
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const dashboard = useProgressDashboard();
  const { hasFullAccess } = usePremium();
  const t = useT();
  const pairs = dashboard?.confusions ?? [];

  return (
    <ScreenContainer edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
        <Text style={styles.intro}>{t.mistakes.intro}</Text>
        <View style={styles.list}>
          {pairs.length === 0 ? (
            <Text style={styles.empty}>{t.mistakes.empty}</Text>
          ) : (
            pairs.map((pair, index) => (
              <View key={pair.wordIds.join('|')} style={index > 0 && styles.divider}>
                <ConfusionPairRow pair={pair} />
              </View>
            ))
          )}
        </View>
        {pairs.length > 0 &&
          (hasFullAccess ? (
            <Button
              label={t.progress.practiceMistakes}
              onPress={() => navigation.navigate('QuizTab', { screen: 'Quiz', params: { categoryId: MISTAKES_QUIZ_ID }, initial: false })}
            />
          ) : (
            <LockedFeature title={t.mistakes.lockedTitle} body={t.mistakes.lockedBody} reason="mistakes" />
          ))}
      </ScrollView>
    </ScreenContainer>
  );
}

function createStyles(colors: Colors) {
  return {
    content: { gap: spacing.md, paddingTop: spacing.sm },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: 22, color: colors.text.secondary },
    list: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
    divider: { borderTopWidth: 1, borderTopColor: colors.border.subtle },
    empty: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, paddingVertical: spacing.md },
  };
}
