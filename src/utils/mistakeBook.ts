import type { QuizAnswerRecord, QuizQuestion, QuizQuestionGroup, QuizQuestionType } from '@/types/quiz';
import type { VocabularyItem } from '@/types/vocabulary';
import { AUDIO_TYPES } from './difficulty';
import { isTopicExamRoute, type TopicExamRoute } from './topicExam';

/**
 * Hata defteri — saf kurallar; kalıcı kayıt mistakeBookService'te.
 *
 * Zayıf kelimelerden farkı: zayıf kelime listesi KELİME tutar ("kuća"yı
 * bilmiyorsun), defter SORU tutar ("Idem u ___" sorusunda "kuća" dedin,
 * doğrusu "kuću", çünkü…). Aynı kelimenin akuzatif sorusu ile anlam sorusu
 * defterde iki ayrı satırdır. Defter soruyu olduğu gibi saklar ve "bunlardan
 * quiz" aynı soruyu yeniden sorar; kelime pratiği ise yeni soru üretir.
 */

/** Defterin konu grupları — ekrandaki sıra müfredat sırasıdır. */
export type MistakeTopic =
  | 'alphabet'
  | 'vocabulary'
  | 'sentences'
  | 'present'
  | 'gender'
  | 'adjective'
  | 'accusative'
  | 'past_tense'
  | 'locative'
  | 'genitive'
  | 'instrumental'
  | 'dative'
  | 'vocative'
  | 'future'
  | 'pronoun'
  | 'count'
  | 'negation'
  | 'plural'
  | 'case_agreement'
  | 'comparison'
  | 'reading';

export const MISTAKE_TOPIC_ORDER: readonly MistakeTopic[] = [
  'alphabet',
  'vocabulary',
  'sentences',
  'present',
  'gender',
  'adjective',
  'accusative',
  'past_tense',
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
  'case_agreement',
  'comparison',
  'reading',
];

/**
 * Sorunun konusu. null: deftere girmez — word_match blok bitince kendiliğinden
 * "doğru" sayılır, speak puanlanmaz; ikisinde de yanlış cevap diye bir şey yok.
 * `Record` bilerek: yeni bir soru tipi eklenince tsc burada konusunu sorar.
 */
const TOPIC_OF_TYPE: Record<QuizQuestionType, MistakeTopic | null> = {
  word_match: null,
  speak: null,
  script_match: 'alphabet',
  script_write: 'alphabet',
  letter_to_latin: 'alphabet',
  letter_to_cyrillic: 'alphabet',
  multiple_choice: 'vocabulary',
  translate_choice: 'vocabulary',
  pronunciation: 'vocabulary',
  typing: 'vocabulary',
  dictation: 'vocabulary',
  fill_blank: 'vocabulary',
  true_false: 'vocabulary',
  sentence_order: 'sentences',
  translate_bank: 'sentences',
  reverse_bank: 'sentences',
  listen_order: 'sentences',
  conjugation: 'present',
  conjugation_typing: 'present',
  gender: 'gender',
  adjective: 'adjective',
  accusative: 'accusative',
  // Konu sınavının hata bulma sorusu her konuda olabilir; tipten konu çıkmaz, sınavın konusu yazılır (questionTopic).
  error_spot: null,
  // Dönüştürme (Ö3) fiil konularında ve olumsuzlukta; konu sınavdan gelir (questionTopic).
  transform: null,
  past_tense: 'past_tense',
  locative: 'locative',
  genitive: 'genitive',
  instrumental: 'instrumental',
  dative: 'dative',
  vocative: 'vocative',
  future: 'future',
  pronoun: 'pronoun',
  count: 'count',
  negation: 'negation',
  plural: 'plural',
  comparison: 'comparison',
  dialogue_reply: 'reading',
  reading_comprehension: 'reading',
  listening_comprehension: 'reading',
};

export function mistakeTopic(type: QuizQuestionType): MistakeTopic | null {
  return TOPIC_OF_TYPE[type];
}

/**
 * Konu sınavının konusu → defter konusu (Ö7). `Record` bilerek: yeni sınav konusu
 * eklenince tsc burada defter konusunu sorar. Hâllerde sıfat + zamirin kendi konusu
 * var: öbek soruları beş hâlin tipinde gelir, ama ölçülen şey öbeğin uyumu.
 */
const TOPIC_OF_ROUTE: Record<TopicExamRoute, MistakeTopic> = {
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

/**
 * Sorunun defter konusu: sınav sorusunda sınavın konusu (doğru/yanlış önermesi
 * "kelimeler"e, hata bulma ve dönüştürme hiçbir yere düşmesin), öteki sorularda tip.
 * Eşleştirme ve konuşma sınavda da yok, sınav dışında da deftere girmez.
 */
export function questionTopic(question: Pick<QuizQuestion, 'type' | 'examRoute'>): MistakeTopic | null {
  if (question.type === 'word_match' || question.type === 'speak') return null;
  if (question.examRoute !== undefined && isTopicExamRoute(question.examRoute)) return TOPIC_OF_ROUTE[question.examRoute];
  return TOPIC_OF_TYPE[question.type];
}

/** Defterde en fazla bu kadar soru tutulur; taşınca en eski görülen silinir. */
export const MISTAKE_BOOK_LIMIT = 200;

/** Defter quizinin soru sayısı (QUESTIONS_PER_QUIZ ile aynı). */
export const MISTAKE_QUIZ_SIZE = 12;

/** Sesi kapalı kullanıcıya sorulmayacak defter soruları. */
const NEEDS_AUDIO: ReadonlySet<QuizQuestionType> = new Set([...AUDIO_TYPES, 'listening_comprehension']);

export interface MistakeEntry {
  /** Sorunun içerikten türetilen kimliği — aynı soru başka oturumda yeniden üretilse de aynı anahtar. */
  key: string;
  topic: MistakeTopic;
  /** Sorunun kaydedildiği hâli (şıklar, kök, açıklama dahil). */
  question: QuizQuestion;
  /** En son verilen yanlış cevap. */
  selectedAnswer: string | undefined;
  /** Bu soruda kaç kez yanlış yapıldı. */
  wrongCount: number;
  firstAt: number;
  lastAt: number;
}

/**
 * Soru kimliği oturuma özgüdür (q_17); anahtar içerikten kurulur: tip +
 * kelime + kök + doğru cevap. Böylece bir hafta sonra aynı "Idem u ___ / kuću"
 * sorusu yeniden üretildiğinde defterdeki satırla eşleşir.
 */
export function mistakeKey(question: Pick<QuizQuestion, 'type' | 'word' | 'contextSentence' | 'claim' | 'correctAnswer'>): string {
  return [question.type, question.word.id, question.contextSentence ?? '', question.claim ?? '', question.correctAnswer].join('|');
}

export interface SessionMistakes {
  /** Bu oturumda yanlış yapılan sorular (anahtar başına bir kez, yanlış sayısıyla). */
  wrong: { key: string; topic: MistakeTopic; question: QuizQuestion; selectedAnswer: string | undefined; count: number }[];
  /** Defterden silinecek anahtarlar: oturumda ilk denemede doğru bilinen ve hiç yanlış yapılmayan sorular. */
  resolved: string[];
}

/**
 * Oturumun cevaplarından deftere yazılacakları çıkarır.
 *
 * - Yanlış ve atlanan cevap deftere girer (atlamak "bilmiyorum" demek, bkz. weakWords).
 * - Aynı oturumda yanlıştan sonra sona eklenen tekrar sorusunu doğru bilmek
 *   soruyu defterden ÇIKARMAZ: birkaç saniye önce doğrusu gösterilmişti.
 * - Soru ilk denemede doğru bilinirse (bu oturumda hiç yanlış yapılmadan)
 *   defterden çıkar — defter quizinde de, sıradan bir derste de.
 */
export function collectSessionMistakes(records: QuizAnswerRecord[], questionsById: ReadonlyMap<string, QuizQuestion>): SessionMistakes {
  const wrong = new Map<string, SessionMistakes['wrong'][number]>();
  const firstTryCorrect = new Set<string>();

  for (const record of records) {
    const question = questionsById.get(record.questionId);
    if (!question) continue;
    const topic = questionTopic(question);
    if (!topic) continue;
    const key = mistakeKey(question);

    if (record.outcome === 'correct') {
      if (!record.isRetry) firstTryCorrect.add(key);
      continue;
    }
    const existing = wrong.get(key);
    wrong.set(key, {
      key,
      topic,
      question,
      selectedAnswer: record.selectedAnswer ?? existing?.selectedAnswer,
      count: (existing?.count ?? 0) + 1,
    });
  }

  return {
    wrong: Array.from(wrong.values()),
    resolved: Array.from(firstTryCorrect).filter((key) => !wrong.has(key)),
  };
}

/** Oturumdaki yanlışı defterdeki satırla birleştirir: sayı artar, son cevap ve soru tazelenir, ilk tarih korunur. */
export function mergeMistake(existing: MistakeEntry | undefined, incoming: SessionMistakes['wrong'][number], at: number): MistakeEntry {
  return {
    key: incoming.key,
    topic: incoming.topic,
    question: incoming.question,
    selectedAnswer: incoming.selectedAnswer ?? existing?.selectedAnswer,
    wrongCount: (existing?.wrongCount ?? 0) + incoming.count,
    firstAt: existing?.firstAt ?? at,
    lastAt: at,
  };
}

/** Sınırı aşan satırların anahtarları — en eski görülen önce gider. */
export function keysOverLimit(entries: Pick<MistakeEntry, 'key' | 'lastAt'>[], limit: number = MISTAKE_BOOK_LIMIT): string[] {
  if (entries.length <= limit) return [];
  return [...entries]
    .sort((a, b) => b.lastAt - a.lastAt || a.key.localeCompare(b.key))
    .slice(limit)
    .map((entry) => entry.key);
}

export interface MistakeGroup {
  topic: MistakeTopic;
  entries: MistakeEntry[];
}

/** Konuya göre gruplar (müfredat sırasıyla); grup içinde en son yanlış önce. Boş grup dönmez. */
export function groupMistakes(entries: MistakeEntry[]): MistakeGroup[] {
  return MISTAKE_TOPIC_ORDER.map((topic) => ({
    topic,
    entries: entries.filter((entry) => entry.topic === topic).sort((a, b) => b.lastAt - a.lastAt || a.key.localeCompare(b.key)),
  })).filter((group) => group.entries.length > 0);
}

/**
 * Defter quizinin soruları: en çok yanlış yapılan önce, eşitlikte en son
 * yanlış önce. Ses kapalıysa sesli sorular atlanır.
 */
export function pickMistakeQuiz(entries: MistakeEntry[], { audioEnabled, limit = MISTAKE_QUIZ_SIZE }: { audioEnabled: boolean; limit?: number }): MistakeEntry[] {
  return entries
    .filter((entry) => audioEnabled || !NEEDS_AUDIO.has(entry.question.type))
    .sort((a, b) => b.wrongCount - a.wrongCount || b.lastAt - a.lastAt || a.key.localeCompare(b.key))
    .slice(0, limit);
}

/**
 * Kaydedilmiş soruyu yeniden sorulabilir hâle getirir: kelime güncel listeden
 * alınır (çeviri düzeltildiyse yenisi görünsün; harf ve okuma sorularının
 * kelimesi listede yoktur, kayıttaki kalır), şıklar yeniden karıştırılır,
 * oturum içinde tek olsun diye kimlik yenilenir.
 */
export function replayQuestion(
  entry: MistakeEntry,
  index: number,
  findWord: (wordId: string) => VocabularyItem | undefined,
  shuffleOptions: (options: string[]) => string[],
): QuizQuestionGroup {
  const { question } = entry;
  const replayed: QuizQuestion = {
    ...question,
    id: `mistake_${index}`,
    word: findWord(question.word.id) ?? question.word,
    // Doğru / Yanlış hep bu sırada durur; karıştırmak düğmelerin yerini oynatırdı.
    options: question.type === 'true_false' ? [...question.options] : shuffleOptions([...question.options]),
    // Ders akışındaki ön kural kartı defter quizinde tekrar gösterilmez.
    tip: undefined,
  };
  return { type: replayed.type, questions: [replayed] };
}

// ---------------------------------------------------------------------------
// Tip sınırı: veritabanındaki JSON metni → QuizQuestion
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isQuestionType(value: unknown): value is QuizQuestionType {
  return typeof value === 'string' && value in TOPIC_OF_TYPE;
}

/**
 * Kayıttaki soruyu okur; biçim tanınmazsa null (satır atlanır, uygulama
 * çökmez). Yalnızca soruyu yeniden sormak için gereken alanlar denetlenir.
 */
export function parseStoredQuestion(json: string): QuizQuestion | null {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  const { id, type, word, options, correctAnswer } = value;
  if (typeof id !== 'string' || !isQuestionType(type) || typeof correctAnswer !== 'string' || !isStringArray(options)) return null;
  if (!isRecord(word) || typeof word.id !== 'string' || typeof word.serbian !== 'string') return null;
  // Alanlar yukarıda denetlendi; geri kalanı (açıklama, metin) isteğe bağlı.
  return value as unknown as QuizQuestion;
}
