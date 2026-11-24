import { ScrollView, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, SectionHeader } from '@components/common/ListGroup';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { PHRASEBOOK, type Phrase } from '@data/phrasebookData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { identityTone } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import type { Colors } from '@design/colors';

/**
 * Cep konuşma kılavuzu: durum durum hazır cümleler, her biri sesli. Ders değil
 * başvuru; XP ya da ilerleme yok. Veri ve cinsiyetsiz cümle kararı phrasebookData'da.
 */
export function PhrasebookScreen({ navigation }: LessonsStackScreenProps<'Phrasebook'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
      <Button label={t.drill.start} icon="flash-outline" onPress={() => navigation.navigate('Drill', { source: 'phrasebook' })} />
      {PHRASEBOOK.map((section, index) => (
        <View key={section.id} style={styles.section}>
          <SectionHeader icon={section.icon} iconColor={identityTone(colors, index)} title={localized(section, 'title', language)} />
          <ListGroup>
            {section.phrases.map((phrase) => (
              <PhraseRow key={phrase.id} phrase={phrase} translation={language === 'en' ? phrase.english : phrase.turkish} styles={styles} />
            ))}
          </ListGroup>
        </View>
      ))}
    </ScrollView>
  );
}

function PhraseRow({ phrase, translation, styles }: { phrase: Phrase; translation: string; styles: ReturnType<typeof createStyles> }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <SerbianText style={styles.serbian}>{phrase.serbian}</SerbianText>
        <ScriptText style={styles.translation}>{translation}</ScriptText>
      </View>
      <AudioButton wordId={`phrase_${phrase.id}`} text={phrase.serbian} size={44} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    screen: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.xl },
    section: { gap: spacing.sm },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 2 },
    serbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    translation: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
  };
}
