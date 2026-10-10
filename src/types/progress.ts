export type ProgressStatus = 'new' | 'learning' | 'known';

/** user_progress satırının düz (UI-dostu) karşılığı. */
export interface UserProgressRecord {
  wordId: string;
  status: ProgressStatus;
  timesReviewed: number;
  lastReviewedAt: Date;
  /** 1-5 */
  confidenceLevel: number;
  dateCreated: Date;
}
