import { CONJUGATIONS } from '@data/conjugationData';
import { FUSED_NEGATIVES, NEGATION_FRAMES, type NegationFrame } from '@data/negationData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getMessages } from '@/i18n';
import {
  daLiQuestion,
  explainNegation,
  fillNegationFrame,
  hasFusedNegative,
  liQuestion,
  negationAnswer,
  negationDistractors,
  negativePresent,
  shortAnswer,
  whVerb,
} from '@utils/negation';
import { buildNegationQuestion, GRAMMAR_QUIZ_LENGTH, NEGATION_QUIZ_MIX } from '@services/quizService';

/**
 * Bağımsız doğruluk tabloları: dil bilgisinden elle yazıldı, tablodan ya da
 * kuraldan türetilmedi. Anahtar wordId (verbs_001 biti, verbs_002 imati,
 * verbs_026 hteti, verbs_012 govoriti, verbs_024 moći, verbs_010 znati,
 * verbs_003 ići, verbs_020 igrati se).
 */
describe('olumsuz şimdiki zaman', () => {
  it.each([
    ['verbs_001', 'ja', 'nisam'], ['verbs_001', 'ti', 'nisi'], ['verbs_001', 'on', 'nije'],
    ['verbs_001', 'mi', 'nismo'], ['verbs_001', 'vi', 'niste'], ['verbs_001', 'oni', 'nisu'],
    ['verbs_002', 'ja', 'nemam'], ['verbs_002', 'on', 'nema'], ['verbs_002', 'oni', 'nemaju'],
    ['verbs_026', 'ja', 'neću'], ['verbs_026', 'ti', 'nećeš'], ['verbs_026', 'oni', 'neće'],
    ['verbs_012', 'ja', 'ne govorim'], ['verbs_012', 'vi', 'ne govorite'],
    ['verbs_024', 'ja', 'ne mogu'], ['verbs_024', 'oni', 'ne mogu'],
    ['verbs_010', 'ja', 'ne znam'], ['verbs_010', 'on', 'ne zna'],
    ['verbs_003', 'ti', 'ne ideš'], ['verbs_004', 'mi', 'ne jedemo'], ['verbs_005', 'on', 'ne pije'],
    ['verbs_020', 'ja', 'ne igram se'], ['verbs_028', 'ja', 'ne kažem'],
  ] as const)('%s %s → %s', (wordId, person, expected) => {
    expect(negativePresent(wordId, person)).toBe(expected);
  });

  it('yalnızca biti, imati, hteti kaynaşır', () => {
    expect(Object.keys(FUSED_NEGATIVES).sort()).toEqual(['verbs_001', 'verbs_002', 'verbs_026']);
    const fused = CONJUGATIONS.filter((verb) => hasFusedNegative(verb.wordId)).map((verb) => verb.infinitive).sort();
    expect(fused).toEqual(['Biti', 'Hteti', 'Imati']);
  });

  it('öteki her fiilde "ne" ayrı yazılır (*neznam, *nemogu yok)', () => {
    for (const verb of CONJUGATIONS.filter((item) => !hasFusedNegative(item.wordId))) {
      for (const person of ['ja', 'ti', 'on', 'mi', 'vi', 'oni'] as const) {
        expect(negativePresent(verb.wordId, person)).toBe(`ne ${verb.forms[person]}`);
      }
    }
  });
});

describe('evet / hayır sorusu', () => {
  it.each([
    ['verbs_001', 'ti', 'jesi li'], ['verbs_001', 'on', 'je li'], ['verbs_001', 'vi', 'jeste li'],
    ['verbs_001', 'oni', 'jesu li'], ['verbs_001', 'ja', 'jesam li'],
    ['verbs_012', 'ti', 'govoriš li'], ['verbs_002', 'vi', 'imate li'], ['verbs_026', 'ti', 'hoćeš li'],
    ['verbs_020', 'ti', 'igraš li se'], ['verbs_024', 'mi', 'možemo li'],
  ] as const)('li: %s %s → %s', (wordId, person, expected) => {
    expect(liQuestion(wordId, person)).toBe(expected);
  });

  it.each([
    ['verbs_012', 'ti', 'da li govoriš'], ['verbs_001', 'ti', 'da li si'], ['verbs_001', 'on', 'da li je'],
    ['verbs_002', 'oni', 'da li imaju'], ['verbs_020', 'vi', 'da li se igrate'],
  ] as const)('da li: %s %s → %s', (wordId, person, expected) => {
    expect(daLiQuestion(wordId, person)).toBe(expected);
  });
});

describe('kısa cevap', () => {
  it.each([
    ['verbs_001', 'ja', true, 'Da, jesam.'], ['verbs_001', 'ja', false, 'Ne, nisam.'],
    ['verbs_001', 'on', true, 'Da, jeste.'], ['verbs_001', 'mi', false, 'Ne, nismo.'],
    ['verbs_002', 'ja', true, 'Da, imam.'], ['verbs_002', 'ja', false, 'Ne, nemam.'],
    ['verbs_010', 'ja', true, 'Da, znam.'], ['verbs_010', 'ja', false, 'Ne, ne znam.'],
    ['verbs_026', 'mi', false, 'Ne, nećemo.'], ['verbs_012', 'ja', false, 'Ne, ne govorim.'],
  ] as const)('%s %s %s → %s', (wordId, person, positive, expected) => {
    expect(shortAnswer(wordId, person, positive)).toBe(expected);
  });
});

describe('soru kelimesiyle soru', () => {
  it.each([
    ['verbs_001', 'ti', 'si'], ['verbs_001', 'on', 'je'], ['verbs_007', 'ti', 'radiš'],
    ['actions_028', 'ti', 'se budiš'], ['verbs_020', 'oni', 'se igraju'],
  ] as const)('%s %s → %s', (wordId, person, expected) => {
    expect(whVerb(wordId, person)).toBe(expected);
  });
});

/**
 * Kalıpların tam cümleleri: elle yazıldı, kuraldan türetilmedi. Sıra
 * NEGATION_FRAMES ile aynı; kalıp eklenirse buraya da tam cümlesi yazılır.
 */
const FULL_SENTENCES: string[] = [
  'Ne, ja nisam umoran.',
  'Marko nije kod kuće.',
  'Mi nismo gladni.',
  'Izvini, ja nemam vremena.',
  'Mi nemamo novca.',
  'Hvala, ja neću kafu.',
  'On neće da ide u školu.',
  'Izvinite, ja ne znam.',
  'Ja ne govorim nemački.',
  'Izvinite, ja ne razumem dobro.',
  'Zašto ti ne možeš da dođeš?',
  'Mi ne radimo u nedelju.',
  'Jesi li umoran? — Ne, nisam.',
  'Imaš li brata? — Ne, nemam.',
  'Govoriš li engleski? — Ne, ne govorim.',
  'Jesi li ti umoran?',
  'Je li Marko kod kuće?',
  'Jeste li vi Ana?',
  'Govorite li vi srpski?',
  'Imaš li ti brata?',
  'Hoćete li vi kafu?',
  'Možeš li ti da dođeš sutra?',
  'Igraš li se ti sa bratom?',
  'Da li se tuširaš ujutru?',
  'Da li se osećaš bolje?',
  'Da li se igraju deca napolju?',
  'Da li se sećaš mene?',
  'Gde si?',
  'Zašto si tužan?',
  'Šta radiš sada?',
  'Kada ideš na posao?',
  'Gde živiš sada?',
  'Zašto učiš srpski?',
  'Kada se budiš ujutru?',
  'Gde se igraju deca?',
];

/** Her kalıpta doğru sayılması gereken BÜTÜN biçimler (elle): şıklarda hiçbiri olmamalı. */
const ALSO_CORRECT: Record<string, string[]> = {
  'Jesi li ti umoran?': ['Da li si'],
  'Je li Marko kod kuće?': ['Da li je'],
  'Jeste li vi Ana?': ['Da li ste'],
  'Govorite li vi srpski?': ['Da li govorite'],
  'Imaš li ti brata?': ['Da li imaš'],
  'Hoćete li vi kafu?': ['Da li hoćete'],
  'Možeš li ti da dođeš sutra?': ['Da li možeš'],
  'Igraš li se ti sa bratom?': ['Da li se igraš'],
  'Da li se tuširaš ujutru?': ['Tuširaš li se'],
  'Da li se osećaš bolje?': ['Osećaš li se'],
  'Da li se igraju deca napolju?': ['Igraju li se'],
  'Da li se sećaš mene?': ['Sećaš li se'],
};

describe('olumsuzluk ve soru kalıpları', () => {
  it('her kalıbın tam cümlesi elle yazılmış tabloyla aynı', () => {
    expect(NEGATION_FRAMES.map(fillNegationFrame)).toEqual(FULL_SENTENCES);
  });

  it('her kalıbın fiili kelime listesinde ve çekimli', () => {
    const ids = new Set(INITIAL_VOCABULARY.map((word) => word.id));
    for (const frame of NEGATION_FRAMES) expect(ids.has(frame.verbId)).toBe(true);
  });

  it('"da li" kalıpları yalnızca dönüşlü fiillerle: asıl tuzak se\'nin yeri', () => {
    for (const frame of NEGATION_FRAMES.filter((item) => item.kind === 'da_li')) {
      expect(negationAnswer(frame)).toMatch(/^Da li se /);
    }
  });

  it.each(NEGATION_FRAMES.map((frame, index) => [FULL_SENTENCES[index], frame] as [string, NegationFrame]))(
    '%s: en az 2 yanlış şık, hiçbiri doğru bir biçim değil',
    (_sentence, frame) => {
      const distractors = negationDistractors(frame);
      expect(distractors.length).toBeGreaterThanOrEqual(2);
      expect(new Set(distractors).size).toBe(distractors.length);
      expect(distractors).not.toContain(negationAnswer(frame));
      for (const alternative of ALSO_CORRECT[fillNegationFrame(frame)] ?? []) {
        expect(distractors).not.toContain(alternative);
      }
    },
  );

  it('şıklar bilinen tuzakları içerir', () => {
    const byFull = (full: string) => NEGATION_FRAMES[FULL_SENTENCES.indexOf(full)];
    expect(negationDistractors(byFull('Izvinite, ja ne znam.'))).toContain('neznam');
    expect(negationDistractors(byFull('Zašto ti ne možeš da dođeš?'))).toContain('nemožeš');
    expect(negationDistractors(byFull('Ne, ja nisam umoran.'))).toContain('ne sam');
    expect(negationDistractors(byFull('Izvini, ja nemam vremena.'))).toContain('ne imam');
    expect(negationDistractors(byFull('Hvala, ja neću kafu.'))).toContain('ne hoću');
    expect(negationDistractors(byFull('Jesi li ti umoran?'))).toContain('Si li');
    expect(negationDistractors(byFull('Igraš li se ti sa bratom?'))).toContain('Igraš se li');
    expect(negationDistractors(byFull('Da li se igraju deca napolju?'))).toContain('Da li igraju se');
    expect(negationDistractors(byFull('Gde si?'))).toEqual(expect.arrayContaining(['jesi', 'da li si', 'si li']));
    expect(negationDistractors(byFull('Kada se budiš ujutru?'))).toContain('budiš se');
  });

  it('açıklama iki dilde de doğru cevabı gösterir', () => {
    for (const language of ['tr', 'en'] as const) {
      const t = getMessages(language);
      for (const frame of NEGATION_FRAMES) {
        expect(explainNegation(t, frame)).toContain(negationAnswer(frame));
      }
    }
  });

  it('kaynaşan fiilin açıklaması olumlu biçimi, ayrı yazılanınki bitişik hatayı adlandırır', () => {
    const t = getMessages('tr');
    expect(explainNegation(t, NEGATION_FRAMES[0])).toContain('sam → nisam');
    expect(explainNegation(t, NEGATION_FRAMES[FULL_SENTENCES.indexOf('Izvinite, ja ne znam.')])).toContain('neznam');
  });
});

describe('olumsuzluk sorusu', () => {
  it('konu testinin karışımı 12 soru', () => {
    expect(Object.values(NEGATION_QUIZ_MIX).reduce((sum, n) => sum + n, 0)).toBe(GRAMMAR_QUIZ_LENGTH);
  });

  it('her türde karışımı karşılayacak kadar kalıp var', () => {
    for (const [kind, count] of Object.entries(NEGATION_QUIZ_MIX)) {
      expect(NEGATION_FRAMES.filter((frame) => frame.kind === kind).length).toBeGreaterThanOrEqual(count);
    }
  });

  it('her kalıptan soru kurulur: doğru cevap şıklarda, fiil kaydı taşınır', () => {
    const t = getMessages('tr');
    for (const frame of NEGATION_FRAMES) {
      const question = buildNegationQuestion(frame, t);
      expect(question).not.toBeNull();
      expect(question?.options).toContain(question?.correctAnswer);
      expect(question?.word.id).toBe(frame.verbId);
      expect(question?.contextSentence).toBe(frame.sentence);
    }
  });
});
