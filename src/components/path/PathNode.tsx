import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { KilimAvatar } from '@components/common/KilimAvatar';
import { AVATARS } from '@data/avatars';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { ledgeOf } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { LessonKind } from '@/types/lesson';
import type { PathNodeState } from '@utils/lessonPath';

export const NODE_SIZE = 68;
export const CURRENT_SIZE = 80;

const KIND_ICON: Record<LessonKind, keyof typeof Ionicons.glyphMap> = {
  vocabulary: 'star',
  grammar: 'book',
  review: 'repeat',
  dialogue: 'chatbubbles',
  story: 'reader',
  roleplay: 'people',
};

interface PathNodeProps {
  kind: LessonKind;
  state: PathNodeState;
  /** Ünitenin kimlik rengi (identityTone). */
  tone: string;
  unitOrder: number;
  /** Sıradaki durağın üstündeki etiket ("Başla" / "Devam"). */
  callout?: string;
  /** Kilitli durağa basınca gösterilen balon. */
  hint?: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/**
 * Yoldaki tek durak. Bitmiş: ünite renginde, tikli. Sıradaki: daha büyük, üstünde
 * etiket. Kilitli: nötr, kilitli. Tekrar dersi kilim madalyonu olur (ünite
 * sırasına göre dönen motif): yolun "sandığı" bizim dokumamız.
 */
export function PathNode({ kind, state, tone, unitOrder, callout, hint, accessibilityLabel, onPress }: PathNodeProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const size = state === 'current' ? CURRENT_SIZE : NODE_SIZE;
  const locked = state === 'locked';
  // Kilitli durak nötr ama düz siyah değil: yüzey tonu + belirgin eşik, ikon dersin türünü söyler.
  const face = locked ? colors.background.surface : tone;
  const ledge = locked ? colors.border.strong : ledgeOf(tone);
  const isMedallion = kind === 'review';

  return (
    <View style={[styles.wrap, { width: size, height: size + 6 }]}>
      {callout ? (
        <View style={[styles.callout, { borderColor: tone }]} pointerEvents="none">
          <Text style={[styles.calloutText, { color: tone }]}>{callout}</Text>
        </View>
      ) : null}

      <LedgePressable
        onPress={onPress}
        faceColor={isMedallion && !locked ? colors.background.surface : face}
        ledgeColor={ledge}
        borderRadius={size / 2}
        depth={6}
        style={[styles.face, { width: size, height: size, borderRadius: size / 2 }, locked && isMedallion && styles.lockedMedallion]}
        accessibilityRole="button"
        accessibilityState={{ disabled: locked }}
        accessibilityLabel={accessibilityLabel}
      >
        {isMedallion ? (
          <KilimAvatar avatarId={AVATARS[(unitOrder - 1) % AVATARS.length].id} size={size - 8} />
        ) : (
          <Ionicons
            name={state === 'done' ? 'checkmark' : KIND_ICON[kind]}
            size={30}
            color={locked ? colors.text.placeholder : colors.text.onAccent}
          />
        )}
      </LedgePressable>

      {locked && !isMedallion ? (
        <View style={styles.lockBadge} pointerEvents="none">
          <Ionicons name="lock-closed" size={12} color={colors.text.secondary} />
        </View>
      ) : null}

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
    // Etiket ve balon yüzer: durağın merkezi her durumda aynı yerde kalır, yol çizgisi ortasından geçer.
    wrap: { alignItems: 'center' as const },
    face: { alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const },
    lockedMedallion: { opacity: 0.45 },
    callout: {
      position: 'absolute' as const,
      bottom: '100%' as const,
      marginBottom: spacing.sm,
      zIndex: 2,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      borderWidth: 2,
      backgroundColor: colors.background.surface,
    },
    calloutText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption },
    lockBadge: {
      position: 'absolute' as const,
      right: 0,
      top: 0,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.background.secondary,
      borderWidth: 2,
      borderColor: colors.background.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    hint: {
      position: 'absolute' as const,
      top: '100%' as const,
      marginTop: spacing.sm,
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
