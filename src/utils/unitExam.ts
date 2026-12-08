import type { GrammarRoute, Unit, UnitState } from '@/types/lesson';
import type { PathNodeState } from './lessonPath';
import { ALL_LESSONS, UNITS } from '@data/lessonData';

/**
 * Ünite sonu sınavı (backlog Ö6): tekrar dersi olan her ünitenin ardından 15 soruluk
 * karma sınav. Kelimeler ünitenin kendi kelimeleri; dilbilgisi yalnızca o üniteye
 * kadar (ünite dahil) dersi gelmiş konulardan. Saf kurgu burada; sorular
 * quizService.unitExamQuestions'tan.
 */
export const UNIT_EXAM_LENGTH = 15;
/** Dilbilgisi en fazla bu kadar; kalan sorular kelime (sınavın omurgası ünitenin kelimeleri). */
export const UNIT_EXAM_GRAMMAR_MAX = 6;
/** Konu başına en fazla (aynı kuralı üç kez sormak bir şey ölçmez). */
export const UNIT_EXAM_GRAMMAR_PER_TYPE = 2;
export const UNIT_EXAM_PASS_PERCENT = 80;

/** Sınavı olan üniteler: tekrar dersi olanlar (sınav tekrarın ardından gelir). */
export function hasUnitExam(unit: Unit): boolean {
  return unit.lessons.some((lesson) => lesson.kind === 'review');
}

export const UNIT_EXAM_UNITS: readonly Unit[] = UNITS.filter(hasUnitExam);

/** Ünitenin kelime ve tekrar derslerindeki kelimeler, tekrarsız. */
export function unitExamWordIds(unit: Unit): string[] {
  const ids = unit.lessons.filter((lesson) => lesson.kind === 'vocabulary' || lesson.kind === 'review').flatMap((lesson) => lesson.wordIds);
  return [...new Set(ids)];
}

/** Ünitenin son dersine kadar (dahil) dersi gelmiş dilbilgisi konuları. */
export function taughtRoutesThrough(unitId: string): Set<GrammarRoute> {
  const unit = UNITS.find((item) => item.id === unitId);
  const last = unit?.lessons[unit.lessons.length - 1];
  const end = last ? ALL_LESSONS.findIndex((lesson) => lesson.id === last.id) : -1;
  const routes = new Set<GrammarRoute>();
  ALL_LESSONS.slice(0, end + 1).forEach((lesson) => {
    if (lesson.kind === 'grammar' && lesson.grammarRoute) routes.add(lesson.grammarRoute);
  });
  return routes;
}

/** Kelimenin ilk geçtiği dersin ALL_LESSONS sırası (tanıtıldığı ders; sonraki tekrarlar değil). */
let firstLessonIndex: Map<string, number> | null = null;
function firstLessonOf(wordId: string): number {
  if (!firstLessonIndex) {
    const map = new Map<string, number>();
    ALL_LESSONS.forEach((lesson, index) => lesson.wordIds.forEach((id) => map.has(id) || map.set(id, index)));
    firstLessonIndex = map;
  }
  return firstLessonIndex.get(wordId) ?? -1;
}

/**
 * Havuzdaki en geç tanıtılan kelimenin dersine kadar (dahil) dersi gelmiş dilbilgisi
 * konuları. Karışık quiz ve tekrar, kelimeye bağlı olmayan konuları (zamir, sayı,
 * olumsuzluk, hâllerde sıfat) yalnızca bunlardan sorar: 3. ünitenin sayılarıyla
 * yapılan quizde "pet stolova" henüz öğretilmedi. Kelimenin İLK dersi sayılır:
 * alışveriş kelimeleri 31. ünitenin tekrarında yeniden geçiyor, alışveriş kategori
 * quizi bu yüzden sayıları açmamalı. Hiçbir derste geçmeyen kelime bir şey açmaz.
 */
export function taughtRoutesForWords(wordIds: readonly string[]): Set<GrammarRoute> {
  const end = wordIds.reduce((latest, id) => Math.max(latest, firstLessonOf(id)), -1);
  const routes = new Set<GrammarRoute>();
  ALL_LESSONS.slice(0, end + 1).forEach((lesson) => {
    if (lesson.kind === 'grammar' && lesson.grammarRoute) routes.add(lesson.grammarRoute);
  });
  return routes;
}

export function unitExamPassed(correct: number, total: number): boolean {
  return total > 0 && Math.round((correct / total) * 100) >= UNIT_EXAM_PASS_PERCENT;
}

export interface ExamScore {
  correct: number;
  total: number;
}

/**
 * Ünite sayfasındaki sınav kartının durumu: puan varsa geçti / tekrar et (%80 altı),
 * yoksa tekrar dersi bittiyse açık, bitmediyse kilitli. Seviye testiyle atlanan
 * ünitede tekrar dersi tamamlanmış sayıldığı için sınav açıktır.
 */
export type UnitExamStatus = 'locked' | 'open' | 'passed' | 'retry';

export function unitExamStatus(reviewCompleted: boolean, best: ExamScore | null): UnitExamStatus {
  if (best && best.total > 0) return unitExamPassed(best.correct, best.total) ? 'passed' : 'retry';
  return reviewCompleted ? 'open' : 'locked';
}

/** Kimlik başına en iyi sonuç (oran, eşitse çok soru). Boş sınav (total 0) sayılmaz. */
export function bestExamScores(rows: readonly (ExamScore & { id: string })[]): Map<string, ExamScore> {
  const best = new Map<string, ExamScore>();
  for (const { id, correct, total } of rows) {
    if (total <= 0) continue;
    const current = best.get(id);
    const better = !current || correct * current.total > current.correct * total || (correct * current.total === current.correct * total && total > current.total);
    if (better) best.set(id, { correct, total });
  }
  return best;
}

export interface UnitExamStop {
  /** Yoldaki durağın durumu: kilitli, açık (girilmedi ya da %80 altı) ya da bitmiş (geçti). */
  state: Exclude<PathNodeState, 'current'>;
  /** En iyi puan (yüzde); hiç girilmediyse null. */
  bestPercent: number | null;
}

/**
 * Ders yolundaki sınav durağı (Aralık kuyruğu B2): ünitenin en üstünde,
 * tekrar dersinin ardından. Ünite sayfasındaki kartla aynı kural
 * (`unitExamStatus`, tekrar dersi bitmeden kilitli). Sınavı olmayan ünitede null.
 */
export function unitExamStop(unitState: UnitState, best: ExamScore | null): UnitExamStop | null {
  if (!hasUnitExam(unitState.unit)) return null;
  const reviewCompleted = unitState.lessons.some((state) => state.lesson.kind === 'review' && state.isCompleted);
  const status = unitExamStatus(reviewCompleted, best);
  const state = status === 'locked' ? 'locked' : status === 'passed' ? 'done' : 'open';
  const bestPercent = best && best.total > 0 ? Math.round((best.correct / best.total) * 100) : null;
  return { state, bestPercent };
}
