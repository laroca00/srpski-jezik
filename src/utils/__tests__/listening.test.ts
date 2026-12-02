import { ALL_LESSONS } from '@data/lessonData';
import { STORIES } from '@data/storyData';
import { LISTENING_GAP_MS, LISTENING_RATE, LISTENING_SLOW_RATE, listeningLessons, listeningRate, listeningSourceId, nextSentence } from '@utils/listening';

describe('dinleme hızı', () => {
  it('normal hız kelime sesiyle aynı (0.85) ve ayardaki oynatma hızıyla çarpılır', () => {
    expect(LISTENING_RATE).toBe(0.85);
    expect(listeningRate(1, false)).toBeCloseTo(0.85);
    expect(listeningRate(1.5, false)).toBeCloseTo(1.275);
    expect(listeningRate(0.75, false)).toBeCloseTo(0.6375);
  });

  it('yavaş her zaman normalden yavaş ve en fazla 0.6', () => {
    expect(LISTENING_SLOW_RATE).toBe(0.6);
    expect(listeningRate(1, true)).toBeCloseTo(0.6);
    expect(listeningRate(1.5, true)).toBeCloseTo(0.6);
    // 0.75 × 0.85 = 0.6375: yavaş yine 0.6, normalden yavaş.
    expect(listeningRate(0.75, true)).toBeCloseTo(0.6);
    for (const rate of [0.75, 1, 1.25, 1.5]) expect(listeningRate(rate, true)).toBeLessThanOrEqual(listeningRate(rate, false));
  });

  it('cümleler arasında kısa bir sessizlik var', () => {
    expect(LISTENING_GAP_MS).toBeGreaterThanOrEqual(300);
    expect(LISTENING_GAP_MS).toBeLessThanOrEqual(1500);
  });
});

describe('sıradaki cümle', () => {
  it('son cümleden sonra durur', () => {
    expect(nextSentence(0, 7)).toBe(1);
    expect(nextSentence(5, 7)).toBe(6);
    expect(nextSentence(6, 7)).toBeNull();
    expect(nextSentence(0, 1)).toBeNull();
  });
});

describe('dinleme dersleri', () => {
  const lessons = listeningLessons(ALL_LESSONS);

  it('müfredattaki 22 hikâyenin tamamı ve (29 Kasım) anlama sorusu yazılmış 6 diyalog, müfredat sırasıyla', () => {
    expect(lessons).toHaveLength(28);
    expect(lessons.slice(0, 3).map((lesson) => lesson.id)).toEqual(['u2_story', 'u3_story', 'u4_story']);
    const stories = lessons.filter((lesson) => lesson.kind === 'story');
    expect(new Set(stories.map((lesson) => lesson.storyId))).toEqual(new Set(STORIES.map((story) => story.id)));
    expect(lessons.filter((lesson) => lesson.kind === 'dialogue').map((lesson) => lesson.id)).toEqual(['u7_d1', 'u7_d2', 'u7_d3', 'u7_d4', 'u9_d1', 'u27_d1']);
    const order = ALL_LESSONS.map((lesson) => lesson.id);
    expect(lessons.map((lesson) => order.indexOf(lesson.id))).toEqual([...lessons.map((lesson) => order.indexOf(lesson.id))].sort((a, b) => a - b));
  });

  it('dersin dinleme kimliği: hikâyede storyId, diyalogda dialogueId', () => {
    expect(lessons.map((lesson) => listeningSourceId(lesson)).filter((id) => id?.startsWith('d_'))).toEqual(['d_restaurant', 'd_doctor', 'd_shopping', 'd_directions', 'd_cafe', 'd_airport']);
  });
});
