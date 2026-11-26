import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { GrammarTestButton } from '@components/GrammarTestButton';
import { TopicExamButton } from '@components/TopicExamButton';
import { AudioButton } from '@components/flashcard/AudioButton';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { CONJUGATIONS, PERSONS } from '@data/conjugationData';
import { useLocale } from '@context/LocaleContext';
import { localized, meaningOf } from '@utils/localize';
import type { VerbClass, VerbConjugation } from '@/types/grammar';

/**
 * Sınıf sırası öğretim sırasıdır: önce en kalabalık ve en düzenli olan -am,
 * sonra -im, sonra daha karışık -em, en sona ezberlenmesi gereken düzensizler.
 */
const CLASS_ORDER: VerbClass[] = ['a', 'i', 'e', 'irregular'];

export function ConjugationScreen(_props: LessonsStackScreenProps<'Conjugation'>) {
  const styles = useThemedStyles(createStyles);
  const tabBarHeight = useBottomTabBarHeight();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { t } = useLocale();

  const toggle = (wordId: string) => setExpandedId((current) => (current === wordId ? null : wordId));

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>{t.conjugationScreen.intro}</Text>

        {CLASS_ORDER.map((verbClass) => {
          const verbs = CONJUGATIONS.filter((entry) => entry.verbClass === verbClass);
          if (verbs.length === 0) return null;
          return (
            <VerbSection
              key={verbClass}
              verbClass={verbClass}
              verbs={verbs}
              expandedId={expandedId}
              onToggle={toggle}
            />
          );
        })}

        <GrammarTestButton route="Conjugation" />

        <TopicExamButton route="Conjugation" />

        <View style={{ height: tabBarHeight + spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------

interface VerbSectionProps {
  verbClass: VerbClass;
  verbs: VerbConjugation[];
  expandedId: string | null;
  onToggle: (wordId: string) => void;
}

function VerbSection({ verbClass, verbs, expandedId, onToggle }: VerbSectionProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const isIrregular = verbClass === 'irregular';
  const copy = useLocale().t.conjugationScreen;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons
          name={isIrregular ? 'alert-circle-outline' : 'layers-outline'}
          size={18}
          color={isIrregular ? colors.feedback.error : colors.brand.primary}
        />
        <Text style={styles.sectionTitle}>{copy.classLabel[verbClass]}</Text>
        <Text style={styles.sectionCount}>{verbs.length}</Text>
      </View>
      <Text style={styles.sectionDescription}>{copy.classHint[verbClass]}</Text>

      <View style={styles.rows}>
        {verbs.map((verb) => (
          <VerbRow
            key={verb.wordId}
            verb={verb}
            isExpanded={expandedId === verb.wordId}
            onToggle={() => onToggle(verb.wordId)}
          />
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------

function VerbRow({
  verb,
  isExpanded,
  onToggle,
}: {
  verb: VerbConjugation;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const needsMemorizing = verb.regularity !== 'regular';
  const { t, language } = useLocale();
  const copy = t.conjugationScreen;
  const meaning = meaningOf(verb, language);
  const note = verb.noteTr && verb.noteEn ? localized({ noteTr: verb.noteTr, noteEn: verb.noteEn }, 'note', language) : undefined;

  return (
    <View style={[styles.row, isExpanded && styles.rowExpanded]}>
      <Pressable
        style={styles.rowHeader}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={copy.rowA11y(verb.infinitive, meaning, isExpanded)}
      >
        <View style={styles.rowTextBlock}>
          <View style={styles.rowTitleLine}>
            <SerbianText style={styles.rowTitle} inline>
              {verb.infinitive}
            </SerbianText>
            {needsMemorizing && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{copy.regularityLabel[verb.regularity]}</Text>
              </View>
            )}
          </View>
          <Text style={styles.rowSubtitle}>{meaning}</Text>
        </View>
        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.text.secondary} />
      </Pressable>

      {isExpanded && (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} style={styles.table}>
          {PERSONS.map((personLabel) => (
            <View key={personLabel.person} style={styles.tableRow}>
              <Text style={styles.pronoun}>{personLabel.pronoun}</Text>
              <SerbianText style={styles.form} inline>
                {verb.forms[personLabel.person]}
              </SerbianText>
              <Text style={styles.personTr}>{meaningOf(personLabel, language)}</Text>
            </View>
          ))}

          {note && (
            <View style={styles.note}>
              <Ionicons name="bulb-outline" size={14} color={colors.brand.secondary} />
              <Text style={styles.noteText}>{note}</Text>
            </View>
          )}

          <View style={styles.audioRow}>
            <AudioButton wordId={`conj_${verb.wordId}`} text={verb.forms.ja} size={36} />
            <Text style={styles.audioHint}>{copy.listenFirstPerson}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    scrollContent: { padding: spacing.lg },
    subtitle: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      lineHeight: 20,
    },

    section: { marginTop: spacing.xl },
    sectionHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    sectionTitle: {
      flex: 1,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.heading2,
      color: colors.text.primary,
    },
    sectionCount: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.placeholder },
    sectionDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },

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
    rowTextBlock: { flex: 1 },
    rowTitleLine: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, flexWrap: 'wrap' as const },
    rowTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    rowSubtitle: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    badge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.full,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.feedback.error,
    },
    badgeText: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.feedback.error },

    table: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      gap: spacing.xs,
    },
    tableRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingVertical: spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.border.subtle,
    },
    pronoun: { width: 96, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    form: { flex: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    personTr: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.placeholder },

    note: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
      marginTop: spacing.sm,
      padding: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.background.primary,
    },
    noteText: { flex: 1, fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, lineHeight: 17 },

    audioRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, marginTop: spacing.sm },
    audioHint: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
  };
}
