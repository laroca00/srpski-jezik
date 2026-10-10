import {
  applyAnswer,
  EMPTY_COUNTER,
  levelProgress,
  pickWeeklyFeedback,
  skillOfType,
  skillScore,
  type SkillCounter,
} from '@utils/skills';

const answerMany = (counter: SkillCounter, results: boolean[]) => results.reduce(applyAnswer, counter);

describe('beceri puanı', () => {
  it('az kanıtta puan düşük kalır: 3/3 doğru "%100 dinleme" değildir', () => {
    const three = answerMany(EMPTY_COUNTER, [true, true, true]);
    expect(skillScore(three)).toBeLessThan(0.2);
    const forty = answerMany(EMPTY_COUNTER, Array.from({ length: 40 }, () => true));
    expect(skillScore(forty)).toBeGreaterThan(0.95);
  });

  it('hiç cevap yoksa 0', () => {
    expect(skillScore(EMPTY_COUNTER)).toBe(0);
  });

  it('yakın geçmiş eski hatalardan ağır basar', () => {
    const oldMistakes = answerMany(EMPTY_COUNTER, [...Array.from({ length: 30 }, () => false), ...Array.from({ length: 40 }, () => true)]);
    const recentMistakes = answerMany(EMPTY_COUNTER, [...Array.from({ length: 40 }, () => true), ...Array.from({ length: 30 }, () => false)]);
    expect(skillScore(oldMistakes)).toBeGreaterThan(skillScore(recentMistakes));
    expect(oldMistakes.answered).toBe(70);
  });

  it('soru tipleri doğru beceriye yazılır, kelime soruları hiçbirine yazılmaz', () => {
    expect(skillOfType('conjugation')).toBe('grammar');
    expect(skillOfType('accusative')).toBe('grammar');
    expect(skillOfType('dictation')).toBe('listening');
    expect(skillOfType('pronunciation')).toBe('listening');
    expect(skillOfType('script_match')).toBe('reading');
    expect(skillOfType('multiple_choice')).toBeNull();
    // Konuşma puanlanmaz: kapsam olarak ayrıca sayılır.
    expect(skillOfType('speak')).toBeNull();
  });
});

describe('seviye hâkimiyeti', () => {
  it('beceriler ve müfredatın düz ortalaması — tek beceriyle seviye bitmez', () => {
    const onlyVocabulary = { vocabulary: 1, grammar: 0, listening: 0, speaking: 0, reading: 0, curriculum: 0 };
    expect(levelProgress(onlyVocabulary)).toBeCloseTo(1 / 6);
    expect(levelProgress({ vocabulary: 1, grammar: 1, listening: 1, speaking: 1, reading: 1, curriculum: 1 })).toBe(1);
  });
});

describe('haftalık geri bildirim', () => {
  it('önce öğrenilen kelime, sonra düzen; en fazla iki cümle', () => {
    const feedback = pickWeeklyFeedback({
      newWordsThisWeek: 37,
      activeDaysThisWeek: 5,
      weakestSkill: { skill: 'listening', score: 0.3 },
    });
    expect(feedback).toEqual([
      { kind: 'newWords', count: 37 },
      { kind: 'activeDays', count: 5 },
    ]);
  });

  it('zayıf beceri yalnızca gerçekten zayıfsa önerilir', () => {
    expect(pickWeeklyFeedback({ newWordsThisWeek: 0, activeDaysThisWeek: 1, weakestSkill: { skill: 'grammar', score: 0.4 } })).toEqual([
      { kind: 'weakSkill', skill: 'grammar' },
    ]);
    expect(pickWeeklyFeedback({ newWordsThisWeek: 0, activeDaysThisWeek: 1, weakestSkill: { skill: 'grammar', score: 0.8 } })).toEqual([
      { kind: 'start' },
    ]);
  });
});
