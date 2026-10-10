import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { getFeaturedUnlockedAchievement } from '@services/achievementService';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useGamificationContext } from '@context/GamificationContext';
import type { Colors } from '@design/colors';
import type { Achievement } from '@/types/achievement';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';

/** Kullanıcının EN SON açtığı başarımı öne çıkarır — hiç açılmış başarım yoksa hiçbir şey render etmez. */
export function AchievementBanner() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { pendingUnlock } = useGamificationContext();
  const { language } = useLocale();
  const [achievement, setAchievement] = useState<Achievement | null>(null);

  // `pendingUnlock` bağımlılığı: yeni bir başarım açıldığında (ve kutlama
  // kapandığında) banner anında güncellensin — Ana Sayfa mount'ta kalsa bile.
  useEffect(() => {
    getFeaturedUnlockedAchievement().then(setAchievement);
  }, [pendingUnlock]);

  if (!achievement) return null;

  return (
    <View style={styles.container}>
      <Ionicons name={achievement.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.brand.primary} />
      <View style={styles.textBlock}>
        <Text style={styles.title}>{localized(achievement, 'title', language)}</Text>
        <Text style={styles.description}>{localized(achievement, 'description', language)}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      borderRadius: radius.lg,
      padding: spacing.md,
      backgroundColor: colors.brand.accentLight,
    },
    textBlock: { flex: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    description: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
  };
}
