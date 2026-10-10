import { useState } from 'react';
import { Pressable, Text, View, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SerbianText } from '@components/SerbianText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { useT } from '@context/LocaleContext';

interface PronunciationLabelProps {
  word: string;
  pronunciation: string;
  align?: 'center' | 'flex-start';
  wordStyle?: TextStyle;
  ipaStyle?: TextStyle;
  /** IPA notasyonunun ne olduğunu açıklayan küçük bir bilgi balonu ekler. */
  showInfoTooltip?: boolean;
}

/**
 * "{Kelime} [{ipa}]" gösterimi. Fonem bazlı renklendirme (spec'te "advanced/
 * optional" olarak işaretli) kasıtlı olarak eklenmedi — elimizdeki veri
 * kelime bazlı basitleştirilmiş IPA, fonem sınırları işaretli değil; onu
 * tahmin ederek renklendirmek yanlış telaffuz bölünmesi öğretme riski taşır.
 */
export function PronunciationLabel({
  word,
  pronunciation,
  align = 'center',
  wordStyle,
  ipaStyle,
  showInfoTooltip = false,
}: PronunciationLabelProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [showTooltip, setShowTooltip] = useState(false);
  const t = useT();

  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start' }}>
      <SerbianText style={[styles.word, wordStyle]}>{word}</SerbianText>
      <Pressable
        style={styles.ipaRow}
        disabled={!showInfoTooltip}
        onPress={() => setShowTooltip((value) => !value)}
        hitSlop={6}
      >
        <Text style={[styles.ipa, ipaStyle]}>[{pronunciation}]</Text>
        {showInfoTooltip && <Ionicons name="information-circle-outline" size={14} color={colors.text.secondary} />}
      </Pressable>
      {showTooltip && (
        <View style={styles.tooltip}>
          <Text style={styles.tooltipText}>{`${t.pronunciation.infoTitle} ${t.pronunciation.infoStress}`}</Text>
        </View>
      )}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    word: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.display,
      color: colors.text.primary,
      textAlign: 'center' as const,
    },
    ipaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
      marginTop: spacing.xs,
    },
    ipa: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.body,
      color: colors.text.secondary,
    },
    tooltip: {
      marginTop: spacing.xs,
      maxWidth: 260,
      padding: spacing.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.background.secondary,
    },
    tooltipText: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.secondary,
      textAlign: 'center' as const,
    },
  };
}
