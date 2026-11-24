import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { Label } from '@components/common/Label';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { glossSentence } from '@utils/gloss';
import { meaningOf } from '@utils/localize';
import type { Colors } from '@design/colors';

/**
 * Seçili cümlenin kelimeleri: metindeki biçim + anlam, dokununca kelime sayfası.
 * Okurken sözlüğe gitmeden bilinmeyen kelimeye bakmak için (utils/gloss).
 */
export function GlossChips({ sentence, onOpenWord }: { sentence: string; onOpenWord: (wordId: string) => void }) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const entries = useMemo(() => glossSentence(sentence, INITIAL_VOCABULARY), [sentence]);
  if (entries.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Label>{t.reading.glossTitle}</Label>
      <View style={styles.chips}>
        {entries.map(({ token, word }) => (
          <Pressable
            key={word.id}
            onPress={() => onOpenWord(word.id)}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
            accessibilityRole="button"
            accessibilityLabel={`${token}: ${meaningOf(word, language)}`}
          >
            <SerbianText style={styles.token} inline>
              {token}
            </SerbianText>
            <ScriptText style={styles.meaning}>{meaningOf(word, language)}</ScriptText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { gap: spacing.sm },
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
    chipPressed: { opacity: 0.6 },
    token: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
