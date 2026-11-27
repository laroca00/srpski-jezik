import type { ComponentType } from 'react';
import { StyleSheet } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeStackNavigator } from './HomeStackNavigator';
import { LessonsStackNavigator } from './LessonsStackNavigator';
import { QuizStackNavigator } from './QuizStackNavigator';
import { SettingsStackNavigator } from './SettingsStackNavigator';
import { TAB_BAR_HEIGHT, TabBar } from '@components/layout/TabBar';
import { TabBarScrollProvider, useTabBarScroll } from '@context/TabBarScrollContext';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * Android'de bulanıklık yalnızca bir BlurTargetView'ın içeriğini bulanıklaştırır;
 * her sekmenin yığını kendi hedefine sarılır, sekme çubuğu aktif olanınkini kullanır.
 */
function withBlurTarget(Stack: ComponentType, index: number) {
  function BlurTargetStack() {
    const { blurTargets } = useTabBarScroll();
    return (
      <BlurTargetView ref={blurTargets[index]} style={styles.fill}>
        <Stack />
      </BlurTargetView>
    );
  }
  return BlurTargetStack;
}

const HomeTab = withBlurTarget(HomeStackNavigator, 0);
const LessonsTab = withBlurTarget(LessonsStackNavigator, 1);
const QuizTab = withBlurTarget(QuizStackNavigator, 2);
const SettingsTab = withBlurTarget(SettingsStackNavigator, 3);

export function BottomTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <TabBarScrollProvider>
      <Tab.Navigator
        // Özel çubuğun gerçek yüksekliği: useBottomTabBarHeight bunu okur.
        screenOptions={{ headerShown: false, tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom } }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tab.Screen name="HomeTab" component={HomeTab} />
        <Tab.Screen name="LessonsTab" component={LessonsTab} />
        <Tab.Screen name="QuizTab" component={QuizTab} />
        <Tab.Screen name="SettingsTab" component={SettingsTab} />
      </Tab.Navigator>
    </TabBarScrollProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
