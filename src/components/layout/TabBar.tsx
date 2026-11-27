import { useEffect } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from '@components/common/GlassSurface';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  Easing,
  Extrapolation,
  cubicBezier,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { COLLAPSE_TIMING, useTabBarScroll } from '@context/TabBarScrollContext';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { MainTabParamList } from '@navigation/types';
import { useT } from '@context/LocaleContext';
import { tapFeedback } from '@services/haptics';

type IoniconName = keyof typeof Ionicons.glyphMap;

/** Kapsülün yüksekliği ve alttaki boşluk (güvenli alanın üstünde). */
const CAPSULE_HEIGHT = 64;
const CAPSULE_GAP = spacing.sm;
const CAPSULE_SIDE = spacing.md;
/** Küçük hâl (aşağı kaydırınca): genişliğin oranı ve yükseklik. 4 × ~62 px sekme, 44 px dokunma alanının üstünde. */
const COLLAPSED_WIDTH = 0.72;
const COLLAPSED_HEIGHT = 50;
/** Etiket satırının yüksekliği; küçülünce sıfıra iner, ikon ortaya oturur. */
const LABEL_HEIGHT = 16;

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
const FULLSCREEN_ROUTES = new Set(['Quiz', 'LessonQuiz', 'TopicExam', 'TimedMatch', 'CyrillicBuilder', 'Drill', 'SoundPairs', 'NumberListening', 'SettingsPlacement']);

/** Gösterge: üst kenardaki çizginin genişliği ve ortasındaki baklavanın hücre boyu. */
const INDICATOR_WIDTH = 40;
const INDICATOR_HEIGHT = 3;
const DIAMOND_CELL = 2.5;
/**
 * Sekmeler arası kayma: ekranın üstünde hareket ettiği için ease-in-out. Günde
 * onlarca kez görüldüğü için kısa; ekranlar kaymaz, yalnızca gösterge.
 */
const SLIDE = { duration: 220, easing: Easing.bezier(0.77, 0, 0.175, 1) };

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
  const insets = useSafeAreaInsets();
  const t = useT();
  const reduceMotion = useReducedMotion();
  const { width: windowWidth } = useWindowDimensions();
  const { collapse, target, blurTargets } = useTabBarScroll();
  const indicatorIndex = useSharedValue(state.index);
  const tabCount = state.routes.length;
  const fullWidth = windowWidth - CAPSULE_SIDE * 2;

  useEffect(() => {
    indicatorIndex.set(reduceMotion ? state.index : withTiming(state.index, SLIDE));
    // Yeni sekmede çubuk her zaman tam açılır: kullanıcı yerini görsün.
    target.set(0);
    collapse.set(reduceMotion ? 0 : withTiming(0, COLLAPSE_TIMING));
  }, [state.index, reduceMotion, indicatorIndex, target, collapse]);

  // Küçülme: kapsül daralır ve alçalır, etiketler söner, ikonlar ortaya iner.
  const capsuleStyle = useAnimatedStyle(() => {
    const width = interpolate(collapse.get(), [0, 1], [fullWidth, fullWidth * COLLAPSED_WIDTH]);
    return {
      width,
      height: interpolate(collapse.get(), [0, 1], [CAPSULE_HEIGHT, COLLAPSED_HEIGHT]),
      left: (windowWidth - width) / 2,
    };
  });

  const indicatorStyle = useAnimatedStyle(() => {
    const width = interpolate(collapse.get(), [0, 1], [fullWidth, fullWidth * COLLAPSED_WIDTH]);
    const tabWidth = width / tabCount;
    return { transform: [{ translateX: tabWidth * indicatorIndex.get() + (tabWidth - INDICATOR_WIDTH) / 2 }] };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(collapse.get(), [0, 0.5], [1, 0], Extrapolation.CLAMP),
    height: interpolate(collapse.get(), [0, 1], [LABEL_HEIGHT, 0]),
  }));

  const nestedRoute = getFocusedRouteNameFromRoute(state.routes[state.index]);
  if (nestedRoute && FULLSCREEN_ROUTES.has(nestedRoute)) return null;

  return (
    <Animated.View style={[styles.capsule, { bottom: insets.bottom + CAPSULE_GAP }, capsuleStyle]}>
      <View style={styles.outline} pointerEvents="none" />
      <View style={styles.glass} pointerEvents="none">
        <GlassSurface blurTarget={blurTargets[state.index]} />
        <View style={styles.highlight} />
      </View>

      <Animated.View style={[styles.indicator, indicatorStyle]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.indicatorBar, { backgroundColor: colors.brand.primary }]} />
        <IndicatorDiamond outer={colors.brand.primary} inner={colors.brand.secondary} />
      </Animated.View>

      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const routeName = route.name as keyof MainTabParamList;
        const icon = TAB_ICONS[routeName];

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            tapFeedback();
            navigation.navigate(route.name);
          } else if (isFocused && target.get() === 1) {
            // Küçük çubukta aktif sekmeye dokunmak çubuğu açar.
            target.set(0);
            collapse.set(withTiming(0, COLLAPSE_TIMING));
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
                <Animated.Text numberOfLines={1} style={[styles.label, isFocused && styles.labelActive, labelStyle]}>
                  {t.nav.tabs[routeName]}
                </Animated.Text>
              </>
            )}
          </Pressable>
        );
      })}
    </Animated.View>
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
      height: CAPSULE_HEIGHT,
      flexDirection: 'row' as const,
    },
    // Camın dışındaki ince koyu hat: açık kenar açık içerikte de seçilsin.
    outline: {
      position: 'absolute' as const,
      top: -1,
      left: -1,
      right: -1,
      bottom: -1,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.glass.outline,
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
    label: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, lineHeight: LABEL_HEIGHT, color: colors.text.secondary },
    labelActive: { fontFamily: fontFamily.bold, color: colors.brand.primary },
  };
}
