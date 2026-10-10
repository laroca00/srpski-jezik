import { getSetting, saveSetting } from './settingsService';
import { getAllProgress } from './progressService';
import { recordQuizHistory } from './quizService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { VocabularyItem } from '@/types/vocabulary';
import type { QuizResultSummary } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import { meaningOf } from '@utils/localize';

const KEY_BEST = 'timedMatch.best';
export const TIMED_MATCH_ID = 'timed_match';
export const TIMED_MATCH_DURATION_MS = 60_000;
export const TIMED_MATCH_BOARD_SIZE = 5;
/** Çift başına XP — hızlı turda soru başına XP'den düşük, çünkü tek dokunuşluk tanıma. */
export const TIMED_MATCH_XP_PER_PAIR = 2;
/** Kısa kelimeler: uzun ifadeler (ör. "Drago mi je") dar kutucuğa sığmıyor. */
const MAX_LABEL_LENGTH = 16;
const MIN_STUDIED_POOL = 10;

/**
 * Hızlı turun kelime havuzu: çalışılmış kelimeler yeterliyse onlar (bildiğin
 * kelimelerde hız kazanmak), değilse bütün liste.
 */
export async function getTimedMatchPool(language: AppLanguage): Promise<VocabularyItem[]> {
  const fits = (word: VocabularyItem) => word.serbian.length <= MAX_LABEL_LENGTH && meaningOf(word, language).length <= MAX_LABEL_LENGTH;
  const studied = new Set((await getAllProgress()).map((record) => record.wordId));
  const studiedWords = INITIAL_VOCABULARY.filter((word) => studied.has(word.id) && fits(word));
  return studiedWords.length >= MIN_STUDIED_POOL ? studiedWords : INITIAL_VOCABULARY.filter(fits);
}

export async function getTimedMatchBest(): Promise<number> {
  return Number((await getSetting(KEY_BEST)) ?? '0');
}

/** Sonucu kaydeder; yeni rekorsa true. XP quiz geçmişine yazılır (toplam XP'nin tek kaynağı). */
export async function recordTimedMatch(pairs: number, mistakes: number): Promise<boolean> {
  const best = await getTimedMatchBest();
  const isRecord = pairs > best;
  if (isRecord) await saveSetting(KEY_BEST, String(pairs));
  if (pairs > 0) {
    const total = pairs + mistakes;
    const summary: QuizResultSummary = {
      categoryId: TIMED_MATCH_ID,
      totalQuestions: total,
      correctCount: pairs,
      incorrectCount: mistakes,
      skippedCount: 0,
      accuracy: Math.round((pairs / total) * 100),
      xpEarned: pairs * TIMED_MATCH_XP_PER_PAIR,
      perfectBonusXp: 0,
      isPerfect: false,
      answers: [],
    };
    await recordQuizHistory(summary, TIMED_MATCH_DURATION_MS / 1000);
  }
  return isRecord;
}
