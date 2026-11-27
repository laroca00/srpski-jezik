import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { SerbianText } from '@components/SerbianText';
import { SectionHeader } from '@components/common/ListGroup';
import { genderColor } from '@components/GenderBadge';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { CONJUGATIONS } from '@data/conjugationData';
import { buildPastTenseTable, getParticiple, isParticipleIrregular, pastTensePhrase } from '@utils/pastTense';
import { useLocale } from '@context/LocaleContext';
import { meaningOf } from '@utils/localize';

export function PastTenseScreen(_props: LessonsStackScreenProps<'PastTense'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { t, language } = useLocale();
  const copy = t.pastTenseScreen;

  const regular = CONJUGATIONS.filter((entry) => !isParticipleIrregular(entry.wordId));
  const irregular = CONJUGATIONS.filter((entry) => isParticipleIrregular(entry.wordId));

  const toggle = (wordId: string) => setExpandedId((current) => (current === wordId ? null : wordId));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          {copy.introBefore}
          <Text style={styles.strong}>{copy.introStrong}</Text>
          {copy.introAfter}
        </Text>

        <View style={styles.keyCard}>
          <Ionicons name="alert-circle-outline" size={18} color={colors.brand.primary} />
          <Text style={styles.keyText}>
            {copy.keyBefore}
            <Text style={styles.strong}>{copy.keyStrong}</Text>
            {copy.keyAfter}
          </Text>
        </View>

        <View style={styles.genderLegend}>
          {(['m', 'f', 'n'] as const).map((gender) => (
            <View key={gender} style={[styles.legendChip, { borderColor: genderColor(colors, gender) }]}>
              <Text style={[styles.legendText, { color: genderColor(colors, gender) }]}>
                {t.grammar.genderLabel[gender]}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <SectionHeader
            icon="layers-outline"
            iconColor={colors.brand.primary}
            title={copy.regularTitle}
            subtitle={copy.regularSubtitle}
            trailingLabel={`${regular.length}`}
          />
          <View style={styles.rows}>
            {regular.map((entry) => (
              <VerbRow
                key={entry.wordId}
                wordId={entry.wordId}
                infinitive={entry.infinitive}
                meaning={meaningOf(entry, language)}
                isExpanded={expandedId === entry.wordId}
                onToggle={() => toggle(entry.wordId)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            icon="alert-circle-outline"
            iconColor={colors.feedback.error}
            title={copy.irregularTitle}
            subtitle={copy.irregularSubtitle}
            trailingLabel={`${irregular.length}`}
          />
          <View style={styles.rows}>
            {irregular.map((entry) => (
              <VerbRow
                key={entry.wordId}
                wordId={entry.wordId}
                infinitive={entry.infinitive}
                meaning={meaningOf(entry, language)}
                isIrregular
                isExpanded={expandedId === entry.wordId}
                onToggle={() => toggle(entry.wordId)}
              />
            ))}
          </View>
        </View>

        <GrammarTestButton route="PastTense" />

        <TopicExamButton route="PastTense" />

        <View style={{ height: tabBarHeight + spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------

function VerbRow({
  wordId,
  infinitive,
  meaning,
  isIrregular = false,
  isExpanded,
  onToggle,
}: {
  wordId: string;
  infinitive: string;
  meaning: string;
  isIrregular?: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const participle = getParticiple(wordId, infinitive);
  const { t, language } = useLocale();

  if (!participle) return null;

  const table = buildPastTenseTable(participle);

  return (
    <View style={[styles.row, isExpanded && styles.rowExpanded]}>
      <Pressable
        style={styles.rowHeader}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={t.pastTenseScreen.rowA11y(infinitive, meaning, isExpanded)}
      >
        <View style={styles.rowTextBlock}>
          <View style={styles.rowTitleLine}>
            <SerbianText style={styles.rowTitle} inline>
              {infinitive}
            </SerbianText>
            <Text style={styles.rowParticiple}>→ {participle.mSg}</Text>
            {isIrregular && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t.pastTenseScreen.irregularBadge}</Text>
              </View>
            )}
          </View>
          <Text style={styles.rowSubtitle}>{meaning}</Text>
        </View>
        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.text.secondary} />
      </Pressable>

      {isExpanded && (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} style={styles.table}>
          {table.map((tableRow) => (
            <View key={tableRow.pronoun} style={styles.tableRow}>
              <Text style={styles.pronoun}>{tableRow.pronoun}</Text>
              <View style={styles.formBlock}>
                {tableRow.participles.map((item) => (
                  <SerbianText key={item.gender} style={styles.form} inline>
                    {pastTensePhrase(tableRow.auxiliary, item.form)}
                  </SerbianText>
                ))}
              </View>
              <Text style={styles.personTr}>{meaningOf(tableRow, language)}</Text>
            </View>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    content: { padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      lineHeight: 20,
    },
    strong: { fontFamily: fontFamily.semiBold, color: colors.text.primary },

    keyCard: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.feature,
    },
    keyText: {
      flexShrink: 1,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      lineHeight: 18,
    },

    genderLegend: { flexDirection: 'row' as const, gap: spacing.sm, marginTop: spacing.md },
    legendChip: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      borderWidth: 1,
    },
    legendText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro },

    section: { marginTop: spacing.xl },
    rows: { marginTop: spacing.md, gap: spacing.sm },
    row: {
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border.default,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden' as const,
    },
    rowExpanded: { borderColor: colors.brand.primary },
    rowHeader: {
      minHeight: minTouchSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      padding: spacing.md,
    },
    rowTextBlock: { flexShrink: 1, flexGrow: 1 },
    rowTitleLine: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      flexWrap: 'wrap' as const,
    },
    rowTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    rowParticiple: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.brand.primary },
    rowSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    badge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.feedback.error,
    },
    badgeText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.feedback.error },

    table: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.xs },
    tableRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      paddingVertical: spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
      gap: spacing.sm,
    },
    pronoun: { width: 92, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    formBlock: { flexShrink: 1, flexGrow: 1, gap: 2 },
    form: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    personTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },
  };
}
