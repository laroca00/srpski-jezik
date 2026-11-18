import { View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useScriptPreference } from '@hooks/useScriptPreference';
import type { Colors } from '@design/colors';

interface StoryPassageProps {
  /** Cümleler, Latin yazımıyla. */
  sentences: string[];
  /** Okuma ekranında seçili cümle (dinlenen / çevirisi açık). */
  selected?: number | null;
  /** Anlama sorusunda cevaptan sonra vurgulanan kanıt cümlesi. */
  highlight?: number;
  onPressSentence?: (index: number) => void;
  compact?: boolean;
}

/**
 * Hikâye metni TEK paragraf olarak akar, cümleler iç içe <ScriptText> — her cümle
 * ayrı satırda olsaydı metin bir liste gibi okunurdu. <SerbianText> burada
 * kullanılamaz (iç içe metinde View döndürebilir); alfabe tercihi doğrudan
 * `render` ile uygulanır, 'both' tercihinde paragrafta yalnızca birincil yazım
 * görünür (ikincisi okuma ekranındaki cümle kartında).
 */
export function StoryPassage({ sentences, selected = null, highlight, onPressSentence, compact = false }: StoryPassageProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { render } = useScriptPreference();

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <ScriptText style={[styles.paragraph, compact && styles.paragraphCompact]}>
        {sentences.map((sentence, index) => {
          const isMarked = index === selected || index === highlight;
          return (
            <ScriptText key={index}>
              <ScriptText
                onPress={onPressSentence ? () => onPressSentence(index) : undefined}
                suppressHighlighting
                style={isMarked ? { backgroundColor: index === highlight ? `${colors.feedback.success}29` : colors.background.feature } : undefined}
                accessibilityRole={onPressSentence ? 'button' : undefined}
              >
                {render(sentence).primary}
              </ScriptText>
              {index < sentences.length - 1 ? ' ' : ''}
            </ScriptText>
          );
        })}
      </ScriptText>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      alignSelf: 'stretch' as const,
      padding: spacing.lg,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
    },
    cardCompact: { padding: spacing.md },
    paragraph: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.heading2,
      lineHeight: 30,
      color: colors.text.primary,
    },
    paragraphCompact: { fontSize: fontSize.body, lineHeight: 24 },
  };
}
