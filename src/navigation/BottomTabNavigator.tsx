import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeStackNavigator } from './HomeStackNavigator';
import { LessonsStackNavigator } from './LessonsStackNavigator';
import { QuizStackNavigator } from './QuizStackNavigator';
import { SettingsScreen } from '@screens/SettingsScreen';
import { TabBar } from '@components/layout/TabBar';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function BottomTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} />
      <Tab.Screen name="LessonsTab" component={LessonsStackNavigator} />
      <Tab.Screen name="QuizTab" component={QuizStackNavigator} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
