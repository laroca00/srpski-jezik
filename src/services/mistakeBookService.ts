import type { QuizAnswerRecord, QuizQuestion, QuizQuestionGroup } from '@/types/quiz';
import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  collectSessionMistakes,
  keysOverLimit,
  mergeMistake,
  mistakeTopic,
  parseStoredQuestion,
  pickMistakeQuiz,
  replayQuestion,
  type MistakeEntry,
} from '@utils/mistakeBook';
import { shuffle } from '@utils/randomizers';
import { getDatabase, runInTransaction } from './databaseService';

// Hata defteri: yanlış cevaplanan sorular (bkz. utils/mistakeBook.ts).

/** Hata defterinden kurulan quizin quiz geçmişindeki kimliği — gerçek bir kategori değil. */
export const MISTAKE_BOOK_QUIZ_ID = 'mistake_book';

interface MistakeRow {
  key: string;
  question: string;
  selected_answer: string | null;
  wrong_count: number;
  first_at: number;
  last_at: number;
}

function toEntry(row: MistakeRow): MistakeEntry | null {
  const question = parseStoredQuestion(row.question);
  const topic = question ? mistakeTopic(question.type) : null;
  if (!question || !topic) return null;
  return {
    key: row.key,
    topic,
    question,
    selectedAnswer: row.selected_answer ?? undefined,
    wrongCount: row.wrong_count,
    firstAt: row.first_at,
    lastAt: row.last_at,
  };
}

async function readEntries(): Promise<MistakeEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MistakeRow>(
    'SELECT key, question, selected_answer, wrong_count, first_at, last_at FROM mistake_book',
  );
  return rows.map(toEntry).filter((entry): entry is MistakeEntry => entry !== null);
}

/**
 * Oturum sonunda çağrılır. Yanlışlar eklenir/güncellenir, ilk denemede doğru
 * bilinen sorular silinir, sınırı aşan en eski satırlar düşer.
 */
export async function recordMistakeBook(records: QuizAnswerRecord[], questions: QuizQuestion[], now: number = Date.now()): Promise<void> {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const { wrong, resolved } = collectSessionMistakes(records, byId);
  if (wrong.length === 0 && resolved.length === 0) return;

  await runInTransaction(async (db) => {
    for (const key of resolved) {
      await db.runAsync('DELETE FROM mistake_book WHERE key = ?', key);
    }
    for (const incoming of wrong) {
      const row = await db.getFirstAsync<MistakeRow>(
        'SELECT key, question, selected_answer, wrong_count, first_at, last_at FROM mistake_book WHERE key = ?',
        incoming.key,
      );
      const merged = mergeMistake(row ? (toEntry(row) ?? undefined) : undefined, incoming, now);
      await db.runAsync(
        `INSERT OR REPLACE INTO mistake_book (key, word_id, topic, question, selected_answer, wrong_count, first_at, last_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        merged.key,
        merged.question.word.id,
        merged.topic,
        JSON.stringify(merged.question),
        merged.selectedAnswer ?? null,
        merged.wrongCount,
        merged.firstAt,
        merged.lastAt,
      );
    }
    const all = await db.getAllAsync<{ key: string; last_at: number }>('SELECT key, last_at FROM mistake_book');
    for (const key of keysOverLimit(all.map((row) => ({ key: row.key, lastAt: row.last_at })))) {
      await db.runAsync('DELETE FROM mistake_book WHERE key = ?', key);
    }
  });
}

/** İlerleme panelindeki kartın sayısı — JSON okumadan. */
export async function getMistakeBookCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM mistake_book');
  return row?.count ?? 0;
}

export async function getMistakeBook(): Promise<MistakeEntry[]> {
  return readEntries();
}

/** Defter quizinin soru grupları; defter boşsa boş dizi. */
export async function getMistakeBookQuiz(audioEnabled: boolean): Promise<QuizQuestionGroup[]> {
  const entries = await readEntries();
  const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
  return pickMistakeQuiz(entries, { audioEnabled }).map((entry, index) =>
    replayQuestion(entry, index, (wordId) => byId.get(wordId), shuffle),
  );
}
