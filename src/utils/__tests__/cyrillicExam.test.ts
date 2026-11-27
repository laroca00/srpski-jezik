import { firstDifference, isScriptExamWord, readingDistractors, writingDistractors } from '@utils/cyrillicExam';
import { generateTopicExam } from '@services/topicExamService';
import { trickyLetterNote } from '@services/quizService';
import { topicExamLength } from '@utils/topicExam';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Kiril alfabesi sınavı (Ö5). Tablolar ve aşağıdaki küçük çevirici Sırpça
 * alfabe bilgisinden elle yazıldı; transliterate.ts'ten türetilmedi.
 */
const LETTERS: Record<string, string> = {
  a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', đ: 'ђ', e: 'е', ž: 'ж', z: 'з', i: 'и', j: 'ј', k: 'к', l: 'л', lj: 'љ', m: 'м',
  n: 'н', nj: 'њ', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', ć: 'ћ', u: 'у', f: 'ф', h: 'х', c: 'ц', č: 'ч', dž: 'џ', š: 'ш',
};
/** d+ž, n+j sınırda iki harf (nad-živeti, in-jekcija): elle. */
const BY_HAND: Record<string, string> = { nadživeti: 'надживети', injekcija: 'инјекција', konjugacija: 'конјугација' };

function handCyrillic(latin: string): string {
  const lower = latin.toLowerCase();
  if (BY_HAND[lower]) return latin[0] !== lower[0] ? BY_HAND[lower][0].toUpperCase() + BY_HAND[lower].slice(1) : BY_HAND[lower];
  let out = '';
  for (let i = 0; i < latin.length; i++) {
    const pair = lower.slice(i, i + 2);
    const isPair = pair === 'lj' || pair === 'nj' || pair === 'dž';
    const key = isPair ? pair : lower[i];
    const letter = LETTERS[key] ?? latin[i];
    out += latin[i] !== lower[i] ? letter.toUpperCase() : letter;
    if (isPair) i++;
  }
  return out;
}

const word = (serbian: string, difficulty: VocabularyItem['difficulty'] = 1): VocabularyItem => ({ ...INITIAL_VOCABULARY[0], serbian, difficulty });

describe('okuma şıkları: tipik yanlış okuma (elle tablo)', () => {
  it.each([
    ['Prema', ['Nrema', 'Ppema']],
    ['voda', ['boda']],
    ['njiva', ['ljiva', 'njiba', 'njnva']],
    ['džep', ['džen', 'đep']],
    ['mama', []],
    ['kuća', ['kuča']],
  ])('%s', (latin, expected) => {
    expect(readingDistractors(latin as string).sort()).toEqual([...(expected as string[])].sort());
  });
});

describe('yazma şıkları: bir harf benzeriyle (elle tablo)', () => {
  it.each([
    ['voda', ['бода', 'дода']],
    ['sat', ['зат', 'цат']],
    ['Prema', ['Нрема', 'Пфема', 'Ппема', 'Ррема']],
    // к: benzeri yok; у → ч, ј; ћ → ч, ђ; а: benzeri yok.
    ['kuća', ['кчћа', 'кјћа', 'куча', 'куђа']],
  ])('%s', (latin, expected) => {
    expect(writingDistractors(latin as string).sort()).toEqual([...(expected as string[])].sort());
  });

  it('ilk farklı harf', () => {
    expect(firstDifference('кућа', 'куча')).toEqual(['ћ', 'ч']);
    expect(firstDifference('вода', 'вода')).toBeNull();
  });
});

describe('sınav kelimesi', () => {
  it('tek kelime, 4-8 harf, kolay', () => {
    expect(isScriptExamWord(word('Voda'))).toBe(true);
    expect(isScriptExamWord(word('Pas'))).toBe(false);
    expect(isScriptExamWord(word('Dobar dan'))).toBe(false);
    expect(isScriptExamWord(word('Voda', 3))).toBe(false);
    expect(isScriptExamWord(word('Ljubičast'))).toBe(true); // 8 Kiril harfi: љ у б и ч а с т
  });

  it('açıklama tuzak ve yeni harfleri söyler, bildik harfleri değil', () => {
    expect(trickyLetterNote('вода')).toBe('в = v, д = d');
    expect(trickyLetterNote('мама')).toBe('');
    expect(trickyLetterNote('сестра')).toBe('с = s, р = r'); // с iki kez, bir kez söylenir
    expect(trickyLetterNote('Њива')).toBe('њ = nj, и = i, в = v');
  });
});

describe('Kiril sınavı, 200 üretim × iki dil', () => {
  const exams = [...Array.from({ length: 100 }, () => generateTopicExam('Alphabet', 'tr')), ...Array.from({ length: 100 }, () => generateTopicExam('Alphabet', 'en'))].map((groups) =>
    groups.flatMap((group) => group.questions),
  );

  it('15 soru: 5 harf, 5 okuma, 4 yazma, 1 hata bulma; her üretimde', () => {
    expect(topicExamLength('Alphabet')).toBe(15);
    for (const exam of exams) {
      expect(exam.map((question) => question.type)).toEqual([
        'letter_to_latin', 'letter_to_latin', 'letter_to_latin', 'letter_to_cyrillic', 'letter_to_cyrillic',
        'script_match', 'script_match', 'script_match', 'script_match', 'script_match',
        'script_write', 'script_write', 'script_write', 'script_write',
        'error_spot',
      ]);
    }
  });

  it('Kiril yazımlar elle yazılmış çeviriciyle aynı', () => {
    const wrong: string[] = [];
    for (const question of exams.flat()) {
      if (question.type === 'script_match' && question.contextSentence !== handCyrillic(question.word.serbian)) wrong.push(`${question.word.serbian} ${question.contextSentence}`);
      if (question.type === 'script_write' && question.correctAnswer !== handCyrillic(question.word.serbian)) wrong.push(`${question.word.serbian} ${question.correctAnswer}`);
      if (question.type === 'error_spot') {
        for (const option of question.options) {
          const [latin, cyrillic] = option.split(' = ');
          const right = cyrillic === handCyrillic(latin);
          if (right === (option === question.correctAnswer)) wrong.push(option);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it('tek doğru: okuma şıklarından yalnız biri doğru okuma, yazma şıklarından yalnız biri doğru yazım', () => {
    for (const question of exams.flat()) {
      if (question.type !== 'script_match' && question.type !== 'script_write') continue;
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.options.length).toBeGreaterThanOrEqual(3);
      const right = question.options.filter((option) =>
        question.type === 'script_match' ? handCyrillic(option) === question.contextSentence : option === handCyrillic(question.word.serbian),
      );
      expect(right).toEqual([question.correctAnswer]);
    }
  });

  it('harf ve kelime sınavda bir kez (hata bulma çiftleri dahil); tanıma yalnız tuzak ve yeni harflerden', () => {
    for (const exam of exams) {
      const ids = exam.map((question) => question.word.id);
      const spot = exam.find((question) => question.type === 'error_spot');
      const spotWords = (spot?.options ?? []).map((option) => option.split(' = ')[0]);
      const otherWords = exam.filter((question) => question.type === 'script_match' || question.type === 'script_write').map((question) => question.word.serbian);
      expect(ids.length - new Set(ids).size).toBe(0);
      expect(spotWords.filter((latin) => otherWords.includes(latin))).toEqual([]);
      const letters = exam.filter((question) => question.type.startsWith('letter_')).map((question) => question.word.serbian);
      expect(letters.filter((latin) => ['A', 'E', 'J', 'K', 'M', 'O', 'T'].includes(latin))).toEqual([]);
    }
  });

  it('her sorunun açıklaması; hata bulma yazım çifti olarak işaretli', () => {
    for (const question of exams.flat()) {
      expect(question.explanation).toBeTruthy();
      if (question.type === 'error_spot') expect(question.scriptSpot).toBe(true);
    }
  });
});
