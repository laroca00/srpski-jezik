import { useEffect, useState, type RefObject } from 'react';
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

/** Android'de bulanıklık yalnızca API 31+ (Android 12) ile akıcı; altında opak dolgu. */
const ANDROID_BLUR_OK = Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version >= 31;

/**
 * Liquid Glass yaklaşımı — yalnızca yüzen işlevsel katman için (sekme çubuğu,
 * sheet başlığı). Kendi içeriği yok: bir kabın arkasına mutlak konumla
 * yerleştirilir, köşe yarıçapını kaptan alır. iOS'ta sistem malzemesi;
 * Android 12+'da `blurTarget` verilirse altındaki içerik gerçekten
 * bulanıklaşır, verilmezse ya da eski sürümde neredeyse opak dolgu.
 * "Saydamlığı azalt"ta opak.
 */
export function GlassSurface({ style, blurTarget }: { style?: StyleProp<ViewStyle>; blurTarget?: RefObject<View | null> }) {
  const colors = useThemeColors();
  const isDark = useTheme().scheme === 'dark';
  const reduceTransparency = useReduceTransparency();
  const iosBlur = Platform.OS === 'ios' && !reduceTransparency;
  const androidBlur = ANDROID_BLUR_OK && blurTarget !== undefined;
  const fill = reduceTransparency ? colors.glass.fillOpaque : iosBlur || androidBlur ? colors.glass.fill : colors.glass.fillAndroid;

  return (
    <View style={[StyleSheet.absoluteFill, styles.clip, style]} pointerEvents="none">
      {iosBlur && <BlurView intensity={60} tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={StyleSheet.absoluteFill} />}
      {androidBlur && (
        <BlurView
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={70}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
