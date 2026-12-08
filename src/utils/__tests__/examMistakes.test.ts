import type { QuizAnswerRecord, QuizQuestion } from '@/types/quiz';
import { generateTopicExam } from '@services/topicExamService';
import { collectSessionMistakes, mistakeKey, parseStoredQuestion, questionTopic, MISTAKE_TOPIC_ORDER, type MistakeTopic } from '@utils/mistakeBook';
import { TOPIC_EXAM_ROUTES, type TopicExamRoute } from '@utils/topicExam';

/**
 * Ö7: sınav yanlışları hata defterine sınavın konusuyla yazılır. Önceden önerme
 * (true_false) "kelimeler"e düşüyordu, hata bulma ve dönüştürme hiç yazılmıyordu.
 */

// Elle yazılmış tablo: hangi sınavın yanlışı defterin hangi başlığında durmalı.
const EXPECTED: Record<TopicExamRoute, MistakeTopic> = {
  Accusative: 'accusative',
  Locative: 'locative',
  Genitive: 'genitive',
  Instrumental: 'instrumental',
  Dative: 'dative',
  Vocative: 'vocative',
  CaseAgreement: 'case_agreement',
  Conjugation: 'present',
  PastTense: 'past_tense',
  Future: 'future',
  Negation: 'negation',
  Plural: 'plural',
  PluralCases: 'plural',
  Adjective: 'adjective',
  AdjectivePlural: 'adjective',
  Gender: 'gender',
  Pronouns: 'pronoun',
  Numbers: 'count',
  Alphabet: 'alphabet',
  Comparison: 'comparison',
};

const wrongRecord = (question: QuizQuestion): QuizAnswerRecord => ({
  questionId: question.id,
  wordId: question.word.id,
  type: question.type,
  serbian: question.word.serbian,
  correctAnswer: question.correctAnswer,
  selectedAnswer: 'x',
  outcome: 'incorrect',
  xpAwarded: 0,
  timeTakenMs: 1000,
  examSkill: question.examSkill,
});

describe('sınav yanlışları hata defterinde (Ö7)', () => {
  it.each(TOPIC_EXAM_ROUTES.map((route) => [route]))('%s sınavının her sorusu kendi konusuna yazılır', (route) => {
    for (const language of ['tr', 'en'] as const) {
      const questions = generateTopicExam(route, language).flatMap((group) => group.questions);
      expect(questions.length).toBeGreaterThan(0);
      const { wrong } = collectSessionMistakes(questions.map(wrongRecord), new Map(questions.map((question) => [question.id, question])));
      // Sınavda eşleştirme ve konuşma yok: her yanlış deftere girer, hepsi aynı başlıkta.
      expect(new Set(wrong.map((item) => item.key)).size).toBe(new Set(questions.map(mistakeKey)).size);
      expect(wrong.length).toBe(new Set(questions.map(mistakeKey)).size);
      for (const item of wrong) expect(item.topic).toBe(EXPECTED[route]);
    }
  });

  it('hata bulma, dönüştürme ve önerme de sınav konusuna düşer', () => {
    const negation = generateTopicExam('Negation', 'tr').flatMap((group) => group.questions);
    const types = new Set(negation.map((question) => question.type));
    expect(types.has('error_spot')).toBe(true);
    expect(types.has('transform')).toBe(true);
    expect(types.has('true_false')).toBe(true);
    for (const question of negation) expect(questionTopic(question)).toBe('negation');
  });

  it('konu kayıttan geri okununca korunur; bozuk konu adı tipe döner', () => {
    const [question] = generateTopicExam('CaseAgreement', 'tr').flatMap((group) => group.questions);
    const stored = parseStoredQuestion(JSON.stringify(question));
    expect(stored && questionTopic(stored)).toBe('case_agreement');
    const broken = parseStoredQuestion(JSON.stringify({ ...question, type: 'true_false', examRoute: 'Nope' }));
    expect(broken && questionTopic(broken)).toBe('vocabulary');
  });

  it('sınav dışı soruda konu tipten gelir; eşleştirme ve konuşma hiç girmez', () => {
    const base = generateTopicExam('Accusative', 'tr')[0].questions[0];
    expect(questionTopic({ type: 'true_false' })).toBe('vocabulary');
    expect(questionTopic({ type: 'error_spot' })).toBeNull();
    expect(questionTopic({ ...base, type: 'word_match' })).toBeNull();
    expect(questionTopic({ ...base, type: 'speak' })).toBeNull();
  });

  it('yeni başlık defterin sırasında bir kez', () => {
    expect(MISTAKE_TOPIC_ORDER.filter((topic) => topic === 'case_agreement')).toHaveLength(1);
    for (const topic of Object.values(EXPECTED)) expect(MISTAKE_TOPIC_ORDER).toContain(topic);
  });
});
