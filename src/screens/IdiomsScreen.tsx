import { ScrollView, Text, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { ListGroup } from '@components/common/ListGroup';
import { Button } from '@components/common/Button';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { IDIOMS, type Idiom } from '@data/idiomsData';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { pick } from '@utils/localize';
import type { AppLanguage } from '@/types/profile';
import type { Colors } from '@design/colors';

/** Deyimler ve atasözleri: kelimesi kelimesine çeviri + karşılığı. Başvuru ekranı, XP yok. */
export function IdiomsScreen({ navigation }: LessonsStackScreenProps<'Idioms'>) {
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + spacing.lg }]}>
      <Text style={styles.intro}>{t.idioms.intro}</Text>
      <Button label={t.drill.start} icon="flash-outline" onPress={() => navigation.navigate('Drill', { source: 'idioms' })} />
      <ListGroup>
        {IDIOMS.map((idiom) => (
          <IdiomRow key={idiom.id} idiom={idiom} styles={styles} language={language} copy={t.idioms} />
        ))}
      </ListGroup>
    </ScrollView>
  );
}

function IdiomRow({
  idiom,
  styles,
  language,
  copy,
}: {
  idiom: Idiom;
  styles: ReturnType<typeof createStyles>;
  language: AppLanguage;
  copy: ReturnType<typeof useLocale>['t']['idioms'];
}) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <SerbianText style={styles.serbian}>{idiom.serbian}</SerbianText>
        <ScriptText style={styles.literal}>{copy.literally(pick(language, idiom.literalTr, idiom.literalEn))}</ScriptText>
        <ScriptText style={styles.equivalent}>{copy.equivalent(pick(language, idiom.equivalentTr, idiom.equivalentEn))}</ScriptText>
        {idiom.same ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{copy.sameInTurkish}</Text>
          </View>
        ) : null}
      </View>
      <AudioButton wordId={idiom.id} text={idiom.serbian} size={44} />
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    screen: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg, gap: spacing.lg },
    intro: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 4 },
    serbian: { fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    literal: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    equivalent: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.brand.primary },
    badge: {
      alignSelf: 'flex-start' as const,
      borderWidth: 1,
      borderColor: colors.brand.secondary,
      borderRadius: radius.sm,
      paddingHorizontal: 6,
      paddingVertical: 1,
      marginTop: 2,
    },
    badgeText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.brand.secondary },
  };
}
