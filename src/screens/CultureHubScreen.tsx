import { ScrollView, Text } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { PHRASEBOOK } from '@data/phrasebookData';
import { TURKISMS } from '@data/turkismsData';
import { IDIOMS } from '@data/idiomsData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

const PHRASE_COUNT = PHRASEBOOK.reduce((sum, section) => sum + section.phrases.length, 0);
const TURKISM_COUNT = TURKISMS.reduce((sum, section) => sum + section.words.length, 0);

/**
 * Kültür ve kılavuz: ders dışı başvuru ekranlarının (konuşma kılavuzu, tanıdık kelimeler,
 * deyimler) tek girişi. Dersler ekranındaki araç listesi uzamasın diye burada toplandı;
 * her birinin içinde "Kendini dene" hızlı testi var.
 */
export function CultureHubScreen({ navigation }: LessonsStackScreenProps<'CultureHub'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t } = useLocale();
  const copy = t.units;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
      <Text style={styles.intro}>{t.cultureHub.intro}</Text>
      <ListGroup>
        <ListRow
          icon="chatbubbles-outline"
          badgeColor={colors.brand.primary}
          title={copy.phrasebookTitle}
          meta={t.cultureHub.count(PHRASE_COUNT, copy.phrasebookSubtitle)}
          onPress={() => navigation.navigate('Phrasebook')}
        />
        <ListRow
          icon="heart-outline"
          badgeColor={colors.accent.clay}
          title={copy.turkismsTitle}
          meta={t.cultureHub.count(TURKISM_COUNT, copy.turkismsSubtitle)}
          onPress={() => navigation.navigate('Turkisms')}
        />
        <ListRow
          icon="sparkles-outline"
          badgeColor={colors.accent.wine}
          title={copy.idiomsTitle}
          meta={t.cultureHub.count(IDIOMS.length, copy.idiomsSubtitle)}
          onPress={() => navigation.navigate('Idioms')}
        />
      </ListGroup>
    </ScrollView>
  );
}

function createStyles(colors: Colors) {
  return {
    screen: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.lg },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
  };
}
