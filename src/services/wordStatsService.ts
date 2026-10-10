import type { QuizAnswerRecord } from '@/types/quiz';
import { applyOutcome, emptyWordStat, rankWeakWords, type WordStat } from '@utils/weakWords';
import { getDatabase, runInTransaction } from './databaseService';

interface WordStatRow {
  word_id: string;
  correct_count: number;
  incorrect_count: number;
  consecutive_correct: number;
  last_incorrect_at: number | null;
  updated_at: number;
}

function toWordStat(row: WordStatRow): WordStat {
  return {
    wordId: row.word_id,
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
    consecutiveCorrect: row.consecutive_correct,
    lastIncorrectAt: row.last_incorrect_at,
  };
}

/**
 * Quiz bitince her cevabı kelimesinin istatistiğine işler. Aynı kelime bir
 * quizde birden fazla kez sorulabilir (word_match + tekli soru), bu yüzden
 * cevaplar sırayla, bellekteki güncel değer üzerinden uygulanır.
 */
export async function recordWordOutcomes(records: QuizAnswerRecord[], now: number = Date.now()): Promise<void> {
  if (records.length === 0) return;
  const wordIds = Array.from(new Set(records.map((record) => record.wordId)));

  await runInTransaction(async (db) => {
    const placeholders = wordIds.map(() => '?').join(', ');
    const rows = await db.getAllAsync<WordStatRow>(
      `SELECT * FROM word_stats WHERE word_id IN (${placeholders})`,
      ...wordIds,
    );
    const stats = new Map(rows.map((row) => [row.word_id, toWordStat(row)]));

    for (const record of records) {
      const current = stats.get(record.wordId) ?? emptyWordStat(record.wordId);
      stats.set(record.wordId, applyOutcome(current, record.outcome, now));
    }

    for (const stat of stats.values()) {
      await db.runAsync(
        `INSERT OR REPLACE INTO word_stats
           (word_id, correct_count, incorrect_count, consecutive_correct, last_incorrect_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        stat.wordId,
        stat.correctCount,
        stat.incorrectCount,
        stat.consecutiveCorrect,
        stat.lastIncorrectAt,
        now,
      );
    }
  });
}

export async function getAllWordStats(): Promise<WordStat[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WordStatRow>('SELECT * FROM word_stats');
  return rows.map(toWordStat);
}

/** En zayıf kelimelerin id'leri, en zayıf önce. */
export async function getWeakWordIds(limit: number): Promise<string[]> {
  return rankWeakWords(await getAllWordStats(), limit);
}
