import { isComprehensionGiveaway } from '@utils/reading';
import { STORIES } from '@data/storyData';
import type { ComprehensionQuestion, Story } from '@/types/reading';

/**
 * D2a: anlama sorusu cevabı çeviriden birebir okutmamalı. Kural ve eşik
 * learning.md "Anlama soruları" bölümünde.
 */
const STORY: Story = {
  id: 's_test',
  titleTr: '',
  titleEn: '',
  icon: 'book-outline',
  sentences: [
    { serbian: 'Radim u banci.', turkish: 'Bankada çalışıyorum.', english: 'I work at a bank.' },
    { serbian: 'Posle posla sedim u kafiću.', turkish: 'İşten sonra kafede oturuyorum.', english: 'After work I sit in a cafe.' },
  ],
  questions: [],
};

const question = (optionsTr: string[], optionsEn: string[]): ComprehensionQuestion => ({ promptTr: '', promptEn: '', optionsTr, optionsEn, evidence: 0 });

describe('isComprehensionGiveaway', () => {
  it.each<[string, string[], string[], boolean, boolean]>([
    ['yalnız doğru şık metinde', ['Bankada', 'Okulda', 'Postanede'], ['At a bank', 'At a school', 'At the post office'], true, true],
    ['bir çeldirici de metinde', ['Bankada', 'Kafede', 'Okulda'], ['At a bank', 'In a cafe', 'At a school'], false, false],
    ['doğru şık başka sözle', ['Bir bankada', 'Okulda', 'Postanede'], ['In a bank', 'At a school', 'At the post office'], false, false],
    ['büyük harf ve nokta yok sayılır', ['BANKADA.', 'Okulda', 'Postanede'], ['AT A BANK.', 'At a school', 'At the post office'], true, true],
  ])('%s', (_name, optionsTr, optionsEn, tr, en) => {
    expect(isComprehensionGiveaway(STORY, question(optionsTr, optionsEn), 'tr')).toBe(tr);
    expect(isComprehensionGiveaway(STORY, question(optionsTr, optionsEn), 'en')).toBe(en);
  });
});

/**
 * Gözden geçirilip düzeltilen hikâyeler: hiçbir sorusu cevabı ele vermez. Liste
 * D2a ilerledikçe büyür; bütün hikâyeler girince eşik testi kaldırılır.
 */
const REVIEWED_STORIES = ['s_ana', 's_marko_day', 's_grandma', 's_key', 's_lake_house'];

/**
 * Kalan hikâyelerdeki ele veren soru sayısı en fazla bu (dil başına). Yalnızca
 * azalabilir: yeni ya da düzeltilmemiş bir soru eklenirse test kırılır.
 * 26 Kasım başlangıç: tr 54, en 57 (176 sorunun 111'i); ilk düzeltmeden sonra tr 45, en 48.
 */
const MAX_GIVEAWAYS = { tr: 45, en: 48 };

describe('hikâye anlama soruları cevabı ele vermez', () => {
  it.each(REVIEWED_STORIES)('%s: hiçbir soru, iki dilde de', (storyId) => {
    const story = STORIES.find((item) => item.id === storyId)!;
    expect(story).toBeDefined();
    for (const language of ['tr', 'en'] as const) {
      expect(story.questions.filter((item) => isComprehensionGiveaway(story, item, language)).map((item) => item.promptEn)).toEqual([]);
    }
  });

  it.each(['tr', 'en'] as const)('%s: kalanların sayısı eşiği aşmaz', (language) => {
    const count = STORIES.flatMap((story) => story.questions.filter((item) => isComprehensionGiveaway(story, item, language))).length;
    expect(count).toBeLessThanOrEqual(MAX_GIVEAWAYS[language]);
  });
});
