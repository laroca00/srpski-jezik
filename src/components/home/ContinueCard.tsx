import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { identityGlyph, identityTone, ledgeOf } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import type { LessonState, UnitState } from '@/types/lesson';
import type { Colors } from '@design/colors';

interface ContinueCardProps {
  unitState: UnitState;
  lessonState: LessonState;
  onPress: () => void;
}

/**
 * Ana Sayfa'nın tek dolu renkli bloğu: sıradaki ders. Zemin ünitenin kilim
 * rengi, köşeden ünitenin harfi taşar. Eşikli olduğu için bütün blok basılır;
 * ayrı bir "Başla" butonu ikinci bir hedef yaratırdı.
 */
export function ContinueCard({ unitState, lessonState, onPress }: ContinueCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const { unit } = unitState;
  const tone = identityTone(colors, unit.order - 1);
  const title = localized(lessonState.lesson, 'title', language);
  const unitTitle = localized(unit, 'title', language);

  return (
    <LedgePressable
      onPress={onPress}
      faceColor={tone}
      ledgeColor={ledgeOf(tone)}
      borderRadius={radius.xl}
      depth={6}
      style={styles.face}
      accessibilityRole="button"
      accessibilityLabel={t.units.nextLessonA11y(title)}
    >
      <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
        {identityGlyph(unit.order - 1)}
      </Text>
      <Text style={styles.label}>{t.units.nextLesson}</Text>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.unit} numberOfLines={1}>
        {t.home.unitLine(unit.order, unitTitle)}
      </Text>
      <View style={styles.action}>
        <Text style={styles.actionText}>{lessonState.level > 0 ? t.home.continueLesson : t.home.startLesson}</Text>
        <Ionicons name="arrow-forward" size={18} color={colors.text.onAccent} />
      </View>
    </LedgePressable>
  );
}

function createStyles(colors: Colors) {
  return {
    face: {
      padding: spacing.lg,
      paddingTop: spacing.lg,
      minHeight: 188,
      overflow: 'hidden' as const,
    },
    glyph: {
      position: 'absolute' as const,
      right: -spacing.md,
      bottom: -spacing.xl - spacing.md,
      fontFamily: fontFamily.display,
      fontSize: 200,
      lineHeight: 220,
      color: colors.text.onAccent,
      opacity: 0.14,
    },
    label: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.text.onAccent,
      opacity: 0.85,
    },
    title: {
      fontFamily: fontFamily.display,
      fontSize: fontSize.heading1,
      lineHeight: lineHeight.heading1,
      color: colors.text.onAccent,
      marginTop: spacing.xs,
      maxWidth: '82%' as const,
    },
    unit: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      lineHeight: lineHeight.caption,
      color: colors.text.onAccent,
      opacity: 0.85,
      marginTop: spacing.xs,
    },
    action: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      marginTop: spacing.lg,
    },
    actionText: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.body,
      color: colors.text.onAccent,
    },
  };
}
