import { getAllVocabulary, getDatabase, toDate, toMillis, runInTransaction } from './databaseService';
import { getAllProgress } from './progressService';
import { getAllQuizHistory } from './quizService';
import { getCurrentStreak } from './gamificationService';
import { getSetting, saveSetting } from './settingsService';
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
 * Küçük, sabit kodlanmış bir başarım kataloğu (v1 kapsamı kasıtlı olarak dar
 * tutuldu). Açılma koşulları anlık veriden (quiz geçmişi, ilerleme, streak)
 * hesaplanır; açılma ANI ise `unlocked_achievement` tablosunda kalıcıdır.
 * Bu ayrım iki şeyi mümkün kılar:
 *   1. "Bir kere kazanıldıysa hep kazanılmış" — koşul geriye düşse bile
 *      (seri bozulur, kelime "öğreniyorum"a çekilir) başarım kaybolmaz.
 *   2. "Yeni açıldı" anını yakalayabilmek — kalıcı kayıtta OLMAYIP koşulu
 *      sağlayan başarımlar `syncAchievements()`'tan döner ve UI kutlama
 *      gösterir (bkz. AchievementUnlockOverlay).
 */
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_quiz', titleTr: 'İlk Adım', titleEn: 'First Step', descriptionTr: 'İlk quizini tamamla', descriptionEn: 'Finish your first quiz', icon: 'flag' },
  { id: 'words_known_50', titleTr: 'Kelime Avcısı', titleEn: 'Word Hunter', descriptionTr: '50 kelimeyi "biliyorum" olarak işaretle', descriptionEn: 'Mark 50 words as "I know it"', icon: 'book' },
  { id: 'streak_3', titleTr: 'İstikrar', titleEn: 'Consistency', descriptionTr: '3 gün üst üste çalış', descriptionEn: 'Study 3 days in a row', icon: 'flame' },
  { id: 'perfect_quiz', titleTr: 'Kusursuz', titleEn: 'Flawless', descriptionTr: 'Bir quizi 12/12 doğruyla bitir', descriptionEn: 'Finish a quiz with 12/12 correct', icon: 'star' },
  { id: 'category_master', titleTr: 'Kategori Ustası', titleEn: 'Category Master', descriptionTr: 'Bir kategorideki tüm kelimeleri öğren', descriptionEn: 'Learn every word in a category', icon: 'trophy' },
  { id: 'quiz_marathon_10', titleTr: 'Maraton', titleEn: 'Marathon', descriptionTr: '10 quiz tamamla', descriptionEn: 'Finish 10 quizzes', icon: 'ribbon' },
];

/** Anlık koşul değerlendirmesi — kalıcı kayda BAKMAZ, sadece "şu an hak ediliyor mu". */
async function evaluateConditions(): Promise<Record<AchievementId, boolean>> {
  const [history, progressResults, streak, vocabResults] = await Promise.all([
    getAllQuizHistory(),
    getAllProgress(),
    getCurrentStreak(),
    getAllVocabulary(),
  ]);

  const progressByWordId = new Map(progressResults.map((p) => [p.wordId, p.status]));
  const knownCount = progressResults.filter((p) => p.status === 'known').length;
  const perfectCount = history.filter((entry) => entry.isPerfect).length;

  const totalByCategory = new Map<string, number>();
  const knownByCategory = new Map<string, number>();
  for (const word of vocabResults) {
    totalByCategory.set(word.category, (totalByCategory.get(word.category) ?? 0) + 1);
    if (progressByWordId.get(word.id) === 'known') {
      knownByCategory.set(word.category, (knownByCategory.get(word.category) ?? 0) + 1);
    }
  }
  const hasCompletedCategory = Array.from(totalByCategory.entries()).some(
    ([categoryId, total]) => total > 0 && (knownByCategory.get(categoryId) ?? 0) === total,
  );

  return {
    first_quiz: history.length >= 1,
    words_known_50: knownCount >= 50,
    streak_3: streak >= 3,
    perfect_quiz: perfectCount >= 1,
    category_master: hasCompletedCategory,
    quiz_marathon_10: history.length >= 10,
  };
}

/** Kalıcı kayıttaki açılma tarihleri (id -> unlockedAt). */
async function getUnlockedRecords(): Promise<Map<AchievementId, Date>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ id: string; unlocked_at: number }>(
    'SELECT id, unlocked_at FROM unlocked_achievement',
  );
  const map = new Map<AchievementId, Date>();
  for (const row of rows) {
    map.set(row.id as AchievementId, toDate(row.unlocked_at));
  }
  return map;
}

/**
 * Koşulları değerlendirir, yeni hak edilenleri veritabanına yazar ve SADECE bu
 * çağrıda ilk kez açılanları döndürür. Quiz bitişi (GamificationContext.refresh)
 * ve flashcard işaretleme (useProgress.markWord) sonrasında çağrılır.
 */
export async function syncAchievements(): Promise<Achievement[]> {
  const [conditions, alreadyUnlocked, backfilled] = await Promise.all([
    evaluateConditions(),
    getUnlockedRecords(),
    getSetting(KEY_ACHIEVEMENTS_BACKFILLED),
  ]);
  const isFirstSync = backfilled !== 'true';

  const newlyUnlocked = ACHIEVEMENTS.filter(
    (achievement) => conditions[achievement.id] && !alreadyUnlocked.has(achievement.id),
  );

  if (newlyUnlocked.length > 0) {
    const unlockedAt = toMillis(new Date());
    await runInTransaction(async (db) => {
      for (const achievement of newlyUnlocked) {
        // OR IGNORE: kayıt VARSA açılma anı korunur — ilk kazanma tarihi
        // ikinci bir senkronda bugüne çekilmemeli.
        await db.runAsync(
          'INSERT OR IGNORE INTO unlocked_achievement (id, unlocked_at) VALUES (?, ?)',
          achievement.id,
          unlockedAt,
        );
      }
    });
  }

  // İlk senkron her durumda işaretlenir (hiçbir şey açılmamış olsa bile) —
  // aksi halde yeni kullanıcının ilk gerçek başarımı "geçmiş" sanılıp
  // kutlanmadan geçilirdi.
  if (isFirstSync) {
    await saveSetting(KEY_ACHIEVEMENTS_BACKFILLED, 'true');
    return [];
  }

  return newlyUnlocked;
}

/**
 * Katalogdaki her başarım + açılma durumu. Kalıcı kayıt esas alınır; kayıt
 * yokken koşulu sağlayanlar da açık sayılır (henüz sync çalışmamış olabilir).
 */
export async function getAchievementProgress(): Promise<AchievementProgress[]> {
  const [conditions, unlockedRecords] = await Promise.all([evaluateConditions(), getUnlockedRecords()]);

  return ACHIEVEMENTS.map((achievement) => ({
    achievement,
    isUnlocked: unlockedRecords.has(achievement.id) || conditions[achievement.id],
    unlockedAt: unlockedRecords.get(achievement.id),
  }));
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
