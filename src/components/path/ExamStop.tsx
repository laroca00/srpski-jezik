import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { ledgeOf } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { UnitExamStop } from '@utils/unitExam';
import { NODE_SIZE, SLOT } from './PathNode';

const DEPTH = 7;

interface ExamStopProps {
  stop: UnitExamStop;
  tone: string;
  percentLabel: string | null;
  hint?: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/**
 * Ünitenin yolunun en üstündeki sınav durağı (7 Aralık). Ders durağıyla aynı
 * ölçü ve eşik; ikon kupa değil kurdele (`ribbon`). Kilitliyken gri, basınca
 * balon; açıkken ünite renginde. En iyi puan varsa durağın altında küçük yüzde.
 */
export function ExamStop({ stop, tone, percentLabel, hint, accessibilityLabel, onPress }: ExamStopProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const locked = stop.status === 'locked';

  return (
    <View style={styles.slot}>
      <LedgePressable
        onPress={onPress}
        faceColor={locked ? colors.path.locked : tone}
        ledgeColor={locked ? colors.path.lockedLedge : ledgeOf(tone)}
        borderRadius={NODE_SIZE / 2}
        depth={DEPTH}
        style={styles.face}
        accessibilityRole="button"
        accessibilityState={{ disabled: locked }}
        accessibilityLabel={accessibilityLabel}
      >
        <Ionicons name="ribbon" size={30} color={locked ? colors.path.lockedIcon : colors.path.onBanner} />
      </LedgePressable>

      {percentLabel !== null && (
        <Text style={styles.percent} pointerEvents="none" importantForAccessibility="no" accessibilityElementsHidden>
          {percentLabel}
        </Text>
      )}

      {hint ? (
        <View style={styles.hint} pointerEvents="none">
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    slot: { width: SLOT, height: SLOT, alignItems: 'center' as const, justifyContent: 'center' as const },
    face: { width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2, alignItems: 'center' as const, justifyContent: 'center' as const },
    percent: {
      position: 'absolute' as const,
      bottom: -spacing.xs,
      fontFamily: fontFamily.bold,
      fontSize: fontSize.caption,
      color: colors.path.muted,
      fontVariant: ['tabular-nums' as const],
    },
    hint: {
      position: 'absolute' as const,
      top: '100%' as const,
      marginTop: spacing.xs,
      zIndex: 2,
      width: 220,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.background.inverse,
    },
    hintText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.inverse, textAlign: 'center' as const },
  };
}
