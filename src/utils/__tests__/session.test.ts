import {
  advanceSession,
  answerCurrent,
  createSession,
  currentItem,
  dropRemaining,
  firstTryAccuracy,
  sessionProgress,
  type SessionState,
} from '@utils/session';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { QuizQuestionGroup, QuizQuestionType } from '@/types/quiz';

function group(id: string, type: QuizQuestionType = 'multiple_choice'): QuizQuestionGroup {
  return {
    type,
    questions: [{ id, type, word: INITIAL_VOCABULARY[0], options: ['a', 'b', 'c'], correctAnswer: 'a' }],
  };
}

/** Kısa yardımcı: cevapla ve ilerle. */
function step(state: SessionState, correct: boolean): SessionState {
  return advanceSession(answerCurrent(state, correct));
}

describe('oturum motoru', () => {
  it('hepsi doğruysa sırayla biter ve ilerleme dolar', () => {
    let state = createSession([group('q1'), group('q2'), group('q3')], 5);
    state = step(state, true);
    expect(sessionProgress(state)).toBeCloseTo(1 / 3);
    state = step(step(state, true), true);
    expect(state.status).toBe('won');
    expect(sessionProgress(state)).toBe(1);
    expect(firstTryAccuracy(state)).toBe(100);
    expect(state.hearts).toBe(5);
  });

  it('yanlış soru sona tekrar eklenir; oturum ancak o da doğru bilinince biter', () => {
    let state = createSession([group('q1'), group('q2')], 5);
    state = step(state, false); // q1 yanlış
    expect(state.items).toHaveLength(3);
    expect(state.items[2]).toMatchObject({ key: 'item_0', isRetry: true });
    expect(sessionProgress(state)).toBe(0); // yanlış ilerletmez

    state = step(state, true); // q2
    expect(state.status).toBe('playing');
    expect(currentItem(state)?.isRetry).toBe(true);

    state = step(state, true); // q1 tekrarı
    expect(state.status).toBe('won');
    expect(sessionProgress(state)).toBe(1);
  });

  it('doğruluk yalnızca ilk denemeden hesaplanır', () => {
    let state = createSession([group('q1'), group('q2')], null);
    state = step(state, false);
    state = step(state, true);
    state = step(state, true); // tekrar doğru — ilk deneme sayılmaz
    expect(firstTryAccuracy(state)).toBe(50);
  });

  it('tekrar kopyası yeni kimlik alır', () => {
    let state = createSession([group('q1')], null);
    state = answerCurrent(state, false);
    expect(state.items[1].group.questions[0].id).not.toBe('q1');
    expect(state.items[1].group.questions[0].correctAnswer).toBe('a');
  });

  it('her yanlış bir can götürür; can biterse oturum kaybedilir', () => {
    let state = createSession([group('q1'), group('q2'), group('q3')], 2);
    state = step(state, false);
    expect(state.hearts).toBe(1);
    state = answerCurrent(state, false);
    expect(state.hearts).toBe(0);
    expect(state.status).toBe('out_of_hearts');
    expect(currentItem(state)).toBeNull();
    // Kaybedilmiş oturum ilerlemez.
    expect(advanceSession(state).status).toBe('out_of_hearts');
  });

  it('pratik oturumunda (can yok) yanlışlar oturumu bitirmez', () => {
    let state = createSession([group('q1')], null);
    for (let i = 0; i < 10; i++) state = step(state, false);
    expect(state.status).toBe('playing');
    expect(state.hearts).toBeNull();
    expect(state.mistakes).toBe(10);
  });

  it('kombo doğru seride artar, yanlışta sıfırlanır, en yükseği saklanır', () => {
    let state = createSession([group('q1'), group('q2'), group('q3'), group('q4')], null);
    state = step(step(step(state, true), true), false);
    expect(state.combo).toBe(0);
    expect(state.maxCombo).toBe(2);
  });

  describe('ses sorularını düşürme ("Şu an dinleyemiyorum")', () => {
    it('kalan ses sorularını çıkarır ve hedefi küçültür', () => {
      let state = createSession([group('q1'), group('q2', 'pronunciation'), group('q3'), group('q4', 'dictation')], 5);
      state = step(state, true); // q1
      state = dropRemaining(state, (g) => g.type === 'pronunciation' || g.type === 'dictation');
      expect(state.goal).toBe(2);
      expect(currentItem(state)?.group.questions[0].id).toBe('q3');
      state = step(state, true);
      expect(state.status).toBe('won');
      expect(sessionProgress(state)).toBe(1);
    });

    it('yanlışı bekleyen bir soruyu düşürünce ilerleme yine dolabilir', () => {
      let state = createSession([group('q1', 'pronunciation'), group('q2')], null);
      state = step(state, false); // q1 yanlış, tekrarı sona eklendi
      state = step(state, true); // q2
      state = dropRemaining(state, (g) => g.type === 'pronunciation');
      expect(state.status).toBe('won');
      expect(sessionProgress(state)).toBe(1);
    });
  });
});
