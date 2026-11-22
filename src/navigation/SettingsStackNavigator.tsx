import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsScreen } from '@screens/SettingsScreen';
import { SettingsProfileScreen } from '@screens/SettingsProfileScreen';
import { SettingsAppearanceScreen } from '@screens/SettingsAppearanceScreen';
import { SettingsGoalScreen } from '@screens/SettingsGoalScreen';
import { SettingsReminderScreen } from '@screens/SettingsReminderScreen';
import { SettingsAudioScreen } from '@screens/SettingsAudioScreen';
import { SettingsPrivacyScreen } from '@screens/SettingsPrivacyScreen';
import { PlacementScreen } from '@screens/PlacementScreen';
import { fontFamily, fontSize } from '@design/typography';
import { useThemeColors } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { SettingsStackParamList } from './types';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

/** Ayarlar: kök liste + bölüm başına bir sayfa (iOS Ayarlar düzeni). */
export function SettingsStackNavigator() {
  const colors = useThemeColors();
  const t = useT();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerShadowVisible: false,
        headerTintColor: colors.brand.primary,
        headerTitleStyle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2 },
        contentStyle: { backgroundColor: colors.background.primary },
      }}
    >
      <Stack.Screen name="SettingsHome" component={SettingsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="SettingsProfile" component={SettingsProfileScreen} options={{ title: t.settings.profile.section }} />
      <Stack.Screen name="SettingsAppearance" component={SettingsAppearanceScreen} options={{ title: t.settings.appearance.section }} />
      <Stack.Screen name="SettingsGoal" component={SettingsGoalScreen} options={{ title: t.settings.goal.section }} />
      <Stack.Screen name="SettingsReminder" component={SettingsReminderScreen} options={{ title: t.settings.reminder.section }} />
      <Stack.Screen name="SettingsAudio" component={SettingsAudioScreen} options={{ title: t.settings.audio.section }} />
      <Stack.Screen name="SettingsPrivacy" component={SettingsPrivacyScreen} options={{ title: t.legal.section }} />
      <Stack.Screen name="SettingsPlacement" component={PlacementScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
