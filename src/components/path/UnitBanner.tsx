import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { tapFeedback } from '@services/haptics';
import { ledgeOf } from '@design/identity';
import { fontFamily, fontSize } from '@design/typography';
import { minTouchSize, radius, spacing } from '@design/spacing';
import type { Colors } from '@design/colors';

interface UnitBannerProps {
  label: string;
  title: string;
  tone: string;
  guideLabel: string;
  onOpenGuide: () => void;
}

/**
 * Ekranın üstünde sabit duran ünite şeridi (referanstaki gibi): görünen
 * ünitenin bölüm/ünite etiketi ve adı; sağda ince bir ayraçla ayrılmış,
 * ünite sayfasını açan defter düğmesi. Kaydırdıkça görünen üniteye döner.
 */
export function UnitBanner({ label, title, tone, guideLabel, onOpenGuide }: UnitBannerProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const edge = ledgeOf(tone, 0.22);

  return (
    <View style={[styles.banner, { backgroundColor: tone, borderBottomColor: edge }]}>
      <View style={styles.text}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <View style={[styles.separator, { backgroundColor: edge }]} />
      <Pressable
        onPress={() => {
          tapFeedback();
          onOpenGuide();
        }}
        accessibilityRole="button"
        accessibilityLabel={guideLabel}
        style={({ pressed }) => [styles.guide, pressed && styles.pressed]}
      >
        <Ionicons name="reader-outline" size={24} color={colors.path.onBanner} />
      </Pressable>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    banner: {
      flexDirection: 'row' as const,
      alignItems: 'stretch' as const,
      borderRadius: radius.lg,
      borderBottomWidth: 4,
      overflow: 'hidden' as const,
    },
    text: { flexShrink: 1, flexGrow: 1, paddingVertical: spacing.md, paddingLeft: spacing.md },
    label: { fontFamily: fontFamily.bold, fontSize: fontSize.micro, color: colors.path.onBanner, opacity: 0.85, letterSpacing: 0.4 },
    title: { fontFamily: fontFamily.bold, fontSize: fontSize.body, color: colors.path.onBanner, marginTop: 2 },
    separator: { width: 2 },
    guide: { width: minTouchSize + spacing.md, alignItems: 'center' as const, justifyContent: 'center' as const },
    pressed: { opacity: 0.7 },
  };
}
