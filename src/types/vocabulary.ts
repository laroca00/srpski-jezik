export type VocabularyCategoryId =
  | 'greetings'
  | 'verbs'
  | 'numbers'
  | 'food'
  | 'objects'
  | 'restaurant'
  | 'health'
  | 'shopping'
  | 'travel'
  | 'family'
  | 'basics'
  | 'adjectives'
  | 'body'
  | 'calendar'
  | 'places'
  | 'produce'
  | 'weather'
  | 'jobs'
  | 'home'
  | 'animals'
  | 'nature'
  | 'countries'
  | 'freetime'
  | 'city'
  | 'counting'
  | 'timewords'
  | 'connectors'
  | 'actions'
  | 'qualities'
  | 'schoolwork'
  | 'wellbeing'
  | 'kitchen'
  | 'clothing'
  | 'technology'
  | 'journeys'
  | 'furniture'
  | 'household'
  | 'life'
  | 'whereandhow'
  | 'moreverbs'
  | 'descriptions'
  | 'errands'
  | 'feelings'
  | 'directions'
  | 'routine';

export type VocabularyLevel = 'A1';

export type VocabularyDifficulty = 1 | 2 | 3;

export interface VocabularyItem {
  id: string;
  serbian: string;
  turkish: string;
  english: string;
  /** IPA formatında, vurgu işaretli (ör: "ˈzdravo"). Ton (pitch accent) işaretlenmez — A1 seviyesi için basitleştirilmiştir. */
  pronunciation: string;
  exampleSerbianFull: string;
  exampleTurkishFull: string;
  exampleEnglishFull: string;
  category: VocabularyCategoryId;
  level: VocabularyLevel;
  audio_url?: string;
  image_url?: string;
  difficulty: VocabularyDifficulty;
  tags: string[];
}

export interface VocabularyCategory {
  id: VocabularyCategoryId;
  name_sr: string;
  name_tr: string;
  name_en: string;
  /** @expo/vector-icons Ionicons ismi (ör: "hand-left-outline") */
  icon: string;
  /** hex renk kodu */
  color: string;
  wordCount: number;
  description_tr: string;
  description_en: string;
}

export interface VocabularyDataFile {
  categories: VocabularyCategory[];
  vocabulary: VocabularyItem[];
}
