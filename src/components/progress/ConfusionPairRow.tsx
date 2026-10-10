import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { meaningOf } from '@utils/localize';
import type { ConfusionPair } from '@utils/confusions';
import type { Colors } from '@design/colors';

const WORDS_BY_ID = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

/** "kafa (kahve) ⇄ voda (su) · 3 kez" — iki kelime yan yana, anlamlarıyla. */
export function ConfusionPairRow({ pair }: { pair: ConfusionPair }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const [first, second] = pair.wordIds.map((id) => WORDS_BY_ID.get(id));
  if (!first || !second) return null;

  return (
    <View style={styles.row}>
      <View style={styles.word}>
        <SerbianText style={styles.serbian} inline>
          {first.serbian}
        </SerbianText>
        <Text style={styles.meaning} numberOfLines={1}>
          {meaningOf(first, language)}
        </Text>
      </View>
      <Ionicons name="swap-horizontal" size={18} color={colors.brand.secondary} />
      <View style={[styles.word, styles.wordRight]}>
        <SerbianText style={styles.serbian} inline>
          {second.serbian}
        </SerbianText>
        <Text style={styles.meaning} numberOfLines={1}>
          {meaningOf(second, language)}
        </Text>
      </View>
      <Text style={styles.count}>{t.progress.timesConfused(pair.count)}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, paddingVertical: spacing.sm },
    word: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    wordRight: { alignItems: 'flex-end' as const },
    serbian: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    count: { minWidth: 44, textAlign: 'right' as const, fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.secondary },
  };
}
