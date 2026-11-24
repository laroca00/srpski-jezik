/** Kademe kimliği (bkz. utils/achievementTracks); ilk sürümün 6 kimliği de aralarında. */
export type AchievementId = string;

export interface Achievement {
  id: AchievementId;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  /** @expo/vector-icons Ionicons ismi */
  icon: string;
  /** Ait olduğu yol ve aşama (1 = bronz). */
  track: string;
  tier: number;
  threshold: number;
  /** Gizli başarım: açılana kadar başlık ve koşul gösterilmez. */
  hidden?: boolean;
}

export interface AchievementProgress {
  achievement: Achievement;
  isUnlocked: boolean;
  /** Kalıcı kayıttan gelir; henüz açılmamışsa (veya eski kayıtlarda yoksa) undefined. */
  unlockedAt?: Date;
}
