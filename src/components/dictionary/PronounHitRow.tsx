import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScriptText } from '@components/common/ScriptText';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, minTouchSize } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { getPronoun } from '@data/pronounData';
import type { PronounMatch } from '@utils/dictionary';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';
import type { AppLanguage } from '@/types/profile';

interface PronounHitRowProps {
  /** Kullanıcının yazdığı biçim, gösterim için ("ga"). */
  form: string;
  match: PronounMatch;
  onPress: () => void;
}

/**
 * Sözlükte zamir biçimi eşleşmesi: "ga → on, ono · akuzatif ya da genitiv,
 * kısa biçim". Zamirler kelime listesinde yok; satır tabloyu (Zamirler ekranı) açar.
 */
export function PronounHitRow({ form, match, onPress }: PronounHitRowProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useThemeColors();
  const { t, language } = useLocale();
  const pronouns = pronounList(match, language);
  const uses = describeUses(t, match);

  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t.dictionary.pronounA11y(form, pronouns, uses)}
    >
      <Ionicons name="person-outline" size={16} color={colors.text.secondary} />
      <View style={styles.text}>
        <SerbianText style={styles.word} inline numberOfLines={1}>
          {form.toLowerCase()}
        </SerbianText>
        <ScriptText style={styles.meaning} numberOfLines={1}>
          {t.dictionary.pronounOf(pronouns)}
        </ScriptText>
        <ScriptText style={styles.uses} numberOfLines={2}>
          {uses}
        </ScriptText>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.text.placeholder} />
    </Pressable>
  );
}

function pronounList(match: PronounMatch, language: AppLanguage): string {
  return match.pronouns
    .map((id) => {
      const pronoun = getPronoun(id);
      return `${pronoun.nominative} (${language === 'tr' ? pronoun.turkish : pronoun.english})`;
    })
    .join(', ');
}

/** Uzun biçimli hâller önce, kısa biçimliler "kısa biçim" notuyla ayrı grupta. */
function describeUses(t: Messages, match: PronounMatch): string {
  const name = (use: PronounMatch['uses'][number]) =>
    use.case === 'nominative' ? t.dictionary.pronounNominative : t.grammar.pronoun.caseNames[use.case];
  const long = match.uses.filter((use) => !use.short).map(name);
  const short = match.uses.filter((use) => use.short).map(name);
  const parts: string[] = [];
  if (long.length > 0) parts.push(t.dictionary.either(long));
  if (short.length > 0) parts.push(t.dictionary.pronounShort(t.dictionary.either(short)));
  return parts.join(' · ');
}

function createStyles(colors: Colors) {
  return {
    row: {
      minHeight: minTouchSize + 8,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border.subtle,
    },
    text: { flexShrink: 1, flexGrow: 1 },
    word: { fontFamily: fontFamily.semiBold, fontSize: fontSize.body, color: colors.text.primary },
    meaning: { fontFamily: fontFamily.regular, fontSize: fontSize.caption, color: colors.text.secondary, marginTop: 2 },
    uses: { fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.primary, marginTop: 2 },
  };
}
