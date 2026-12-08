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
  | 'routine'
  | 'work'
  | 'education'
  | 'media'
  | 'relationships'
  | 'sport'
  | 'environment'
  | 'celebrations'
  | 'aspect'
  | 'motion'
  | 'abstract'
  | 'degree'
  | 'cooking'
  | 'shopping2'
  | 'internet'
  | 'culture'
  | 'health2'
  | 'travel2'
  | 'body2'
  | 'feelings2'
  | 'chores'
  | 'jobsearch'
  | 'officialdom'
  | 'city2'
  | 'nature2'
  | 'hobbies'
  | 'family2'
  | 'home2'
  | 'food3'
  | 'comparison';

/**
 * CEFR seviyesi. A2 bloğu (27 Kasım) 48. üniteden başlar; 34-47. üniteler
 * (çoğul, içerik genişlemesi, A1 boşlukları) A1 bölümünde kalır.
 */
export type VocabularyLevel = 'A1' | 'A2';

/** Seviyeler, öğretim sırasıyla. */
export const VOCABULARY_LEVELS: readonly VocabularyLevel[] = ['A1', 'A2'];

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
