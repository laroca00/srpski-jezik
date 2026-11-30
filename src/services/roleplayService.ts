import { applyAnswer, EMPTY_COUNTER, type SkillCounter } from '@utils/skills';
import { roleplayReward, type RoleplayReward } from '@utils/roleplayReward';
import { getDatabase, runInTransaction } from './databaseService';

// Bitirilen rol yapma sahnesinin kaydı (şema v8 roleplay_history) ve okuma
// becerisi sayacı. Kural utils/roleplayReward.ts'te; gerekçe learning.md.

const ROLEPLAY_SKILL = 'reading';

/**
 * Sahne sonunda bir kez: XP satırı + her cevap okuma becerisine (ilk denemede =
 * doğru). Tek transaction; dönen ödül ekranda "+N XP" olarak görünür.
 */
export async function recordRoleplayCompletion(sceneId: string, replies: readonly boolean[], now: number = Date.now()): Promise<RoleplayReward> {
  const reward = roleplayReward(replies);
  if (reward.replies === 0) return reward;
  await runInTransaction(async (db) => {
    await db.runAsync(
      'INSERT INTO roleplay_history (scene_id, completed_at, replies, first_try, xp_earned) VALUES (?, ?, ?, ?, ?)',
      sceneId,
      now,
      reward.replies,
      reward.firstTry,
      reward.xp,
    );
    const row = await db.getFirstAsync<SkillCounter>('SELECT correct, total, answered FROM skill_stats WHERE skill = ?', ROLEPLAY_SKILL);
    const counter = replies.reduce((current, correct) => applyAnswer(current, correct), row ?? EMPTY_COUNTER);
    await db.runAsync(
      'INSERT OR REPLACE INTO skill_stats (skill, correct, total, answered, updated_at) VALUES (?, ?, ?, ?, ?)',
      ROLEPLAY_SKILL,
      counter.correct,
      counter.total,
      counter.answered,
      now,
    );
  });
  return reward;
}

/** Rol yapmadan gelen XP; `since` verilirse o andan beri. */
export async function getRoleplayXp(since?: number): Promise<number> {
  const db = await getDatabase();
  const row =
    since === undefined
      ? await db.getFirstAsync<{ total: number | null }>('SELECT SUM(xp_earned) AS total FROM roleplay_history')
      : await db.getFirstAsync<{ total: number | null }>('SELECT SUM(xp_earned) AS total FROM roleplay_history WHERE completed_at >= ?', since);
  return row?.total ?? 0;
}
