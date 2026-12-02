import { memo, useState } from 'react';
import { Image, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { KilimBand } from '@components/KilimBand';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { identityTone, tint } from '@design/identity';
import { radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { landmarkForUnit } from '@data/landmarks';
import { localized } from '@utils/localize';
import { pathNodeState, pathOffset, photoSide } from '@utils/lessonPath';
import type { UnitState } from '@/types/lesson';
import { CURRENT_SIZE, PathNode } from './PathNode';
import { UnitBanner } from './UnitBanner';

/** Bir durağın yuvası (en büyük durak + eşik) ve duraklar arası boşluk. */
const SLOT = CURRENT_SIZE + 6;
const ROW = SLOT + spacing.xl;
/** İlk durağın üstünde "Başla" etiketine yer; etiket yoksa yalnızca küçük bir nefes. */
const CALLOUT_PAD = 56;
const PLAIN_PAD = spacing.md;
const PHOTO = 104;
const ROAD = 18;

interface UnitPathProps {
  unitState: UnitState;
  nextLessonId: string | undefined;
  /** Balonu açık kilitli durak (ekranda aynı anda tek balon). */
  hintLessonId: string | null;
  onOpenLesson: (lessonId: string) => void;
  onLockedPress: (lessonId: string) => void;
  onOpenUnit: (unitId: string) => void;
}

/**
 * Bir ünitenin yol parçası: ünitenin renginde hafif bir zemin, üstte şerit,
 * altında durakları birbirine bağlayan kıvrımlı yol (geçilen kısmı ünite
 * renginde kilim dikişi), boş kalan tarafta ünitenin Balkan yapısı ve dipte
 * ince bir kilim bandı. Yol yukarıdan aşağı okunur.
 */
function UnitPathBase({ unitState, nextLessonId, hintLessonId, onOpenLesson, onLockedPress, onOpenUnit }: UnitPathProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, language } = useLocale();
  const [width, setWidth] = useState(0);
  const { unit, lessons, isLocked } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const amplitude = Math.min(width * 0.28, 120);
  const landmark = landmarkForUnit(unit.order - 1);
  const side = photoSide(unit.order);
  const unitTitle = localized(unit, 'title', language);
  const hasCallout = lessons.some((state) => state.lesson.id === nextLessonId);
  const topPad = hasCallout ? CALLOUT_PAD : PLAIN_PAD;
  const height = topPad + Math.max(0, lessons.length - 1) * ROW + SLOT + spacing.md;

  const centers = lessons.map((_, index) => ({ x: width / 2 + pathOffset(index, unit.order) * amplitude, y: topPad + index * ROW + SLOT / 2 }));
  // Geçilen kısım: sıradaki derse (o yoksa son bitmiş derse) kadar.
  const reached = lessons.reduce((last, state, index) => (state.isCompleted || state.lesson.id === nextLessonId ? index : last), -1);
  const curve = (from: number, to: number) =>
    centers.slice(from, to + 1).reduce((d, point, index, list) => {
      if (index === 0) return `M${point.x} ${point.y}`;
      const prev = list[index - 1];
      const mid = (prev.y + point.y) / 2;
      return `${d} C${prev.x} ${mid} ${point.x} ${mid} ${point.x} ${point.y}`;
    }, '');

  return (
    <View style={[styles.unit, { backgroundColor: tint(tone, isLocked ? 0.04 : 0.08) }]}>
      <UnitBanner
        label={t.units.pathUnit(unit.order)}
        title={unitTitle}
        tone={tone}
        locked={isLocked}
        guideLabel={t.units.pathGuideA11y(unitTitle)}
        onOpenGuide={() => onOpenUnit(unit.id)}
      />

      <View style={[styles.path, { height }]} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={height} style={styles.road} pointerEvents="none">
            <Path d={curve(0, lessons.length - 1)} stroke={tint(tone, isLocked ? 0.12 : 0.22)} strokeWidth={ROAD} strokeLinecap="round" fill="none" />
            {reached > 0 && (
              <Path d={curve(0, reached)} stroke={tone} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 10" fill="none" />
            )}
          </Svg>
        )}

        <Image
          source={landmark.image}
          style={[
            styles.photo,
            side === 'left' ? styles.photoLeft : styles.photoRight,
            { top: topPad + ROW * 1.5, borderColor: tint(tone, 0.6) },
            isLocked && styles.photoLocked,
          ]}
          accessibilityLabel={landmark.name}
        />

        {lessons.map((state, index) => {
          const nodeState = pathNodeState(state, nextLessonId);
          const title = localized(state.lesson, 'title', language);
          return (
            <View key={state.lesson.id} style={[styles.slot, { top: topPad + index * ROW, left: centers[index].x - SLOT / 2 }]}>
              <PathNode
                kind={state.lesson.kind}
                state={nodeState}
                tone={tone}
                unitOrder={unit.order}
                callout={nodeState === 'current' ? (state.level > 0 ? t.units.pathContinue : t.units.pathStart) : undefined}
                hint={hintLessonId === state.lesson.id ? t.units.pathLockedHint : undefined}
                accessibilityLabel={t.units.pathNodeA11y(title, t.units.pathState[nodeState])}
                onPress={() => (nodeState === 'locked' ? onLockedPress(state.lesson.id) : onOpenLesson(state.lesson.id))}
              />
            </View>
          );
        })}
      </View>

      <KilimBand height={12} tones={[tint(tone, 0.55), tint(tone, 0.3)]} style={styles.band} />
    </View>
  );
}

export const UnitPath = memo(UnitPathBase);

function createStyles(colors: Colors) {
  return {
    unit: {
      marginTop: spacing.lg,
      borderRadius: radius.xl,
      padding: spacing.sm,
      paddingBottom: 0,
      overflow: 'hidden' as const,
    },
    path: { marginTop: spacing.sm },
    road: { position: 'absolute' as const, left: 0, top: 0 },
    // Yuva sabit boyutta: durağın merkezi her durumda yolun noktasına oturur.
    slot: { position: 'absolute' as const, width: SLOT, height: SLOT, alignItems: 'center' as const, justifyContent: 'center' as const },
    photo: {
      position: 'absolute' as const,
      width: PHOTO,
      height: PHOTO,
      borderRadius: PHOTO / 2,
      borderWidth: 3,
      backgroundColor: colors.background.secondary,
    },
    photoLeft: { left: spacing.xs },
    photoRight: { right: spacing.xs },
    photoLocked: { opacity: 0.4 },
    band: { marginTop: spacing.md, marginHorizontal: -spacing.sm },
  };
}
