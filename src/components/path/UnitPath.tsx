import { memo } from 'react';
import { Image, View, useWindowDimensions } from 'react-native';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { identityTone } from '@design/identity';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { landmarkForUnit } from '@data/landmarks';
import { localized } from '@utils/localize';
import { pathNodeState, pathOffset, photoSide } from '@utils/lessonPath';
import type { UnitState } from '@/types/lesson';
import { NODE_SIZE, PathNode } from './PathNode';
import { UnitBanner } from './UnitBanner';

/** Durakların dikey aralığı (durak + eşik + boşluk). */
const ROW = NODE_SIZE + spacing.xl;
const PHOTO = 112;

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
 * Bir ünitenin yol parçası: şerit, altında zikzak duraklar, yolun boş kalan
 * tarafında ünitenin Balkan yapısının fotoğrafı (ana sayfadaki sırayla aynı).
 */
function UnitPathBase({ unitState, nextLessonId, hintLessonId, onOpenLesson, onLockedPress, onOpenUnit }: UnitPathProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, language } = useLocale();
  const { width } = useWindowDimensions();
  const { unit, lessons, isLocked } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const amplitude = Math.min(width * 0.26, 120);
  const landmark = landmarkForUnit(unit.order - 1);
  const side = photoSide(unit.order);
  const unitTitle = localized(unit, 'title', language);

  return (
    <View style={styles.unit}>
      <UnitBanner
        label={t.units.pathUnit(unit.order)}
        title={unitTitle}
        tone={tone}
        locked={isLocked}
        guideLabel={t.units.pathGuideA11y(unitTitle)}
        onOpenGuide={() => onOpenUnit(unit.id)}
      />

      <View style={[styles.path, { height: lessons.length * ROW + spacing.md }]}>
        <Image
          source={landmark.image}
          style={[styles.photo, side === 'left' ? styles.photoLeft : styles.photoRight, isLocked && styles.photoLocked, { top: ROW * 1.2 }]}
          accessibilityLabel={landmark.name}
        />
        {lessons.map((state, index) => {
          const nodeState = pathNodeState(state, nextLessonId);
          const title = localized(state.lesson, 'title', language);
          return (
            <View
              key={state.lesson.id}
              style={[styles.slot, { top: index * ROW, transform: [{ translateX: pathOffset(index, unit.order) * amplitude }] }]}
            >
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
    </View>
  );
}

export const UnitPath = memo(UnitPathBase);

function createStyles(colors: Colors) {
  return {
    unit: { paddingTop: spacing.xl },
    path: { marginTop: spacing.xl, alignItems: 'center' as const },
    // Durak, etiket ve balonla birlikte ortalanır; zikzak yalnızca translateX ile.
    slot: { position: 'absolute' as const, left: 0, right: 0, alignItems: 'center' as const },
    photo: {
      position: 'absolute' as const,
      width: PHOTO,
      height: PHOTO,
      borderRadius: PHOTO / 2,
      borderWidth: 3,
      borderColor: colors.background.surface,
    },
    photoLeft: { left: spacing.sm },
    photoRight: { right: spacing.sm },
    photoLocked: { opacity: 0.35 },
  };
}
