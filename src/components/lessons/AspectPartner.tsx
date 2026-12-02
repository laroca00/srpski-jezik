import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { aspectPartners } from '@utils/aspect';
import { meaningOf } from '@utils/localize';
import type { VocabularyItem } from '@/types/vocabulary';
import type { Colors } from '@design/colors';

/**
 * Kelime sayfasının dilbilgisi kartında fiilin görünüş eşi (pisati ↔ napisati, utils/aspect).
 * Biçim "Aynı konudan" kutucuğuyla aynı: düz yüzey + 1px çerçeve, basınca soluklaşır; eşiği yok
 * çünkü bir eylem değil, başka bir sözlük sayfasına bağlantı.
 */
export function AspectPartner({ word, onOpenWord }: { word: VocabularyItem; onOpenWord: (wordId: string) => void }) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const partners = useMemo(() => aspectPartners(word, INITIAL_VOCABULARY), [word]);
  if (partners.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.subtitle}>{t.wordDetail.aspectPartner}</Text>
      <View style={styles.chips}>
        {partners.map((other) => (
          <Pressable
            key={other.id}
            onPress={() => onOpenWord(other.id)}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t.wordDetail.openAspectPartner(other.serbian, meaningOf(other, language))}
          >
            <SerbianText style={styles.serbian} inline>
              {other.serbian}
            </SerbianText>
            <ScriptText style={styles.meaning}>{meaningOf(other, language)}</ScriptText>
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>{t.wordDetail.aspectHint}</Text>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { gap: spacing.xs, marginTop: spacing.xs },
    subtitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    chips: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    chip: {
      minHeight: minTouchSize,
      minWidth: minTouchSize,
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
    hint: { flexShrink: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, lineHeight: 18, color: colors.text.secondary },
  };
}
