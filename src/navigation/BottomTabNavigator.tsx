import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeStackNavigator } from './HomeStackNavigator';
import { LessonsStackNavigator } from './LessonsStackNavigator';
import { QuizStackNavigator } from './QuizStackNavigator';
import { SettingsStackNavigator } from './SettingsStackNavigator';
import { TAB_BAR_HEIGHT, TabBar } from '@components/layout/TabBar';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function BottomTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      // Özel çubuğun gerçek yüksekliği: useBottomTabBarHeight bunu okur.
      screenOptions={{ headerShown: false, tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom } }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} />
      <Tab.Screen name="LessonsTab" component={LessonsStackNavigator} />
      <Tab.Screen name="QuizTab" component={QuizStackNavigator} />
      <Tab.Screen name="SettingsTab" component={SettingsStackNavigator} />
    </Tab.Navigator>
  );
}
