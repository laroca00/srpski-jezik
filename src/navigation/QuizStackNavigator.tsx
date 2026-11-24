import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QuizHomeScreen } from '@screens/QuizHomeScreen';
import { QuizScreen } from '@screens/QuizScreen';
import { QuizResultScreen } from '@screens/QuizResultScreen';
import { ReviewAnswersScreen } from '@screens/ReviewAnswersScreen';
import { TimedMatchScreen } from '@screens/TimedMatchScreen';
import { SoundPairsScreen } from '@screens/SoundPairsScreen';
import { CyrillicBuilderScreen } from '@screens/CyrillicBuilderScreen';
import { NumberListeningScreen } from '@screens/NumberListeningScreen';
import { fontFamily, fontSize } from '@design/typography';
import { useThemeColors } from '@context/ThemeContext';
import type { QuizStackParamList } from './types';

const Stack = createNativeStackNavigator<QuizStackParamList>();

export function QuizStackNavigator() {
  const colors = useThemeColors();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerShadowVisible: false,
        headerTintColor: colors.brand.primary,
        headerTitleStyle: { fontFamily: fontFamily.semiBold, fontSize: fontSize.heading2 },
      }}
    >
      <Stack.Screen name="QuizHome" component={QuizHomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Quiz" component={QuizScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen
        name="QuizResult"
        component={QuizResultScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen name="ReviewAnswers" component={ReviewAnswersScreen} options={{ headerShown: false }} />
      <Stack.Screen name="TimedMatch" component={TimedMatchScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="SoundPairs" component={SoundPairsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="CyrillicBuilder" component={CyrillicBuilderScreen} options={{ headerShown: false }} />
      <Stack.Screen name="NumberListening" component={NumberListeningScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
