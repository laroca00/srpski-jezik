import { describeFeedback } from '@utils/exerciseFeedback';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { QuizQuestion, QuizQuestionType } from '@/types/quiz';
import { getMessages } from '@/i18n';

const tr = getMessages('tr');
const en = getMessages('en');

const WORD = INITIAL_VOCABULARY[0];
function q(type: QuizQuestionType, correctAnswer: string, extra: Partial<QuizQuestion> = {}): QuizQuestion {
  return { id: `${type}_1`, type, word: WORD, options: [], correctAnswer, ...extra };
}

describe('geri bildirim paneli', () => {
  it('birebir doğru yazımda çözüm tekrar gösterilmez', () => {
    const feedback = describeFeedback(tr, q('typing', 'Ćao'), 'Ćao');
    expect(feedback.correct).toBe(true);
    expect(feedback.solution).toBeUndefined();
  });

  it('işaretsiz yazım doğru sayılır ama doğru yazım ve not gösterilir', () => {
    expect(describeFeedback(tr, q('dictation', 'Ćao'), 'cao')).toMatchObject({ correct: true, solution: 'Ćao' });
  });

  it('yanlış cevapta doğru cevap gösterilir', () => {
    expect(describeFeedback(tr, q('multiple_choice', 'Merhaba'), 'Selam')).toMatchObject({ correct: false, solution: 'Merhaba' });
  });

  it('yanlışta öğrencinin kendi cevabı da verilir, karşılaştırılsın diye', () => {
    expect(describeFeedback(tr, q('multiple_choice', 'Merhaba'), 'Selam')).toMatchObject({ title: 'Yanlış', given: 'Selam' });
    expect(describeFeedback(tr, q('typing', 'Hvala'), 'fala')).toMatchObject({ correct: false, given: 'fala', solution: 'Hvala' });
  });

  it('doğruda, boş cevapta ve atlamada öğrencinin cevabı gösterilmez', () => {
    expect(describeFeedback(tr, q('multiple_choice', 'Merhaba'), 'Merhaba').given).toBeUndefined();
    expect(describeFeedback(tr, q('typing', 'Hvala'), '   ').given).toBeUndefined();
  });

  it('başlıklarda ünlem yok', () => {
    for (const title of [...tr.feedback.praise, tr.feedback.correct, tr.feedback.almost, tr.feedback.wrong]) {
      expect(title).not.toContain('!');
    }
  });

  it('gramer açıklaması doğru cevapta da görünür', () => {
    const feedback = describeFeedback(tr, q('accusative', 'kafu', { explanation: 'kural' }), 'kafu');
    expect(feedback).toMatchObject({ correct: true, note: 'kural' });
  });

  it('çekim yazma sorusunda yanlışta kural açıklaması gösterilir', () => {
    const feedback = describeFeedback(tr, q('conjugation_typing', 'govorim', { explanation: 'kural' }), 'govorin');
    expect(feedback).toMatchObject({ correct: false, note: 'kural', solution: 'govorim' });
  });

  it('Kiril sorusunda iki yazım yan yana gösterilir', () => {
    expect(describeFeedback(tr, q('script_match', 'Zdravo'), 'Hvala').solution).toBe('Здраво = Zdravo');
  });

  it('çeviri bankasında yanlışta cümlenin anlamı da verilir', () => {
    const feedback = describeFeedback(tr, q('translate_bank', 'Zdravo kako si'), 'kako si');
    expect(feedback.note).toContain(WORD.exampleTurkishFull);
  });

  it('İngilizce arayüzde cümlenin İngilizce anlamı ve İngilizce başlık verilir', () => {
    const feedback = describeFeedback(en, q('translate_bank', 'Zdravo kako si'), 'kako si');
    expect(feedback.title).toBe('Not quite');
    expect(feedback.note).toContain(WORD.exampleEnglishFull);
  });
});
