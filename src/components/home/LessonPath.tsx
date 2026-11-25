import { Fragment } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { lessonPathWindow } from '@utils/lessonPath';
import type { LessonState } from '@/types/lesson';
import type { Colors } from '@design/colors';

interface LessonPathProps {
  lessons: LessonState[];
  currentIndex: number;
  /** Hero zemini: düğüm içindeki işaret ve harf bu renkte. */
  tone: string;
  /** Sıradaki dersin düğümünde duran ünite harfi. */
  glyph: string;
  accessibilityLabel: string;
}

const DOT = 28;
const CURRENT = 60;

/**
 * Ünitenin dersleri yatay bir patika: biten (dolu + tik), sıradaki (iri, ünite
 * harfiyle), gelecek (çerçeve + numara). Bilgi taşır, basılmaz; eylem hero'nun
 * düğmesinde. Beşten fazla ders varsa sıradaki ortada kalan beşlik pencere.
 */
export function LessonPath({ lessons, currentIndex, tone, glyph, accessibilityLabel }: LessonPathProps) {
  const styles = useThemedStyles(createStyles);
  const window = lessonPathWindow(lessons.length, currentIndex);
  const visible = lessons.slice(window.start, window.end);

  return (
    <View style={styles.row} accessible accessibilityLabel={accessibilityLabel}>
      {window.clippedStart ? <Edge styles={styles} done /> : null}
      {visible.map((state, offset) => {
        const index = window.start + offset;
        const isCurrent = index === currentIndex;
        return (
          <Fragment key={state.lesson.id}>
            {offset > 0 ? <View style={[styles.line, (state.isCompleted || isCurrent) && styles.lineDone]} /> : null}
            {isCurrent ? (
              <View style={styles.currentRing}>
                <View style={styles.current}>
                  <Text style={[styles.glyph, { color: tone }]}>{glyph}</Text>
                </View>
              </View>
            ) : state.isCompleted ? (
              <View style={styles.done}>
                <Ionicons name="checkmark" size={16} color={tone} />
              </View>
            ) : (
              <View style={styles.next}>
                <Text style={styles.number}>{index + 1}</Text>
              </View>
            )}
          </Fragment>
        );
      })}
      {window.clippedEnd ? <Edge styles={styles} /> : null}
    </View>
  );
}

/** Pencerenin kesildiği tarafta yolun devam ettiğini gösteren kısa çizgi. */
function Edge({ styles, done = false }: { styles: ReturnType<typeof createStyles>; done?: boolean }) {
  return <View style={[styles.edge, done && styles.lineDone]} />;
}

function createStyles(colors: Colors) {
  const onAccent = colors.text.onAccent;
  const faint = `${onAccent}40`;
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, minHeight: CURRENT + spacing.sm * 2 },
    line: { flexGrow: 1, flexShrink: 1, height: 3, borderRadius: 2, backgroundColor: faint, marginHorizontal: spacing.xs },
    lineDone: { backgroundColor: onAccent },
    edge: { width: spacing.md, height: 3, borderRadius: 2, backgroundColor: faint, marginHorizontal: spacing.xs },
    done: {
      width: DOT,
      height: DOT,
      borderRadius: DOT / 2,
      backgroundColor: onAccent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    next: {
      width: DOT,
      height: DOT,
      borderRadius: DOT / 2,
      borderWidth: 2,
      borderColor: faint,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    number: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: onAccent, opacity: 0.7, fontVariant: ['tabular-nums' as const] },
    currentRing: {
      width: CURRENT + spacing.sm * 2,
      height: CURRENT + spacing.sm * 2,
      borderRadius: (CURRENT + spacing.sm * 2) / 2,
      backgroundColor: `${onAccent}26`,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    current: {
      width: CURRENT,
      height: CURRENT,
      borderRadius: CURRENT / 2,
      backgroundColor: onAccent,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    glyph: { fontFamily: fontFamily.display, fontSize: 32, lineHeight: 38 },
  };
}
