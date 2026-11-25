import { useState } from 'react';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { View } from 'react-native';
import { Card } from '@components/common/Card';
import { Label } from '@components/common/Label';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { exampleTranslationOf, meaningOf } from '@utils/localize';
import { wordOfDay } from '@utils/wordOfDay';
import { toLocalDateKey } from '@utils/streak';
import type { VocabularyItem } from '@/types/vocabulary';
import type { Colors } from '@design/colors';

/**
 * Ana Sayfa'da günün kelimesi: düz bilgi kartı (öne çıkan blok hero). Gün bir kez,
 * useState başlatıcısında okunur (GamificationContext'teki kalıp); render saf kalır.
 */
export function WordOfDayCard({ words }: { words: readonly VocabularyItem[] }) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const [dateKey] = useState(() => toLocalDateKey(new Date()));
  const word = wordOfDay(words, dateKey);
  if (!word) return null;

  return (
    <Card style={styles.card}>
      <CardMark icon="calendar-star" />
      <View style={styles.top}>
        <View style={styles.text}>
          <CardTitle icon="calendar-star">
            <Label>{t.home.wordOfDay}</Label>
          </CardTitle>
          <SerbianText style={styles.word}>{word.serbian}</SerbianText>
          <ScriptText style={styles.meaning}>{meaningOf(word, language)}</ScriptText>
        </View>
        <AudioButton wordId={word.id} audioUrl={word.audio_url} text={word.serbian} size={48} />
      </View>
      <View style={styles.example}>
        <SerbianText style={styles.exampleSr}>{word.exampleSerbianFull}</SerbianText>
        <ScriptText style={styles.exampleTr}>{exampleTranslationOf(word, language)}</ScriptText>
      </View>
    </Card>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { gap: spacing.md, overflow: 'hidden' as const },
    top: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 2 },
    word: { fontFamily: fontFamily.display, fontSize: fontSize.heading1, lineHeight: lineHeight.heading1, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.secondary },
    example: { gap: 2, borderLeftWidth: 3, borderLeftColor: colors.brand.primary, paddingLeft: spacing.md },
    exampleSr: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    exampleTr: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
  };
}
