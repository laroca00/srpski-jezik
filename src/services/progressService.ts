import { getDatabase, toDate, toMillis, runInTransaction } from './databaseService';
import type { ProgressStatus, UserProgressRecord } from '@/types/progress';
import {
  activeLapses,
  clampConfidence,
  forecastReviews,
  nextConfidence,
  nextReviewAt,
  reviewIntervalDays,
  type ReviewForecast,
} from '@utils/memory';
import { getAllWordStats } from './wordStatsService';

export type { ProgressStatus };

/** Satır düzeni — sütun adları snake_case, uygulama tarafı camelCase görür. */
interface ProgressRow {
  id: string;
  word_id: string;
  status: string;
  times_reviewed: number;
  last_reviewed_at: number;
  confidence_level: number;
  date_created: number;
}

function toRecord(row: ProgressRow): UserProgressRecord {
  return {
    wordId: row.word_id,
    status: row.status as ProgressStatus,
    timesReviewed: row.times_reviewed,
    lastReviewedAt: toDate(row.last_reviewed_at),
    confidenceLevel: row.confidence_level,
    dateCreated: toDate(row.date_created),
  };
}

function progressId(wordId: string): string {
  return `progress_${wordId}`;
}

function confidenceForStatus(status: ProgressStatus, current: number): number {
  if (status === 'known') return clampConfidence(current + 1);
  if (status === 'learning') return clampConfidence(current - 1);
  return current;
}

// Aralık tablosu utils/memory.ts'te (tek kaynak); geriye dönük uyumluluk için yeniden dışa aktarılır.
export { reviewIntervalDays };

/** Kelime → etkin hata sayısı (zorlanılan kelime daha sık gelir, bkz. utils/memory.ts). */
async function getLapseMap(): Promise<Map<string, number>> {
  const stats = await getAllWordStats();
  return new Map(stats.map((stat) => [stat.wordId, activeLapses(stat.incorrectCount, stat.consecutiveCorrect)]));
}

function dueAtOf(record: UserProgressRecord, lapses: Map<string, number>): number {
  return nextReviewAt(record.confidenceLevel, record.lastReviewedAt.getTime(), lapses.get(record.wordId) ?? 0);
}

/** Bugün / yarın / bu hafta vadesi gelecek tekrar sayıları (İlerleme paneli). */
export async function getReviewForecast(now: Date = new Date()): Promise<ReviewForecast> {
  const db = await getDatabase();
  const [rows, lapses] = await Promise.all([
    db.getAllAsync<ProgressRow>('SELECT * FROM user_progress WHERE status != ?', 'new'),
    getLapseMap(),
  ]);
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return forecastReviews(
    rows.map((row) => dueAtOf(toRecord(row), lapses)),
    startOfTomorrow,
  );
}

/**
 * Tekrar zamanı gelmiş kelimelerin id'leri — en "zayıf" (güveni düşük) olanlar
 * önce. Hiç işaretlenmemiş kelimelerin kaydı olmadığı için burada yer almazlar:
 * onlar Dersler akışında ilk kez öğrenilir, burası sadece hatırlamayı tazeler.
 *
 * Vade hesabı SQL'e taşınmadı: aralık tablosu (REVIEW_INTERVAL_DAYS, utils/memory.ts)
 * yaşıyor ve tek doğruluk kaynağı olarak kalmalı — SQL'e bir CASE kopyası
 * yazmak iki yerin birbirinden kayması riskini açardı.
 */
export async function getDueWordIds(now: Date = new Date()): Promise<string[]> {
  const db = await getDatabase();
  const [rows, lapses] = await Promise.all([
    db.getAllAsync<ProgressRow>(
      'SELECT * FROM user_progress WHERE status != ? ORDER BY confidence_level ASC, last_reviewed_at ASC',
      'new',
    ),
    getLapseMap(),
  ]);
  return rows
    .map(toRecord)
    .filter((record) => dueAtOf(record, lapses) <= now.getTime())
    .map((record) => record.wordId);
}

/** Ana Sayfa'daki "bugün tekrar" kartı için — listeyi tümüyle kurmadan sayıyı verir. */
export async function getDueCount(now: Date = new Date()): Promise<number> {
  const ids = await getDueWordIds(now);
  return ids.length;
}

/** Bugün (yerel gün başından beri) çalışılmış kelime sayısı — günlük hedef göstergesi. */
export async function getStudiedTodayCount(now: Date = new Date()): Promise<number> {
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM user_progress WHERE last_reviewed_at >= ?',
    toMillis(startOfDay),
  );
  return row?.count ?? 0;
}

export async function getProgress(wordId: string): Promise<UserProgressRecord | undefined> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ProgressRow>('SELECT * FROM user_progress WHERE id = ?', progressId(wordId));
  return row ? toRecord(row) : undefined;
}

export async function getAllProgress(): Promise<UserProgressRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ProgressRow>('SELECT * FROM user_progress');
  return rows.map(toRecord);
}

/** Verilen kelime id'leri için durum haritası döner — kaydı olmayan kelimeler 'new' sayılır. */
export async function getProgressMapForWords(wordIds: string[]): Promise<Record<string, ProgressStatus>> {
  const map: Record<string, ProgressStatus> = {};
  for (const wordId of wordIds) {
    map[wordId] = 'new';
  }
  if (wordIds.length === 0) {
    return map;
  }

  // Tek sorgu: eskiden her kelime için ayrı bir primary-key okuması yapılıyordu
  // (bir ders destesi = 8-10 okuma). SQLite'ta IN listesi tek gidiş-dönüş.
  const db = await getDatabase();
  const placeholders = wordIds.map(() => '?').join(', ');
  const rows = await db.getAllAsync<{ word_id: string; status: string }>(
    `SELECT word_id, status FROM user_progress WHERE word_id IN (${placeholders})`,
    wordIds,
  );
  for (const row of rows) {
    map[row.word_id] = row.status as ProgressStatus;
  }
  return map;
}

/**
 * Oku-değiştir-yaz tek transaction içinde: güven seviyesi formülü
 * (`confidenceForStatus`) yalnızca burada, JS tarafında yaşıyor — aynı kuralı
 * bir de SQL CASE olarak yazmak iki kopyayı senkron tutma yükü getirirdi.
 */
export async function updateProgress(wordId: string, status: ProgressStatus): Promise<void> {
  const id = progressId(wordId);
  const now = new Date();

  await runInTransaction(async (db) => {
    const existing = await db.getFirstAsync<ProgressRow>('SELECT * FROM user_progress WHERE id = ?', id);

    if (existing) {
      await db.runAsync(
        'UPDATE user_progress SET status = ?, times_reviewed = ?, last_reviewed_at = ?, confidence_level = ? WHERE id = ?',
        status,
        existing.times_reviewed + 1,
        toMillis(now),
        confidenceForStatus(status, existing.confidence_level),
        id,
      );
      return;
    }

    await db.runAsync(
      `INSERT INTO user_progress
         (id, word_id, status, times_reviewed, last_reviewed_at, confidence_level, date_created)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      wordId,
      status,
      1,
      toMillis(now),
      confidenceForStatus(status, 1),
      toMillis(now),
    );
  });
}

/** Bir kategoriyi "Tekrarla" ile sıfırlarken kullanılır — kayıtları siler (yani hepsi 'new'e döner). */
export async function resetProgressForWords(wordIds: string[]): Promise<void> {
  if (wordIds.length === 0) {
    return;
  }
  const db = await getDatabase();
  const placeholders = wordIds.map(() => '?').join(', ');
  await db.runAsync(
    `DELETE FROM user_progress WHERE id IN (${placeholders})`,
    wordIds.map(progressId),
  );
}

/**
 * Quiz cevaplarını aralıklı tekrar kaydına işler: kelime bu oturumda hep doğru
 * bilindiyse güven +1, en az bir kez yanlışsa -1; tekrar anı şimdi olur.
 *
 * Eskiden yalnızca flashcard kaydırması güveni değiştiriyordu, yani quizde
 * 10 kez doğru bilinen kelime yine "tekrar zamanı" listesine düşüyordu. Kaydı
 * olmayan kelime (hiç kart çalışılmamış) 'learning' olarak eklenir; 'known'
 * yalnızca kullanıcının kendi kararıdır (kart kaydırma), quiz onu değiştirmez.
 */
export async function recordQuizReviews(
  outcomes: { wordId: string; correct: boolean }[],
  now: Date = new Date(),
): Promise<void> {
  if (outcomes.length === 0) return;
  const allCorrect = new Map<string, boolean>();
  for (const outcome of outcomes) {
    allCorrect.set(outcome.wordId, (allCorrect.get(outcome.wordId) ?? true) && outcome.correct);
  }

  await runInTransaction(async (db) => {
    for (const [wordId, correct] of allCorrect) {
      const id = progressId(wordId);
      const existing = await db.getFirstAsync<ProgressRow>('SELECT * FROM user_progress WHERE id = ?', id);
      if (existing) {
        await db.runAsync(
          'UPDATE user_progress SET times_reviewed = ?, last_reviewed_at = ?, confidence_level = ? WHERE id = ?',
          existing.times_reviewed + 1,
          toMillis(now),
          nextConfidence(existing.confidence_level, correct),
          id,
        );
      } else {
        await db.runAsync(
          `INSERT INTO user_progress
             (id, word_id, status, times_reviewed, last_reviewed_at, confidence_level, date_created)
           VALUES (?, ?, 'learning', 1, ?, ?, ?)`,
          id,
          wordId,
          toMillis(now),
          correct ? 2 : 1,
          toMillis(now),
        );
      }
    }
  });
}
