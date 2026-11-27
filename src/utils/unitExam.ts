import type { GrammarRoute, Unit } from '@/types/lesson';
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

export function unitExamPassed(correct: number, total: number): boolean {
  return total > 0 && Math.round((correct / total) * 100) >= UNIT_EXAM_PASS_PERCENT;
}
