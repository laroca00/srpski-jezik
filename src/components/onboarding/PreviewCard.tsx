import { Text, View } from 'react-native';
import { UpperText } from '@components/common/UpperText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface PreviewCardProps {
  badge?: string;
  word: string;
  /** Kelimenin altındaki ince satır: okunuş ya da ikinci yazım. */
  caption?: string;
  meaning?: string;
}

/**
 * Gerçek bir kelime kartının sade önizlemesi. Onboarding tam ekran bir marka
 * anı olduğu için `background.inverse` burada bilinçli; liste ekranlarındaki
 * öne çıkan kartlar temayı izleyen `background.feature` kullanır.
 */
export function PreviewCard({ badge, word, caption, meaning }: PreviewCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      {badge && <UpperText style={styles.badge}>{badge}</UpperText>}
      <Text style={styles.word}>{word}</Text>
      {caption && <Text style={styles.caption}>{caption}</Text>}
      {meaning && (
        <>
          <View style={styles.divider} />
          <Text style={styles.meaning}>{meaning}</Text>
        </>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      backgroundColor: colors.background.inverse,
      borderRadius: radius.xl,
      padding: spacing.xl,
      alignItems: 'center' as const,
      marginBottom: spacing.xl,
    },
    badge: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      letterSpacing: 1,
      color: colors.text.inverse,
      opacity: 0.55,
      marginBottom: spacing.sm,
    },
    word: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.display,
      letterSpacing: -0.5,
      color: colors.text.inverse,
    },
    caption: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.inverse,
      opacity: 0.6,
      marginTop: 2,
    },
    divider: {
      width: 40,
      height: 2,
      borderRadius: radius.sm,
      backgroundColor: colors.brand.accentOnInverse,
      marginVertical: spacing.md,
    },
    meaning: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.inverse,
      textAlign: 'center' as const,
    },
  };
}
