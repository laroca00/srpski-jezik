import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup, SectionHeader } from '@components/common/ListGroup';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { TURKISMS, type Turkism } from '@data/turkismsData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { identityTone } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized, pick } from '@utils/localize';
import type { AppLanguage } from '@/types/profile';
import type { Colors } from '@design/colors';

const TOTAL = TURKISMS.reduce((sum, section) => sum + section.words.length, 0);

/**
 * Tanıdık kelimeler: Sırpçaya Türkçeden geçenler ve sahte dostlar. Başvuru ekranı,
 * XP yok. Veri ve seçim gerekçesi turkismsData'da.
 */
export function TurkismsScreen({ navigation }: LessonsStackScreenProps<'Turkisms'>) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
      <Text style={styles.intro}>{t.turkisms.intro(TOTAL)}</Text>
      <Button label={t.drill.start} icon="flash-outline" onPress={() => navigation.navigate('Drill', { source: 'turkisms' })} />
      {TURKISMS.map((section, index) => (
        <View key={section.id} style={styles.section}>
          <SectionHeader
            icon={section.icon}
            iconColor={section.falseFriends ? colors.accent.clay : identityTone(colors, index)}
            title={localized(section, 'title', language)}
            subtitle={section.falseFriends ? t.turkisms.falseFriendsHint : undefined}
          />
          <ListGroup>
            {section.words.map((word) => (
              <TurkismRow key={word.id} word={word} styles={styles} language={language} />
            ))}
          </ListGroup>
        </View>
      ))}
    </ScrollView>
  );
}

function TurkismRow({ word, styles, language }: { word: Turkism; styles: ReturnType<typeof createStyles>; language: AppLanguage }) {
  const note = word.noteTr && word.noteEn ? pick(language, word.noteTr, word.noteEn) : undefined;
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <View style={styles.titleLine}>
          <SerbianText style={styles.serbian} inline>
            {word.serbian}
          </SerbianText>
          <Text style={styles.origin}>← {word.origin}</Text>
        </View>
        <ScriptText style={styles.meaning}>{pick(language, word.meaningTr, word.meaningEn)}</ScriptText>
        {note ? <ScriptText style={styles.note}>{note}</ScriptText> : null}
      </View>
      <AudioButton wordId={`turkism_${word.id}`} text={word.serbian} size={44} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    screen: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.xl },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    section: { gap: spacing.sm },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 2 },
    titleLine: { flexDirection: 'row' as const, alignItems: 'baseline' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    serbian: { fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    origin: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    note: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.accent.clay },
  };
}
