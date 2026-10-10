import { Text, View } from 'react-native';
import { UpperText } from '@components/common/UpperText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useTextStyles, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

/** Onboarding adımlarının ortak başlığı: üst etiket + başlık + isteğe bağlı açıklama. */
export function StepHeader({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  const styles = useThemedStyles(createStyles);
  const textStyles = useTextStyles();

  return (
    <View style={styles.container}>
      <UpperText style={styles.eyebrow}>{eyebrow}</UpperText>
      <Text style={textStyles.display} accessibilityRole="header">
        {title}
      </Text>
      {body && <Text style={styles.body}>{body}</Text>}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { gap: spacing.sm },
    eyebrow: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.micro,
      letterSpacing: 1.2,
      color: colors.brand.primary,
    },
    body: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      lineHeight: 25,
      color: colors.text.secondary,
      marginTop: spacing.xs,
    },
  };
}
