import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import { tint } from '@design/identity';
import type { Colors } from '@design/colors';

interface UnitBannerProps {
  label: string;
  title: string;
  tone: string;
  locked: boolean;
  guideLabel: string;
  onOpenGuide: () => void;
}

/**
 * Her ünitenin başındaki şerit: ünite numarası ve adı, sağda ünite sayfasını
 * (dilbilgisi, sınav, ders listesi) açan kitap düğmesi. Kilitli ünitede nötr.
 */
export function UnitBanner({ label, title, tone, locked, guideLabel, onOpenGuide }: UnitBannerProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  // Kilitli ünite rengini kaybetmez: dolu yerine soluk zemin, yazı ünite renginde.
  const fill = locked ? tint(tone, 0.16) : tone;
  const ink = locked ? tone : colors.text.onAccent;

  return (
    <View style={[styles.banner, { backgroundColor: fill }]}>
      <View style={styles.text}>
        <Text style={[styles.label, { color: ink }]}>{label}</Text>
        <Text style={[styles.title, { color: ink }]} numberOfLines={2} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          tapFeedback();
          onOpenGuide();
        }}
        accessibilityRole="button"
        accessibilityLabel={guideLabel}
        style={({ pressed }) => [styles.guide, { borderColor: ink }, pressed && styles.pressed]}
      >
        <Ionicons name="book-outline" size={20} color={ink} />
      </Pressable>
    </View>
  );
}

function createStyles(_colors: Colors) {
  return {
    banner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      borderRadius: radius.lg,
      paddingVertical: spacing.md,
      paddingLeft: spacing.lg,
      paddingRight: spacing.md,
    },
    text: { flexShrink: 1, flexGrow: 1 },
    label: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, opacity: 0.85 },
    title: { fontFamily: fontFamily.display, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2 },
    guide: {
      width: minTouchSize,
      height: minTouchSize,
      borderRadius: radius.md,
      borderWidth: 1.5,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    pressed: { opacity: 0.7 },
  };
}
