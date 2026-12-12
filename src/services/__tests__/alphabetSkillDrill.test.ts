import type { QuizQuestion } from '@/types/quiz';
import { generateSkillDrill } from '@services/topicExamService';

// Kiril sınavında 1 hata bulma sorusu var; hedefli alıştırma 4 sınavdan 4 tane toplar.
// İki sınav aynı soruyu seçerse (gerçekte ~binde 1) yedek sınav hedefi doldurmalı.
// Rastgeleliği beklemeden: ikinci sınavın hata bulma sorusu birincinin kopyası.
let mockCalls = 0;
let mockFirstSpot: QuizQuestion | undefined;

jest.mock('@services/quizService', () => {
  const actual = jest.requireActual<typeof import('@services/quizService')>('@services/quizService');
  return {
    ...actual,
    alphabetExam: (...args: Parameters<typeof actual.alphabetExam>) => {
      const exam = actual.alphabetExam(...args);
      mockCalls += 1;
      const spotIndex = exam.findIndex((question) => question.examSkill === 'error_spot');
      if (mockCalls === 1) mockFirstSpot = exam[spotIndex];
      if (mockCalls === 2 && mockFirstSpot) exam[spotIndex] = { ...mockFirstSpot, id: `${mockFirstSpot.id}_copy` };
      return exam;
    },
  };
});

beforeEach(() => {
  mockCalls = 0;
  mockFirstSpot = undefined;
});

describe('Kiril hata bulma alıştırması', () => {
  it('tekrarlanan soru atlanır, alıştırma yine 4 soru', () => {
    const questions = generateSkillDrill('Alphabet', 'error_spot', 'tr').flatMap((group) => group.questions);
    expect(mockCalls).toBe(5);
    expect(questions).toHaveLength(4);
    expect(new Set(questions.map((question) => question.correctAnswer)).size).toBe(4);
  });

  it('tekrar yoksa 4 sınav yeter, 10 soruluk beceri 10 soruda durur', () => {
    mockCalls = 2; // kopyalama devre dışı
    expect(generateSkillDrill('Alphabet', 'error_spot', 'en')).toHaveLength(4);
    expect(mockCalls).toBe(6);
    mockCalls = 2;
    // Harf soruları sınavlar arasında tekrarlanabilir: sınav sayısı rastgele, soru sayısı değil.
    expect(generateSkillDrill('Alphabet', 'recognition', 'en')).toHaveLength(10);
  });
});
