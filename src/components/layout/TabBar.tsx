import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

/**
 * BottomTabNavigator'ın `tabBar` prop'una geçirilen tam-kontrollü özel tab bar.
 * Düz yüzey rengi + ince üst kenarlık ile ayrışır — dekoratif gradient yok.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const t = useT();

  const nestedRoute = getFocusedRouteNameFromRoute(state.routes[state.index]);
  if (nestedRoute && FULLSCREEN_ROUTES.has(nestedRoute)) return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || spacing.sm, height: TAB_BAR_HEIGHT + insets.bottom }]}>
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
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
          >
            <View style={[styles.iconPill, isFocused && styles.iconPillActive]}>
              <Ionicons name={isFocused ? icon.active : icon.inactive} size={22} color={isFocused ? colors.brand.primary : colors.text.secondary} />
            </View>
            <Text style={[styles.label, isFocused && styles.labelActive]}>{t.nav.tabs[routeName]}</Text>
          </Pressable>
        );
      })}
    </View>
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
    tab: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 2 },
    // Aktif sekme renkle değil ŞEKİLLE de belli olur: ikonun arkasında dolu hap.
    iconPill: {
      width: 56,
      height: 30,
      borderRadius: radius.full,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    iconPillActive: { backgroundColor: colors.brand.accentLight },
    label: { fontFamily: fontFamily.medium, fontSize: fontSize.micro, color: colors.text.secondary },
    labelActive: { fontFamily: fontFamily.bold, color: colors.brand.primary },
  };
}
