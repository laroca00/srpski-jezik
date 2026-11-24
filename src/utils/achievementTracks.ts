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

export type TrackId = 'quizzes' | 'known' | 'streak' | 'perfect' | 'categories' | 'lessons' | 'xp' | 'days' | 'saved';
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
];

/** Bütün aşamalar, düz liste: ACHIEVEMENTS kataloğu. */
export function buildAchievements(): Achievement[] {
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
