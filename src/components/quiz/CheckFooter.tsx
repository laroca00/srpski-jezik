import { Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { buttonBase } from '@design/components';
import { springConfig } from '@design/animations';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { ExerciseFeedback } from '@utils/exerciseFeedback';
import { useT } from '@context/LocaleContext';

interface CheckFooterProps {
  canCheck: boolean;
  feedback: ExerciseFeedback | null;
  /** Çözüm Sırpçaysa kullanıcının alfabesiyle gösterilir. */
  solutionIsSerbian: boolean;
  onCheck: () => void;
  onContinue: () => void;
  /** Yalnızca dinleme sorularında: "Şu an dinleyemiyorum". */
  onDisableAudio?: () => void;
}

const panelEnter = SlideInDown.springify()
  .stiffness(springConfig.stiffness ?? 300)
  .damping(springConfig.damping ?? 25);

/**
 * Her soru tipinin ortak alt çubuğu. Kontrol öncesi "Kontrol Et" (seçim
 * yapılana kadar pasif); kontrol sonrası alttan yay animasyonuyla açılan panel:
 * doğru/yanlış başlığı, gerekirse doğru cevap ve kural notu, "Devam".
 *
 * Renk anlamlıdır (Tasarım Prensibi 2): panel zemini yalnızca burada
 * feedback.success/error tonuna boyanır.
 */
export function CheckFooter({ canCheck, feedback, solutionIsSerbian, onCheck, onContinue, onDisableAudio }: CheckFooterProps) {
  const colors = useThemeColors();
  const { buttonVariants } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const t = useT();

  if (!feedback) {
    return (
      <View style={styles.bar}>
        {onDisableAudio && (
          <Pressable onPress={onDisableAudio} style={styles.audioOff} accessibilityRole="button" hitSlop={8}>
            <Ionicons name="volume-mute-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.audioOffText}>{t.exercise.cantListen}</Text>
          </Pressable>
        )}
        <Pressable
          style={[buttonBase, buttonVariants.filled, styles.button, !canCheck && styles.buttonDisabled]}
          onPress={onCheck}
          disabled={!canCheck}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canCheck }}
        >
          <Text style={styles.buttonText}>{t.exercise.check}</Text>
        </Pressable>
      </View>
    );
  }

  const tone = feedback.correct ? colors.feedback.success : colors.feedback.error;
  return (
    <Animated.View
      entering={panelEnter}
      style={[styles.bar, styles.panel, { backgroundColor: `${tone}1F`, borderTopColor: tone }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.titleRow}>
        <View style={[styles.badge, { backgroundColor: tone }]}>
          <Ionicons name={feedback.correct ? 'checkmark' : 'close'} size={20} color={colors.text.onAccent} />
        </View>
        <Text style={[styles.title, { color: tone }]}>{feedback.title}</Text>
      </View>

      {feedback.solution &&
        (solutionIsSerbian ? (
          <SerbianText style={[styles.solution, { color: tone }]}>{feedback.solution}</SerbianText>
        ) : (
          <Text style={[styles.solution, { color: tone }]}>{feedback.solution}</Text>
        ))}
      {feedback.note && <Text style={styles.note}>{feedback.note}</Text>}

      <Pressable
        style={[buttonBase, styles.button, { backgroundColor: tone }]}
        onPress={onContinue}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{t.exercise.continue}</Text>
      </Pressable>
    </Animated.View>
  );
}

function createStyles(colors: Colors) {
  return {
    bar: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.lg,
      gap: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border.default,
      backgroundColor: colors.background.primary,
    },
    panel: { borderTopWidth: 2, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
    titleRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    badge: {
      width: 32,
      height: 32,
      borderRadius: radius.full,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    title: { fontFamily: fontFamily.bold, fontSize: fontSize.heading2 },
    solution: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body },
    note: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 20, color: colors.text.secondary },
    button: { alignSelf: 'stretch' as const, alignItems: 'center' as const, minHeight: minTouchSize, marginTop: spacing.xs },
    buttonDisabled: { opacity: 0.4 },
    buttonText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.onAccent },
    audioOff: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      alignSelf: 'center' as const,
      gap: spacing.xs,
      minHeight: minTouchSize,
    },
    audioOffText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
