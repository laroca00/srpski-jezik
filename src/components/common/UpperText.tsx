import { Text, type TextProps } from 'react-native';
import { useLocale } from '@context/LocaleContext';
import { toUpper } from '@utils/localize';

/**
 * Büyük harfli etiketler (bölüm başlığı, üst başlık) için `textTransform:
 * 'uppercase'` yerine kullanılır — bkz. utils/localize.toUpper.
 */
export function UpperText({ children, ...rest }: Omit<TextProps, 'children'> & { children?: string }) {
  const { language } = useLocale();
  return <Text {...rest}>{children === undefined ? undefined : toUpper(children, language)}</Text>;
}
