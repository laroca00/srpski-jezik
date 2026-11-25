import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { tapFeedback } from '@services/haptics';
import type { Colors } from '@design/colors';

interface HomeHeaderProps {
  date: string;
  greeting: string;
  onReminders: () => void;
}

/**
 * Ana Sayfa'nın en üst satırı, hero kartının dışında düz zeminde: tarih + selam,
 * sağda hatırlatıcı ayarına giden zil. Ünite harfi karosu sahibin isteğiyle kalktı. Zil süs değil,
 * Ayarlar > Hatırlatıcı'yı açar.
 */
export function HomeHeader({ date, greeting, onReminders }: HomeHeaderProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useLocale();

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.date} numberOfLines={1}>
          {date}
        </Text>
        <Text style={styles.greeting} numberOfLines={1} accessibilityRole="header">
          {greeting}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          tapFeedback();
          onReminders();
        }}
        style={({ pressed }) => [styles.bell, pressed && styles.bellPressed]}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t.home.remindersA11y}
      >
        <Ionicons name="notifications-outline" size={22} color={colors.text.primary} />
      </Pressable>
    </View>
  );
}

const BELL = 48;

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    text: { flexShrink: 1, flexGrow: 1, gap: 2 },
    date: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    greeting: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, lineHeight: lineHeight.heading2, color: colors.text.primary },
    bell: {
      width: BELL,
      height: BELL,
      borderRadius: BELL / 2,
      borderWidth: 1,
      borderColor: colors.border.subtle,
      backgroundColor: colors.background.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    bellPressed: { opacity: 0.7 },
  };
}
