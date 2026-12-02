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

/** Durak çapı ve sıradaki durağın etrafındaki halka. */
export const NODE_SIZE = 66;
const RING = 86;
const RING_WIDTH = 7;
const DEPTH = 7;
/** Yuvanın yüksekliği: halka + eşik. Bütün durumlarda aynı, merkez kaymaz. */
export const SLOT = RING + DEPTH;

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
  /** Ünitenin rengi. */
  tone: string;
  unitOrder: number;
  /** Sıradaki durağın üstündeki baloncuk ("Başla"). */
  callout?: string;
  /** Kilitli durağa basınca çıkan balon. */
  hint?: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/**
 * Yoldaki durak (referans: koyu temalı ders yolu). Bitmiş: ünite renginde, tikli.
 * Sıradaki: ünite renginde, etrafında gri halka, üstünde baloncuk. Kilitli: koyu
 * gri, ders türünün ikonu soluk. Tekrar dersi sandık yerine kilim madalyonu.
 */
export function PathNode({ kind, state, tone, unitOrder, callout, hint, accessibilityLabel, onPress }: PathNodeProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const locked = state === 'locked';
  const current = state === 'current';
  const isMedallion = kind === 'review';
  const face = locked ? colors.border.strong : tone;
  const ledge = locked ? ledgeOf(colors.border.strong, 0.35) : ledgeOf(tone);

  return (
    <View style={styles.slot}>
      {current && <View style={[styles.ring, { borderColor: colors.border.default }]} pointerEvents="none" />}

      {callout ? (
        <View style={styles.callout} pointerEvents="none">
          <View style={styles.calloutBox}>
            <Text style={[styles.calloutText, { color: tone }]}>{callout}</Text>
          </View>
          <View style={styles.calloutTip} />
        </View>
      ) : null}

      {isMedallion ? (
        <LedgePressable
          onPress={onPress}
          faceColor={colors.background.primary}
          ledgeColor="transparent"
          borderRadius={NODE_SIZE / 2}
          depth={0}
          style={[styles.face, locked && styles.dim]}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
        >
          <KilimAvatar avatarId={AVATARS[(unitOrder - 1) % AVATARS.length].id} size={NODE_SIZE} />
        </LedgePressable>
      ) : (
        <LedgePressable
          onPress={onPress}
          faceColor={face}
          ledgeColor={ledge}
          borderRadius={NODE_SIZE / 2}
          depth={DEPTH}
          style={styles.face}
          accessibilityRole="button"
          accessibilityState={{ disabled: locked }}
          accessibilityLabel={accessibilityLabel}
        >
          <Ionicons
            name={state === 'done' ? 'checkmark-sharp' : KIND_ICON[kind]}
            size={30}
            color={locked ? colors.text.placeholder : colors.text.onAccent}
          />
        </LedgePressable>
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
    slot: { width: RING, height: SLOT, alignItems: 'center' as const, justifyContent: 'center' as const },
    ring: {
      position: 'absolute' as const,
      top: 0,
      width: RING,
      height: RING,
      borderRadius: RING / 2,
      borderWidth: RING_WIDTH,
    },
    face: { width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2, alignItems: 'center' as const, justifyContent: 'center' as const },
    dim: { opacity: 0.4 },
    callout: { position: 'absolute' as const, bottom: '100%' as const, alignItems: 'center' as const, zIndex: 2 },
    calloutBox: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border.default,
      backgroundColor: colors.background.primary,
    },
    calloutText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption },
    // Aşağı bakan küçük üçgen: döndürülmüş kare, kutunun kenarıyla aynı çizgi.
    calloutTip: {
      width: 12,
      height: 12,
      marginTop: -7,
      backgroundColor: colors.background.primary,
      borderRightWidth: 2,
      borderBottomWidth: 2,
      borderColor: colors.border.default,
      transform: [{ rotate: '45deg' }],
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
