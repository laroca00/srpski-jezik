import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getLevelInfo, getStreakState, getTodayXp, getTotalXp, recordDailyActivity } from '@services/gamificationService';
import { syncAchievements } from '@services/achievementService';
import { getHearts, rewardHeart as persistRewardHeart, spendHeart as persistSpendHeart, type HeartsView } from '@services/heartsService';
import { MAX_HEARTS } from '@utils/hearts';
import { toLocalDateKey, type StreakState } from '@utils/streak';
import type { Achievement } from '@/types/achievement';
import type { LevelInfo } from '@utils/xpCalculator';

/** Oturum sonrası tam ekran kutlamalar (bkz. CelebrationOverlay). */
export type Celebration =
  | { kind: 'streak'; days: number; freezeEarned: boolean; id: string }
  | { kind: 'level'; level: number; id: string };

const EMPTY_STREAK: StreakState = { lastActiveDate: null, current: 0, longest: 0, freezes: 0 };

interface GamificationContextValue {
  totalXp: number;
  /** Bugün kazanılan XP. */
  todayXp: number;
  level: LevelInfo | null;
  streak: number;
  longestStreak: number;
  /** Bugün seri uzatıldı mı (bir oturum bitirildi mi). false + streak > 0 = seri risk altında. */
  streakDoneToday: boolean;
  /** Elde tutulan seri koruma sayısı (bkz. utils/streak.ts). */
  streakFreezes: number;
  /** Kalan can (0-MAX_HEARTS) ve bir sonraki canın geleceği an (tamsa null). */
  hearts: number;
  nextHeartAt: number | null;
  /**
   * Can sunucusuna son çağrıda ulaşıldı mı. false iken ücretsiz kullanıcı yeni
   * oturum başlatamaz (bkz. useSessionPrerequisites); Pro çevrimdışı çalışır.
   */
  heartsOnline: boolean;
  /** Ders/kategori quizinde yanlış cevap. */
  spendHeart: () => Promise<void>;
  /** Pratik ödülü ya da reklam ödülü (+1 can; günlük sınırı sunucu uygular). */
  rewardHeart: (reason: 'practice' | 'ad') => Promise<void>;
  /** Geri sayım dolunca (ya da ekran açılınca) dolumları uygular. */
  refreshHearts: () => Promise<void>;
  /** Canları sunucudan tazeler ve sunucuya ulaşılıp ulaşılamadığını döner (ders başlatmadan önce). */
  checkServer: () => Promise<boolean>;
  isLoading: boolean;
  /** Bir quiz/flashcard oturumu bittikten sonra çağrılır — XP/seviye/streak'i veritabanından yeniden okur + başarımları senkronlar. */
  refresh: () => Promise<void>;
  /**
   * XP kazandıran bir oturum bitti (quiz geçmişine yazıldıktan SONRA çağrılır):
   * bugünü seriye işler, gerekiyorsa seri kutlamasını kuyruğa alır ve tazeler.
   */
  completeActivity: () => Promise<void>;
  /** Sadece başarım senkronu — XP/streak okumadan, sık tetiklenen olaylar (flashcard işaretleme) için. */
  checkAchievements: () => Promise<void>;
  /**
   * İlerleme/quiz verisi her değiştiğinde artar. Veritabanını mount'ta bir kere
   * okuyan hook'lar (bkz. useStatistics) bunu bağımlılık olarak kullanıp
   * tazelenir — aksi halde Ana Sayfa, Dersler'de öğrenilen kelimeleri
   * uygulama yeniden açılana kadar göstermez.
   */
  dataVersion: number;
  /** Kutlama kuyruğunun başındaki başarım; yoksa null (bkz. AchievementUnlockOverlay). */
  pendingUnlock: Achievement | null;
  /** Kutlama gösterildikten sonra kuyruğun başını düşürür. */
  dismissUnlock: () => void;
  /** Seri / seviye kutlama kuyruğunun başı (bkz. CelebrationOverlay). */
  pendingCelebration: Celebration | null;
  dismissCelebration: () => void;
}

const GamificationContext = createContext<GamificationContextValue | null>(null);

/**
 * Uygulama kökünde (RootNavigator) sarmalanır. useGamification hook'unun
 * aksine burada veri EKRANLAR ARASI paylaşılır ve `refresh()` ile elle
 * tazelenebilir — QuizScreen bir quiz bittiğinde çağırır, böylece Ana Sayfa'ya
 * dönüldüğünde toplam XP anında güncel görünür.
 *
 * Başarımlar da buradan yönetilir: her senkronda İLK KEZ açılanlar bir kuyruğa
 * alınır ve overlay tek tek gösterir (aynı anda iki başarım açılabilir, ör.
 * ilk quiz + kusursuz quiz). Seri ve seviye kutlamaları ayrı bir kuyrukta:
 * onlar tam ekran, başarım kartı ise üstten kayan küçük bir bildirim.
 */
export function GamificationProvider({ children }: { children: ReactNode }) {
  const [totalXp, setTotalXp] = useState(0);
  const [todayXp, setTodayXp] = useState(0);
  const [level, setLevel] = useState<LevelInfo | null>(null);
  const [streakState, setStreakState] = useState<StreakState>(EMPTY_STREAK);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [nextHeartAt, setNextHeartAt] = useState<number | null>(null);
  const [heartsOnline, setHeartsOnline] = useState(true);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  // Bugünün anahtarı render'da değil tazelemede okunur (render saf kalmalı);
  // her oturum refresh çağırdığı için gece yarısını geçen açık uygulama da doğru günü görür.
  const [todayKey, setTodayKey] = useState(() => toLocalDateKey(new Date()));
  // İlk yüklemede seviye "atlanmış" sayılmasın diye önceki seviye ayrıca tutulur.
  const previousLevel = useRef<number | null>(null);

  const applyHearts = useCallback((view: HeartsView) => {
    setHearts(view.hearts);
    setNextHeartAt(view.nextRefillAt);
    setHeartsOnline(view.online);
  }, []);

  const refreshHearts = useCallback(async () => {
    applyHearts(await getHearts());
  }, [applyHearts]);

  const checkServer = useCallback(async () => {
    const view = await getHearts();
    applyHearts(view);
    return view.online;
  }, [applyHearts]);

  const spendHeart = useCallback(async () => {
    applyHearts(await persistSpendHeart());
  }, [applyHearts]);

  const rewardHeart = useCallback(
    async (reason: 'practice' | 'ad') => {
      applyHearts(await persistRewardHeart(reason));
    },
    [applyHearts],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [unlockQueue, setUnlockQueue] = useState<Achievement[]>([]);
  const [dataVersion, setDataVersion] = useState(0);

  const checkAchievements = useCallback(async () => {
    setDataVersion((version) => version + 1);
    const newlyUnlocked = await syncAchievements();
    if (newlyUnlocked.length > 0) {
      setUnlockQueue((queue) => [...queue, ...newlyUnlocked]);
    }
  }, []);

  const refresh = useCallback(async () => {
    const [xp, xpToday, levelInfo, streakNow] = await Promise.all([getTotalXp(), getTodayXp(), getLevelInfo(), getStreakState()]);
    setTotalXp(xp);
    setTodayXp(xpToday);
    setLevel(levelInfo);
    setStreakState(streakNow);
    setTodayKey(toLocalDateKey(new Date()));
    if (previousLevel.current !== null && levelInfo.level > previousLevel.current) {
      const reached = levelInfo.level;
      setCelebrations((queue) => [...queue, { kind: 'level', level: reached, id: `level_${reached}` }]);
    }
    previousLevel.current = levelInfo.level;
    applyHearts(await getHearts());
    setIsLoading(false);
    await checkAchievements();
  }, [checkAchievements, applyHearts]);

  const completeActivity = useCallback(async () => {
    const advance = await recordDailyActivity();
    if (advance.extendedToday) {
      const { current, lastActiveDate } = advance.state;
      setCelebrations((queue) => [
        ...queue,
        { kind: 'streak', days: current, freezeEarned: advance.freezeEarned, id: `streak_${lastActiveDate}` },
      ]);
    }
    await refresh();
  }, [refresh]);

  const dismissUnlock = useCallback(() => {
    setUnlockQueue((queue) => queue.slice(1));
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebrations((queue) => queue.slice(1));
  }, []);

  useEffect(() => {
    // refresh durumları yalnızca await sonrasında yazar; derleyici async
    // fonksiyonun içini izleyemediği için senkron setState sanıyor.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().catch((error) => console.warn('[GamificationContext] İlk yükleme başarısız:', error));
  }, [refresh]);

  const streakDoneToday = streakState.lastActiveDate === todayKey;

  // .current alanı derleyiciye ref gibi göründüğü için memo dışında açılır.
  const { current: streak, longest: longestStreak, freezes: streakFreezes } = streakState;

  const value = useMemo<GamificationContextValue>(
    () => ({
      totalXp,
      todayXp,
      level,
      streak,
      longestStreak,
      streakDoneToday,
      streakFreezes,
      hearts,
      nextHeartAt,
      heartsOnline,
      spendHeart,
      rewardHeart,
      refreshHearts,
      checkServer,
      isLoading,
      refresh,
      completeActivity,
      checkAchievements,
      dataVersion,
      pendingUnlock: unlockQueue[0] ?? null,
      dismissUnlock,
      pendingCelebration: celebrations[0] ?? null,
      dismissCelebration,
    }),
    [
      totalXp,
      todayXp,
      level,
      streak,
      longestStreak,
      streakFreezes,
      streakDoneToday,
      hearts,
      nextHeartAt,
      heartsOnline,
      spendHeart,
      rewardHeart,
      refreshHearts,
      checkServer,
      isLoading,
      refresh,
      completeActivity,
      checkAchievements,
      dataVersion,
      unlockQueue,
      dismissUnlock,
      celebrations,
      dismissCelebration,
    ],
  );

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
}

export function useGamificationContext(): GamificationContextValue {
  const ctx = useContext(GamificationContext);
  if (!ctx) {
    throw new Error('useGamificationContext, <GamificationProvider> içinde kullanılmalı (bkz. RootNavigator.tsx)');
  }
  return ctx;
}
