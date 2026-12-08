import { useEffect, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { KilimAvatar } from '@components/common/KilimAvatar';
import { KILIM_MOTIFS } from '@data/avatars';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { ledgeOf } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import type { LessonKind } from '@/types/lesson';
import type { PathNodeState } from '@utils/lessonPath';

/** Durak çapı ve alttaki eşiğin (kalın gölge) yüksekliği. */
export const NODE_SIZE = 66;
const DEPTH = 7;
/**
 * Sıradaki durağın halkası daireyi DEĞİL daire + eşiği (66 + 7) eşit payla sarar;
 * yalnız daireye ortalanınca eşik halkanın altından taşıyordu.
 */
const RING_GAP = 6;
const RING_WIDTH = 6;
const RING = NODE_SIZE + DEPTH + 2 * (RING_GAP + RING_WIDTH);
/** Yuvanın yüksekliği halka kadar; durak (yüz + eşik) içinde tam ortada, merkez kaymaz. */
export const SLOT = RING;

/** Ders türleri + ünite sınavı durağı (tekrar dersinin üstünde, Aralık B2). */
export type PathNodeKind = LessonKind | 'exam';

const KIND_ICON: Record<PathNodeKind, keyof typeof Ionicons.glyphMap> = {
  vocabulary: 'star',
  grammar: 'book',
  review: 'repeat',
  dialogue: 'chatbubbles',
  story: 'reader',
  roleplay: 'people',
  // Kupa değil (referanstan farklı ikon kuralı); bitince de kurdele kalır, tikle karışmasın.
  exam: 'ribbon',
};

interface PathNodeProps {
  kind: PathNodeKind;
  state: PathNodeState;
  /** Ünitenin rengi. */
  tone: string;
  unitOrder: number;
  /** Sıradaki durağın üstündeki baloncuk ("Başla"). */
  callout?: string;
  /** Kilitli durağa basınca çıkan balon. */
  hint?: string;
  /** Durağın altındaki küçük yazı (sınav durağında en iyi puan, "%85"). */
  badge?: string;
  /** Tekrar dersinin madalyonu bir kez "açılır" (Aralık B3); bitince onCelebrated. */
  celebrate?: boolean;
  onCelebrated?: () => void;
  accessibilityLabel: string;
  onPress: () => void;
}

/**
 * Yoldaki durak (referans: koyu temalı ders yolu). Bitmiş: ünite renginde, tikli.
 * Sıradaki: ünite renginde, etrafında gri halka, üstünde baloncuk. Kilitli: koyu
 * gri, ders türünün ikonu soluk. Tekrar dersi sandık yerine kilim madalyonu.
 */
export function PathNode({ kind, state, tone, unitOrder, callout, hint, badge, celebrate, onCelebrated, accessibilityLabel, onPress }: PathNodeProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const locked = state === 'locked';
  const current = state === 'current';
  const isMedallion = kind === 'review';
  const face = locked ? colors.path.locked : tone;
  const ledge = locked ? colors.path.lockedLedge : ledgeOf(tone);

  return (
    <View style={styles.slot}>
      {current && <View style={[styles.ring, { borderColor: colors.path.locked }]} pointerEvents="none" />}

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
          faceColor={colors.path.background}
          ledgeColor="transparent"
          borderRadius={NODE_SIZE / 2}
          depth={0}
          style={[styles.face, locked && styles.dim]}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
        >
          <MedallionMotion play={celebrate === true} onDone={onCelebrated}>
            <KilimAvatar avatarId={KILIM_MOTIFS[(unitOrder - 1) % KILIM_MOTIFS.length].id} size={NODE_SIZE} />
          </MedallionMotion>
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
            name={state === 'done' && kind !== 'exam' ? 'checkmark-sharp' : KIND_ICON[kind]}
            size={30}
            color={locked ? colors.path.lockedIcon : colors.path.onBanner}
          />
        </LedgePressable>
      )}

      {badge ? (
        <Text style={styles.badge} pointerEvents="none" accessible={false}>
          {badge}
        </Text>
      ) : null}

      {hint ? (
        <View style={styles.hint} pointerEvents="none">
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Madalyonun açılışı: toplam 600 ms, büyüyüp yerine oturur ve bir tur döner. */
const OPEN_MS = 600;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Seyrek bir an (ünite bitti): bir kez oynar, döngü yok. "Hareketi azalt"
 * açıksa hiç oynamaz, kutlama hemen bitmiş sayılır.
 */
function MedallionMotion({ play, onDone, children }: { play: boolean; onDone?: () => void; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const turn = useSharedValue(0);

  useEffect(() => {
    if (!play) return;
    if (reduceMotion) {
      onDone?.();
      return;
    }
    const finish = () => onDone?.();
    scale.set(
      withSequence(
        withTiming(1.3, { duration: OPEN_MS * 0.45, easing: EASE_OUT }),
        withTiming(1, { duration: OPEN_MS * 0.55, easing: EASE_OUT }),
      ),
    );
    turn.set(0);
    turn.set(
      withTiming(360, { duration: OPEN_MS, easing: EASE_OUT }, (finished) => {
        if (finished) runOnJS(finish)();
      }),
    );
    // onDone her çizimde yeni olabilir; oynatmayı yalnızca play başlatır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduceMotion]);

  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }, { scale: scale.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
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
      borderColor: colors.path.locked,
      backgroundColor: colors.path.background,
    },
    calloutText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption },
    // Aşağı bakan küçük üçgen: döndürülmüş kare, kutunun kenarıyla aynı çizgi.
    calloutTip: {
      width: 12,
      height: 12,
      marginTop: -7,
      backgroundColor: colors.path.background,
      borderRightWidth: 2,
      borderBottomWidth: 2,
      borderColor: colors.path.locked,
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
    // Durağın eşiğinin hemen altında, satır aralığına taşar; sonraki durağa değmez.
    badge: {
      position: 'absolute' as const,
      bottom: -spacing.xs,
      fontFamily: fontFamily.bold,
      fontSize: fontSize.caption,
      color: colors.path.muted,
      fontVariant: ['tabular-nums' as const],
    },
    hintText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.inverse, textAlign: 'center' as const },
  };
}
