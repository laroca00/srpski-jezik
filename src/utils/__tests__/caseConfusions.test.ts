import { classifyCaseMistake, rankCaseConfusions } from '@utils/caseConfusions';
import type { MistakeEntry } from '@utils/mistakeBook';
import type { QuizQuestion, QuizQuestionType } from '@/types/quiz';
import { INITIAL_VOCABULARY } from '@data/initialData';

const byWord = (serbian: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.serbian === serbian);
  if (!word) throw new Error(`Kelime yok: ${serbian}`);
  return word;
};

const question = (type: QuizQuestionType, serbian: string, correctAnswer: string): QuizQuestion => ({
  id: 'q',
  type,
  word: byWord(serbian),
  options: [],
  correctAnswer,
});

describe('classifyCaseMistake', () => {
  // Biçimler dil bilgisinden elle yazıldı, çekim kurallarından türetilmedi.
  const table: [QuizQuestionType, string, string, string, string][] = [
    ['locative', 'Kuća', 'kući', 'kuća', 'locative > nominative'],
    ['locative', 'Kuća', 'kući', 'kuću', 'locative > accusative'],
    ['accusative', 'Kuća', 'kuću', 'kući', 'accusative > locative+dative'],
    ['accusative', 'Knjiga', 'knjigu', 'knjige', 'accusative > genitive'],
    ['genitive', 'Knjiga', 'knjige', 'knjigom', 'genitive > instrumental'],
    ['instrumental', 'Brat', 'bratom', 'brata', 'instrumental > accusative+genitive'],
    ['dative', 'Sestra', 'sestri', 'sestru', 'dative > accusative'],
    ['locative', 'Otac', 'ocu', 'oca', 'locative > accusative+genitive'],
    ['accusative', 'Otac', 'oca', 'otaca', 'accusative > ending'],
    ['accusative', 'Kuća', 'kuću', 'kuće', 'accusative > genitive'],
  ];
  it.each(table)('%s %s: %s yerine %s', (type, serbian, correct, selected, expected) => {
    const result = classifyCaseMistake(question(type, serbian, correct), selected);
    expect(result && `${result.asked} > ${result.chosen.join('+')}`).toBe(expected);
  });

  it('Kiril ve büyük harf cevabı Latin kaynağa çevirir', () => {
    expect(classifyCaseMistake(question('locative', 'Kuća', 'kući'), 'Кућа')?.chosen).toEqual(['nominative']);
  });

  it('doğru cevap, boş cevap ve hâl dışı soru karışıklık değildir', () => {
    expect(classifyCaseMistake(question('locative', 'Kuća', 'kući'), 'kući')).toBeNull();
    expect(classifyCaseMistake(question('locative', 'Kuća', 'kući'), undefined)).toBeNull();
    expect(classifyCaseMistake(question('multiple_choice', 'Kuća', 'Ev'), 'Su')).toBeNull();
  });
});

describe('rankCaseConfusions', () => {
  const entry = (q: QuizQuestion, selected: string, wrongCount: number, lastAt: number): MistakeEntry => ({
    key: `${q.word.id}|${selected}`,
    topic: 'locative',
    question: q,
    selectedAnswer: selected,
    wrongCount,
    firstAt: lastAt,
    lastAt,
  });

  it('yönlü gruplar, yanlış sayısıyla sıralar, en yeni örneği tutar', () => {
    const ranked = rankCaseConfusions(
      [
        entry(question('locative', 'Kuća', 'kući'), 'kuća', 1, 10),
        entry(question('locative', 'Knjiga', 'knjizi'), 'knjiga', 2, 20),
        entry(question('accusative', 'Knjiga', 'knjigu'), 'knjige', 1, 30),
        entry(question('multiple_choice', 'Kuća', 'Ev'), 'Su', 5, 40),
      ],
      5,
    );
    expect(ranked.map((group) => `${group.asked}>${group.chosen.join('+')}:${group.count}`)).toEqual([
      'locative>nominative:3',
      'accusative>genitive:1',
    ]);
    expect(ranked[0].example).toEqual({ wordId: 'objects_003', selected: 'knjiga', correct: 'knjizi' });
    expect(ranked[0].lastAt).toBe(20);
  });

  it('eşit sayıda en yeni önce ve sınır uygulanır', () => {
    const ranked = rankCaseConfusions(
      [entry(question('locative', 'Kuća', 'kući'), 'kuća', 1, 10), entry(question('accusative', 'Knjiga', 'knjigu'), 'knjige', 1, 30)],
      1,
    );
    expect(ranked.map((group) => group.asked)).toEqual(['accusative']);
  });
});
