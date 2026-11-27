import { getAllProgress } from './progressService';
import { getAllWordStats, getWeakWordIds } from './wordStatsService';
import { getConfusionPairs } from './learningSignalsService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { activeLapses, rankForPractice } from '@utils/memory';
import { isWeak } from '@utils/weakWords';
import { shuffle } from '@utils/randomizers';
import { skillDrillName } from '@utils/mastery';
import { QUESTIONS_PER_QUIZ } from '@utils/constants';
import type { Messages } from '@/i18n';
import { MISTAKE_BOOK_QUIZ_ID } from './mistakeBookService';

/** Pratik quizinin quiz geçmişindeki "kategori" kimliği — gerçek bir kategori değil. */
export const PRACTICE_QUIZ_ID = 'practice';
/** word_match bloğu 4 kelime ister; altında pratik kurulmaz, dolgu yapılır. */
const PRACTICE_MIN_WORDS = 8;

/**
 * Pratik oturumunun kelimeleri: çalışılmış (kaydı olan) kelimeler arasından
 * hafıza gücü en düşük olanlar; quizde yanlış yapılanlar öne çekilir
 * (bkz. utils/memory.ts rankForPractice).
 *
 * Yeterli çalışılmış kelime yoksa kelime listesinin başından dolgu yapılır.
 * Bu bir kilitlenmeyi önlüyor: pratik canı geri kazanmanın yolu; hiç kelime
 * çalışmamış ve canı bitmiş bir kullanıcı pratik de yapamasaydı uygulama
 * kullanılamaz hâle gelirdi.
 */
export async function getPracticeWordIds(now: number = Date.now()): Promise<string[]> {
  const [progress, stats] = await Promise.all([getAllProgress(), getAllWordStats()]);
  const lapses = new Map(stats.map((stat) => [stat.wordId, activeLapses(stat.incorrectCount, stat.consecutiveCorrect)]));
  const weakIds = new Set(stats.filter(isWeak).map((stat) => stat.wordId));

  const candidates = progress.map((record) => ({
    wordId: record.wordId,
    confidence: record.confidenceLevel,
    lapses: lapses.get(record.wordId) ?? 0,
    lastReviewedAt: record.lastReviewedAt.getTime(),
    weak: weakIds.has(record.wordId),
  }));
  // Quizde görülüp kart çalışılmamış zayıf kelimeler de aday (kaydı olmayabilir).
  for (const wordId of weakIds) {
    if (!candidates.some((candidate) => candidate.wordId === wordId)) {
      candidates.push({ wordId, confidence: 1, lapses: lapses.get(wordId) ?? 0, lastReviewedAt: 0, weak: true });
    }
  }

  const ranked = rankForPractice(candidates, now, QUESTIONS_PER_QUIZ);
  if (ranked.length >= PRACTICE_MIN_WORDS) return ranked;

  const chosen = new Set(ranked);
  const filler = INITIAL_VOCABULARY.slice(0, 20).filter((word) => !chosen.has(word.id));
  return [...ranked, ...shuffle(filler).slice(0, PRACTICE_MIN_WORDS - ranked.length).map((word) => word.id)];
}

/**
 * Gerçek kategori olmayan quiz kaynaklarının adı (pratik, hızlı tur, eski
 * zayıf kelime quizi). Kategori ya da ünite değilse undefined döner.
 */
export function specialQuizName(t: Messages, categoryId: string): string | undefined {
  if (categoryId === PRACTICE_QUIZ_ID) return t.quizNames.practice;
  if (categoryId === MISTAKES_QUIZ_ID) return t.quizNames.mistakes;
  if (categoryId === MISTAKE_BOOK_QUIZ_ID) return t.quizNames.mistakeBook;
  if (categoryId === 'timed_match') return t.quizNames.timedMatch;
  if (categoryId === PRESENT_QUIZ_ID) return t.quizNames.present;
  if (categoryId === 'a1_exam') return t.quizNames.exam;
  const drill = skillDrillName(t, categoryId);
  if (drill) return drill;
  // 29 Eylül'deki ara sürümün kimliği; geçmiş kayıtlarda kalmış olabilir.
  if (categoryId === 'weak_words') return t.quizNames.weakWords;
  return undefined;
}

/**
 * Quiz sekmesindeki prezent quizinin kimliği. Kelimeleri fiil kategorisidir
 * ama ayrı tutulur: "Yeni Quiz" fiil kategori quizini değil yine bunu açmalı.
 */
export const PRESENT_QUIZ_ID = 'present';
/** Prezent quizinin kelime kaynağı — çekimi olan 40 fiilin hepsi burada. */
export const PRESENT_QUIZ_CATEGORY = 'verbs';

/** Hata pratiğinin quiz geçmişindeki kimliği — pratik gibi gerçek bir kategori değil. */
export const MISTAKES_QUIZ_ID = 'mistakes';

/**
 * Hata pratiğinin kelimeleri: en sık karıştırılan çiftlerin İKİ tarafı da
 * (kafa ile birlikte voda da gelir — ayrımı öğreten, ikisini yan yana
 * görmek), sonra zayıf kelimeler. Yetmezse pratikteki gibi dolgu yapılır.
 */
export async function getMistakeWordIds(): Promise<string[]> {
  const [pairs, weakIds] = await Promise.all([getConfusionPairs(6), getWeakWordIds(QUESTIONS_PER_QUIZ)]);
  const chosen = new Set<string>();
  for (const pair of pairs) {
    for (const wordId of pair.wordIds) {
      if (chosen.size < QUESTIONS_PER_QUIZ) chosen.add(wordId);
    }
  }
  for (const wordId of weakIds) {
    if (chosen.size < QUESTIONS_PER_QUIZ) chosen.add(wordId);
  }
  if (chosen.size < PRACTICE_MIN_WORDS) {
    const filler = shuffle(INITIAL_VOCABULARY.slice(0, 20).filter((word) => !chosen.has(word.id)));
    for (const word of filler.slice(0, PRACTICE_MIN_WORDS - chosen.size)) chosen.add(word.id);
  }
  return Array.from(chosen);
}
