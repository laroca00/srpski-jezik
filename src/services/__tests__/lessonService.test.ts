import { buildUnitStates, findNextLesson } from '@services/lessonService';
import { ALL_LESSONS } from '@data/lessonData';
import type { LessonProgressEntry } from '@/types/lesson';

/**
 * Kilit durumu KAYDEDİLMEZ, ders sırasından türetilir. Bu dosya o türetmeyi
 * sabitliyor — müfredat sırası değişse bile kural aynı kalmalı: ilk ders daima
 * açık, sonraki her ders kendinden öncekine bağlı.
 */
function progressFor(lessonIds: string[]): LessonProgressEntry[] {
  return lessonIds.map((lessonId) => ({
    lessonId,
    completedAt: new Date('2026-09-28T12:00:00Z'),
    bestAccuracy: 100,
    timesCompleted: 1,
    level: 1,
  }));
}

const FIRST = ALL_LESSONS[0].id;
const SECOND = ALL_LESSONS[1].id;
const THIRD = ALL_LESSONS[2].id;

describe('ders kilidi türetme', () => {
  describe('hiç ilerleme yokken', () => {
    const units = buildUnitStates([]);
    const lessons = units.flatMap((unit) => unit.lessons);

    it('yalnızca ilk ders açıktır', () => {
      const unlocked = lessons.filter((state) => !state.isLocked).map((state) => state.lesson.id);
      expect(unlocked).toEqual([FIRST]);
    });

    it('hiçbir ders tamamlanmış değildir', () => {
      expect(lessons.filter((state) => state.isCompleted)).toHaveLength(0);
    });

    it('ilk ünite dışındaki üniteler kilitlidir', () => {
      expect(units[0].isLocked).toBe(false);
      expect(units.slice(1).every((unit) => unit.isLocked)).toBe(true);
    });

    it('sıradaki ders ilk derstir', () => {
      expect(findNextLesson(units)?.lesson.id).toBe(FIRST);
    });
  });

  describe('ilk ders tamamlanınca', () => {
    const units = buildUnitStates(progressFor([FIRST]));
    const lessons = units.flatMap((unit) => unit.lessons);
    const byId = new Map(lessons.map((state) => [state.lesson.id, state]));

    it('ikinci dersin kilidi açılır', () => {
      expect(byId.get(SECOND)?.isLocked).toBe(false);
    });

    it('üçüncü ders hâlâ kilitlidir', () => {
      expect(byId.get(THIRD)?.isLocked).toBe(true);
    });

    it('tamamlanan ders açık ve tamamlanmış görünür', () => {
      expect(byId.get(FIRST)?.isCompleted).toBe(true);
      expect(byId.get(FIRST)?.isLocked).toBe(false);
    });

    it('sıradaki ders ikinci derstir', () => {
      expect(findNextLesson(units)?.lesson.id).toBe(SECOND);
    });

    it('ilk ünitenin ilerleme oranı artar', () => {
      expect(units[0].completedCount).toBe(1);
      expect(units[0].ratio).toBeCloseTo(1 / units[0].totalCount);
    });
  });

  describe('sıra atlanarak tamamlama', () => {
    // Kilit türetildiği için, arada bir ders atlanmışsa sonraki ders yine
    // kapalı kalmalı — kaydedilmiş bir "açık" bayrağı bunu bozabilirdi.
    const units = buildUnitStates(progressFor([FIRST, THIRD]));
    const byId = new Map(units.flatMap((u) => u.lessons).map((s) => [s.lesson.id, s]));

    it('atlanan dersten sonraki ders açık kalır (kendi öncülü bitmiştir)', () => {
      expect(byId.get(SECOND)?.isLocked).toBe(false);
    });

    it('sıradaki ders, tamamlanmamış ilk açık derstir', () => {
      expect(findNextLesson(units)?.lesson.id).toBe(SECOND);
    });
  });

  describe('her şey tamamlanınca', () => {
    const units = buildUnitStates(progressFor(ALL_LESSONS.map((lesson) => lesson.id)));

    it('kilitli ders kalmaz', () => {
      expect(units.flatMap((u) => u.lessons).filter((s) => s.isLocked)).toHaveLength(0);
    });

    it('her ünite %100 olur', () => {
      expect(units.every((unit) => unit.ratio === 1)).toBe(true);
    });

    it('sıradaki ders kalmaz', () => {
      expect(findNextLesson(units)).toBeUndefined();
    });
  });

  describe('bilinmeyen ders kaydı', () => {
    it('müfredattan kalkmış bir ders kaydı çökmeye yol açmaz', () => {
      // İçerik güncellemesinde bir ders silinirse eski kayıt ortada kalır.
      const units = buildUnitStates(progressFor(['silinmis_ders', FIRST]));
      expect(units.flatMap((u) => u.lessons).filter((s) => s.isCompleted)).toHaveLength(1);
    });
  });

  it('en iyi doğruluk ders durumuna taşınır', () => {
    const units = buildUnitStates([
      { lessonId: FIRST, completedAt: new Date(), bestAccuracy: 83, timesCompleted: 2, level: 3 },
    ]);
    const first = units.flatMap((u) => u.lessons).find((s) => s.lesson.id === FIRST);
    expect(first?.bestAccuracy).toBe(83);
  });

  it('ders seviyesi taşınır; tamamlanmamış ders seviye 0 görünür', () => {
    const lessons = buildUnitStates([
      { lessonId: FIRST, completedAt: new Date(), bestAccuracy: 100, timesCompleted: 4, level: 3 },
    ]).flatMap((u) => u.lessons);
    expect(lessons.find((s) => s.lesson.id === FIRST)?.level).toBe(3);
    expect(lessons.find((s) => s.lesson.id === SECOND)?.level).toBe(0);
  });
});
