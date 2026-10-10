export type AchievementId =
  | 'first_quiz'
  | 'perfect_quiz'
  | 'streak_3'
  | 'words_known_50'
  | 'category_master'
  | 'quiz_marathon_10';

export interface Achievement {
  id: AchievementId;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  /** @expo/vector-icons Ionicons ismi */
  icon: string;
}

export interface AchievementProgress {
  achievement: Achievement;
  isUnlocked: boolean;
  /** Kalıcı kayıttan gelir; henüz açılmamışsa (veya eski kayıtlarda yoksa) undefined. */
  unlockedAt?: Date;
}
