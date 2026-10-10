import { DIALOGUES, getDialogueById } from '@data/dialogueData';
import { STORIES, getStoryById } from '@data/storyData';
import { toCyrillic, toLatin } from '@utils/transliterate';
import { isOrderableSentence } from '@utils/sentenceOrder';

/** Kiril gösterim anında türetildiği için her Sırpça metin gidiş-dönüşte kayıpsız olmalı (bkz. utils/transliterate.ts). */
function expectLosslessScript(text: string) {
  expect(toLatin(toCyrillic(text))).toBe(text);
}

describe('diyaloglar', () => {
  it('kimlikler benzersizdir ve bulunur', () => {
    const ids = DIALOGUES.map((dialogue) => dialogue.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(getDialogueById(id)?.id).toBe(id);
  });

  it.each(DIALOGUES.map((dialogue) => [dialogue.id, dialogue] as const))('%s: iki taraf da konuşur, her replik iki dile çevrilidir', (_, dialogue) => {
    expect(dialogue.lines.length).toBeGreaterThanOrEqual(6);
    expect(dialogue.lines.some((line) => line.role === 'you')).toBe(true);
    expect(dialogue.lines.some((line) => line.role === 'other')).toBe(true);
    for (const text of [dialogue.titleTr, dialogue.titleEn, dialogue.sceneTr, dialogue.sceneEn, dialogue.otherTr, dialogue.otherEn]) {
      expect(text.trim()).not.toBe('');
    }
    for (const line of dialogue.lines) {
      expect(line.serbian.trim()).not.toBe('');
      expect(line.turkish.trim()).not.toBe('');
      expect(line.english.trim()).not.toBe('');
      expectLosslessScript(line.serbian);
    }
  });

  it.each(DIALOGUES.map((dialogue) => [dialogue.id, dialogue] as const))('%s: "sıradaki cevap" sorusunun tek doğru cevabı var', (_, dialogue) => {
    const asked = dialogue.lines.filter((line) => line.replyDistractors);
    // Alıştırmanın omurgası bu sorular; bir diyalogda en az 3 tane olmalı.
    expect(asked.length).toBeGreaterThanOrEqual(3);
    dialogue.lines.forEach((line, index) => {
      if (!line.replyDistractors) return;
      // Yalnızca öğrencinin repliği sorulur ve sorudan önce bağlam olmalı.
      expect(line.role).toBe('you');
      expect(index).toBeGreaterThan(0);
      expect(line.replyDistractors.length).toBeGreaterThanOrEqual(2);
      const options = [line.serbian, ...line.replyDistractors];
      expect(new Set(options).size).toBe(options.length);
      line.replyDistractors.forEach(expectLosslessScript);
    });
  });

  it.each(DIALOGUES.map((dialogue) => [dialogue.id, dialogue] as const))('%s: çeviri alıştırmasına yetecek kadar dizilebilir replik var', (_, dialogue) => {
    // Kelime bankası 3-7 kutucuk ister; ters banka için çevirinin de dizilebilir olması gerekir.
    expect(dialogue.lines.filter((line) => isOrderableSentence(line.serbian)).length).toBeGreaterThanOrEqual(3);
    expect(dialogue.lines.filter((line) => isOrderableSentence(line.turkish)).length).toBeGreaterThanOrEqual(2);
    expect(dialogue.lines.filter((line) => isOrderableSentence(line.english)).length).toBeGreaterThanOrEqual(2);
  });
});

describe('hikâyeler', () => {
  it('kimlikler benzersizdir ve bulunur', () => {
    const ids = STORIES.map((story) => story.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(getStoryById(id)?.id).toBe(id);
  });

  it.each(STORIES.map((story) => [story.id, story] as const))('%s: her cümle iki dile çevrilidir', (_, story) => {
    expect(story.sentences.length).toBeGreaterThanOrEqual(5);
    expect(story.titleTr.trim()).not.toBe('');
    expect(story.titleEn.trim()).not.toBe('');
    for (const sentence of story.sentences) {
      expect(sentence.serbian.trim()).not.toBe('');
      expect(sentence.turkish.trim()).not.toBe('');
      expect(sentence.english.trim()).not.toBe('');
      expectLosslessScript(sentence.serbian);
    }
  });

  it.each(STORIES.map((story) => [story.id, story] as const))('%s: anlama soruları iki dilde eşli ve kanıtı metinde', (_, story) => {
    expect(story.questions.length).toBeGreaterThanOrEqual(3);
    for (const question of story.questions) {
      expect(question.promptTr.trim()).not.toBe('');
      expect(question.promptEn.trim()).not.toBe('');
      // Şıklar sırayla eşlidir: ilk şık iki dilde de doğru cevap.
      expect(question.optionsTr.length).toBeGreaterThanOrEqual(3);
      expect(question.optionsEn.length).toBe(question.optionsTr.length);
      expect(new Set(question.optionsTr).size).toBe(question.optionsTr.length);
      expect(new Set(question.optionsEn).size).toBe(question.optionsEn.length);
      expect(question.evidence).toBeGreaterThanOrEqual(0);
      expect(question.evidence).toBeLessThan(story.sentences.length);
    }
  });

  it.each(STORIES.map((story) => [story.id, story] as const))('%s: çeviri alıştırmasına yetecek kadar dizilebilir cümle var', (_, story) => {
    expect(story.sentences.filter((sentence) => isOrderableSentence(sentence.serbian)).length).toBeGreaterThanOrEqual(3);
    expect(story.sentences.filter((sentence) => isOrderableSentence(sentence.turkish)).length).toBeGreaterThanOrEqual(2);
    expect(story.sentences.filter((sentence) => isOrderableSentence(sentence.english)).length).toBeGreaterThanOrEqual(2);
  });
});
