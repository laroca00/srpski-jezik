import type { VocabularyItem } from '@/types/vocabulary';

interface TranslatedLine {
  serbian: string;
  turkish: string;
  english: string;
}

/**
 * Diyalog repliğinin ya da hikâye cümlesinin taşıdığı kelime kaydı. Soru
 * motoru her soruda bir kelime bekler (kayıt, inceleme ekranı) ve kutucuklu
 * çeviri soruları cümleyi `exampleSerbianFull`'dan okur — replik bu alanlara
 * yerleşince kelime bankası, ters banka ve dinle-diz olduğu gibi çalışır.
 *
 * Kimlik `dialogue_` / `story_` önekiyle başlar ve kelime listesinde yoktur:
 * oturum sonunda istatistik ve tekrar kaydına YALNIZCA listedeki kelimeler
 * yazılır (bkz. useExerciseSession), harf sorularındaki `letterAsWord` gibi.
 */
export function readingLineAsWord(id: string, line: TranslatedLine): VocabularyItem {
  return {
    id,
    serbian: line.serbian,
    turkish: line.turkish,
    english: line.english,
    pronunciation: '',
    exampleSerbianFull: line.serbian,
    exampleTurkishFull: line.turkish,
    exampleEnglishFull: line.english,
    category: 'greetings',
    level: 'A1',
    difficulty: 1,
    tags: ['reading'],
  };
}

export function dialogueLineId(dialogueId: string, index: number): string {
  return `dialogue_${dialogueId}_${index}`;
}

export function storySentenceId(storyId: string, index: number): string {
  return `story_${storyId}_${index}`;
}
