import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fontFamily, fontSize, lineHeight } from '@design/typography';
import { radius, spacing } from '@design/spacing';
import { useDesignTokens, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { pick } from '@utils/localize';
import type { TrackProgress } from '@utils/achievementTracks';
import type { Colors } from '@design/colors';

/** Aşama renkleri: bronz kilim kırmızısı, gümüş nötr, altın pirinç, elmas çivit, efsane mürdüm. */
export function tierColor(colors: Colors, tier: number): string {
  switch (tier) {
    case 1:
      return colors.accent.clay;
    case 2:
      return colors.text.secondary;
    case 3:
      return colors.brand.secondary;
    case 4:
      return colors.accent.slateBlue;
    case 5:
      return colors.accent.wine;
    default:
      return colors.background.secondary;
  }
}

/**
 * Kademeli başarım yolu: ulaşılan aşamanın rozeti, aşama noktaları ve sıradaki
 * aşamaya ilerleme. Bilgi kartı (basılmaz).
 */
export function AchievementTrackRow({ track }: { track: TrackProgress }) {
  const colors = useThemeColors();
  const { cardBase } = useDesignTokens();
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.stats;
  const tone = tierColor(colors, track.reached);
  const name = pick(language, track.nameTr, track.nameEn);
  const goal = track.next ? pick(language, track.next.descriptionTr, track.next.descriptionEn) : copy.trackDone;

  return (
    <View style={[cardBase, styles.row]} accessible accessibilityLabel={`${name}. ${copy.tierLabel(track.reached, track.tierCount)}. ${goal}`}>
      <View style={[styles.icon, { backgroundColor: tone }]}>
        <Ionicons
          name={(track.reached > 0 ? track.icon : 'lock-closed') as keyof typeof Ionicons.glyphMap}
          size={18}
          color={track.reached > 0 ? colors.text.onAccent : colors.text.placeholder}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.titleLine}>
          <Text style={styles.title}>{name}</Text>
          {track.reached > 0 ? (
            <View style={[styles.badge, { borderColor: tone }]}>
              <Text style={[styles.badgeText, { color: tone }]}>{copy.tierNames[track.reached - 1]}</Text>
            </View>
          ) : null}
          <View style={styles.dots}>
            {Array.from({ length: track.tierCount }, (_, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: i < track.reached ? tierColor(colors, i + 1) : colors.border.default }]} />
            ))}
          </View>
        </View>
        <Text style={styles.goal}>{goal}</Text>
        {track.next ? (
          <View style={styles.progressLine}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(track.ratio * 100)}%`, backgroundColor: tierColor(colors, track.reached + 1) }]} />
            </View>
            <Text style={styles.count}>
              {Math.min(track.value, track.next.threshold)}/{track.next.threshold}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md, padding: spacing.md },
    icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center' as const, justifyContent: 'center' as const },
    body: { flexShrink: 1, flexGrow: 1, gap: 4 },
    titleLine: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexWrap: 'wrap' as const },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    badge: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 1 },
    badgeText: { fontFamily: fontFamily.bold, fontSize: fontSize.caption },
    dots: { flexDirection: 'row' as const, gap: 3, marginLeft: 'auto' as const },
    dot: { width: 8, height: 8, borderRadius: 4 },
    goal: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: lineHeight.caption, color: colors.text.secondary },
    progressLine: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    track: { flexShrink: 1, flexGrow: 1, height: 5, borderRadius: 3, backgroundColor: colors.background.secondary, overflow: 'hidden' as const },
    fill: { height: 5, borderRadius: 3 },
    count: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.secondary, fontVariant: ['tabular-nums' as const] },
  };
}
