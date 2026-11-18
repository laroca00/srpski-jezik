import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, cubicBezier, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useTheme, useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { MainTabParamList } from '@navigation/types';
import { useT } from '@context/LocaleContext';
import { tapFeedback } from '@services/haptics';

type IoniconName = keyof typeof Ionicons.glyphMap;

/** Kapsülün yüksekliği ve alttaki boşluk (güvenli alanın üstünde). */
const CAPSULE_HEIGHT = 64;
const CAPSULE_GAP = spacing.sm;
const CAPSULE_SIDE = spacing.md;

/**
 * Çubuğun kapladığı yükseklik (güvenli alan hariç): kapsül + altındaki boşluk.
 * BottomTabNavigator bunu `tabBarStyle.height` olarak bildirir; ekranlar alt
 * boşluğu useBottomTabBarHeight ile buradan alır. Kapsül yüzdüğü için içerik
 * altından akar, son satır yine de kapsülün üstünde durur.
 */
export const TAB_BAR_HEIGHT = CAPSULE_HEIGHT + CAPSULE_GAP;

const TAB_ICONS: Record<keyof MainTabParamList, { active: IoniconName; inactive: IoniconName }> = {
  HomeTab: { active: 'home', inactive: 'home-outline' },
  LessonsTab: { active: 'book', inactive: 'book-outline' },
  QuizTab: { active: 'flash', inactive: 'flash-outline' },
  SettingsTab: { active: 'settings', inactive: 'settings-outline' },
};

/**
 * Tam ekran oturumlar: alt çubuk gizlenir. Soru ekranının altında "Kontrol Et"
 * / geri bildirim paneli var; sekme çubuğu onu örtüyordu. Oturum ortasında başka
 * sekmeye geçmek de istenmeyen bir çıkış (Duolingo'da da çubuk gizlidir).
 */
const FULLSCREEN_ROUTES = new Set(['Quiz', 'LessonQuiz', 'TimedMatch']);

/** Gösterge: üst kenardaki çizginin genişliği ve ortasındaki baklavanın hücre boyu. */
const INDICATOR_WIDTH = 40;
const INDICATOR_HEIGHT = 3;
const DIAMOND_CELL = 2.5;
/**
 * Sekmeler arası kayma: ekranın üstünde hareket ettiği için ease-in-out. Günde
 * onlarca kez görüldüğü için kısa; ekranlar kaymaz, yalnızca gösterge.
 */
const SLIDE = { duration: 220, easing: Easing.bezier(0.77, 0, 0.175, 1) };

/** iOS'ta "Saydamlığı azalt" açıksa cam yerine opak yüzey. Android'de sinyal yok. */
function useReduceTransparency(): boolean {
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
 * Yüzen sekme çubuğu (Liquid Glass yaklaşımı, HIG tab-bars.md › iOS: "A tab
 * bar floats above content … on a Liquid Glass background"). Cam yalnızca
 * burada ve sheet'lerde; içerik kartlarında yok. iOS'ta gerçek bulanıklık,
 * Android'de neredeyse opak yüzey (bulanıklık orada pahalı ve platforma yabancı).
 *
 * Aktif sekme: kapsülün üst kenarına oturan kısa marka yeşili çizgi + küçük
 * kilim baklavası; sekme değişince yeni sekmeye kayar (yalnızca transform,
 * UI thread'de). "Hareketi azalt" açıksa anında yerine geçer.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const isDark = useTheme().scheme === 'dark';
  const insets = useSafeAreaInsets();
  const t = useT();
  const reduceMotion = useReducedMotion();
  const reduceTransparency = useReduceTransparency();
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useSharedValue(0);

  const tabWidth = barWidth / state.routes.length;
  const targetX = tabWidth * state.index + (tabWidth - INDICATOR_WIDTH) / 2;

  useEffect(() => {
    if (barWidth === 0) return;
    // İlk ölçümde kaymadan yerine otursun; sonraki değişimlerde kayar.
    indicatorX.set(reduceMotion || indicatorX.get() === 0 ? targetX : withTiming(targetX, SLIDE));
  }, [barWidth, targetX, reduceMotion, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: indicatorX.get() }] }));

  const nestedRoute = getFocusedRouteNameFromRoute(state.routes[state.index]);
  if (nestedRoute && FULLSCREEN_ROUTES.has(nestedRoute)) return null;

  const onLayout = (event: LayoutChangeEvent) => setBarWidth(event.nativeEvent.layout.width);
  const useBlur = Platform.OS === 'ios' && !reduceTransparency;
  const fill = reduceTransparency ? colors.glass.fillOpaque : Platform.OS === 'ios' ? colors.glass.fill : colors.glass.fillAndroid;

  return (
    <View style={[styles.capsule, { bottom: insets.bottom + CAPSULE_GAP }]} onLayout={onLayout}>
      <View style={styles.glass} pointerEvents="none">
        {useBlur && <BlurView intensity={60} tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={styles.fill} />}
        <View style={[styles.fill, { backgroundColor: fill }]} />
        <View style={styles.highlight} />
      </View>

      {barWidth > 0 && (
        <Animated.View style={[styles.indicator, indicatorStyle]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.indicatorBar, { backgroundColor: colors.brand.primary }]} />
          <IndicatorDiamond outer={colors.brand.primary} inner={colors.brand.secondary} />
        </Animated.View>
      )}

      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const routeName = route.name as keyof MainTabParamList;
        const icon = TAB_ICONS[routeName];

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            tapFeedback();
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.tab}
            pressRetentionOffset={16}
            accessibilityRole="tab"
            accessibilityLabel={t.nav.tabs[routeName]}
            accessibilityState={{ selected: isFocused }}
          >
            {({ pressed }) => (
              <>
                <Animated.View style={[styles.iconWrap, pressed && styles.iconPressed]}>
                  <Ionicons name={isFocused ? icon.active : icon.inactive} size={24} color={isFocused ? colors.brand.primary : colors.text.secondary} />
                </Animated.View>
                <Text style={[styles.label, isFocused && styles.labelActive]}>{t.nav.tabs[routeName]}</Text>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Göstergenin ortasındaki 5x5 basamaklı baklava (KilimBand ile aynı geometri,
 * küçük ölçekte). Çizginin üstüne biner, kapsülün kenarından yarısı taşar.
 */
function IndicatorDiamond({ outer, inner }: { outer: string; inner: string }) {
  const n = 5;
  const c = (n - 1) / 2;
  let outerPath = '';
  let innerPath = '';
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const d = Math.abs(col - c) + Math.abs(row - c);
      if (d > c) continue;
      const rect = `M${col * DIAMOND_CELL} ${row * DIAMOND_CELL}h${DIAMOND_CELL + 0.3}v${DIAMOND_CELL + 0.3}h${-(DIAMOND_CELL + 0.3)}z`;
      if (d === 0) innerPath += rect;
      else outerPath += rect;
    }
  }
  const size = n * DIAMOND_CELL;
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', left: (INDICATOR_WIDTH - size) / 2, top: INDICATOR_HEIGHT / 2 - size / 2 }}>
      <Path d={outerPath} fill={outer} />
      <Path d={innerPath} fill={inner} />
    </Svg>
  );
}

function createStyles(colors: Colors) {
  return {
    capsule: {
      position: 'absolute' as const,
      left: CAPSULE_SIDE,
      right: CAPSULE_SIDE,
      height: CAPSULE_HEIGHT,
      flexDirection: 'row' as const,
    },
    glass: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: radius.full,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: colors.glass.border,
    },
    fill: { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 },
    // Camın üst kenarındaki ince ışık: malzemeye kalınlık verir.
    highlight: { position: 'absolute' as const, top: 0, left: spacing.xl, right: spacing.xl, height: 1, backgroundColor: colors.glass.highlight },
    // Kapsülün üst kenarına oturur, baklava kenardan yarı taşar.
    indicator: { position: 'absolute' as const, top: -INDICATOR_HEIGHT / 2, left: 0, width: INDICATOR_WIDTH, height: INDICATOR_HEIGHT },
    indicatorBar: { width: INDICATOR_WIDTH, height: INDICATOR_HEIGHT, borderRadius: radius.full },
    tab: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 2, minHeight: 48 },
    // Basınca ikon hafifçe çöker (120 ms, CSS transition): basılan yerin tepkisi.
    iconWrap: {
      transform: [{ scale: 1 }],
      transitionProperty: 'transform' as const,
      transitionDuration: 120,
      transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
    },
    iconPressed: { transform: [{ scale: 0.9 }] },
    label: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    labelActive: { fontFamily: fontFamily.bold, color: colors.brand.primary },
  };
}
