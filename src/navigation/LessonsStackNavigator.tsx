import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { UnitsScreen } from '@screens/UnitsScreen';
import { UnitScreen } from '@screens/UnitScreen';
import { LessonDetailScreen } from '@screens/LessonDetailScreen';
import { LessonQuizScreen } from '@screens/LessonQuizScreen';
import { TopicExamScreen } from '@screens/TopicExamScreen';
import { TopicExamResultScreen } from '@screens/TopicExamResultScreen';
import { UnitExamScreen } from '@screens/UnitExamScreen';
import { UnitExamResultScreen } from '@screens/UnitExamResultScreen';
import { LessonResultScreen } from '@screens/LessonResultScreen';
import { ReviewAnswersScreen } from '@screens/ReviewAnswersScreen';
import { LessonsScreen } from '@screens/LessonsScreen';
import { FlashcardScreen } from '@screens/FlashcardScreen';
import { AlphabetScreen } from '@screens/AlphabetScreen';
import { ConjugationScreen } from '@screens/ConjugationScreen';
import { GenderScreen } from '@screens/GenderScreen';
import { PastTenseScreen } from '@screens/PastTenseScreen';
import { AccusativeScreen } from '@screens/AccusativeScreen';
import { LocativeScreen } from '@screens/LocativeScreen';
import { GenitiveScreen } from '@screens/GenitiveScreen';
import { InstrumentalScreen } from '@screens/InstrumentalScreen';
import { DativeScreen } from '@screens/DativeScreen';
import { VocativeScreen } from '@screens/VocativeScreen';
import { PronounScreen } from '@screens/PronounScreen';
import { NumbersScreen } from '@screens/NumbersScreen';
import { NegationScreen } from '@screens/NegationScreen';
import { PluralScreen } from '@screens/PluralScreen';
import { PluralCasesScreen } from '@screens/PluralCasesScreen';
import { ComparisonScreen } from '@screens/ComparisonScreen';
import { AdjectivePluralScreen } from '@screens/AdjectivePluralScreen';
import { CaseAgreementScreen } from '@screens/CaseAgreementScreen';
import { FutureScreen } from '@screens/FutureScreen';
import { AdjectiveScreen } from '@screens/AdjectiveScreen';
import { DialogueScreen } from '@screens/DialogueScreen';
import { StoryScreen } from '@screens/StoryScreen';
import { RoleplayScreen } from '@screens/RoleplayScreen';
import { ListeningStoryScreen } from '@screens/ListeningStoryScreen';
import { DictionaryScreen } from '@screens/DictionaryScreen';
import { PhrasebookScreen } from '@screens/PhrasebookScreen';
import { SavedWordsScreen } from '@screens/SavedWordsScreen';
import { TurkismsScreen } from '@screens/TurkismsScreen';
import { IdiomsScreen } from '@screens/IdiomsScreen';
import { CultureHubScreen } from '@screens/CultureHubScreen';
import { DrillScreen } from '@screens/DrillScreen';
import { WordDetailScreen } from '@screens/WordDetailScreen';
import { fontFamily, fontSize } from '@design/typography';
import { useThemeColors } from '@context/ThemeContext';
import { useT } from '@context/LocaleContext';
import type { LessonsStackParamList } from './types';

const Stack = createNativeStackNavigator<LessonsStackParamList>();

export function LessonsStackNavigator() {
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
      <Stack.Screen name="Units" component={UnitsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Unit" component={UnitScreen} />
      <Stack.Screen name="LessonDetail" component={LessonDetailScreen} options={{ title: t.nav.lesson }} />
      <Stack.Screen name="LessonQuiz" component={LessonQuizScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="LessonResult"
        component={LessonResultScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen name="TopicExam" component={TopicExamScreen} options={{ headerShown: false }} />
      <Stack.Screen name="TopicExamResult" component={TopicExamResultScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="UnitExam" component={UnitExamScreen} options={{ headerShown: false }} />
      <Stack.Screen name="UnitExamResult" component={UnitExamResultScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="ReviewLessonAnswers" component={ReviewAnswersScreen} options={{ title: t.nav.yourAnswers }} />
      <Stack.Screen name="Browse" component={LessonsScreen} options={{ title: t.nav.browse }} />
      <Stack.Screen name="Flashcard" component={FlashcardScreen} options={{ title: t.nav.flashcards }} />
      <Stack.Screen name="Alphabet" component={AlphabetScreen} options={{ title: t.nav.alphabet }} />
      <Stack.Screen name="Conjugation" component={ConjugationScreen} options={{ title: t.nav.conjugation }} />
      <Stack.Screen name="Gender" component={GenderScreen} options={{ title: t.nav.gender }} />
      <Stack.Screen name="PastTense" component={PastTenseScreen} options={{ title: t.nav.pastTense }} />
      <Stack.Screen name="Accusative" component={AccusativeScreen} options={{ title: t.nav.accusative }} />
      <Stack.Screen name="Locative" component={LocativeScreen} options={{ title: t.nav.locative }} />
      <Stack.Screen name="Genitive" component={GenitiveScreen} options={{ title: t.nav.genitive }} />
      <Stack.Screen name="Instrumental" component={InstrumentalScreen} options={{ title: t.nav.instrumental }} />
      <Stack.Screen name="Dative" component={DativeScreen} options={{ title: t.nav.dative }} />
      <Stack.Screen name="Vocative" component={VocativeScreen} options={{ title: t.nav.vocative }} />
      <Stack.Screen name="Future" component={FutureScreen} options={{ title: t.nav.future }} />
      <Stack.Screen name="Pronouns" component={PronounScreen} options={{ title: t.nav.pronouns }} />
      <Stack.Screen name="Numbers" component={NumbersScreen} options={{ title: t.nav.numbers }} />
      <Stack.Screen name="Negation" component={NegationScreen} options={{ title: t.nav.negation }} />
      <Stack.Screen name="Plural" component={PluralScreen} options={{ title: t.nav.plural }} />
      <Stack.Screen name="PluralCases" component={PluralCasesScreen} options={{ title: t.nav.pluralCases }} />
      <Stack.Screen name="Comparison" component={ComparisonScreen} options={{ title: t.nav.comparison }} />
      <Stack.Screen name="AdjectivePlural" component={AdjectivePluralScreen} options={{ title: t.nav.adjectivePlural }} />
      <Stack.Screen name="CaseAgreement" component={CaseAgreementScreen} options={{ title: t.nav.caseAgreement }} />
      <Stack.Screen name="Adjective"component={AdjectiveScreen} options={{ title: t.nav.adjective }} />
      <Stack.Screen name="Dialogue" component={DialogueScreen} options={{ title: t.nav.dialogue }} />
      <Stack.Screen name="Story" component={StoryScreen} options={{ title: t.nav.story }} />
      <Stack.Screen name="Roleplay" component={RoleplayScreen} options={{ title: t.nav.roleplay }} />
      <Stack.Screen name="ListeningStory" component={ListeningStoryScreen} options={{ title: t.nav.listening }} />
      <Stack.Screen name="Dictionary" component={DictionaryScreen} options={{ title: t.nav.dictionary }} />
      <Stack.Screen name="Phrasebook" component={PhrasebookScreen} options={{ title: t.nav.phrasebook }} />
      <Stack.Screen name="SavedWords" component={SavedWordsScreen} options={{ title: t.nav.savedWords }} />
      <Stack.Screen name="Turkisms" component={TurkismsScreen} options={{ title: t.nav.turkisms }} />
      <Stack.Screen name="Idioms" component={IdiomsScreen} options={{ title: t.nav.idioms }} />
      <Stack.Screen name="CultureHub" component={CultureHubScreen} options={{ title: t.nav.cultureHub }} />
      <Stack.Screen name="Drill" component={DrillScreen} options={{ headerShown: false }} />
      <Stack.Screen name="WordDetail" component={WordDetailScreen} options={{ title: t.nav.word }} />
    </Stack.Navigator>
  );
}
