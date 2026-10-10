export const BASE_XP = 10;
const STREAK_BONUS_MULTIPLIER = 1.5;
const STREAK_THRESHOLD = 3;
const SPEED_BONUS_MULTIPLIER = 1.2;
const SPEED_BONUS_MS = 15_000;
export const PERFECT_QUIZ_BONUS_XP = 200;

/**
 * Bir doğru cevap için kazanılan XP. `streakAfterThisAnswer`: bu cevap dahil
 * art arda kaç doğru yapıldığı (>=3 ise seri bonusu uygulanır).
 */
export function calculateAnswerXp(streakAfterThisAnswer: number, timeTakenMs: number): number {
  let xp = BASE_XP;
  if (streakAfterThisAnswer >= STREAK_THRESHOLD) xp *= STREAK_BONUS_MULTIPLIER;
  if (timeTakenMs < SPEED_BONUS_MS) xp *= SPEED_BONUS_MULTIPLIER;
  return Math.round(xp);
}

/** Seviye 1→2 için gereken XP; sonraki her seviye LEVEL_XP_STEP kadar daha pahalı. */
const FIRST_LEVEL_XP = 200;
const LEVEL_XP_STEP = 100;

export interface LevelInfo {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressRatio: number;
}

export function xpToAdvance(level: number): number {
  return FIRST_LEVEL_XP + LEVEL_XP_STEP * (level - 1);
}

/**
 * Artan eşikli seviye: 200, 300, 400… XP. Eski doğrusal 500'lük sistem ilk
 * seviyeyi geç veriyor, sonrakileri hep aynı hızda veriyordu — ilk gün bir iki
 * seviye atlamak motivasyon, ileride seviyenin seyrekleşmesi değer katıyor.
 */
export function calculateLevel(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  while (remaining >= xpToAdvance(level)) {
    remaining -= xpToAdvance(level);
    level += 1;
  }
  const xpForNextLevel = xpToAdvance(level);
  return { level, xpIntoLevel: remaining, xpForNextLevel, progressRatio: remaining / xpForNextLevel };
}
