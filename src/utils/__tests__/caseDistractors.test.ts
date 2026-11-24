import { caseDistractors, formStem } from '@utils/caseDistractors';
import { otherCaseForms } from '@services/quizService';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { accusativeDistractors, toAccusative } from '@utils/accusative';
import { locativeDistractors, toLocative } from '@utils/locative';
import { genitiveDistractors, toGenitive } from '@utils/genitive';
import { instrumentalDistractors, toInstrumental } from '@utils/instrumental';
import { dativeDistractors, toDative } from '@utils/dative';

type Noun = NonNullable<ReturnType<typeof getNounGender>>;

const NOUNS = INITIAL_VOCABULARY.flatMap((word) => {
  const noun = getNounGender(word.id, word.serbian, word.category);
  return noun && !word.serbian.includes(' ') ? [{ word, noun }] : [];
});

const CASES: { name: string; form: (n: string, noun: Noun) => string; naive: (n: string, c: string) => string[] }[] = [
  { name: 'akuzatif', form: toAccusative, naive: accusativeDistractors },
  { name: 'lokativ', form: toLocative, naive: locativeDistractors },
  { name: 'genitiv', form: toGenitive, naive: genitiveDistractors },
  { name: 'instrumental', form: toInstrumental, naive: instrumentalDistractors },
  { name: 'datif', form: toDative, naive: dativeDistractors },
];

function sample() {
  return NOUNS.flatMap(({ word, noun }) =>
    CASES.map((c) => {
      const correct = c.form(word.serbian, noun).toLowerCase();
      const others = otherCaseForms(word, noun);
      return {
        label: `${word.serbian}/${c.name}`,
        correct,
        nominative: word.serbian.toLowerCase(),
        others,
        distractors: caseDistractors({ correct, nominative: word.serbian, otherForms: others, naive: c.naive(word.serbian, correct) }),
      };
    }),
  );
}

describe('caseDistractors', () => {
  const all = sample();

  it('her isim ve hâlde üç tekrarsız çeldirici, doğru cevap yok', () => {
    expect(NOUNS.length).toBeGreaterThan(500);
    const bad = all.filter((q) => q.distractors.length !== 3 || new Set(q.distractors).size !== 3 || q.distractors.includes(q.correct));
    expect(bad.map((q) => q.label)).toEqual([]);
  });

  it('yalın hâl, doğru cevap değilse şıkta değil (soru kökünde zaten görünüyor)', () => {
    const leaked = all.filter((q) => q.correct !== q.nominative && q.distractors.includes(q.nominative));
    expect(leaked.map((q) => q.label)).toEqual([]);
  });

  it('en az bir çeldirici doğru cevapla aynı gövdeyi paylaşır (otac → oca, ocu, ocem)', () => {
    const giveaway = all.filter((q) => !q.distractors.some((d) => formStem(d) === formStem(q.correct)));
    expect(giveaway.map((q) => q.label)).toEqual([]);
  });

  it('başka bir hâlin gerçek biçimi varsa en az biri şıkta', () => {
    const missing = all.filter((q) => {
      const real = q.others.filter((f) => f !== q.correct && f !== q.nominative && f.length > 2);
      return real.length > 0 && !q.distractors.some((d) => real.includes(d));
    });
    expect(missing.map((q) => q.label)).toEqual([]);
  });

  it('düzensiz gövdede tekrar tekrar sorulunca şıklar değişir (sabit sıra yok)', () => {
    const sets = new Set(
      Array.from({ length: 40 }, () =>
        [...caseDistractors({ correct: 'oca', nominative: 'Otac', otherForms: ['oca', 'ocu', 'ocem', 'ocu', 'oca'], naive: ['otacu', 'otaca', 'otace'] })]
          .sort()
          .join(','),
      ),
    );
    expect(sets.size).toBeGreaterThan(1);
  });

  it('tuzak her zaman şıkta (çoğul-only "vrata" → "vratu")', () => {
    for (let i = 0; i < 20; i++) {
      expect(caseDistractors({ correct: 'vrata', nominative: 'Vrata', otherForms: ['vratima', 'vrata'], naive: ['vratu'], traps: ['vratu'] })).toContain('vratu');
    }
  });

  it('formStem tekil hâl ekini atar', () => {
    expect(formStem('ocem')).toBe('oc');
    expect(formStem('kuću')).toBe('kuć');
    expect(formStem('grad')).toBe('grad');
  });
});
