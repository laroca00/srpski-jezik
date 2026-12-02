import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CardMark, CardTitle } from '@components/common/CardIcon';
import { Button } from '@components/common/Button';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import { topicTitle, weakTopics, type TopicMastery } from '@utils/mastery';
import type { TopicExamSkill } from '@/types/quiz';
import type { TopicExamRoute } from '@utils/topicExam';
import type { Colors } from '@design/colors';

/** Zayıf konular kartında en fazla bu kadar konu: kart bir yapılacaklar listesi, döküm değil. */
const WEAK_PREVIEW = 3;

/**
 * Konu ustalığı (Ö7): girilen her konu sınavının en iyi puanı, müfredat sırasıyla.
 * Bilgi kartı (düz); basılabilir öğe yok.
 */
export function TopicMasteryCard({ mastery }: { mastery: TopicMastery[] }) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const copy = t.progress;
  return (
    <View style={styles.card}>
      <CardMark icon="school-outline" />
      <View style={styles.header}>
        <CardTitle icon="school-outline">
          <Text style={styles.title}>{copy.masteryTitle}</Text>
        </CardTitle>
        {mastery.length > 0 && <Text style={styles.meta}>{copy.masteryMeta}</Text>}
      </View>
      {mastery.length === 0 ? (
        <Text style={styles.body}>{copy.masteryEmpty}</Text>
      ) : (
        mastery.map((row) => {
          const title = topicTitle(t, row.route);
          return (
            <View key={row.route} style={styles.row} accessible accessibilityLabel={copy.masteryRowA11y(title, row.bestPercent, row.mastered)}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={[styles.percent, row.mastered && styles.percentMastered]}>{copy.percent(row.bestPercent)}</Text>
              <View style={styles.mark}>
                {row.mastered && <MaterialCommunityIcons name="check-circle" size={18} color={colors.brand.primary} importantForAccessibility="no" />}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

/**
 * Zayıf konular (Ö7): en iyi puanı %80 altı konular, en düşük önce. Her konuda en
 * zayıf beceriden alıştırma; beceri bilinmiyorsa (eski kayıt, döküm yok) sınava gir.
 * Hiç zayıf konu yoksa kart çizilmez.
 */
export function WeakTopicsCard({
  mastery,
  onDrill,
  onExam,
}: {
  mastery: TopicMastery[];
  onDrill: (route: TopicExamRoute, skill: TopicExamSkill) => void;
  onExam: (route: TopicExamRoute) => void;
}) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  const copy = t.progress;
  const weak = weakTopics(mastery).slice(0, WEAK_PREVIEW);
  if (weak.length === 0) return null;
  return (
    <View style={styles.card}>
      <CardMark icon="target" />
      <CardTitle icon="target">
        <Text style={styles.title}>{copy.weakTitle}</Text>
      </CardTitle>
      <Text style={styles.body}>{copy.weakBody}</Text>
      {weak.map((row) => {
        const title = topicTitle(t, row.route);
        const skill = row.weakSkill;
        return (
          <View key={row.route} style={styles.weakRow}>
            <View style={styles.weakText}>
              <Text style={styles.rowTitle}>{title}</Text>
              <Text style={styles.body}>
                {skill ? copy.weakRow(row.bestPercent, t.topicExam.skill[skill]) : copy.weakRowNoSkill(row.bestPercent)}
              </Text>
            </View>
            {skill ? (
              <Button
                label={copy.drill}
                variant="outlined"
               
                accessibilityLabel={copy.drillA11y(title, t.topicExam.skill[skill])}
                onPress={() => onDrill(row.route, skill)}
              />
            ) : (
              <Button label={copy.takeExam} variant="outlined" accessibilityLabel={copy.takeExamA11y(title)} onPress={() => onExam(row.route)} />
            )}
          </View>
        );
      })}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    card: { backgroundColor: colors.background.secondary, borderRadius: radius.xl, padding: spacing.md, gap: spacing.sm, overflow: 'hidden' as const },
    header: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: spacing.sm },
    title: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    meta: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    body: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, lineHeight: 19, color: colors.text.secondary },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, minHeight: 32 },
    rowTitle: { flexGrow: 1, flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    percent: { minWidth: 44, textAlign: 'right' as const, fontFamily: fontFamily.bold, fontSize: fontSize.caption, color: colors.text.secondary },
    percentMastered: { color: colors.brand.primary },
    mark: { width: 18, alignItems: 'center' as const },
    weakRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, paddingTop: spacing.sm },
    weakText: { flexGrow: 1, flexShrink: 1, gap: 2 },
  };
}
