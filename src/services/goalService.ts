import { getSetting, saveSetting } from './settingsService';

const KEY_DAILY_GOAL = 'goal.dailyWords';

/** Ayarlar ekranındaki seçenekler — serbest sayı girişi yerine bilinçli olarak dar bir set. */
export const DAILY_GOAL_OPTIONS = [5, 10, 20, 30] as const;
export const DEFAULT_DAILY_GOAL = 10;

export async function getDailyGoal(): Promise<number> {
  const saved = Number(await getSetting(KEY_DAILY_GOAL));
  return DAILY_GOAL_OPTIONS.includes(saved as (typeof DAILY_GOAL_OPTIONS)[number]) ? saved : DEFAULT_DAILY_GOAL;
}

export async function setDailyGoal(value: number): Promise<void> {
  await saveSetting(KEY_DAILY_GOAL, String(value));
}
