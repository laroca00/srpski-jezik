import type { AlphabetLetter } from '@/types/alphabet';
import type { VocabularyItem } from '@/types/vocabulary';
import { shuffle } from './randomizers';

/**
 * Alfabe testi — harf soruları. Saf; soru nesnesi quizService'te kurulur.
 *
 * Tuzak harflerde asıl hata, harfi BENZEDİĞİ Latin harf gibi okumak (В → "B").
 * Bu yüzden Kiril → Latin sorusunda benzediği harf, Latin → Kiril sorusunda
 * ise o Latin harfe benzeyen Kiril harf mutlaka şıklarda bulunur. Rastgele
 * dikkat dağıtıcı bu hatayı hiç yoklamazdı.
 */

export type LetterDirection = 'to_latin' | 'to_cyrillic';

/** Kiril harf → görünüşte benzediği (ama başka ses veren) Latin harf. Yalnızca Sırpça Latin alfabesinde olanlar. */
const LOOKALIKE_LATIN: Record<string, string> = { В: 'B', Н: 'H', Р: 'P', С: 'C', И: 'N' };
/** Latin harf → ona benzeyen ama başka ses veren Kiril harf (yukarıdakinin tersi). */
const LOOKALIKE_CYRILLIC: Record<string, string> = Object.fromEntries(
  Object.entries(LOOKALIKE_LATIN).map(([cyrillic, latin]) => [latin, cyrillic]),
);

export interface LetterQuestionSpec {
  direction: LetterDirection;
  letter: AlphabetLetter;
  /** Gösterilen harf, büyük + küçük: "Ж ж", "Dž dž". */
  prompt: string;
  options: string[];
  correctAnswer: string;
}

export const LETTER_OPTION_COUNT = 4;

function showBothCases(letter: string): string {
  return `${letter} ${letter.toLowerCase()}`;
}

export function buildLetterQuestionSpec(letter: AlphabetLetter, direction: LetterDirection, all: AlphabetLetter[]): LetterQuestionSpec {
  const toLatin = direction === 'to_latin';
  const answerOf = (item: AlphabetLetter) => (toLatin ? item.latin : item.cyrillic);
  const correctAnswer = answerOf(letter);
  const trap = toLatin ? LOOKALIKE_LATIN[letter.cyrillic] : LOOKALIKE_CYRILLIC[letter.latin];

  const others = shuffle(all.filter((item) => item.latin !== letter.latin).map(answerOf)).filter((option) => option !== trap);
  const distractors = (trap && trap !== correctAnswer ? [trap, ...others] : others).slice(0, LETTER_OPTION_COUNT - 1);

  return {
    direction,
    letter,
    prompt: showBothCases(toLatin ? letter.cyrillic : letter.latin),
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
  };
}

/**
 * Harf sorusunun taşıdığı kelime kaydı. Soru motoru her soruda bir kelime
 * bekler (kayıt, inceleme ekranı); harf bir kelime değil. Kimlik `letter_`
 * önekiyle başlar ve kelime listesinde yoktur — oturum sonunda istatistik ve
 * tekrar kaydına YALNIZCA listede olan kelimeler yazılır (bkz. useExerciseSession),
 * yoksa harfler günlük hedefi ve zayıf kelimeleri kirletirdi.
 */
export function letterAsWord(letter: AlphabetLetter): VocabularyItem {
  return {
    id: `letter_${letter.latin}`,
    serbian: letter.latin,
    turkish: letter.exampleTr,
    english: letter.exampleEn,
    pronunciation: '',
    exampleSerbianFull: letter.exampleLatin,
    exampleTurkishFull: letter.exampleTr,
    exampleEnglishFull: letter.exampleEn,
    category: 'greetings',
    level: 'A1',
    difficulty: 1,
    tags: ['letter'],
  };
}
