import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@components/common/Card';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { localized } from '@utils/localize';
import type { AchievementProgress } from '@/types/achievement';
import type { Colors } from '@design/colors';

/** Gizli başarımlar: açılana kadar "???"; koşul bilerek söylenmez. */
export function HiddenAchievements({ entries }: { entries: AchievementProgress[] }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  if (entries.length === 0) return null;

  return (
    <Card style={styles.card}>
      <Text style={styles.hint}>{t.stats.hiddenHint}</Text>
      {entries.map(({ achievement, isUnlocked }) => (
        <View key={achievement.id} style={styles.row}>
          <View style={[styles.icon, { backgroundColor: isUnlocked ? colors.accent.wine : colors.background.secondary }]}>
            <Ionicons
              name={(isUnlocked ? achievement.icon : 'help') as keyof typeof Ionicons.glyphMap}
              size={16}
              color={isUnlocked ? colors.text.onAccent : colors.text.placeholder}
            />
          </View>
          <View style={styles.text}>
            <Text style={[styles.title, !isUnlocked && styles.locked]}>
              {isUnlocked ? localized(achievement, 'title', language) : t.stats.hiddenLocked}
            </Text>
            {isUnlocked ? <Text style={styles.desc}>{localized(achievement, 'description', language)}</Text> : null}
          </View>
        </View>
      ))}
    </Card>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { gap: spacing.md },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    icon: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center' as const, justifyContent: 'center' as const },
    text: { flexShrink: 1, flexGrow: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    locked: { color: colors.text.placeholder, letterSpacing: 2 },
    desc: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary },
  };
}
