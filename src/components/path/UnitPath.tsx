import { memo } from 'react';
import { Text, View } from 'react-native';
import { KilimAvatar } from '@components/common/KilimAvatar';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { identityTone } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import type { Colors } from '@design/colors';
import { localized, toUpper } from '@utils/localize';
import { pathNodeState, pathOffset } from '@utils/lessonPath';
import type { UnitExamStop } from '@utils/unitExam';
import type { UnitState } from '@/types/lesson';
import { PathNode, SLOT } from './PathNode';

/** Duraklar arası dikey adım ve zikzağın genliği (px). */
const ROW = SLOT + spacing.xs;
const AMPLITUDE = 72;
/** İlk durağın üstünde baloncuğa yer. */
const CALLOUT_PAD = 52;
const MASCOT = 96;

interface UnitPathProps {
  unitState: UnitState;
  isFirst: boolean;
  nextLessonId: string | undefined;
  /** Balonu açık kilitli durak (ekranda aynı anda tek balon). */
  hintLessonId: string | null;
  onOpenLesson: (lessonId: string) => void;
  onLockedPress: (lessonId: string) => void;
  /** Ünite sınavı durağı (tekrar dersinin üstünde); sınavı olmayan ünitede null. */
  examStop: UnitExamStop | null;
  onOpenExam: (unitId: string) => void;
  /** Bu ünitenin madalyonu şimdi açılsın mı (tekrar dersi ilk kez bitti). */
  celebrate: boolean;
  onCelebrated: () => void;
}

/** Kilitli sınav durağının balon kimliği (ders kimlikleriyle çakışmaz). */
export const examHintId = (unitId: string) => `exam:${unitId}`;

/**
 * Bir ünitenin yol parçası (referans: koyu temalı ders yolu, birebir düzen).
 * Yol ALTTAN başlar: ünitenin ilk dersi en altta, sonrakiler yukarıda (liste
 * ters çevrili, 1. ünite ekranın dibinde). Üniteler arasında iki yanı çizgili
 * başlık ünitenin altında durur; sıradaki durağın yanında öğrencinin avatarı.
 * Ünitenin şeridi ekranın üstünde sabit (UnitsScreen).
 */
function UnitPathBase({
  unitState,
  isFirst,
  nextLessonId,
  hintLessonId,
  onOpenLesson,
  onLockedPress,
  examStop,
  onOpenExam,
  celebrate,
  onCelebrated,
}: UnitPathProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, language, profile } = useLocale();
  const { unit, lessons } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const unitTitle = localized(unit, 'title', language);
  const currentIndex = lessons.findIndex((state) => state.lesson.id === nextLessonId);
  // Görsel sıra ters: dersin yeri (n-1-index). Sınav durağı varsa en üst satır onun (0), dersler bir aşağı.
  const last = lessons.length - 1;
  const examRows = examStop ? 1 : 0;
  const rowOf = (index: number) => examRows + last - index;
  const rowCount = lessons.length + examRows;
  // Sıradaki durağın üstünde baloncuğa yer: o durak ve altındakiler CALLOUT_PAD kadar aşağı iner.
  const currentRow = currentIndex >= 0 ? rowOf(currentIndex) : -1;
  const yOf = (row: number) => spacing.sm + row * ROW + (currentRow >= 0 && row >= currentRow ? CALLOUT_PAD : 0);
  const initial = profile.name.trim() ? toUpper(profile.name.trim().slice(0, 1), profile.language) : '';
  // Avatar sıradaki durağın karşı tarafında, bir satır aşağıda: yolun boş kalan yerinde.
  const mascotIndex = currentIndex >= 0 ? Math.min(currentIndex + 1, lessons.length - 1) : -1;
  // Yanındaki durak hangi yöne kaymışsa avatar öbür tarafta durur, durağın üstüne binmez.
  const mascotSide = mascotIndex >= 0 && pathOffset(mascotIndex, unit.order) > 0 ? -1 : 1;

  return (
    <View>

      <View style={{ height: spacing.sm + rowCount * ROW + (currentRow >= 0 ? CALLOUT_PAD : 0) }}>
        {mascotIndex >= 0 && (
          <View
            pointerEvents="none"
            style={[styles.mascot, { top: yOf(rowOf(mascotIndex)) + (SLOT - MASCOT) / 2, transform: [{ translateX: mascotSide * AMPLITUDE * 1.5 }] }]}
          >
            <KilimAvatar avatarId={profile.avatar} initial={initial} size={MASCOT} />
          </View>
        )}

        {lessons.map((state, index) => {
          const nodeState = pathNodeState(state, nextLessonId);
          const title = localized(state.lesson, 'title', language);
          return (
            <View key={state.lesson.id} style={[styles.row, { top: yOf(rowOf(index)), transform: [{ translateX: pathOffset(index, unit.order) * AMPLITUDE }] }]}>
              <PathNode
                kind={state.lesson.kind}
                state={nodeState}
                tone={tone}
                unitOrder={unit.order}
                callout={nodeState === 'current' ? (state.level > 0 ? t.units.pathContinue : t.units.pathStart) : undefined}
                hint={hintLessonId === state.lesson.id ? t.units.pathLockedHint : undefined}
                celebrate={celebrate && state.lesson.kind === 'review'}
                onCelebrated={onCelebrated}
                accessibilityLabel={t.units.pathNodeA11y(title, t.units.pathState[nodeState])}
                onPress={() => (nodeState === 'locked' ? onLockedPress(state.lesson.id) : onOpenLesson(state.lesson.id))}
              />
            </View>
          );
        })}

        {examStop && (
          <View style={[styles.row, { top: yOf(0), transform: [{ translateX: pathOffset(lessons.length, unit.order) * AMPLITUDE }] }]}>
            <PathNode
              kind="exam"
              state={examStop.state}
              tone={tone}
              unitOrder={unit.order}
              hint={hintLessonId === examHintId(unit.id) ? t.unitExam.locked : undefined}
              badge={examStop.bestPercent !== null ? t.units.pathExamBadge(examStop.bestPercent) : undefined}
              accessibilityLabel={t.units.pathExamA11y(t.units.pathState[examStop.state], examStop.bestPercent)}
              onPress={() => (examStop.state === 'locked' ? onLockedPress(examHintId(unit.id)) : onOpenExam(unit.id))}
            />
          </View>
        )}
      </View>
      {!isFirst && (
        <View style={styles.divider} accessibilityRole="header">
          <View style={styles.line} />
          <Text style={styles.dividerText} numberOfLines={1}>
            {t.units.pathDivider(unit.order, unitTitle)}
          </Text>
          <View style={styles.line} />
        </View>
      )}
    </View>
  );
}

export const UnitPath = memo(UnitPathBase);

function createStyles(colors: Colors) {
  return {
    divider: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      marginTop: spacing.xl,
      marginBottom: spacing.xl,
    },
    line: { flexGrow: 1, flexShrink: 1, height: 2, backgroundColor: colors.path.locked },
    dividerText: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.path.muted },
    row: { position: 'absolute' as const, left: 0, right: 0, alignItems: 'center' as const },
    mascot: { position: 'absolute' as const, left: 0, right: 0, alignItems: 'center' as const },
  };
}
