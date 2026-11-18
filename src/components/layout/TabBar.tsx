import { useEffect, useState } from 'react';
import { Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, cubicBezier, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { fontFamily, fontSize } from '@design/typography';
import { spacing, radius } from '@design/spacing';
import { useThemeColors, useThemedStyles } from '@context/ThemeContext';
import type { Colors } from '@design/colors';
import type { MainTabParamList } from '@navigation/types';
import { useT } from '@context/LocaleContext';

type IoniconName = keyof typeof Ionicons.glyphMap;

/**
 * Çubuğun içerik yüksekliği (güvenli alan hariç). BottomTabNavigator bunu
 * `tabBarStyle.height` olarak bildirir; yoksa useBottomTabBarHeight özel
 * çubukta React Navigation'ın varsayılan yüksekliğini döndürüyor ve ekranların
 * alt boşluğu çubuğun birkaç piksel altında kalıyordu (ders detayındaki buton).
 */
export const TAB_BAR_HEIGHT = 68;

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

/**
 * BottomTabNavigator'ın `tabBar` prop'una geçirilen tam-kontrollü özel tab bar.
 *
 * Aktif sekme arka planı boyanmış bir kutuyla değil, çubuğun üst kenarına
 * oturan tek bir göstergeyle belli olur: kısa marka yeşili çizgi + ortasında
 * küçük kilim baklavası. Sekme değişince gösterge yeni sekmeye kayar (yalnızca
 * transform, UI thread'de); "hareketi azalt" açıksa anında yerine geçer.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const t = useT();
  const reduceMotion = useReducedMotion();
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

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || spacing.sm, height: TAB_BAR_HEIGHT + insets.bottom }]} onLayout={onLayout}>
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
 * küçük ölçekte). Çizginin üstüne biner, çubuğun kenarından yarısı taşar.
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
    container: {
      flexDirection: 'row' as const,
      position: 'absolute' as const,
      left: 0,
      right: 0,
      bottom: 0,
      paddingTop: 8,
      backgroundColor: colors.background.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border.default,
    },
    // Üst kenarlığın tam üstüne oturur (kenarlık 1px, çizgi onu örter).
    indicator: { position: 'absolute' as const, top: -1 - INDICATOR_HEIGHT / 2, left: 0, width: INDICATOR_WIDTH, height: INDICATOR_HEIGHT },
    indicatorBar: { width: INDICATOR_WIDTH, height: INDICATOR_HEIGHT, borderRadius: radius.full },
    tab: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 4, minHeight: 48 },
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
