import { getSetting, saveSetting } from './settingsService';

// Mini oyun sayaçları (sayı dinleme, Č/Ć): başarım yolu "Oyun" ve gizli "Tam İsabet"
// için. Quiz geçmişine yazılmaz: XP ve doğruluk istatistiği quizlerin kalır.

const KEY_PLAYED = 'games.played';
const KEY_PERFECT = 'games.perfect';

export interface GameStats {
  played: number;
  perfect: number;
}

function parseCount(raw: string | null): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export async function getGameStats(): Promise<GameStats> {
  const [played, perfect] = await Promise.all([getSetting(KEY_PLAYED), getSetting(KEY_PERFECT)]);
  return { played: parseCount(played), perfect: parseCount(perfect) };
}

/** Oyun bittiğinde bir kez: oynanan +1, hepsi doğruysa kusursuz +1. */
export async function recordGame(score: number, total: number): Promise<void> {
  const stats = await getGameStats();
  await saveSetting(KEY_PLAYED, String(stats.played + 1));
  if (total > 0 && score === total) await saveSetting(KEY_PERFECT, String(stats.perfect + 1));
}
