import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ListGroup, ListRow } from '@components/common/ListGroup';
import { useLocale } from '@context/LocaleContext';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useNow } from '@hooks/useNow';
import { HEART_REFILL_MS, MAX_HEARTS, PRACTICE_HEART_REWARD, formatRefillCountdown, heartsStatus } from '@utils/hearts';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

interface HeartsSheetProps {
  visible: boolean;
  hearts: number;
  nextHeartAt: number | null;
  unlimited: boolean;
  onClose: () => void;
  onPractice: () => void;
}

/**
 * Dersler'in üst çubuğundaki kalbe basınca açılan alt sayfa (7 Aralık): kalan
 * can, bir sonraki canın geri sayımı, kuralın tek cümlesi ve can kazandıran
 * kişisel pratik. Dili `OutOfHeartsPanel` ile aynı (t.hearts); reklam ve
 * Premium satışı burada yok, yalnızca durum.
 */
export function HeartsSheet({ visible, hearts, nextHeartAt, unlimited, onClose, onPractice }: HeartsSheetProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { t } = useLocale();
  const copy = t.units;
  const status = heartsStatus(hearts, nextHeartAt, now, unlimited);
  const statusText =
    status.kind === 'unlimited'
      ? t.exercise.unlimitedHearts
      : status.kind === 'full'
        ? t.hearts.full
        : t.hearts.nextIn(formatRefillCountdown(t, status.msLeft));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.heartsClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.grabber} />
        <Text style={styles.title} accessibilityRole="header">
          {copy.heartsTitle}
        </Text>
        <View style={styles.summary} accessible accessibilityLabel={`${unlimited ? t.exercise.unlimitedHearts : t.hearts.count(hearts)}. ${statusText}`}>
          <Ionicons name={status.kind === 'refilling' && hearts === 0 ? 'heart-dislike' : 'heart'} size={40} color={colors.feedback.error} />
          <View style={styles.summaryText}>
            <Text style={styles.count}>{unlimited ? '∞' : copy.heartsOf(hearts, MAX_HEARTS)}</Text>
            <View style={styles.timer}>
              {status.kind === 'refilling' && <Ionicons name="time-outline" size={16} color={colors.text.secondary} />}
              <Text style={styles.timerText}>{statusText}</Text>
            </View>
          </View>
        </View>
        {!unlimited && <Text style={styles.rule}>{copy.heartsRule(HEART_REFILL_MS / 3_600_000)}</Text>}
        {!unlimited && (
          <ListGroup>
            <ListRow
              icon="refresh-outline"
              title={t.quizHome.practiceTitle}
              meta={t.quizHome.practiceLabel(PRACTICE_HEART_REWARD)}
              accessibilityLabel={t.quizHome.practiceA11y(PRACTICE_HEART_REWARD)}
              onPress={() => {
                onClose();
                onPractice();
              }}
            />
          </ListGroup>
        )}
        <Pressable style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel={copy.heartsClose}>
          <Text style={styles.closeText}>{copy.heartsClose}</Text>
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
    summary: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    summaryText: { flex: 1, gap: spacing.xs },
    count: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2, color: colors.feedback.error, fontVariant: ['tabular-nums' as const] },
    timer: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.xs },
    timerText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
    rule: { fontFamily: fontFamily.regular, fontSize: fontSize.body, lineHeight: 22, color: colors.text.secondary },
    close: { minHeight: minTouchSize, alignItems: 'center' as const, justifyContent: 'center' as const },
    closeText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
