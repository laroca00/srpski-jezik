import { useMemo } from 'react';
import { CardTitle } from '@components/common/CardIcon';
import { Pressable, View } from 'react-native';
import { Label } from '@components/common/Label';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { relatedWords } from '@utils/relatedWords';
import { meaningOf } from '@utils/localize';
import type { VocabularyItem } from '@/types/vocabulary';
import type { Colors } from '@design/colors';

/** Kelime sayfasının altında aynı kategoriden komşu kelimeler (utils/relatedWords). */
export function RelatedWords({ word, onOpenWord }: { word: VocabularyItem; onOpenWord: (wordId: string) => void }) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const related = useMemo(() => relatedWords(word, INITIAL_VOCABULARY), [word]);
  if (related.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <CardTitle icon="link-variant">
        <Label>{t.wordDetail.related}</Label>
      </CardTitle>
      <View style={styles.chips}>
        {related.map((other) => (
          <Pressable
            key={other.id}
            onPress={() => onOpenWord(other.id)}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${other.serbian}: ${meaningOf(other, language)}`}
          >
            <SerbianText style={styles.serbian} inline>
              {other.serbian}
            </SerbianText>
            <ScriptText style={styles.meaning}>{meaningOf(other, language)}</ScriptText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { gap: spacing.sm, marginTop: spacing.md },
    chips: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    chip: {
      minHeight: 44,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderColor: colors.border.default,
      borderRadius: radius.md,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4,
      backgroundColor: colors.background.surface,
    },
    pressed: { opacity: 0.6 },
    serbian: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
