import { UNITS } from '@data/lessonData';
import { EXAM_PASS_ACCURACY } from '@services/examService';
import { HIDDEN, TRACKS, buildAchievements, evaluateHidden, evaluateTiers, trackProgress, type TrackMetrics } from '@utils/achievementTracks';

const zero: TrackMetrics = { quizzes: 0, known: 0, streak: 0, perfect: 0, categories: 0, lessons: 0, xp: 0, days: 0, saved: 0, games: 0, grammar: 0, exam: 0 };

describe('kademeli başarımlar', () => {
  it('ilk sürümün 6 kimliği korunur (kazanılmış kayıtlar geçerli kalsın)', () => {
    const ids = new Set(buildAchievements().map((a) => a.id));
    for (const legacy of ['first_quiz', 'perfect_quiz', 'streak_3', 'words_known_50', 'category_master', 'quiz_marathon_10']) {
      expect(ids.has(legacy)).toBe(true);
    }
  });

  it('kimlikler tekil, en az 40 başarım, her yolda 3-5 aşama ve artan eşik', () => {
    const all = buildAchievements();
    expect(new Set(all.map((a) => a.id)).size).toBe(all.length);
    expect(all.length).toBeGreaterThanOrEqual(40);
    for (const track of TRACKS) {
      expect(track.tiers.length).toBeGreaterThanOrEqual(3);
      expect(track.tiers.length).toBeLessThanOrEqual(5);
      track.tiers.forEach((spec, i) => i > 0 && expect(spec.threshold).toBeGreaterThan(track.tiers[i - 1].threshold));
    }
  });

  it('eşikte açılır, bir eksikte açılmaz', () => {
    expect(evaluateTiers({ ...zero, quizzes: 10 }).quiz_marathon_10).toBe(true);
    expect(evaluateTiers({ ...zero, quizzes: 9 }).quiz_marathon_10).toBe(false);
    expect(evaluateTiers({ ...zero, streak: 30 })).toMatchObject({ streak_3: true, streak_7: true, streak_30: true, streak_100: false });
  });

  it('ilerleme: önceki aşamadan sıradakine oran, sıradaki aşama', () => {
    const quizzes = trackProgress({ ...zero, quizzes: 30 }, new Set()).find((t) => t.id === 'quizzes')!;
    expect(quizzes.reached).toBe(2);
    expect(quizzes.next?.threshold).toBe(50);
    expect(quizzes.ratio).toBeCloseTo(0.5);
  });

  it('kalıcı kayıt ölçü düşse de aşamayı korur; hepsi açılınca next yok', () => {
    const streak = trackProgress({ ...zero, streak: 0 }, new Set(['streak_3', 'streak_7'])).find((t) => t.id === 'streak')!;
    expect(streak.reached).toBe(2);
    const saved = trackProgress({ ...zero, saved: 120 }, new Set()).find((t) => t.id === 'saved')!;
    expect(saved.reached).toBe(saved.tierCount);
    expect(saved.next).toBeUndefined();
    expect(saved.ratio).toBe(1);
  });
});

describe('gizli başarımlar', () => {
  const none = { quizStarts: [] as Date[], scriptPreference: 'latin', perfectGames: 0 };

  it('katalogda gizli olarak işaretli', () => {
    const hidden = buildAchievements().filter((a) => a.hidden);
    expect(hidden.map((a) => a.id).sort()).toEqual(HIDDEN.map((h) => h.id).sort());
  });

  it('gece ve sabah saatleri, sınırlarda doğru', () => {
    expect(evaluateHidden({ ...none, quizStarts: [new Date(2026, 10, 24, 3, 59)] }).night_owl).toBe(true);
    expect(evaluateHidden({ ...none, quizStarts: [new Date(2026, 10, 24, 4, 0)] }).night_owl).toBe(false);
    expect(evaluateHidden({ ...none, quizStarts: [new Date(2026, 10, 24, 6, 30)] }).early_bird).toBe(true);
    expect(evaluateHidden({ ...none, quizStarts: [new Date(2026, 10, 24, 7, 0)] }).early_bird).toBe(false);
  });

  it('hafta sonu: cumartesi ve ertesi pazar; ayrı hafta sonları sayılmaz', () => {
    const sat = new Date(2026, 10, 28, 12);
    const sun = new Date(2026, 10, 29, 12);
    const nextSun = new Date(2026, 11, 6, 12);
    expect(evaluateHidden({ ...none, quizStarts: [sat, sun] }).weekend_warrior).toBe(true);
    expect(evaluateHidden({ ...none, quizStarts: [sat, nextSun] }).weekend_warrior).toBe(false);
  });

  it('Kiril tercihi ve kusursuz oyun', () => {
    expect(evaluateHidden({ ...none, scriptPreference: 'cyrillic' }).cyrillic_friend).toBe(true);
    expect(evaluateHidden({ ...none, scriptPreference: 'both' }).cyrillic_friend).toBe(false);
    expect(evaluateHidden({ ...none, perfectGames: 1 }).perfect_game).toBe(true);
  });
});

describe('dilbilgisi yolu', () => {
  it('son aşama müfredattaki dilbilgisi dersi sayısını geçmez (yoksa hiç açılmazdı)', () => {
    const total = UNITS.flatMap((unit) => unit.lessons).filter((lesson) => lesson.grammarRoute !== undefined).length;
    const grammar = TRACKS.find((track) => track.id === 'grammar')!;
    expect(grammar.tiers[grammar.tiers.length - 1].threshold).toBeLessThanOrEqual(total);
  });
});

describe('sınav yolu', () => {
  it('eşik sınavın geçme puanıyla aynı: %70 açar, %69 açmaz', () => {
    const zeroMetrics = { quizzes: 0, known: 0, streak: 0, perfect: 0, categories: 0, lessons: 0, xp: 0, days: 0, saved: 0, games: 0, grammar: 0, exam: 0 };
    expect(evaluateTiers({ ...zeroMetrics, exam: 70 }).exam_70).toBe(true);
    expect(evaluateTiers({ ...zeroMetrics, exam: 69 }).exam_70).toBe(false);
    expect(evaluateTiers({ ...zeroMetrics, exam: 100 }).exam_100).toBe(true);
    expect(TRACKS.find((track) => track.id === 'exam')!.tiers[0].threshold).toBe(EXAM_PASS_ACCURACY);
  });
});
