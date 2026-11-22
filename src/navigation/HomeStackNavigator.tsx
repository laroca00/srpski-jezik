import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '@screens/HomeScreen';
import { StatsScreen } from '@screens/StatsScreen';
import { ReviewScreen } from '@screens/ReviewScreen';
import { WeeklySummaryScreen } from '@screens/WeeklySummaryScreen';
import { StreakScreen } from '@screens/StreakScreen';
import { ProgressScreen } from '@screens/ProgressScreen';
import { MistakesScreen } from '@screens/MistakesScreen';
import { MistakeBookScreen } from '@screens/MistakeBookScreen';
import { fontFamily, fontSize } from '@design/typography';
import { useThemeColors } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  const colors = useThemeColors();
  const t = useT();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerShadowVisible: false,
        headerTintColor: colors.brand.primary,
        headerTitleStyle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2 },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Stats" component={StatsScreen} options={{ title: t.nav.stats }} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ title: t.nav.review }} />
      <Stack.Screen name="WeeklySummary" component={WeeklySummaryScreen} options={{ title: t.nav.weeklySummary }} />
      <Stack.Screen name="Streak" component={StreakScreen} options={{ title: t.nav.streak }} />
      <Stack.Screen name="Progress" component={ProgressScreen} options={{ title: t.nav.progress }} />
      <Stack.Screen name="Mistakes" component={MistakesScreen} options={{ title: t.nav.mistakes }} />
      <Stack.Screen name="MistakeBook" component={MistakeBookScreen} options={{ title: t.nav.mistakeBook }} />
    </Stack.Navigator>
  );
}
