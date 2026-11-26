import { Pressable, View } from 'react-native';
import { ScriptText } from '@components/common/ScriptText';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius, minTouchSize } from '@design/spacing';
import { useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import { SCRIPT_OPTIONS } from '@services/scriptService';
import { useScriptPreference } from '@hooks/useScriptPreference';
import { useT } from '@context/LocaleContext';

/**
 * Latin / Kiril / ikisi birden seçici. Hem Alfabe ekranında (öğrenirken hemen
 * denemek için) hem Ayarlar'da kullanılır — tek yerde tanımlı olsun diye ayrı
 * bileşen. Görünümü Ayarlar'daki tema seçicisiyle (SegmentOption) aynı: boş şık dolgusuz,
 * seçili şık marka tonunda.
 */
export function ScriptToggle() {
  const styles = useThemedStyles(createStyles);
  const { preference, setPreference } = useScriptPreference();
  const t = useT();

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {SCRIPT_OPTIONS.map((option) => {
        const isActive = option.value === preference;
        const label = t.script.names[option.value];
        return (
          <Pressable
            key={option.value}
            style={[styles.option, isActive && styles.optionActive]}
            onPress={() => setPreference(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={t.script.optionA11y(label)}
          >
            <ScriptText style={[styles.label, isActive && styles.labelActive]}>{label}</ScriptText>
            <ScriptText style={[styles.sample, isActive && styles.sampleActive]} numberOfLines={2}>
              {option.sample}
            </ScriptText>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: Colors) {
  return {
    row: {
      flexDirection: 'row' as const,
      gap: spacing.sm,
    },
    option: {
      flex: 1,
      minHeight: minTouchSize,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.xs,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.border.default,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 2,
    },
    optionActive: {
      borderColor: colors.brand.primary,
      backgroundColor: `${colors.brand.primary}14`,
    },
    label: {
      fontFamily: fontFamily.semiBold,
      fontSize: fontSize.caption,
      color: colors.text.secondary,
    },
    labelActive: {
      color: colors.brand.primary,
    },
    sample: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.micro,
      color: colors.text.placeholder,
      textAlign: 'center' as const,
    },
    sampleActive: {
      color: colors.text.secondary,
    },
  };
}
