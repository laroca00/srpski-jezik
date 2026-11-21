import {
  buildQuizOptions,
  DIALOGUE_CONTEXT_LINES,
  generateDialogueQuiz,
  generateListeningStoryQuiz,
  generateQuizGroups,
  generateStoryQuiz,
} from '@services/quizService';
import { skillOfType } from '@utils/skills';
import { DIALOGUES } from '@data/dialogueData';
import { STORIES } from '@data/storyData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { AUDIO_TYPES } from '@utils/difficulty';
import type { QuizQuestion, QuizQuestionGroup } from '@/types/quiz';

const VOCABULARY_IDS = new Set(INITIAL_VOCABULARY.map((word) => word.id));
const RUNS = 25;

function questionsOf(groups: QuizQuestionGroup[]): QuizQuestion[] {
  return groups.flatMap((group) => group.questions);
}

describe('diyalog alıştırması', () => {
  it.each(DIALOGUES.map((dialogue) => [dialogue.id, dialogue] as const))('%s: her sorulan replik diyalog sırasıyla sorulur', (_, dialogue) => {
    const askedIndexes = dialogue.lines.flatMap((line, index) => (line.replyDistractors ? [index] : []));
    for (let run = 0; run < RUNS; run++) {
      const replies = questionsOf(generateDialogueQuiz(dialogue)).filter((question) => question.type === 'dialogue_reply');
      expect(replies.map((question) => question.correctAnswer)).toEqual(askedIndexes.map((index) => dialogue.lines[index].serbian));

      replies.forEach((question, order) => {
        const index = askedIndexes[order];
        expect(question.options).toContain(question.correctAnswer);
        expect(new Set(question.options).size).toBe(question.options.length);
        // Bağlam: sorudan hemen önceki replikler, sırasıyla.
        const context = dialogue.lines.slice(Math.max(0, index - DIALOGUE_CONTEXT_LINES), index);
        expect(question.passage?.map((line) => line.text)).toEqual(context.map((line) => line.serbian));
        expect(question.passage?.map((line) => line.isYou)).toEqual(context.map((line) => line.role === 'you'));
      });
    }
  });

  it.each(DIALOGUES.map((dialogue) => [dialogue.id, dialogue] as const))('%s: iki yönde çeviri ve (sesle) dinle-diz sorusu kurulur', (_, dialogue) => {
    for (let run = 0; run < RUNS; run++) {
      const types = generateDialogueQuiz(dialogue).map((group) => group.type);
      expect(types).toEqual(expect.arrayContaining(['translate_bank', 'reverse_bank', 'listen_order']));
      const silent = generateDialogueQuiz(dialogue, { audioEnabled: false });
      expect(silent.some((group) => AUDIO_TYPES.has(group.type))).toBe(false);
    }
  });

  it('çeviri soruları farklı repliklerle kurulur', () => {
    for (const dialogue of DIALOGUES) {
      for (let run = 0; run < RUNS; run++) {
        const tiles = questionsOf(generateDialogueQuiz(dialogue)).filter((question) => question.type !== 'dialogue_reply');
        const ids = tiles.map((question) => question.word.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });

  it('İngilizce profilde açıklama ve konuşan etiketi İngilizce', () => {
    const [dialogue] = DIALOGUES;
    const reply = questionsOf(generateDialogueQuiz(dialogue, { language: 'en' })).find((question) => question.type === 'dialogue_reply');
    const answered = dialogue.lines.find((line) => line.serbian === reply?.correctAnswer);
    expect(reply?.explanation).toContain(answered?.english);
    expect(reply?.passage?.some((line) => line.speaker === dialogue.otherEn)).toBe(true);
  });
});

describe('hikâye alıştırması', () => {
  it.each(STORIES.map((story) => [story.id, story] as const))('%s: anlama soruları hikâye sırasıyla, doğru şıkla', (_, story) => {
    for (const language of ['tr', 'en'] as const) {
      for (let run = 0; run < RUNS; run++) {
        const comprehension = questionsOf(generateStoryQuiz(story, { language })).filter(
          (question) => question.type === 'reading_comprehension',
        );
        expect(comprehension).toHaveLength(story.questions.length);
        comprehension.forEach((question, index) => {
          const source = story.questions[index];
          const options = language === 'en' ? source.optionsEn : source.optionsTr;
          expect(question.correctAnswer).toBe(options[0]);
          expect([...question.options].sort()).toEqual([...options].sort());
          expect(question.contextSentence).toBe(language === 'en' ? source.promptEn : source.promptTr);
          expect(question.passageHighlight).toBe(source.evidence);
          expect(question.passage).toHaveLength(story.sentences.length);
        });
      }
    }
  });

  it.each(STORIES.map((story) => [story.id, story] as const))('%s: iki yönde çeviri sorusu kurulur', (_, story) => {
    for (let run = 0; run < RUNS; run++) {
      const types = generateStoryQuiz(story).map((group) => group.type);
      expect(types).toEqual(expect.arrayContaining(['translate_bank', 'reverse_bank']));
    }
  });
});

describe('dinleyerek anlama', () => {
  it.each(STORIES.map((story) => [story.id, story] as const))('%s: yalnızca anlama soruları, hikâye sırasıyla, metin gösterilmeden', (_, story) => {
    for (let run = 0; run < RUNS; run++) {
      const groups = generateListeningStoryQuiz(story, { language: 'tr' });
      // Çeviri adımı yok: çeviri soruları metni gösterirdi.
      expect(groups.map((group) => group.type)).toEqual(story.questions.map(() => 'listening_comprehension'));
      expect(groups.every((group) => group.stage === 'listening')).toBe(true);
      questionsOf(groups).forEach((question, index) => {
        const item = story.questions[index];
        expect(question.correctAnswer).toBe(item.optionsTr[0]);
        expect([...question.options].sort()).toEqual([...item.optionsTr].sort());
        expect(question.contextSentence).toBe(item.promptTr);
        expect(question.passage).toBeUndefined();
        expect(question.passageHighlight).toBeUndefined();
        // Yeniden dinleme: hikâyenin bütün cümleleri, sırasıyla.
        expect(question.listeningText).toBe(story.sentences.map((sentence) => sentence.serbian).join(' '));
        // Kanıt cümlesi ancak açıklamada (cevaptan sonra) görünür.
        expect(question.explanation).toContain(story.sentences[item.evidence].serbian);
      });
    }
  });

  it('İngilizce arayüzde soru ve şıklar İngilizce', () => {
    const [story] = STORIES;
    const [question] = questionsOf(generateListeningStoryQuiz(story, { language: 'en' }));
    expect(question.contextSentence).toBe(story.questions[0].promptEn);
    expect(question.correctAnswer).toBe(story.questions[0].optionsEn[0]);
  });

  it('cevaplar dinleme becerisine yazılır, okumaya değil', () => {
    expect(skillOfType('listening_comprehension')).toBe('listening');
    expect(skillOfType('reading_comprehension')).toBe('reading');
  });

  it('buildQuizOptions dinleme kimliğini taşır; bilinmeyen kimlik boş oturum', () => {
    const [story] = STORIES;
    const groups = generateQuizGroups([], buildQuizOptions([], 'latin', { language: 'tr', listeningStoryId: story.id }));
    expect(groups).toHaveLength(story.questions.length);
    expect(groups.every((group) => group.type === 'listening_comprehension')).toBe(true);
    expect(generateQuizGroups([], { listeningStoryId: 'yok' })).toEqual([]);
  });
});

describe('okuma soruları ve kelime istatistiği', () => {
  it('okuma sorularının kelime kimliği kelime listesinde yoktur (istatistik ve tekrar kaydı kirlenmesin)', () => {
    const all = [...DIALOGUES.flatMap((d) => questionsOf(generateDialogueQuiz(d))), ...STORIES.flatMap((s) => questionsOf(generateStoryQuiz(s)))];
    expect(all.length).toBeGreaterThan(0);
    for (const question of all) expect(VOCABULARY_IDS.has(question.word.id)).toBe(false);
  });

  it('buildQuizOptions okuma kimliğini soru üreticisine taşır', () => {
    const [dialogue] = DIALOGUES;
    const [story] = STORIES;
    const dialogueGroups = generateQuizGroups([], buildQuizOptions([], 'latin', { language: 'tr', dialogueId: dialogue.id }));
    const storyGroups = generateQuizGroups([], buildQuizOptions([], 'latin', { language: 'tr', storyId: story.id }));
    expect(dialogueGroups.some((group) => group.type === 'dialogue_reply')).toBe(true);
    expect(storyGroups.some((group) => group.type === 'reading_comprehension')).toBe(true);
  });

  it('bilinmeyen kimlik boş oturum üretir, çökmez', () => {
    expect(generateQuizGroups([], { dialogueId: 'yok' })).toEqual([]);
    expect(generateQuizGroups([], { storyId: 'yok' })).toEqual([]);
  });
});
