/**
 * Haftalık meydan okuma: her hafta (pazartesi-pazar, yerel) üç hedef. Başarımlar uzun
 * vadeli; bu her pazartesi sıfırlanan kısa vadeli motivasyon. Hedefler haftanın
 * anahtarından belirlenimci seçilir: aynı hafta herkes aynı üçlüyü görür, uygulamayı
 * kapatıp açınca değişmez. Ölçüler bu haftanın quiz geçmişinden ve daily_activity'den.
 */
export type ChallengeKind = 'days' | 'quizzes' | 'perfect' | 'xp' | 'correct';

export interface Challenge {
  kind: ChallengeKind;
  target: number;
}

export type WeekStats = Record<ChallengeKind, number>;

const POOL: Record<ChallengeKind, readonly number[]> = {
  days: [3, 5],
  quizzes: [7, 10],
  perfect: [2, 3],
  xp: [300, 500],
  correct: [100, 150],
};
const KINDS: readonly ChallengeKind[] = ['days', 'quizzes', 'perfect', 'xp', 'correct'];
export const CHALLENGES_PER_WEEK = 3;

/** Haftanın pazartesisi, yerel gece yarısı. */
export function weekStart(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function weekKey(date: Date): string {
  const monday = weekStart(date);
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
}

function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
}

/** Üç farklı tür, her biri havuzundaki iki hedeften biri. */
export function pickChallenges(key: string): Challenge[] {
  let seed = hash(key);
  const kinds = [...KINDS];
  const picked: Challenge[] = [];
  while (picked.length < CHALLENGES_PER_WEEK) {
    const kind = kinds.splice(seed % kinds.length, 1)[0];
    const targets = POOL[kind];
    picked.push({ kind, target: targets[(seed >>> 3) % targets.length] });
    seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) >>> 0;
  }
  return picked;
}

export interface ChallengeProgress extends Challenge {
  value: number;
  done: boolean;
  ratio: number;
}

export function challengeProgress(challenges: readonly Challenge[], stats: WeekStats): ChallengeProgress[] {
  return challenges.map((challenge) => {
    const value = stats[challenge.kind];
    return { ...challenge, value, done: value >= challenge.target, ratio: Math.min(1, value / challenge.target) };
  });
}
