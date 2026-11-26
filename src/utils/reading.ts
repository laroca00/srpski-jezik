import type { VocabularyItem } from '@/types/vocabulary';
import type { ComprehensionQuestion, Story } from '@/types/reading';
import type { AppLanguage } from '@/types/profile';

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

/**
 * Anlama sorusu cevabı "ele veriyor" mu (D2a, 26 Kasım): doğru şık hikâyenin
 * arayüz dilindeki çevirisinde birebir geçiyor ve hiçbir çeldirici geçmiyorsa,
 * öğrenci okuma aşamasında gördüğü çeviriyle şıkkı eşleştirip metni anlamadan
 * cevaplar. Kural: ya cevap eşanlamlı / çıkarımla yazılır ya da en az bir
 * çeldirici de metinde geçer (ama yanlıştır). Büyük/küçük harf ve sondaki
 * noktalama yok sayılır.
 */
export function isComprehensionGiveaway(story: Story, question: ComprehensionQuestion, language: AppLanguage): boolean {
  const fold = (text: string) => text.toLocaleLowerCase(language).replace(/[.!?]+$/, '');
  const translation = fold(story.sentences.map((sentence) => (language === 'en' ? sentence.english : sentence.turkish)).join(' '));
  const [answer, ...distractors] = (language === 'en' ? question.optionsEn : question.optionsTr).map(fold);
  return translation.includes(answer) && !distractors.some((option) => translation.includes(option));
}
