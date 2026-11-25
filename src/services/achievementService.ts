import { getAllVocabulary, getDatabase, toDate, toMillis, runInTransaction } from './databaseService';
import { getAllProgress } from './progressService';
import { getAllQuizHistory } from './quizService';
import { getActiveDayCount, getCurrentStreak, getLongestStreak, getTotalXp } from './gamificationService';
import { getAllLessonProgress } from './lessonService';
import { getSavedWordIds } from './savedWordsService';
import { getGameStats } from './gameStatsService';
import { SCRIPT_PREFERENCE_KEY } from './scriptService';
import { getSetting, saveSetting } from './settingsService';
import { getLessonById } from '@data/lessonData';
import { buildAchievements, evaluateHidden, evaluateTiers, trackProgress, type TrackMetrics, type TrackProgress } from '@utils/achievementTracks';
import type { Achievement, AchievementId, AchievementProgress } from '@/types/achievement';

/**
 * Başarım kalıcılığı eklenmeden ÖNCE kurulmuş bir uygulamada, ilk senkron
 * geçmişten hak edilmiş her şeyi birden açar. Bunların hepsini kutlama olarak
 * göstermek (5 kart üst üste) yanlış olurdu — ilk senkron sessiz yapılır ve
 * bu anahtarla işaretlenir. Yeni kullanıcıda da ilk senkron (hiçbir şey
 * kazanılmamışken) sessizdir, sonraki gerçek açılışlar kutlanır.
 */
const KEY_ACHIEVEMENTS_BACKFILLED = 'achievements.backfilled';
/**
 * Kademeli başarımlar (24 Kasım) gelince eski kullanıcı geçmişinden onlarca aşamayı
 * birden hak edebilir (30 günlük seri = 4 seri aşaması). Aynı ilke: bu katalog için
 * ilk senkron sessiz.
 */
const KEY_TIERS_BACKFILLED = 'achievements.tiers.backfilled';

/**
 * Katalog kademeli yollardan kurulur (utils/achievementTracks): her yolun 3-5 aşaması
 * ayrı bir başarım. Açılma koşulları anlık ölçülerden hesaplanır; açılma ANI ise
 * `unlocked_achievement` tablosunda kalıcıdır:
 *   1. "Bir kere kazanıldıysa hep kazanılmış" — ölçü geriye düşse bile (seri bozulur,
 *      kelime "öğreniyorum"a çekilir) aşama kaybolmaz.
 *   2. "Yeni açıldı" anı yakalanır: kalıcı kayıtta OLMAYIP koşulu sağlayanlar
 *      `syncAchievements()`'tan döner ve UI kutlama gösterir (AchievementUnlockOverlay).
 */
export const ACHIEVEMENTS: Achievement[] = buildAchievements();

interface Snapshot {
  metrics: TrackMetrics;
  /** Yol aşamaları + gizliler: id -> şu an hak ediliyor mu. */
  conditions: Record<string, boolean>;
}

async function computeSnapshot(): Promise<Snapshot> {
  const [history, progressResults, streak, longest, vocabResults, lessons, xp, days, saved, games, script] = await Promise.all([
    getAllQuizHistory(),
    getAllProgress(),
    getCurrentStreak(),
    getLongestStreak(),
    getAllVocabulary(),
    getAllLessonProgress(),
    getTotalXp(),
    getActiveDayCount(),
    getSavedWordIds(),
    getGameStats(),
    getSetting(SCRIPT_PREFERENCE_KEY),
  ]);

  const progressByWordId = new Map(progressResults.map((p) => [p.wordId, p.status]));
  const totalByCategory = new Map<string, number>();
  const knownByCategory = new Map<string, number>();
  for (const word of vocabResults) {
    totalByCategory.set(word.category, (totalByCategory.get(word.category) ?? 0) + 1);
    if (progressByWordId.get(word.id) === 'known') {
      knownByCategory.set(word.category, (knownByCategory.get(word.category) ?? 0) + 1);
    }
  }
  const masteredCategories = Array.from(totalByCategory.entries()).filter(
    ([categoryId, total]) => total > 0 && (knownByCategory.get(categoryId) ?? 0) === total,
  ).length;

  const metrics: TrackMetrics = {
    quizzes: history.length,
    known: progressResults.filter((p) => p.status === 'known').length,
    streak: Math.max(streak, longest),
    perfect: history.filter((entry) => entry.isPerfect).length,
    categories: masteredCategories,
    lessons: lessons.length,
    xp,
    days,
    saved: saved.length,
    games: games.played,
    // Dilbilgisi dersi hatasız: konu testinin en iyi doğruluğu 100.
    // A1 deneme sınavında en iyi doğruluk (yüzde).
    exam: history.filter((entry) => entry.categoryId === 'a1_exam').reduce((best, entry) => Math.max(best, entry.accuracy), 0),
    grammar: lessons.filter((entry) => entry.bestAccuracy >= 100 && getLessonById(entry.lessonId)?.grammarRoute !== undefined).length,
  };
  const hidden = evaluateHidden({
    quizStarts: history.map((entry) => entry.timeStarted),
    scriptPreference: script ?? 'latin',
    perfectGames: games.perfect,
  });
  return { metrics, conditions: { ...evaluateTiers(metrics), ...hidden } };
}

/** Kalıcı kayıttaki açılma tarihleri (id -> unlockedAt). */
async function getUnlockedRecords(): Promise<Map<AchievementId, Date>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ id: string; unlocked_at: number }>('SELECT id, unlocked_at FROM unlocked_achievement');
  const map = new Map<AchievementId, Date>();
  for (const row of rows) {
    map.set(row.id, toDate(row.unlocked_at));
  }
  return map;
}

/**
 * Koşulları değerlendirir, yeni hak edilenleri veritabanına yazar ve SADECE bu
 * çağrıda ilk kez açılanları döndürür. Quiz bitişi (GamificationContext.refresh)
 * ve flashcard işaretleme (useProgress.markWord) sonrasında çağrılır.
 */
export async function syncAchievements(): Promise<Achievement[]> {
  const [{ conditions }, alreadyUnlocked, backfilled, tiersBackfilled] = await Promise.all([
    computeSnapshot(),
    getUnlockedRecords(),
    getSetting(KEY_ACHIEVEMENTS_BACKFILLED),
    getSetting(KEY_TIERS_BACKFILLED),
  ]);
  const isFirstSync = backfilled !== 'true' || tiersBackfilled !== 'true';

  const newlyUnlocked = ACHIEVEMENTS.filter((achievement) => conditions[achievement.id] && !alreadyUnlocked.has(achievement.id));

  if (newlyUnlocked.length > 0) {
    const unlockedAt = toMillis(new Date());
    await runInTransaction(async (db) => {
      for (const achievement of newlyUnlocked) {
        // OR IGNORE: kayıt VARSA açılma anı korunur — ilk kazanma tarihi
        // ikinci bir senkronda bugüne çekilmemeli.
        await db.runAsync('INSERT OR IGNORE INTO unlocked_achievement (id, unlocked_at) VALUES (?, ?)', achievement.id, unlockedAt);
      }
    });
  }

  // İlk senkron her durumda işaretlenir (hiçbir şey açılmamış olsa bile) —
  // aksi halde yeni kullanıcının ilk gerçek başarımı "geçmiş" sanılıp
  // kutlanmadan geçilirdi.
  if (isFirstSync) {
    await saveSetting(KEY_ACHIEVEMENTS_BACKFILLED, 'true');
    await saveSetting(KEY_TIERS_BACKFILLED, 'true');
    return [];
  }

  return newlyUnlocked;
}

/**
 * Katalogdaki her başarım + açılma durumu. Kalıcı kayıt esas alınır; kayıt
 * yokken koşulu sağlayanlar da açık sayılır (henüz sync çalışmamış olabilir).
 */
export async function getAchievementProgress(): Promise<AchievementProgress[]> {
  const [{ conditions }, unlockedRecords] = await Promise.all([computeSnapshot(), getUnlockedRecords()]);

  return ACHIEVEMENTS.map((achievement) => ({
    achievement,
    isUnlocked: unlockedRecords.has(achievement.id) || conditions[achievement.id],
    unlockedAt: unlockedRecords.get(achievement.id),
  }));
}

/** İstatistikler ekranı: yol başına ulaşılan aşama ve sıradakine ilerleme. */
export async function getAchievementTracks(): Promise<TrackProgress[]> {
  const [{ metrics }, unlockedRecords] = await Promise.all([computeSnapshot(), getUnlockedRecords()]);
  return trackProgress(metrics, new Set(unlockedRecords.keys()));
}

/**
 * Kalıcı olarak açılmış başarımlar ve açılma tarihleri; koşulları yeniden
 * hesaplamaz (bildirim kutusu her odakta okur, snapshot pahalı).
 */
export async function getUnlockedAchievements(): Promise<{ achievement: Achievement; unlockedAt: Date }[]> {
  const records = await getUnlockedRecords();
  return ACHIEVEMENTS.flatMap((achievement) => {
    const unlockedAt = records.get(achievement.id);
    return unlockedAt ? [{ achievement, unlockedAt }] : [];
  });
}

/** Ana sayfadaki banner için: EN SON açılmış başarım (tarihi olanlar arasında en yeni). */
export async function getFeaturedUnlockedAchievement(): Promise<Achievement | null> {
  const progress = await getAchievementProgress();
  const unlocked = progress.filter((entry) => entry.isUnlocked);
  if (unlocked.length === 0) return null;

  const mostRecent = unlocked.reduce((latest, entry) => {
    if (!entry.unlockedAt) return latest;
    if (!latest.unlockedAt) return entry;
    return entry.unlockedAt > latest.unlockedAt ? entry : latest;
  });
  return mostRecent.achievement;
}
