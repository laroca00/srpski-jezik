import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { buttonBase } from '@design/components';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { usePremium } from '@context/PremiumContext';
import { useT } from '@context/LocaleContext';
import type { PaywallReason } from '@utils/premium';
import type { Colors } from '@design/colors';

interface LockedFeatureProps {
  title: string;
  body: string;
  reason: PaywallReason;
}

/** Pro'ya ait bir bölümün yerine duran kart: neyin kilitli olduğunu söyler, tek dokunuşla paywall açar. */
export function LockedFeature({ title, body, reason }: LockedFeatureProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { openPaywall } = usePremium();
  const t = useT();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="lock-closed" size={16} color={colors.brand.secondary} />
        <Text style={styles.title}>{title}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{t.premium.badge}</Text>
        </View>
      </View>
      <Text style={styles.body}>{body}</Text>
      <Pressable style={[buttonBase, buttonVariants.outlined, styles.button]} onPress={() => openPaywall(reason)} accessibilityRole="button">
        <Text style={styles.buttonText}>{t.premium.unlock}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    card: {
      borderRadius: radius.xl,
      borderWidth: 1,
      borderStyle: 'dashed' as const,
      borderColor: colors.border.strong,
      padding: spacing.md,
      gap: spacing.sm,
    },
    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    title: { flexShrink: 1, flexGrow: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.brand.secondary },
    badgeText: { fontFamily: fontFamily.bold, fontSize: 10, letterSpacing: 1, color: colors.text.onAccent },
    body: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
