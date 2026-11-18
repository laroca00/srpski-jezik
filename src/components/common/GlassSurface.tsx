import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme, useThemeColors } from '@context/ThemeContext';

/** iOS'ta "Saydamlığı azalt" açıksa cam yerine opak yüzey. Android'de sinyal yok. */
export function useReduceTransparency(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduced).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

/**
 * Liquid Glass yaklaşımı — yalnızca yüzen işlevsel katman için (sekme çubuğu,
 * sheet başlığı). Kendi içeriği yok: bir kabın arkasına mutlak konumla
 * yerleştirilir, köşe yarıçapını kaptan alır. iOS'ta gerçek bulanıklık + yarı
 * saydam dolgu, Android'de neredeyse opak dolgu, "Saydamlığı azalt"ta opak.
 */
export function GlassSurface({ style }: { style?: StyleProp<ViewStyle> }) {
  const colors = useThemeColors();
  const isDark = useTheme().scheme === 'dark';
  const reduceTransparency = useReduceTransparency();
  const useBlur = Platform.OS === 'ios' && !reduceTransparency;
  const fill = reduceTransparency ? colors.glass.fillOpaque : Platform.OS === 'ios' ? colors.glass.fill : colors.glass.fillAndroid;

  return (
    <View style={[StyleSheet.absoluteFill, styles.clip, style]} pointerEvents="none">
      {useBlur && <BlurView intensity={60} tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={StyleSheet.absoluteFill} />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
