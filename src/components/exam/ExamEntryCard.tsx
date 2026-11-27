import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LedgePressable } from '@components/common/LedgePressable';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';

interface ExamEntryCardProps {
  title: string;
  subtitle: string;
  /** En iyi / son puan ya da "Henüz girmedin". */
  summary: string;
  /** Puanın altında ikinci satır (ünite sınavı %80 altı: "tekrar et"). */
  hint?: string;
  onPress: () => void;
}

/**
 * Sınav girişi (konu sınavı kural ekranında, ünite sınavı ünite sayfasında): düz
 * yüzeyli basılabilir kart; sayfanın dolu renkli bloğu başka şey olduğu için.
 */
export function ExamEntryCard({ title, subtitle, summary, hint, onPress }: ExamEntryCardProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  return (
    <LedgePressable
      onPress={onPress}
      faceColor={colors.background.surface}
      ledgeColor={colors.border.ledge}
      borderColor={colors.border.default}
      borderRadius={radius.lg}
      depth={4}
      containerStyle={styles.wrap}
      style={styles.face}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle} ${summary}${hint ? ` ${hint}` : ''}`}
    >
      <View style={styles.textBlock}>
        <ScriptText style={styles.title}>{title}</ScriptText>
        <ScriptText style={styles.subtitle}>{subtitle}</ScriptText>
        <ScriptText style={styles.stats}>{summary}</ScriptText>
        {hint && <ScriptText style={styles.subtitle}>{hint}</ScriptText>}
      </View>
      <Ionicons name="chevron-forward" size={22} color={colors.text.secondary} />
    </LedgePressable>
  );
}

function createStyles(colors: Colors) {
  return {
    wrap: { marginTop: spacing.md },
    face: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, padding: spacing.lg },
    textBlock: { flexShrink: 1, flexGrow: 1, gap: spacing.xs },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    subtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    stats: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.brand.primary },
  };
}
