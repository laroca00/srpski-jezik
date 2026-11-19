import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge } from '@components/GenderBadge';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useWordText } from '@hooks/useWordText';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { NounGender } from '@/types/grammar';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Hâl ekranlarının (genitiv, instrumental) ortak parçaları: bölüm başlığı,
 * "yalın → hâl" satırı, kalıp cümlesi satırı. Biçimler ekranda yazılmaz, her
 * ekran kendi kuralıyla türetip buraya verir.
 */

export interface NounExample {
  word: VocabularyItem;
  noun: NounGender;
}

export function exampleFor(id: string): NounExample | undefined {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  return word && noun ? { word, noun } : undefined;
}

export function examplesFor(ids: string[]): NounExample[] {
  return ids.flatMap((id) => exampleFor(id) ?? []);
}

export function CaseSection({
  icon,
  iconColor,
  title,
  description,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={iconColor} />
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <Text style={styles.sectionDescription}>{description}</Text>
      <View style={styles.list}>{children}</View>
    </View>
  );
}

/** "škola → škole": yalın hâl ve anlamı solda, türetilen biçim sağda. */
export function CaseFormRow({ example, form, highlight = false }: { example: NounExample; form: string; highlight?: boolean }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { combinedMeaning } = useWordText();
  return (
    <View style={styles.row}>
      <View style={styles.wordBlock}>
        <SerbianText style={styles.primary} inline>
          {example.word.serbian.toLowerCase()}
        </SerbianText>
        <Text style={styles.secondary}>{combinedMeaning(example.word)}</Text>
      </View>
      <Ionicons name="arrow-forward" size={16} color={colors.text.placeholder} />
      <SerbianText style={[styles.form, highlight && styles.formChanged]} inline>
        {form}
      </SerbianText>
      <GenderBadge gender={example.noun.gender} pluralOnly={example.noun.pluralOnly} />
    </View>
  );
}

/** Kalıp cümlesi: Sırpça cümle ve altında ne işe yaradığı ("Nema hleba" / Yokluk). */
export function CaseSentenceRow({ sentence, caption, lead }: { sentence: string; caption: string; lead?: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row}>
      {lead ? (
        <SerbianText style={styles.lead} inline>
          {lead}
        </SerbianText>
      ) : null}
      <View style={styles.wordBlock}>
        <SerbianText style={styles.primary} inline>
          {sentence}
        </SerbianText>
        <Text style={styles.secondary}>{caption}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    section: { marginTop: spacing.xl },
    sectionHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    sectionTitle: { flexShrink: 1, fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    sectionDescription: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginTop: spacing.xs,
      lineHeight: 17,
    },
    list: {
      marginTop: spacing.md,
      borderRadius: radius.xl,
      backgroundColor: colors.background.secondary,
      paddingHorizontal: spacing.md,
      // Son satırın alt çizgisi kartın kenarında kırpılır (aşağıdaki -1 ile).
      overflow: 'hidden' as const,
    },
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: 52,
      paddingVertical: spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.default,
      marginBottom: -1,
    },
    // Sol sütun en az %38: iki yazım birlikte gösterilince uzun biçim onu harf harf ezmesin.
    wordBlock: { flexGrow: 1, flexShrink: 1, minWidth: '38%' as const },
    primary: { fontFamily: fontFamily.medium, fontSize: fontSize.body, color: colors.text.primary },
    secondary: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary },
    form: {
      flexShrink: 1,
      minWidth: 72,
      textAlign: 'right' as const,
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.body,
      color: colors.text.secondary,
    },
    formChanged: { color: colors.brand.primary },
    lead: { minWidth: 56, fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.brand.primary },
  };
}
