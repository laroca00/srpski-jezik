import type { QuizQuestion } from '@/types/quiz';
import { gradeConjugatedForm, gradeTypedAnswer } from './answerMatch';
import { toCyrillic } from './transliterate';
import { exampleTranslationOf } from './localize';
import type { Messages } from '@/i18n';

/**
 * "Kontrol Et" sonrası alttan açılan panelin içeriği — her soru tipi için tek
 * yerde. Eskiden her soru bileşeni kendi geri bildirimini kendi biçiminde
 * gösteriyordu (kimi otomatik geçiyor, kimi buton bekliyordu).
 */
export interface ExerciseFeedback {
  correct: boolean;
  title: string;
  /** Doğru yazım/cevap; kullanıcı zaten birebir doğru yazdıysa gösterilmez. */
  solution?: string;
  /** Kural açıklaması ya da "işaretlere dikkat" gibi not. */
  note?: string;
  /** Yalnızca yanlışta: öğrencinin verdiği cevap, doğrusuyla yan yana görülsün diye. */
  given?: string;
}

/** Boş cevap (atlama) gösterilmez: karşılaştıracak bir şey yok. */
function givenAnswer(answer: string): string | undefined {
  const trimmed = answer.trim();
  return trimmed || undefined;
}

/** Soru kimliğinden türetilir: aynı soruda aynı övgü, sorular arasında çeşitlilik. */
function praiseFor(t: Messages, questionId: string): string {
  let hash = 0;
  for (let i = 0; i < questionId.length; i++) hash = (hash * 31 + questionId.charCodeAt(i)) >>> 0;
  return t.feedback.praise[hash % t.feedback.praise.length];
}

export function describeFeedback(t: Messages, question: QuizQuestion, answer: string): ExerciseFeedback {
  if (question.type === 'typing' || question.type === 'dictation' || question.type === 'conjugation_typing' || question.typed) {
    const grade =
      question.type === 'conjugation_typing' || question.typed
        ? gradeConjugatedForm(answer, question.correctAnswer)
        : gradeTypedAnswer(answer, question.correctAnswer);
    if (grade === 'exact') return { correct: true, title: praiseFor(t, question.id) };
    if (grade === 'diacritics') {
      return { correct: true, title: t.feedback.correct, solution: question.correctAnswer, note: t.feedback.diacriticsNote };
    }
    if (grade === 'typo') {
      return { correct: true, title: t.feedback.almost, solution: question.correctAnswer, note: t.feedback.typoNote };
    }
    return { correct: false, title: t.feedback.wrong, solution: question.correctAnswer, given: givenAnswer(answer), note: question.typed || question.type === 'conjugation_typing' ? question.explanation : undefined };
  }

  const correct = answer === question.correctAnswer;
  const note = question.explanation;

  if (correct) return { correct, title: praiseFor(t, question.id), note };

  if (question.type === 'script_match') {
    const solution = `${toCyrillic(question.correctAnswer)} = ${question.correctAnswer}`;
    return { correct, title: t.feedback.wrong, solution, note, given: givenAnswer(answer) };
  }
  if (question.type === 'reverse_bank' || question.type === 'translate_bank' || question.type === 'listen_order') {
    // Kelime bankasında çevirinin tamamı gösterilir; kullanıcı neyi kaçırdığını
    // ancak iki cümleyi yan yana görünce anlar.
    const meaning = question.type === 'reverse_bank' ? undefined : exampleTranslationOf(question.word, t.language);
    return {
      correct,
      title: t.feedback.wrong,
      solution: question.correctAnswer,
      note: meaning ? t.feedback.meaning(meaning) : note,
      given: givenAnswer(answer),
    };
  }
  return { correct, title: t.feedback.wrong, solution: question.correctAnswer, note, given: givenAnswer(answer) };
}

/**
 * Cevabı Sırpça olan tipler — geri bildirimde çözüm <SerbianText> ile
 * (kullanıcının alfabesinde) gösterilir. Türkçe/İngilizce cevabı Kiril'e çevirmek onu
 * bozar; script_match'in çözümü zaten iki yazımı birlikte içerir.
 */
const SERBIAN_ANSWER_TYPES = new Set([
  'typing',
  'dictation',
  'fill_blank',
  'conjugation',
  'conjugation_typing',
  'past_tense',
  'accusative',
  'locative',
  'genitive',
  'instrumental',
  'dative',
  'vocative',
  'future',
  'pronoun',
  'count',
  'negation',
  'plural',
  'comparison',
  'adjective',
  'sentence_order',
  'translate_bank',
  'listen_order',
  'speak',
  'translate_choice',
  'dialogue_reply',
  'transform',
]);

export function isSerbianAnswer(type: QuizQuestion['type'], contextSentence?: string): boolean {
  // Cinsiyet sorusunun cevabı etikettir (eril); cümleli biçiminde (Ö4 sınavı) zamirdir (On).
  return SERBIAN_ANSWER_TYPES.has(type) || (type === 'gender' && contextSentence !== undefined);
}
