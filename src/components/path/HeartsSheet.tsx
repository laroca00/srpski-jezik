import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '@context/LocaleContext';
import { useGamificationContext } from '@context/GamificationContext';
import { usePremium } from '@context/PremiumContext';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useNow } from '@hooks/useNow';
import { buttonBase } from '@design/components';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { HEART_REFILL_MS, MAX_HEARTS, formatRefillCountdown, heartsStatus } from '@utils/hearts';

interface HeartsSheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Dersler'in üst çubuğundaki kalbe basınca açılan alt sayfa: kalan can, bir
 * sonraki canın ne zaman geleceği ve can kuralı. OutOfHeartsPanel'in dili;
 * eylem yok (can bitince ders ekranı zaten o paneli açar).
 */
export function HeartsSheet({ visible, onClose }: HeartsSheetProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const insets = useSafeAreaInsets();
  const { t } = useLocale();
  const copy = t.units;
  const { hearts, nextHeartAt } = useGamificationContext();
  const { isPremium } = usePremium();
  const now = useNow();
  const status = heartsStatus(hearts, nextHeartAt, now, isPremium);
  const statusText =
    status.kind === 'unlimited'
      ? t.premium.unlimited
      : status.kind === 'full'
        ? t.hearts.full
        : t.hearts.nextIn(formatRefillCountdown(t, status.remainingMs));
  const countText = status.kind === 'unlimited' ? '∞' : `${hearts} / ${MAX_HEARTS}`;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.toolsClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.grabber} />
        <Text style={styles.title} accessibilityRole="header">
          {copy.heartsTitle}
        </Text>
        <View
          style={styles.countRow}
          accessible
          accessibilityLabel={`${status.kind === 'unlimited' ? t.premium.unlimited : t.hearts.count(hearts)}. ${statusText}`}
        >
          <Ionicons name="heart" size={40} color={colors.feedback.error} />
          <View style={styles.countText}>
            <Text style={styles.count}>{countText}</Text>
            <Text style={styles.status}>{statusText}</Text>
          </View>
        </View>
        <Text style={styles.rule}>{copy.heartsRule(HEART_REFILL_MS / (60 * 60 * 1000))}</Text>
        <Pressable
          style={({ pressed }) => [buttonBase, buttonVariants.outlined, styles.close, pressed && styles.pressed]}
          onPress={onClose}
          accessibilityRole="button"
        >
          <Text style={styles.closeText}>{copy.toolsClose}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

function createStyles(colors: Colors) {
  return {
    scrim: { flex: 1, backgroundColor: colors.overlay.scrim },
    sheet: {
      backgroundColor: colors.background.primary,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      gap: spacing.md,
    },
    grabber: {
      alignSelf: 'center' as const,
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border.strong,
    },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading2, color: colors.text.primary },
    countRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    countText: { flex: 1, gap: spacing.xs },
    count: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.heading2,
      color: colors.feedback.error,
      fontVariant: ['tabular-nums' as const],
    },
    status: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.secondary },
    rule: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: 22, color: colors.text.secondary },
    close: { alignSelf: 'stretch' as const, alignItems: 'center' as const },
    closeText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
    pressed: { opacity: 0.7 },
  };
}
