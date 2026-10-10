import { getDatabase, toDate, toMillis, runInTransaction } from './databaseService';
import { ALL_LESSONS, UNITS } from '@data/lessonData';
import { MAX_LESSON_LEVEL } from '@utils/difficulty';
import type { LessonProgressEntry, LessonState, UnitState } from '@/types/lesson';


interface LessonProgressRow {
  lesson_id: string;
  completed_at: number;
  best_accuracy: number;
  times_completed: number;
  level: number;
}

function toEntry(row: LessonProgressRow): LessonProgressEntry {
  return {
    lessonId: row.lesson_id,
    completedAt: toDate(row.completed_at),
    bestAccuracy: row.best_accuracy,
    timesCompleted: row.times_completed,
    level: row.level,
  };
}

export async function getAllLessonProgress(): Promise<LessonProgressEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<LessonProgressRow>('SELECT * FROM lesson_progress');
  return rows.map(toEntry);
}

/**
 * Dersi tamamlanmış olarak kaydeder. Tekrar tamamlanırsa `bestAccuracy` yalnızca
 * ARTARSA güncellenir — kullanıcı daha kötü bir tekrar yaparsa en iyi skorunu
 * kaybetmemeli. Tek deyimlik upsert: "en iyisini koru" kuralı SQL'in MAX'ı ile
 * ifade edildiği için oku-değiştir-yaz yarışı hiç oluşmuyor.
 */
export async function completeLesson(lessonId: string, accuracy = 100): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO lesson_progress (lesson_id, completed_at, best_accuracy, times_completed)
     VALUES (?, ?, ?, 1)
     ON CONFLICT(lesson_id) DO UPDATE SET
       completed_at = excluded.completed_at,
       best_accuracy = MAX(best_accuracy, excluded.best_accuracy),
       times_completed = times_completed + 1`,
    lessonId,
    toMillis(new Date()),
    accuracy,
  );
}

/**
 * Dersi bir sonraki seviyeye taşır (en fazla MAX_LESSON_LEVEL). Seviye ancak
 * ARTAR — eski bir seviyeyi yeniden oynamak geri düşürmez. Tamamlanmamış ders
 * için kayıt açar (seviye oturumu dersi de tamamlar).
 */
export async function raiseLessonLevel(lessonId: string, level: number, accuracy = 100): Promise<void> {
  const db = await getDatabase();
  const target = Math.min(MAX_LESSON_LEVEL, Math.max(1, level));
  await db.runAsync(
    `INSERT INTO lesson_progress (lesson_id, completed_at, best_accuracy, times_completed, level)
     VALUES (?, ?, ?, 1, ?)
     ON CONFLICT(lesson_id) DO UPDATE SET
       completed_at = excluded.completed_at,
       best_accuracy = MAX(best_accuracy, excluded.best_accuracy),
       times_completed = times_completed + 1,
       level = MAX(level, excluded.level)`,
    lessonId,
    toMillis(new Date()),
    accuracy,
    target,
  );
}

/**
 * Ünite sınavı geçilince o ünitenin sonuna kadarki bütün dersleri tamamlar
 * (Duolingo'daki "buraya atla"). Kilit sıradan türetildiği için öncekiler de
 * tamamlanmalı, yoksa atlanan ünitenin kendisi kilitli görünmeye devam eder.
 * Zaten tamamlanmış derslerin kaydına dokunulmaz.
 */
export async function completeLessonsThroughUnit(unitId: string): Promise<void> {
  const lastIndex = ALL_LESSONS.map((lesson) => lesson.unitId).lastIndexOf(unitId);
  if (lastIndex < 0) return;
  const now = toMillis(new Date());
  await runInTransaction(async (db) => {
    for (const lesson of ALL_LESSONS.slice(0, lastIndex + 1)) {
      await db.runAsync(
        `INSERT OR IGNORE INTO lesson_progress (lesson_id, completed_at, best_accuracy, times_completed, level)
         VALUES (?, ?, 100, 1, 1)`,
        lesson.id,
        now,
      );
    }
  });
}

export async function isLessonCompleted(lessonId: string): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ lesson_id: string }>(
    'SELECT lesson_id FROM lesson_progress WHERE lesson_id = ?',
    lessonId,
  );
  return row !== null;
}

/**
 * Üniteleri ilerlemeyle birleştirir ve kilit durumunu TÜRETİR.
 *
 * Kural: ilk ders her zaman açıktır; sonraki her ders, küresel sırada kendinden
 * önceki ders tamamlanmışsa açılır. Ünite, ilk dersi açıksa açıktır.
 *
 * Kilit kaydedilmediği için içerik güncellemesi (yeni ders eklemek, sırayı
 * değiştirmek) bayat kilit kaydı bırakmaz — sonuç her zaman güncel sıradan
 * yeniden hesaplanır.
 */
export function buildUnitStates(progress: LessonProgressEntry[]): UnitState[] {
  const byLessonId = new Map(progress.map((entry) => [entry.lessonId, entry]));

  const unlockedById = new Map<string, boolean>();
  let previousCompleted = true; // ilk ders daima açık
  for (const lesson of ALL_LESSONS) {
    unlockedById.set(lesson.id, previousCompleted);
    previousCompleted = byLessonId.has(lesson.id);
  }

  return UNITS.map((unit) => {
    const lessons: LessonState[] = unit.lessons.map((lesson) => {
      const entry = byLessonId.get(lesson.id);
      return {
        lesson,
        isCompleted: entry !== undefined,
        isLocked: !unlockedById.get(lesson.id),
        bestAccuracy: entry?.bestAccuracy,
        level: entry?.level ?? 0,
      };
    });

    const completedCount = lessons.filter((state) => state.isCompleted).length;
    return {
      unit,
      lessons,
      completedCount,
      totalCount: lessons.length,
      ratio: lessons.length > 0 ? completedCount / lessons.length : 0,
      isLocked: lessons.length > 0 && lessons[0].isLocked,
    };
  });
}

/** Sırada çalışılacak ilk tamamlanmamış ders — Ana Sayfa "devam et" kartı için. */
export function findNextLesson(unitStates: UnitState[]): LessonState | undefined {
  for (const unitState of unitStates) {
    const next = unitState.lessons.find((state) => !state.isCompleted && !state.isLocked);
    if (next) return next;
  }
  return undefined;
}

