import { Text, View } from 'react-native';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import { useLocale } from '@context/LocaleContext';
import { toUpper } from '@utils/localize';
import type { CaseConfusion, ChosenForm } from '@utils/caseConfusions';
import type { Colors } from '@design/colors';
import type { Messages } from '@/i18n';

/** "Lokativ yerine yalın hâl · kuća → kući · 3 kez": hâl sorusunda seçilen yanlış biçimin türü. */
export function CaseConfusionRow({ confusion }: { confusion: CaseConfusion }) {
  const styles = useThemedStyles(createStyles);
  const { t, language } = useLocale();
  const copy = t.progress.caseConfusion;
  const title = capitalize(copy.instead(copy.names[confusion.asked], chosenLabel(t, confusion.chosen)), language);

  return (
    <View style={styles.row} accessible accessibilityLabel={`${title}. ${confusion.example.selected} → ${confusion.example.correct}. ${t.progress.timesConfused(confusion.count)}`}>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <SerbianText style={styles.example} inline numberOfLines={1}>
          {`${confusion.example.selected} → ${confusion.example.correct}`}
        </SerbianText>
      </View>
      <Text style={styles.count}>{t.progress.timesConfused(confusion.count)}</Text>
    </View>
  );
}

function chosenLabel(t: Messages, chosen: ChosenForm[]): string {
  const names = t.progress.caseConfusion.names;
  return t.dictionary.either(chosen.map((form) => names[form]));
}

function capitalize(text: string, language: 'tr' | 'en'): string {
  return toUpper(text.charAt(0), language) + text.slice(1);
}

function createStyles(colors: Colors) {
  return {
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm, paddingVertical: spacing.sm },
    text: { flexGrow: 1, flexShrink: 1 },
    title: { fontFamily: fontFamily.semiBold, fontSize: fontSize.caption, color: colors.text.primary },
    example: { fontFamily: fontFamily.regular, fontSize: fontSize.micro, color: colors.text.secondary, marginTop: 2 },
    count: { minWidth: 44, textAlign: 'right' as const, fontFamily: fontFamily.semiBold, fontSize: fontSize.micro, color: colors.brand.secondary },
  };
}
