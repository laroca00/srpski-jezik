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
const CURRENT_SIZE = 80;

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
  const face = locked ? colors.background.secondary : tone;
  const ledge = locked ? colors.border.ledge : ledgeOf(tone);
  const isMedallion = kind === 'review';

  return (
    <View style={styles.wrap}>
      {callout ? (
        <View style={[styles.callout, { borderColor: tone }]}>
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
            name={locked ? 'lock-closed' : state === 'done' ? 'checkmark' : KIND_ICON[kind]}
            size={locked ? 24 : 32}
            color={locked ? colors.text.placeholder : colors.text.onAccent}
          />
        )}
      </LedgePressable>

      {hint ? (
        <View style={styles.hint}>
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { alignItems: 'center' as const },
    face: { alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const },
    lockedMedallion: { opacity: 0.45 },
    callout: {
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      borderWidth: 2,
      backgroundColor: colors.background.surface,
    },
    calloutText: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption },
    hint: {
      marginTop: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.background.inverse,
      maxWidth: 220,
    },
    hintText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.inverse, textAlign: 'center' as const },
  };
}
