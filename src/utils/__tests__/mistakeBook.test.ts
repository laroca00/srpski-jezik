import type { QuizAnswerRecord, QuizQuestion, QuizQuestionType } from '@/types/quiz';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { buildQuizOptions, generateQuizGroups } from '@services/quizService';
import {
  collectSessionMistakes,
  groupMistakes,
  keysOverLimit,
  mergeMistake,
  mistakeKey,
  mistakeTopic,
  parseStoredQuestion,
  pickMistakeQuiz,
  replayQuestion,
  MISTAKE_TOPIC_ORDER,
  type MistakeEntry,
  type MistakeTopic,
} from '@utils/mistakeBook';

const word = (id: string) => {
  const found = INITIAL_VOCABULARY.find((item) => item.id === id);
  if (!found) throw new Error(`kelime yok: ${id}`);
  return found;
};
const KUCA = INITIAL_VOCABULARY.find((item) => item.serbian === 'Kuća') ?? INITIAL_VOCABULARY[0];
const OTHER = INITIAL_VOCABULARY.find((item) => item.id !== KUCA.id) ?? INITIAL_VOCABULARY[1];

function question(id: string, type: QuizQuestionType, overrides: Partial<QuizQuestion> = {}): QuizQuestion {
  return {
    id,
    type,
    word: KUCA,
    options: ['kuću', 'kuća', 'kući', 'kućom'],
    correctAnswer: 'kuću',
    contextSentence: 'Vidim ___.',
    explanation: 'Dişil -a → -u.',
    ...overrides,
  };
}

function answer(questionId: string, outcome: QuizAnswerRecord['outcome'], selectedAnswer?: string, isRetry = false): QuizAnswerRecord {
  return {
    questionId,
    wordId: KUCA.id,
    type: 'accusative',
    serbian: KUCA.serbian,
    correctAnswer: 'kuću',
    selectedAnswer,
    outcome,
    xpAwarded: 0,
    timeTakenMs: 1000,
    isRetry,
  };
}

function entry(key: string, topic: MistakeTopic, wrongCount: number, lastAt: number, type: QuizQuestionType = 'accusative'): MistakeEntry {
  return { key, topic, question: question(key, type), selectedAnswer: 'kuća', wrongCount, firstAt: lastAt, lastAt };
}

describe('hata defteri — konu', () => {
  // Elle yazılmış tablo: her tip hangi gruba düşmeli.
  const expected: [QuizQuestionType, MistakeTopic | null][] = [
    ['word_match', null],
    ['speak', null],
    ['letter_to_latin', 'alphabet'],
    ['script_match', 'alphabet'],
    ['multiple_choice', 'vocabulary'],
    ['typing', 'vocabulary'],
    ['dictation', 'vocabulary'],
    ['sentence_order', 'sentences'],
    ['listen_order', 'sentences'],
    ['conjugation', 'present'],
    ['conjugation_typing', 'present'],
    ['accusative', 'accusative'],
    ['locative', 'locative'],
    ['genitive', 'genitive'],
    ['instrumental', 'instrumental'],
    ['dative', 'dative'],
    ['vocative', 'vocative'],
    ['past_tense', 'past_tense'],
    ['future', 'future'],
    ['pronoun', 'pronoun'],
    ['count', 'count'],
    ['negation', 'negation'],
    ['dialogue_reply', 'reading'],
    ['listening_comprehension', 'reading'],
  ];
  it.each(expected)('%s → %s', (type, topic) => {
    expect(mistakeTopic(type)).toBe(topic);
  });

  it('konu sırası her konuyu bir kez içerir', () => {
    expect(new Set(MISTAKE_TOPIC_ORDER).size).toBe(MISTAKE_TOPIC_ORDER.length);
    for (const [, topic] of expected) {
      if (topic) expect(MISTAKE_TOPIC_ORDER).toContain(topic);
    }
  });
});

describe('hata defteri — anahtar', () => {
  it('oturum kimliği farklı, içerik aynıysa anahtar aynı', () => {
    expect(mistakeKey(question('q_1', 'accusative'))).toBe(mistakeKey(question('q_9', 'accusative')));
  });

  it('kök, tip, kelime ya da doğru cevap farklıysa anahtar farklı', () => {
    const base = mistakeKey(question('q', 'accusative'));
    expect(mistakeKey(question('q', 'accusative', { contextSentence: 'Imam ___.' }))).not.toBe(base);
    expect(mistakeKey(question('q', 'locative'))).not.toBe(base);
    expect(mistakeKey(question('q', 'accusative', { word: OTHER }))).not.toBe(base);
    expect(mistakeKey(question('q', 'accusative', { correctAnswer: 'kući' }))).not.toBe(base);
  });

  it('kökü olmayan doğru/yanlış sorularında iddia anahtara girer', () => {
    const a = question('q', 'true_false', { contextSentence: undefined, claim: 'ev', correctAnswer: 'true' });
    const b = question('q', 'true_false', { contextSentence: undefined, claim: 'su', correctAnswer: 'true' });
    expect(mistakeKey(a)).not.toBe(mistakeKey(b));
  });
});

describe('hata defteri — oturumdan toplama', () => {
  const acc = question('q_1', 'accusative');
  const loc = question('q_2', 'locative', { contextSentence: 'Ja sam u ___.', correctAnswer: 'kući', options: ['kući', 'kuću'] });
  const match = question('q_3', 'word_match');
  const byId = new Map([acc, loc, match].map((q) => [q.id, q]));

  it('yanlış ve atlanan girer; eşleştirme girmez', () => {
    const result = collectSessionMistakes(
      [answer('q_1', 'incorrect', 'kuća'), answer('q_2', 'skipped'), answer('q_3', 'incorrect', 'x')],
      byId,
    );
    expect(result.wrong.map((item) => item.topic).sort()).toEqual(['accusative', 'locative']);
    expect(result.wrong.find((item) => item.topic === 'accusative')?.selectedAnswer).toBe('kuća');
    expect(result.resolved).toEqual([]);
  });

  it('yanlıştan sonra tekrar sorusunda doğru bilmek defterden çıkarmaz', () => {
    const result = collectSessionMistakes([answer('q_1', 'incorrect', 'kuća'), answer('q_1', 'correct', 'kuću', true)], byId);
    expect(result.wrong).toHaveLength(1);
    expect(result.wrong[0].count).toBe(1);
    expect(result.resolved).toEqual([]);
  });

  it('ilk denemede doğru bilinen soru çözülmüş sayılır', () => {
    const result = collectSessionMistakes([answer('q_1', 'correct', 'kuću')], byId);
    expect(result.wrong).toEqual([]);
    expect(result.resolved).toEqual([mistakeKey(acc)]);
  });

  it('aynı içerikli iki soru bir satır olur, yanlış sayısı toplanır, son cevap kalır', () => {
    const twin = question('q_9', 'accusative');
    const map = new Map([...byId, [twin.id, twin]]);
    const result = collectSessionMistakes([answer('q_1', 'incorrect', 'kuća'), answer('q_9', 'incorrect', 'kući')], map);
    expect(result.wrong).toHaveLength(1);
    expect(result.wrong[0].count).toBe(2);
    expect(result.wrong[0].selectedAnswer).toBe('kući');
  });

  it('aynı oturumda aynı soru hem yanlış hem ilk denemede doğruysa defterde kalır', () => {
    const twin = question('q_9', 'accusative');
    const map = new Map([...byId, [twin.id, twin]]);
    const result = collectSessionMistakes([answer('q_1', 'incorrect', 'kuća'), answer('q_9', 'correct', 'kuću')], map);
    expect(result.wrong).toHaveLength(1);
    expect(result.resolved).toEqual([]);
  });

  it('bilinmeyen soru kimliği atlanır', () => {
    expect(collectSessionMistakes([answer('yok', 'incorrect', 'a')], byId)).toEqual({ wrong: [], resolved: [] });
  });
});

describe('hata defteri — birleştirme, sınır, gruplama, quiz', () => {
  it('birleştirme sayıyı artırır, ilk tarihi korur', () => {
    const incoming = { key: 'k', topic: 'accusative' as const, question: question('q', 'accusative'), selectedAnswer: 'kući', count: 1 };
    const first = mergeMistake(undefined, incoming, 100);
    expect(first).toMatchObject({ wrongCount: 1, firstAt: 100, lastAt: 100, selectedAnswer: 'kući' });
    const second = mergeMistake(first, { ...incoming, selectedAnswer: undefined, count: 2 }, 300);
    expect(second).toMatchObject({ wrongCount: 3, firstAt: 100, lastAt: 300, selectedAnswer: 'kući' });
  });

  it('sınır aşılınca en eski görülenler silinir', () => {
    const entries = [entry('a', 'vocabulary', 1, 10), entry('b', 'vocabulary', 1, 30), entry('c', 'vocabulary', 1, 20)];
    expect(keysOverLimit(entries, 3)).toEqual([]);
    expect(keysOverLimit(entries, 2)).toEqual(['a']);
    expect(keysOverLimit(entries, 1)).toEqual(['c', 'a']);
  });

  it('gruplar müfredat sırasında, grup içinde en son yanlış önce, boş grup yok', () => {
    const groups = groupMistakes([
      entry('neg', 'negation', 1, 50, 'negation'),
      entry('acc_old', 'accusative', 1, 10),
      entry('voc', 'vocabulary', 1, 5, 'multiple_choice'),
      entry('acc_new', 'accusative', 1, 40),
    ]);
    expect(groups.map((group) => group.topic)).toEqual(['vocabulary', 'accusative', 'negation']);
    expect(groups[1].entries.map((item) => item.key)).toEqual(['acc_new', 'acc_old']);
  });

  it('quiz en çok yanlışı önce alır, eşitlikte en yeniyi; sınırı aşmaz', () => {
    const entries = [entry('a', 'vocabulary', 1, 100), entry('b', 'vocabulary', 3, 10), entry('c', 'vocabulary', 1, 200), entry('d', 'vocabulary', 2, 1)];
    expect(pickMistakeQuiz(entries, { audioEnabled: true, limit: 3 }).map((item) => item.key)).toEqual(['b', 'd', 'c']);
  });

  it('ses kapalıyken sesli sorular quize girmez', () => {
    const entries = [
      entry('dict', 'vocabulary', 5, 1, 'dictation'),
      entry('listen', 'reading', 5, 1, 'listening_comprehension'),
      entry('order', 'sentences', 5, 1, 'listen_order'),
      entry('pron', 'vocabulary', 5, 1, 'pronunciation'),
      entry('acc', 'accusative', 1, 1),
    ];
    expect(pickMistakeQuiz(entries, { audioEnabled: false }).map((item) => item.key)).toEqual(['acc']);
    expect(pickMistakeQuiz(entries, { audioEnabled: true })).toHaveLength(5);
  });

  it('yeniden sorulan soru güncel kelimeyi alır, kimliği yenilenir, ön kart düşer, şıklar karışır', () => {
    const stale = { ...KUCA, turkish: 'eski çeviri' };
    const stored = entry('k', 'accusative', 1, 1);
    stored.question = { ...stored.question, word: stale, tip: 'kural kartı' };
    const reversed = (options: string[]) => [...options].reverse();
    const group = replayQuestion(stored, 4, (id) => (id === KUCA.id ? KUCA : undefined), reversed);
    const [replayed] = group.questions;
    expect(group.type).toBe('accusative');
    expect(replayed.id).toBe('mistake_4');
    expect(replayed.word.turkish).toBe(KUCA.turkish);
    expect(replayed.tip).toBeUndefined();
    expect(replayed.options).toEqual(['kućom', 'kući', 'kuća', 'kuću']);
    expect(replayed.correctAnswer).toBe('kuću');
    expect(replayed.explanation).toBe('Dişil -a → -u.');
    // Kayıttaki soru değişmez.
    expect(stored.question.options).toEqual(['kuću', 'kuća', 'kući', 'kućom']);
  });

  it('doğru/yanlış sorusunun düğme sırası karışmaz', () => {
    const stored = entry('k', 'vocabulary', 1, 1, 'true_false');
    stored.question = { ...stored.question, options: ['Doğru', 'Yanlış'], correctAnswer: 'Yanlış' };
    const group = replayQuestion(stored, 0, () => undefined, (options) => [...options].reverse());
    expect(group.questions[0].options).toEqual(['Doğru', 'Yanlış']);
  });

  it('listede olmayan kelime (harf sorusu) kayıttaki gibi kalır', () => {
    const letter = { ...KUCA, id: 'letter_ж', serbian: 'Ж' };
    const stored = entry('k', 'alphabet', 1, 1, 'letter_to_latin');
    stored.question = { ...stored.question, word: letter };
    const group = replayQuestion(stored, 0, () => undefined, (options) => options);
    expect(group.questions[0].word).toEqual(letter);
  });
});

describe('hata defteri — kayıt biçimi', () => {
  it('soru JSON gidiş-dönüşünde aynı kalır', () => {
    const original = question('q_1', 'accusative', { word: word(KUCA.id), passage: [{ text: 'Ovo je kuća.' }] });
    expect(parseStoredQuestion(JSON.stringify(original))).toEqual(original);
  });

  it.each([
    ['bozuk JSON', '{'],
    ['dizi', '[]'],
    ['bilinmeyen tip', JSON.stringify({ ...question('q', 'accusative'), type: 'no_such_type' })],
    ['şıklar dizi değil', JSON.stringify({ ...question('q', 'accusative'), options: 'kuću' })],
    ['kelimesiz', JSON.stringify({ ...question('q', 'accusative'), word: null })],
    ['doğru cevapsız', JSON.stringify({ ...question('q', 'accusative'), correctAnswer: 3 })],
  ])('%s → null', (_label, json) => {
    expect(parseStoredQuestion(json)).toBeNull();
  });
});

describe('hata defteri — gerçek sorularla', () => {
  // Üretici değişir de soru JSON'a sığmayan bir alan (fonksiyon, Date) alırsa burada görünür.
  it('karışık quizin ve konu testlerinin her sorusu kayıttan aynen geri okunur', () => {
    const seen = new Set<QuizQuestionType>();
    const sources = [
      generateQuizGroups(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'both', { language: 'tr' })),
      generateQuizGroups(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language: 'en', level: 5 })),
      generateQuizGroups([], { language: 'tr', grammarQuiz: 'Accusative' }),
      generateQuizGroups([], { language: 'en', grammarQuiz: 'Negation' }),
      generateQuizGroups([], { language: 'tr', grammarQuiz: 'Alphabet' }),
    ];
    for (const groups of sources) {
      for (const group of groups) {
        for (const q of group.questions) {
          seen.add(q.type);
          expect(parseStoredQuestion(JSON.stringify(q))).toEqual(q);
        }
      }
    }
    expect(seen.size).toBeGreaterThan(5);
  });
});
