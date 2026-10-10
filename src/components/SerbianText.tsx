import { Text, View, type StyleProp, type TextStyle } from 'react-native';
import { fontFamily } from '@design/typography';
import { useScriptPreference } from '@hooks/useScriptPreference';
import { useThemeColors } from '@context/ThemeContext';

interface SerbianTextProps {
  /**
   * Sırpça metin, **her zaman Latin yazımıyla**. Veri katmanı tek yazım tutar
   * (bkz. utils/transliterate.ts); Kiril gösterimi burada türetilir.
   */
  children: string;
  style?: StyleProp<TextStyle>;
  /** 'both' tercihinde ikinci yazımın stili; verilmezse birincinin soluk hâli. */
  secondaryStyle?: StyleProp<TextStyle>;
  /**
   * 'both' tercihinde iki yazımı alt alta değil "Zdravo / Здраво" biçiminde
   * yan yana gösterir. Dar yerler (quiz şıkkı, liste satırı) için.
   */
  inline?: boolean;
  numberOfLines?: number;
}

/**
 * Sırpça metni kullanıcının alfabe tercihine göre gösterir.
 *
 * ÖNEMLİ: Bu yalnızca bir GÖSTERİM katmanıdır. Cevap karşılaştırma, kelime
 * eşleştirme, arama gibi işler her zaman Latin kaynak değeriyle yapılmalı —
 * aksi halde kullanıcı Kiril moduna geçince doğru cevaplar yanlış sayılır.
 */
export function SerbianText({ children, style, secondaryStyle, inline = false, numberOfLines }: SerbianTextProps) {
  const { render } = useScriptPreference();
  const colors = useThemeColors();
  const { primary, secondary } = render(children);

  if (!secondary) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {primary}
      </Text>
    );
  }

  const fallbackSecondary: TextStyle = {
    fontFamily: fontFamily.regular,
    color: colors.text.secondary,
  };

  if (inline) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {primary}
        <Text style={secondaryStyle ?? fallbackSecondary}> / {secondary}</Text>
      </Text>
    );
  }

  return (
    <View>
      <Text style={style} numberOfLines={numberOfLines}>
        {primary}
      </Text>
      <Text style={[style, fallbackSecondary, secondaryStyle]} numberOfLines={numberOfLines}>
        {secondary}
      </Text>
    </View>
  );
}
