import vocabularyDataFile from './vocabularyData.json';
import type { VocabularyDataFile } from '@/types/vocabulary';

/**
 * Bundled A1 içeriğinin tipli tek giriş noktası. `databaseService` kelime ve
 * kategori sorgularını doğrudan buradan servis eder (veritabanına kopyalanmaz)
 * — ham JSON'a dosya sistemi genelinde doğrudan erişmek yerine her yer buradan
 * import eder.
 */
const initialData = vocabularyDataFile as VocabularyDataFile;

export const INITIAL_CATEGORIES = initialData.categories;
export const INITIAL_VOCABULARY = initialData.vocabulary;
