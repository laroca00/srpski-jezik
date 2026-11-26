import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { mixHex } from '@utils/color';
import type { Colors } from '@design/colors';

export type QuizOptionState = 'default' | 'selected' | 'selected-correct' | 'selected-incorrect' | 'reveal-correct' | 'disabled';

interface QuizOptionButtonProps {
  label: string;
  state: QuizOptionState;
  onPress: () => void;
}

type IconName = keyof typeof Ionicons.glyphMap;

interface StateLook {
  border: string;
  ledge: string;
  text: string;
  face: string;
  depth: number;
  icon?: IconName;
}

/**
 * Durum renkle TEK BAŞINA anlatılmaz (D2b, 26 Kasım: "işaretleme çok kötü"): her
 * kararlı durumda ikon ve kısa bir yazı da var, yanlışta doğru şık ayrıca
 * "Doğru cevap" diye işaretlenir. Yüz her zaman opaktır: sonuç tonu yüzeye
 * karıştırılır (yarı saydam yüzün ardından koyu eşik görünürdü).
 */
function getStateLook(colors: Colors): Record<QuizOptionState, StateLook> {
  const surface = colors.background.surface;
  const tint = (tone: string) => mixHex(surface, tone, 0.12);
  return {
    default: { border: colors.border.default, ledge: colors.border.ledge, text: colors.text.primary, face: surface, depth: 4 },
    // Kontrol öncesi seçim: marka rengi, doğru/yanlış rengi DEĞİL — henüz karar verilmedi.
    selected: { border: colors.brand.primary, ledge: colors.brand.primary, text: colors.brand.primary, face: surface, depth: 4, icon: 'radio-button-on' },
    'selected-correct': {
      border: colors.feedback.success,
      ledge: colors.feedback.success,
      text: colors.feedback.success,
      face: tint(colors.feedback.success),
      depth: 4,
      icon: 'checkmark-circle',
    },
    'selected-incorrect': {
      border: colors.feedback.error,
      ledge: colors.feedback.error,
      text: colors.feedback.error,
      face: tint(colors.feedback.error),
      depth: 4,
      icon: 'close-circle',
    },
    'reveal-correct': {
      border: colors.feedback.success,
      ledge: colors.feedback.success,
      text: colors.feedback.success,
      face: tint(colors.feedback.success),
      depth: 4,
      icon: 'checkmark-circle',
    },
    // Kontrolden sonra elenen şıklar düzleşir: eşiği olmayana basılmaz.
    disabled: { border: colors.border.default, ledge: colors.border.default, text: colors.text.secondary, face: surface, depth: 0 },
  };
}

const ICON_SIZE = 22;

/** Şıklı soruların ortak seçenek butonu: eşikli yüzey, basınca çöker. */
export function QuizOptionButton({ label, state, onPress }: QuizOptionButtonProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const copy = useT().exercise.option;
  const look = getStateLook(colors)[state];
  const isInteractive = state === 'default' || state === 'selected';
  const caption =
    state === 'selected-correct' ? copy.correct : state === 'selected-incorrect' ? copy.yours : state === 'reveal-correct' ? copy.correctAnswer : null;
  const spoken = state === 'selected' ? copy.selected : caption;

  return (
    <LedgePressable
      disabled={!isInteractive}
      onPress={onPress}
      faceColor={look.face}
      ledgeColor={look.ledge}
      borderColor={look.border}
      depth={look.depth}
      style={styles.option}
      accessibilityRole="button"
      accessibilityLabel={spoken ? `${label}. ${spoken}` : label}
      accessibilityState={{ selected: state === 'selected' || state.startsWith('selected-'), disabled: !isInteractive }}
    >
      <View style={styles.row}>
        {/* İkon yuvası her durumda yer tutar: seçince yazı yana kaymasın. */}
        <View style={styles.iconSlot}>{look.icon && <Ionicons name={look.icon} size={ICON_SIZE} color={look.text} />}</View>
        <View style={styles.body}>
          <ScriptText style={[styles.optionText, { color: look.text }]}>{label}</ScriptText>
          {caption && <ScriptText style={[styles.caption, { color: look.text }]}>{caption}</ScriptText>}
        </View>
        <View style={styles.iconSlot} />
      </View>
    </LedgePressable>
  );
}

function createStyles(_colors: Colors) {
  return {
    option: {
      minHeight: minTouchSize + spacing.sm,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      justifyContent: 'center' as const,
    },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    iconSlot: { width: ICON_SIZE, alignItems: 'center' as const },
    body: { flexGrow: 1, flexShrink: 1, alignItems: 'center' as const },
    optionText: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      textAlign: 'center' as const,
    },
    caption: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.caption,
      marginTop: 2,
      textAlign: 'center' as const,
    },
  };
}
