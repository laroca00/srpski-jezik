import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, SectionList, TextInput, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { LessonsStackScreenProps } from '@navigation/types';
import { SerbianText } from '@components/SerbianText';
import { GenderBadge } from '@components/GenderBadge';
import { Label } from '@components/common/Label';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { categoryTone } from '@design/identity';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale, useT } from '@context/LocaleContext';
import { useWordText } from '@hooks/useWordText';
import { useVocabulary } from '@hooks/useVocabulary';
import { useProgress, type ProgressStatus } from '@hooks/useProgress';
import { useScriptPreference } from '@hooks/useScriptPreference';
import { CATEGORIES } from '@data/categoriesData';
import { getNounGender } from '@data/nounData';
import { PronounHitRow } from '@components/dictionary/PronounHitRow';
import {
  findInflectedMatch,
  findPronounForms,
  groupByInitial,
  matchesHeadword,
  searchDictionary,
  type InflectedForm,
} from '@utils/dictionary';
import { categoryNameOf } from '@utils/localize';
import type { VocabularyItem } from '@/types/vocabulary';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';

const ALL = 'all';

/**
 * Bütün kelimeler tek yerde: arama (işaret ve alfabe duyarsız, üç dilde),
 * kategori filtresi, aramasızken harfe göre bölümlü liste. Bölüm sırası
 * kullanıcının gördüğü alfabeye göre: Kiril tercihinde azbuka (А Б В Г…),
 * değilse abeceda (A B C Č Ć…) — iki sıra farklıdır.
 */
export function DictionaryScreen({ navigation }: LessonsStackScreenProps<'Dictionary'>) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const tabBarHeight = useBottomTabBarHeight();
  const { t, language } = useLocale();
  const { preference } = useScriptPreference();
  const copy = t.dictionary;

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string>(ALL);
  const { items: words } = useVocabulary();
  const wordIds = useMemo(() => words.map((word) => word.id), [words]);
  const { progressMap } = useProgress(wordIds);

  const filtered = useMemo(
    () => (categoryId === ALL ? words : words.filter((word) => word.category === categoryId)),
    [categoryId, words],
  );
  const trimmed = query.trim();
  const results = useMemo(() => (trimmed ? searchDictionary(filtered, trimmed, language) : []), [filtered, language, trimmed]);
  // Zamirler kelime listesinde değil; kategori filtresinden bağımsız, sonuçların üstünde.
  const pronounHits = useMemo(() => (trimmed ? findPronounForms(trimmed) : []), [trimmed]);
  const sections = useMemo(() => groupByInitial(filtered, preference === 'cyrillic' ? 'cyrillic' : 'latin'), [filtered, preference]);

  const openWord = (word: VocabularyItem) => navigation.navigate('WordDetail', { wordId: word.id });
  const renderRow = ({ item }: { item: VocabularyItem }) => (
    <DictionaryRow
      word={item}
      status={progressMap[item.id] ?? 'new'}
      // Sözlük biçimi eşleşmiyorsa neden çıktığı gösterilir ("idem · ja, şimdiki zaman").
      form={trimmed && !matchesHeadword(item, trimmed, language) ? findInflectedMatch(item, trimmed) : null}
      onPress={() => openWord(item)}
    />
  );
  const listPadding = { paddingBottom: tabBarHeight + spacing.lg };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.top}>
        <View style={styles.searchField}>
          <Ionicons name="search" size={18} color={colors.text.placeholder} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={copy.searchPlaceholder}
            placeholderTextColor={colors.text.placeholder}
            style={styles.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel={copy.searchA11y}
          />
          {trimmed.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel={copy.clearSearch}>
              <Ionicons name="close-circle" size={18} color={colors.text.placeholder} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <Chip label={copy.all} active={categoryId === ALL} onPress={() => setCategoryId(ALL)} />
          {CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              label={categoryNameOf(category, language)}
              color={categoryTone(colors, category.id)}
              active={categoryId === category.id}
              onPress={() => setCategoryId(category.id)}
            />
          ))}
        </ScrollView>

        <Label style={styles.count}>{trimmed ? copy.results(results.length + pronounHits.length) : copy.count(filtered.length)}</Label>
      </View>

      {trimmed ? (
        results.length === 0 && pronounHits.length === 0 ? (
          <NoResults query={trimmed} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(word) => word.id}
            renderItem={renderRow}
            ListHeaderComponent={
              <>
                {pronounHits.map((match) => (
                  <PronounHitRow key={match.pronouns.join('-')} form={trimmed} match={match} onPress={() => navigation.navigate('Pronouns')} />
                ))}
              </>
            }
            contentContainerStyle={[styles.list, listPadding]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          />
        )
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(word) => word.id}
          renderItem={renderRow}
          renderSectionHeader={({ section }) => <ScriptText style={styles.sectionLetter}>{section.letter}</ScriptText>}
          stickySectionHeadersEnabled
          contentContainerStyle={[styles.list, listPadding]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      )}
    </SafeAreaView>
  );
}

function Chip({ label, color, active, onPress }: { label: string; color?: string; active: boolean; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  const t = useT();
  return (
    <Pressable
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={t.dictionary.filterA11y(label)}
    >
      {color ? <View style={[styles.chipDot, { backgroundColor: color }]} /> : null}
      <ScriptText style={[styles.chipText, active && styles.chipTextActive]}>{label}</ScriptText>
    </Pressable>
  );
}

interface DictionaryRowProps {
  word: VocabularyItem;
  status: ProgressStatus;
  /** Arama çekimli bir biçimle eşleştiyse o biçim. */
  form: InflectedForm | null;
  onPress: () => void;
}

function DictionaryRow({ word, status, form, onPress }: DictionaryRowProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t } = useLocale();
  const { combinedMeaning } = useWordText();
  const { render } = useScriptPreference();
  const noun = getNounGender(word.id, word.serbian, word.category);
  const statusColor = status === 'known' ? colors.feedback.success : status === 'learning' ? colors.brand.secondary : colors.border.default;
  const formHint = form ? describeForm(t, form, render(form.form).primary) : null;

  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${word.serbian} — ${combinedMeaning(word)}${formHint ? ` · ${formHint}` : ''} · ${t.dictionary.status[status]}`}
    >
      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
      <View style={styles.rowText}>
        <SerbianText style={styles.rowWord} inline numberOfLines={1}>
          {word.serbian}
        </SerbianText>
        <ScriptText style={styles.rowMeaning} numberOfLines={1}>
          {combinedMeaning(word)}
        </ScriptText>
        {formHint ? (
          <ScriptText style={styles.rowForm} numberOfLines={1}>
            {formHint}
          </ScriptText>
        ) : null}
      </View>
      {noun ? <GenderBadge gender={noun.gender} pluralOnly={noun.pluralOnly} /> : null}
    </Pressable>
  );
}

function describeForm(t: Messages, form: InflectedForm, shown: string): string {
  if (form.also) return t.dictionary.formEither(shown, [form.kind, ...form.also].map((kind) => t.dictionary.kindNames[kind]));
  if (form.kind === 'present') return t.dictionary.formPresent(shown, (form.persons ?? []).join(', '));
  if (form.kind === 'past') return t.dictionary.formPast(shown);
  if (form.kind === 'adjective' && form.gender) return t.dictionary.formAdjective(shown, t.grammar.genderLabel[form.gender]);
  if (form.kind === 'locative') return t.dictionary.formLocative(shown);
  if (form.kind === 'genitive') return t.dictionary.formGenitive(shown);
  if (form.kind === 'instrumental') return t.dictionary.formInstrumental(shown);
  if (form.kind === 'dative') return t.dictionary.formDative(shown);
  if (form.kind === 'vocative') return t.dictionary.formVocative(shown);
  return t.dictionary.formAccusative(shown);
}

function NoResults({ query }: { query: string }) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const t = useT();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name="search-outline" size={26} color={colors.text.secondary} />
      </View>
      <ScriptText style={styles.emptyTitle}>{t.dictionary.noResults}</ScriptText>
      <ScriptText style={styles.emptyBody}>{t.dictionary.noResultsBody(query)}</ScriptText>
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    container: { flex: 1, backgroundColor: colors.background.primary },
    top: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
    searchField: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      minHeight: minTouchSize,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.background.secondary,
      borderWidth: 1,
      borderColor: colors.border.subtle,
    },
    searchInput: {
      flex: 1,
      paddingVertical: spacing.sm,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.primary,
    },
    chips: { gap: spacing.sm, paddingVertical: spacing.md },
    chip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      minHeight: 36,
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border.default,
    },
    chipActive: { borderColor: colors.brand.primary, backgroundColor: colors.background.feature },
    chipDot: { width: 8, height: 8, borderRadius: 4 },
    chipText: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, color: colors.text.secondary },
    chipTextActive: { color: colors.brand.primary },
    count: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      marginBottom: spacing.xs,
    },

    list: { paddingHorizontal: spacing.lg },
    sectionLetter: {
      fontFamily: fontFamily.serifBold,
      fontSize: fontSize.heading2,
      color: colors.brand.primary,
      paddingTop: spacing.md,
      paddingBottom: spacing.xs,
      backgroundColor: colors.background.primary,
    },
    row: {
      minHeight: minTouchSize + 8,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.subtle,
    },
    statusDot: { width: 8, height: 8, borderRadius: 4 },
    rowText: { flexShrink: 1, flexGrow: 1 },
    rowWord: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    rowMeaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    rowForm: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.primary, marginTop: 2 },

    empty: { alignItems: 'center' as const, paddingTop: spacing['2xl'], paddingHorizontal: spacing.xl },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.background.secondary,
      marginBottom: spacing.md,
    },
    emptyTitle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2, color: colors.text.primary },
    emptyBody: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
      textAlign: 'center' as const,
      marginTop: spacing.xs,
    },
  };
}
