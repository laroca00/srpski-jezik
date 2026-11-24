/**
 * Kademeli başarımlar (24 Kasım). Her yol tek bir ölçüyü izler (quiz sayısı, bilinen
 * kelime, en uzun seri…) ve 3-5 aşaması vardır: Bronz → Gümüş → Altın → Elmas → Efsane.
 * Her aşama ayrı bir başarımdır (unlocked_achievement'a kendi kimliğiyle yazılır), bu
 * yüzden şema değişmez. İlk sürümün 6 başarımının kimlikleri ilgili yolun aşaması olarak
 * korunur (first_quiz, quiz_marathon_10, words_known_50, streak_3, perfect_quiz,
 * category_master): kazanılmış kayıtlar geçerli kalır.
 * Saf: ölçüler servisten gelir, burada yalnızca eşik ve ilerleme hesabı var.
 */
import type { Achievement } from '@/types/achievement';

export type TrackId = 'quizzes' | 'known' | 'streak' | 'perfect' | 'categories' | 'lessons' | 'xp' | 'days' | 'saved' | 'games' | 'grammar' | 'exam';
export type TrackMetrics = Record<TrackId, number>;

interface TierSpec {
  id: string;
  threshold: number;
  titleTr: string;
  titleEn: string;
}

interface TrackSpec {
  id: TrackId;
  icon: string;
  nameTr: string;
  nameEn: string;
  describeTr: (n: number) => string;
  describeEn: (n: number) => string;
  tiers: TierSpec[];
}

export const TIER_COUNT_MAX = 5;

const tier = (id: string, threshold: number, titleTr: string, titleEn: string): TierSpec => ({ id, threshold, titleTr, titleEn });

export const TRACKS: TrackSpec[] = [
  {
    id: 'quizzes',
    icon: 'ribbon',
    nameTr: 'Quiz',
    nameEn: 'Quizzes',
    describeTr: (n) => `${n} quiz tamamla`,
    describeEn: (n) => `Finish ${n} ${n === 1 ? 'quiz' : 'quizzes'}`,
    tiers: [
      tier('first_quiz', 1, 'İlk Adım', 'First Step'),
      tier('quiz_marathon_10', 10, 'Maraton', 'Marathon'),
      tier('quizzes_50', 50, 'Quiz Sever', 'Quiz Lover'),
      tier('quizzes_150', 150, 'Quiz Ustası', 'Quiz Master'),
      tier('quizzes_500', 500, 'Quiz Efsanesi', 'Quiz Legend'),
    ],
  },
  {
    id: 'known',
    icon: 'book',
    nameTr: 'Kelime',
    nameEn: 'Words',
    describeTr: (n) => `${n} kelimeyi "biliyorum" olarak işaretle`,
    describeEn: (n) => `Mark ${n} words as "I know it"`,
    tiers: [
      tier('words_known_50', 50, 'Kelime Avcısı', 'Word Hunter'),
      tier('words_known_150', 150, 'Kelime Toplayıcı', 'Word Collector'),
      tier('words_known_400', 400, 'Söz Ustası', 'Wordsmith'),
      tier('words_known_800', 800, 'Yürüyen Sözlük', 'Walking Dictionary'),
      tier('words_known_1500', 1500, 'Vuk Karadžić', 'Vuk Karadžić'),
    ],
  },
  {
    id: 'streak',
    icon: 'flame',
    nameTr: 'Seri',
    nameEn: 'Streak',
    describeTr: (n) => `${n} gün üst üste çalış`,
    describeEn: (n) => `Study ${n} days in a row`,
    tiers: [
      tier('streak_3', 3, 'İstikrar', 'Consistency'),
      tier('streak_7', 7, 'Bir Hafta', 'One Week'),
      tier('streak_30', 30, 'Bir Ay', 'One Month'),
      tier('streak_100', 100, 'Yüz Gün', 'Hundred Days'),
      tier('streak_365', 365, 'Bir Yıl', 'One Year'),
    ],
  },
  {
    id: 'perfect',
    icon: 'star',
    nameTr: 'Kusursuz',
    nameEn: 'Flawless',
    describeTr: (n) => `${n} quizi hatasız bitir`,
    describeEn: (n) => `Finish ${n} ${n === 1 ? 'quiz' : 'quizzes'} without a mistake`,
    tiers: [
      tier('perfect_quiz', 1, 'Kusursuz', 'Flawless'),
      tier('perfect_10', 10, 'Keskin Göz', 'Sharp Eye'),
      tier('perfect_50', 50, 'Hatasız', 'Spotless'),
      tier('perfect_150', 150, 'Mükemmeliyetçi', 'Perfectionist'),
    ],
  },
  {
    id: 'categories',
    icon: 'trophy',
    nameTr: 'Kategori',
    nameEn: 'Categories',
    describeTr: (n) => `${n} kategorideki bütün kelimeleri öğren`,
    describeEn: (n) => `Learn every word in ${n} ${n === 1 ? 'category' : 'categories'}`,
    tiers: [
      tier('category_master', 1, 'Kategori Ustası', 'Category Master'),
      tier('categories_5', 5, 'Beş Konu', 'Five Topics'),
      tier('categories_15', 15, 'Konu Koleksiyoncusu', 'Topic Collector'),
      tier('categories_30', 30, 'Her Konudan', 'All-Rounder'),
    ],
  },
  {
    id: 'lessons',
    icon: 'school',
    nameTr: 'Ders',
    nameEn: 'Lessons',
    describeTr: (n) => `${n} ders tamamla`,
    describeEn: (n) => `Complete ${n} lessons`,
    tiers: [
      tier('lessons_5', 5, 'Yola Çıktın', 'On the Road'),
      tier('lessons_25', 25, 'Düzenli Öğrenci', 'Steady Learner'),
      tier('lessons_75', 75, 'Yarı Yol', 'Halfway There'),
      tier('lessons_150', 150, 'Kıdemli', 'Veteran'),
      tier('lessons_250', 250, 'Mezun', 'Graduate'),
    ],
  },
  {
    id: 'xp',
    icon: 'flash',
    nameTr: 'XP',
    nameEn: 'XP',
    describeTr: (n) => `Toplam ${n} XP kazan`,
    describeEn: (n) => `Earn ${n} XP in total`,
    tiers: [
      tier('xp_500', 500, 'Isınma', 'Warming Up'),
      tier('xp_2500', 2500, 'Hız Kazandın', 'Picking Up Speed'),
      tier('xp_10000', 10000, 'Güç Merkezi', 'Powerhouse'),
      tier('xp_25000', 25000, 'Durdurulamaz', 'Unstoppable'),
    ],
  },
  {
    id: 'days',
    icon: 'calendar',
    nameTr: 'Çalışılan gün',
    nameEn: 'Study days',
    describeTr: (n) => `Toplam ${n} gün çalış`,
    describeEn: (n) => `Study on ${n} different days`,
    tiers: [
      tier('days_7', 7, 'Alışkanlık', 'Habit'),
      tier('days_30', 30, 'Sadık', 'Loyal'),
      tier('days_100', 100, 'Kararlı', 'Determined'),
      tier('days_200', 200, 'Azimli', 'Relentless'),
      tier('days_365', 365, 'Yılın Öğrencisi', 'Learner of the Year'),
    ],
  },
  {
    id: 'saved',
    icon: 'bookmark',
    nameTr: 'Kelime defteri',
    nameEn: 'My words',
    describeTr: (n) => `Kelime defterine ${n} kelime ekle`,
    describeEn: (n) => `Bookmark ${n} words`,
    tiers: [
      tier('saved_5', 5, 'Not Alıyorsun', 'Taking Notes'),
      tier('saved_25', 25, 'Defter Doluyor', 'Filling Up'),
      tier('saved_100', 100, 'Arşivci', 'Archivist'),
    ],
  },
  {
    id: 'games',
    icon: 'game-controller',
    nameTr: 'Oyun',
    nameEn: 'Games',
    describeTr: (n) => `${n} mini oyun bitir (sayı, Č/Ć)`,
    describeEn: (n) => `Finish ${n} mini ${n === 1 ? 'game' : 'games'} (numbers, Č/Ć)`,
    tiers: [
      tier('games_1', 1, 'İlk Oyun', 'First Game'),
      tier('games_10', 10, 'Oyuncu', 'Player'),
      tier('games_50', 50, 'Usta Oyuncu', 'Pro Player'),
      tier('games_150', 150, 'Turnuva', 'Champion'),
    ],
  },
  {
    // Konu testi hatasız (ders ilerlemesinde bestAccuracy 100). Son aşama müfredattaki
    // bütün dilbilgisi dersleri: GRAMMAR_LESSON_TOTAL ile test sabitler.
    id: 'grammar',
    icon: 'school-outline',
    nameTr: 'Dilbilgisi',
    nameEn: 'Grammar',
    describeTr: (n) => `${n} dilbilgisi konusunun testini hatasız bitir`,
    describeEn: (n) => `Finish ${n} grammar ${n === 1 ? 'test' : 'tests'} without a mistake`,
    tiers: [
      tier('grammar_1', 1, 'Kuralı Kaptın', 'Got the Rule'),
      tier('grammar_5', 5, 'Hâl Bilgini', 'Case Scholar'),
      tier('grammar_10', 10, 'Dilbilgisi Kurdu', 'Grammar Buff'),
      tier('grammar_19', 19, 'Gramatika Majstor', 'Gramatika Majstor'),
    ],
  },
  {
    // A1 deneme sınavındaki en iyi puan (yüzde); geçme eşiği 70 (services/examService).
    id: 'exam',
    icon: 'ribbon-outline',
    nameTr: 'A1 sınavı',
    nameEn: 'A1 exam',
    describeTr: (n) => `A1 deneme sınavında %${n} al`,
    describeEn: (n) => `Score ${n}% on the A1 practice exam`,
    tiers: [
      tier('exam_70', 70, 'A1 Hazır', 'A1 Ready'),
      tier('exam_85', 85, 'A1 Güçlü', 'A1 Strong'),
      tier('exam_100', 100, 'A1 Kusursuz', 'A1 Flawless'),
    ],
  },
];

/**
 * Gizli başarımlar: açılana kadar "???" görünür, koşulu bilinmez. Davranışı ödüllendirir
 * (gece çalışmak, hafta sonu iki gün, Kiril'e geçmek), ölçüyü değil.
 */
export type HiddenId = 'night_owl' | 'early_bird' | 'weekend_warrior' | 'cyrillic_friend' | 'perfect_game';

export interface HiddenSpec {
  id: HiddenId;
  icon: string;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
}

export const HIDDEN: HiddenSpec[] = [
  { id: 'night_owl', icon: 'moon', titleTr: 'Gece Kuşu', titleEn: 'Night Owl', descriptionTr: 'Gece yarısından sonra quiz çözdün', descriptionEn: 'You took a quiz after midnight' },
  { id: 'early_bird', icon: 'sunny', titleTr: 'Erkenci', titleEn: 'Early Bird', descriptionTr: 'Sabah 7’den önce quiz çözdün', descriptionEn: 'You took a quiz before 7 a.m.' },
  { id: 'weekend_warrior', icon: 'calendar-number', titleTr: 'Hafta Sonu Savaşçısı', titleEn: 'Weekend Warrior', descriptionTr: 'Aynı hafta sonu iki gün de çalıştın', descriptionEn: 'You studied on both days of a weekend' },
  { id: 'cyrillic_friend', icon: 'text', titleTr: 'Kiril Dostu', titleEn: 'Cyrillic Friend', descriptionTr: 'Yazı tercihini Kiril yaptın', descriptionEn: 'You switched to Cyrillic script' },
  { id: 'perfect_game', icon: 'medal', titleTr: 'Tam İsabet', titleEn: 'Bullseye', descriptionTr: 'Bir mini oyunu 10/10 bitirdin', descriptionEn: 'You finished a mini game 10/10' },
];

export interface HiddenInputs {
  quizStarts: readonly Date[];
  scriptPreference: string;
  perfectGames: number;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** Saf: yerel saate göre. Cumartesi + ertesi pazar aynı hafta sonu sayılır. */
export function evaluateHidden({ quizStarts, scriptPreference, perfectGames }: HiddenInputs): Record<HiddenId, boolean> {
  const days = new Set(quizStarts.map(dayKey));
  const weekend = quizStarts.some((start) => {
    if (start.getDay() !== 6) return false;
    const sunday = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    return days.has(dayKey(sunday));
  });
  return {
    night_owl: quizStarts.some((start) => start.getHours() < 4),
    early_bird: quizStarts.some((start) => start.getHours() >= 5 && start.getHours() < 7),
    weekend_warrior: weekend,
    cyrillic_friend: scriptPreference === 'cyrillic',
    perfect_game: perfectGames > 0,
  };
}

/** Bütün aşamalar + gizliler, düz liste: ACHIEVEMENTS kataloğu. */
export function buildAchievements(): Achievement[] {
  const hidden: Achievement[] = HIDDEN.map((spec) => ({
    id: spec.id,
    track: 'hidden',
    tier: 0,
    threshold: 1,
    hidden: true,
    titleTr: spec.titleTr,
    titleEn: spec.titleEn,
    descriptionTr: spec.descriptionTr,
    descriptionEn: spec.descriptionEn,
    icon: spec.icon,
  }));
  return [...buildTierAchievements(), ...hidden];
}

function buildTierAchievements(): Achievement[] {
  return TRACKS.flatMap((track) =>
    track.tiers.map((spec, index) => ({
      id: spec.id,
      track: track.id,
      tier: index + 1,
      threshold: spec.threshold,
      titleTr: spec.titleTr,
      titleEn: spec.titleEn,
      descriptionTr: track.describeTr(spec.threshold),
      descriptionEn: track.describeEn(spec.threshold),
      icon: track.icon,
    })),
  );
}

/** Ölçüye göre hak edilen aşamalar (kalıcı kayda bakmaz). */
export function evaluateTiers(metrics: TrackMetrics): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const track of TRACKS) {
    for (const spec of track.tiers) result[spec.id] = metrics[track.id] >= spec.threshold;
  }
  return result;
}

export interface TrackProgress {
  id: TrackId;
  icon: string;
  nameTr: string;
  nameEn: string;
  value: number;
  /** Açılmış aşama sayısı (0 = hiçbiri). Kalıcı kayıt esas: ölçü düşse de aşama kalır. */
  reached: number;
  tierCount: number;
  /** Sıradaki aşama; hepsi açıldıysa yok. */
  next?: { threshold: number; titleTr: string; titleEn: string; descriptionTr: string; descriptionEn: string };
  /** Bir önceki aşamadan sıradakine ilerleme, 0-1. */
  ratio: number;
}

export function trackProgress(metrics: TrackMetrics, unlockedIds: ReadonlySet<string>): TrackProgress[] {
  return TRACKS.map((track) => {
    const value = metrics[track.id];
    let reached = 0;
    track.tiers.forEach((spec, index) => {
      if (unlockedIds.has(spec.id) || value >= spec.threshold) reached = index + 1;
    });
    const nextSpec = track.tiers[reached];
    const floor = reached > 0 ? track.tiers[reached - 1].threshold : 0;
    const ratio = nextSpec ? Math.min(1, Math.max(0, (value - floor) / (nextSpec.threshold - floor))) : 1;
    return {
      id: track.id,
      icon: track.icon,
      nameTr: track.nameTr,
      nameEn: track.nameEn,
      value,
      reached,
      tierCount: track.tiers.length,
      next: nextSpec
        ? {
            threshold: nextSpec.threshold,
            titleTr: nextSpec.titleTr,
            titleEn: nextSpec.titleEn,
            descriptionTr: track.describeTr(nextSpec.threshold),
            descriptionEn: track.describeEn(nextSpec.threshold),
          }
        : undefined,
      ratio,
    };
  });
}
