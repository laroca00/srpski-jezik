/**
 * `navigation/types.ts` route param listeleri React Navigation'a özgü
 * generic'lere (CompositeScreenProps vb.) ihtiyaç duyduğu için orada kalır —
 * bu dosya sadece `types/index.ts` barrel'ının onları tek yerden
 * re-export edebilmesi için ince bir köprüdür.
 */
export type {
  HomeStackParamList,
  LessonsStackParamList,
  QuizStackParamList,
  MainTabParamList,
  HomeStackScreenProps,
  LessonsStackScreenProps,
  QuizStackScreenProps,
  SettingsStackParamList,
  SettingsStackScreenProps,
  MainTabScreenProps,
  AppScreenParams,
} from '@navigation/types';
