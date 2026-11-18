import { View, type StyleProp, type TextStyle } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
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
      <ScriptText style={style} numberOfLines={numberOfLines}>
        {primary}
      </ScriptText>
    );
  }

  const fallbackSecondary: TextStyle = {
    fontFamily: fontFamily.regular,
    color: colors.text.secondary,
  };

  if (inline) {
    return (
      <ScriptText style={style} numberOfLines={numberOfLines}>
        {primary}
        <ScriptText style={secondaryStyle ?? fallbackSecondary}> / {secondary}</ScriptText>
      </ScriptText>
    );
  }

  return (
    <View>
      <ScriptText style={style} numberOfLines={numberOfLines}>
        {primary}
      </ScriptText>
      <ScriptText style={[style, fallbackSecondary, secondaryStyle]} numberOfLines={numberOfLines}>
        {secondary}
      </ScriptText>
    </View>
  );
}
