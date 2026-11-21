import { CONJUGATIONS } from '@data/conjugationData';
import { FUSED_NEGATIVES } from '@data/negationData';
import { daLiQuestion, hasFusedNegative, liQuestion, negativePresent, shortAnswer } from '@utils/negation';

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
