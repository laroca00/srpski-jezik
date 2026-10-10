import { Pressable, Text, View } from 'react-native';
import { SerbianText } from '@components/SerbianText';
import { AudioButton } from '@components/flashcard/AudioButton';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { Colors } from '@design/colors';

interface DialogueBubbleProps {
  /** Sırpça, Latin yazımıyla. */
  text: string;
  speaker: string;
  /** Öğrencinin repliği: sağa yaslanır, marka tonunda. */
  isYou: boolean;
  /** Verilirse ve `showTranslation` açıksa balonun altında gösterilir. */
  translation?: string;
  showTranslation?: boolean;
  /** Ses kimliği (cache anahtarı); verilirse balonda dinleme düğmesi çıkar. */
  audioId?: string;
  /** Balon mount olduğunda sesi bir kez çal (diyalogda yeni açılan replik). */
  autoPlay?: boolean;
  onPress?: () => void;
}

/**
 * Diyalog repliği. Hem okuma ekranı hem "sıradaki cevabı seç" sorusu kullanır:
 * öğrenci soruda, az önce okuduğu sohbetle aynı görseli görür.
 */
export function DialogueBubble({ text, speaker, isYou, translation, showTranslation = false, audioId, autoPlay = false, onPress }: DialogueBubbleProps) {
  const styles = useThemedStyles(createStyles);
  const t = useT();

  return (
    <View style={[styles.row, isYou && styles.rowYou]}>
      <Pressable
        style={[styles.bubble, isYou ? styles.bubbleYou : styles.bubbleOther]}
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : 'text'}
        accessibilityLabel={t.reading.lineA11y(speaker, text)}
      >
        <Text style={[styles.speaker, isYou && styles.speakerYou]}>{speaker}</Text>
        <View style={styles.body}>
          <View style={styles.textBlock}>
            <SerbianText style={styles.text}>{text}</SerbianText>
            {showTranslation && translation ? <Text style={styles.translation}>{translation}</Text> : null}
          </View>
          {audioId ? <AudioButton wordId={audioId} text={text} size={32} autoPlay={autoPlay} /> : null}
        </View>
      </Pressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, justifyContent: 'flex-start' as const },
    rowYou: { justifyContent: 'flex-end' as const },
    bubble: {
      maxWidth: '86%' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.xl,
      gap: 2,
    },
    bubbleOther: { backgroundColor: colors.background.secondary, borderTopLeftRadius: radius.sm },
    bubbleYou: { backgroundColor: colors.background.feature, borderTopRightRadius: radius.sm },
    speaker: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    speakerYou: { color: colors.brand.primary },
    body: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    // flex: 1 değil: dikey blokta yüksekliği sıfırlar (flexBasis: 0).
    textBlock: { flexShrink: 1, gap: 2 },
    text: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: 22, color: colors.text.primary },
    translation: {
      fontFamily: fontFamily.regular,
      fontStyle: 'italic' as const,
      fontSize: fontSize.caption,
      lineHeight: 19,
      color: colors.text.secondary,
    },
  };
}
