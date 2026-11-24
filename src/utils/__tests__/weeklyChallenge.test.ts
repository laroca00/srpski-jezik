import { CHALLENGES_PER_WEEK, challengeProgress, pickChallenges, weekKey, weekStart } from '@utils/weeklyChallenge';

describe('haftalık meydan okuma', () => {
  it('hafta pazartesi başlar; pazar aynı haftada, pazartesi yeni hafta', () => {
    expect(weekKey(new Date(2026, 10, 24, 23, 0))).toBe('2026-11-23');
    expect(weekKey(new Date(2026, 10, 29, 23, 59))).toBe('2026-11-23');
    expect(weekKey(new Date(2026, 10, 30, 0, 1))).toBe('2026-11-30');
    expect(weekStart(new Date(2027, 0, 3)).getDate()).toBe(28);
  });

  it('her hafta üç farklı tür; aynı hafta aynı üçlü', () => {
    for (let week = 0; week < 40; week++) {
      const key = weekKey(new Date(2026, 0, 5 + week * 7));
      const picked = pickChallenges(key);
      expect(picked).toHaveLength(CHALLENGES_PER_WEEK);
      expect(new Set(picked.map((c) => c.kind)).size).toBe(CHALLENGES_PER_WEEK);
      expect(pickChallenges(key)).toEqual(picked);
    }
  });

  it('haftalar arasında üçlü değişir', () => {
    const sets = new Set(
      Array.from({ length: 20 }, (_, w) =>
        pickChallenges(weekKey(new Date(2026, 0, 5 + w * 7)))
          .map((c) => `${c.kind}${c.target}`)
          .sort()
          .join(),
      ),
    );
    expect(sets.size).toBeGreaterThan(5);
  });

  it('ilerleme: hedefte tamam, oran 1 ile sınırlı', () => {
    const [a, b] = challengeProgress(
      [
        { kind: 'days', target: 5 },
        { kind: 'xp', target: 300 },
      ],
      { days: 5, quizzes: 0, perfect: 0, xp: 450, correct: 0 },
    );
    expect(a).toMatchObject({ done: true, ratio: 1 });
    expect(b).toMatchObject({ done: true, ratio: 1, value: 450 });
    expect(challengeProgress([{ kind: 'quizzes', target: 10 }], { days: 0, quizzes: 4, perfect: 0, xp: 0, correct: 0 })[0]).toMatchObject({ done: false, ratio: 0.4 });
  });
});
