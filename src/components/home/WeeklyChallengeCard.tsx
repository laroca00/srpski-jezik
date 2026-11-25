import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '@components/common/Card';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getWeekStats } from '@services/weeklyChallengeService';
import { challengeProgress, pickChallenges, weekKey, type ChallengeProgress } from '@utils/weeklyChallenge';
import type { Colors } from '@design/colors';

/**
 * Ana Sayfa'da bu haftanın üç hedefi (utils/weeklyChallenge). Düz bilgi kartı; ekrana
 * her dönüşte yenilenir, çünkü quiz bitince değerler değişir. Saat render'da değil
 * odak efektinde okunur.
 */
export function WeeklyChallengeCard() {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useLocale();
  const copy = t.weeklyChallenge;
  const [items, setItems] = useState<ChallengeProgress[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const now = new Date();
      getWeekStats(now)
        .then((stats) => {
          if (active) setItems(challengeProgress(pickChallenges(weekKey(now)), stats));
        })
        .catch((error) => console.warn('[WeeklyChallenge] okunamadı:', error));
      return () => {
        active = false;
      };
    }, []),
  );

  if (items.length === 0) return null;
  const doneCount = items.filter((item) => item.done).length;

  return (
    <Card style={styles.card}>
      {/* Referans görseldeki dart tahtası (25 Kasım): köşede soluk, metnin arkasında kalır. */}
      <MaterialCommunityIcons
        name="bullseye-arrow"
        size={128}
        color={colors.brand.primary}
        style={styles.decoration}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="bullseye-arrow" size={22} color={colors.brand.primary} />
          <Label>{copy.title}</Label>
        </View>
        <Text style={styles.count}>{copy.doneCount(doneCount, items.length)}</Text>
      </View>
      {items.map((item) => (
        <View key={item.kind} style={styles.row} accessible accessibilityLabel={`${copy.goal[item.kind](item.target)}: ${item.value}/${item.target}`}>
          <Ionicons
            name={item.done ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
            color={item.done ? colors.feedback.success : colors.text.placeholder}
          />
          <View style={styles.body}>
            <Text style={[styles.goal, item.done && styles.goalDone]}>{copy.goal[item.kind](item.target)}</Text>
            <View style={styles.progressLine}>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(item.ratio * 100)}%` }]} />
              </View>
              <Text style={styles.value}>
                {Math.min(item.value, item.target)}/{item.target}
              </Text>
            </View>
          </View>
        </View>
      ))}
      <Text style={styles.hint}>{copy.resets}</Text>
    </Card>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { gap: spacing.md, overflow: 'hidden' as const },
    decoration: { position: 'absolute' as const, right: -spacing.md, bottom: spacing.lg, opacity: 0.1 },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    titleRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexShrink: 1 },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    body: { flexShrink: 1, flexGrow: 1, gap: 4 },
    goal: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, lineHeight: lineHeight.body, color: colors.text.primary },
    goalDone: { color: colors.text.secondary },
    progressLine: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    track: { flexShrink: 1, flexGrow: 1, height: 5, borderRadius: 3, backgroundColor: colors.background.secondary, overflow: 'hidden' as const },
    fill: { height: 5, borderRadius: 3, backgroundColor: colors.brand.primary },
    value: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
    hint: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
  };
}
