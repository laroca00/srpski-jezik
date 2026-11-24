import { EXAM_GRAMMAR_QUESTIONS, EXAM_ROUTES, EXAM_VOCABULARY_QUESTIONS, examPassed, generateExam } from '@services/examService';

const GRAMMAR_TYPES = new Set(['conjugation', 'past_tense', 'future', 'gender', 'adjective', 'accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative', 'pronoun', 'count', 'negation', 'plural', 'true_false']);

describe('A1 deneme sınavı', () => {
  it('30 tek soruluk grup, şıklı, doğru cevap şıklarda, eşleştirme/konuşma yok', () => {
    for (let run = 0; run < 10; run++) {
      const groups = generateExam('tr', true);
      expect(groups).toHaveLength(EXAM_GRAMMAR_QUESTIONS + EXAM_VOCABULARY_QUESTIONS);
      for (const group of groups) {
        expect(group.questions).toHaveLength(1);
        const q = group.questions[0];
        expect(['word_match', 'speak', 'typing', 'dictation']).not.toContain(q.type);
        expect(q.options).toContain(q.correctAnswer);
      }
    }
  });

  it('ses kapalıyken dinleme sorusu yok', () => {
    for (let run = 0; run < 10; run++) {
      expect(generateExam('tr', false).some((g) => g.type === 'pronunciation')).toBe(false);
    }
  });

  it('dilbilgisi her konudan en az bir soru getirir (16 konu, 18 soru)', () => {
    expect(EXAM_ROUTES.length).toBeLessThanOrEqual(EXAM_GRAMMAR_QUESTIONS);
    const grammarCount = generateExam('en', true).filter((g) => GRAMMAR_TYPES.has(g.type)).length;
    expect(grammarCount).toBeGreaterThanOrEqual(EXAM_ROUTES.length);
  });

  it('hâl sorularında hâlin adı söylenmez', () => {
    const CASES = ['accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative'];
    for (let run = 0; run < 10; run++) {
      const cases = generateExam('tr', true).flatMap((g) => g.questions).filter((q) => CASES.includes(q.type));
      expect(cases.every((q) => q.hideCase)).toBe(true);
    }
  });

  it('geçme eşiği %70', () => {
    expect(examPassed(70)).toBe(true);
    expect(examPassed(69)).toBe(false);
  });
});
