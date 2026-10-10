import type { QuizAnswerRecord } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { applyAnswer, EMPTY_COUNTER, skillOfType, type ScoredSkill, type SkillCounter } from '@utils/skills';
import { findConfusedWordId, rankConfusionPairs, type ConfusionPair, type ConfusionRecord } from '@utils/confusions';
import { getDatabase, runInTransaction } from './databaseService';

// Oturum sonunda cevaplardan çıkan, İlerleme panelini besleyen üç sinyal:
// beceri sayaçları (skill_stats), karıştırılan kelime çiftleri
// (word_confusions) ve sesli tekrar edilen cümleler (spoken_words).

/**
 * Tek transaction'da yazar. word_match cevapları sayılmaz: blok bitince 4
 * kelime otomatik "doğru" kaydediliyor, beceri puanını şişirirdi.
 */
export async function recordLearningSignals(records: QuizAnswerRecord[], language: AppLanguage, now: number = Date.now()): Promise<void> {
  const answered = records.filter((record) => record.type !== 'word_match');
  if (answered.length === 0) return;

  await runInTransaction(async (db) => {
    const counterRows = await db.getAllAsync<{ skill: string; correct: number; total: number; answered: number }>(
      'SELECT skill, correct, total, answered FROM skill_stats',
    );
    const counters = new Map<string, SkillCounter>(counterRows.map((row) => [row.skill, row]));
    const touched = new Set<ScoredSkill>();

    for (const record of answered) {
      if (record.type === 'speak') {
        await db.runAsync(
          `INSERT INTO spoken_words (word_id, times, last_at) VALUES (?, 1, ?)
           ON CONFLICT(word_id) DO UPDATE SET times = times + 1, last_at = excluded.last_at`,
          record.wordId,
          now,
        );
        continue;
      }

      const skill = skillOfType(record.type);
      if (skill) {
        counters.set(skill, applyAnswer(counters.get(skill) ?? EMPTY_COUNTER, record.outcome === 'correct'));
        touched.add(skill);
      }

      if (record.outcome === 'incorrect') {
        const confusedWith = findConfusedWordId(record.type, record.wordId, record.selectedAnswer, INITIAL_VOCABULARY, language);
        if (confusedWith) {
          await db.runAsync(
            `INSERT INTO word_confusions (word_id, confused_with, count, last_at) VALUES (?, ?, 1, ?)
             ON CONFLICT(word_id, confused_with) DO UPDATE SET count = count + 1, last_at = excluded.last_at`,
            record.wordId,
            confusedWith,
            now,
          );
        }
      }
    }

    for (const skill of touched) {
      const counter = counters.get(skill) ?? EMPTY_COUNTER;
      await db.runAsync(
        `INSERT OR REPLACE INTO skill_stats (skill, correct, total, answered, updated_at) VALUES (?, ?, ?, ?, ?)`,
        skill,
        counter.correct,
        counter.total,
        counter.answered,
        now,
      );
    }
  });
}

export async function getSkillCounters(): Promise<Record<ScoredSkill, SkillCounter>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ skill: string; correct: number; total: number; answered: number }>(
    'SELECT skill, correct, total, answered FROM skill_stats',
  );
  const byName = new Map(rows.map((row) => [row.skill, row]));
  const read = (skill: ScoredSkill): SkillCounter => byName.get(skill) ?? EMPTY_COUNTER;
  return { grammar: read('grammar'), listening: read('listening'), reading: read('reading') };
}

export async function getSpokenWordCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM spoken_words');
  return row?.count ?? 0;
}

export async function getConfusionPairs(limit: number): Promise<ConfusionPair[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ word_id: string; confused_with: string; count: number; last_at: number }>(
    'SELECT word_id, confused_with, count, last_at FROM word_confusions',
  );
  const records: ConfusionRecord[] = rows.map((row) => ({
    wordId: row.word_id,
    confusedWith: row.confused_with,
    count: row.count,
    lastAt: row.last_at,
  }));
  return rankConfusionPairs(records, limit);
}
