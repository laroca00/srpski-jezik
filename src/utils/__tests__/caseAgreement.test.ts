import { agreeAdjective } from '@utils/adjective';
import { declineAdjective, SINGULAR_CASES, type SingularCase } from '@utils/adjectiveCase';
import { solveAgreement } from '@utils/caseAgreement';
import { getAdjectiveForms } from '@data/adjectiveData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { AGREEMENT_ITEMS, DETERMINERS, RULE_LIKE_DETERMINERS, determinerForm } from '@data/caseAgreementData';
import { CASE_AGREEMENT_QUIZ_MIN_PER_CASE, generateGrammarQuiz, pickAgreementItems } from '@services/quizService';
import type { Gender } from '@/types/grammar';

/**
 * BAĞIMSIZ doğruluk tablosu: tekilde sıfatın altı hâli, dil bilgisinden
 * yazıldı. Sırası: yalın, akuzatif (eril: cansız / canlı ayrı), genitiv,
 * datif, lokativ, instrumental. Zorlanan yerler: kayan a (dobrog), -ao → -l-
 * (toplog, celog), palatal sonrası -eg / -em (lošeg, svežem, poslednjem).
 */
const TRUTH: Record<string, Record<Gender, string>> = {
  Nov: { m: 'nov|nov/novog|novog|novom|novom|novim', f: 'nova|novu|nove|novoj|novoj|novom', n: 'novo|novo|novog|novom|novom|novim' },
  Dobar: { m: 'dobar|dobar/dobrog|dobrog|dobrom|dobrom|dobrim', f: 'dobra|dobru|dobre|dobroj|dobroj|dobrom', n: 'dobro|dobro|dobrog|dobrom|dobrom|dobrim' },
  Loš: { m: 'loš|loš/lošeg|lošeg|lošem|lošem|lošim', f: 'loša|lošu|loše|lošoj|lošoj|lošom', n: 'loše|loše|lošeg|lošem|lošem|lošim' },
  Topao: { m: 'topao|topao/toplog|toplog|toplom|toplom|toplim', f: 'topla|toplu|tople|toploj|toploj|toplom', n: 'toplo|toplo|toplog|toplom|toplom|toplim' },
  Veliki: { m: 'veliki|veliki/velikog|velikog|velikom|velikom|velikim', f: 'velika|veliku|velike|velikoj|velikoj|velikom', n: 'veliko|veliko|velikog|velikom|velikom|velikim' },
  Svež: { m: 'svež|svež/svežeg|svežeg|svežem|svežem|svežim', f: 'sveža|svežu|sveže|svežoj|svežoj|svežom', n: 'sveže|sveže|svežeg|svežem|svežem|svežim' },
  Poslednji: {
    m: 'poslednji|poslednji/poslednjeg|poslednjeg|poslednjem|poslednjem|poslednjim',
    f: 'poslednja|poslednju|poslednje|poslednjoj|poslednjoj|poslednjom',
    n: 'poslednje|poslednje|poslednjeg|poslednjem|poslednjem|poslednjim',
  },
  Ceo: { m: 'ceo|ceo/celog|celog|celom|celom|celim', f: 'cela|celu|cele|celoj|celoj|celom', n: 'celo|celo|celog|celom|celom|celim' },
  // 30 Kasım: sıra sayıları. Treći yumuşak gövde (-eg / -em), Drugi sert (-og / -om; g değişmez).
  Prvi: { m: 'prvi|prvi/prvog|prvog|prvom|prvom|prvim', f: 'prva|prvu|prve|prvoj|prvoj|prvom', n: 'prvo|prvo|prvog|prvom|prvom|prvim' },
  Drugi: { m: 'drugi|drugi/drugog|drugog|drugom|drugom|drugim', f: 'druga|drugu|druge|drugoj|drugoj|drugom', n: 'drugo|drugo|drugog|drugom|drugom|drugim' },
  Treći: { m: 'treći|treći/trećeg|trećeg|trećem|trećem|trećim', f: 'treća|treću|treće|trećoj|trećoj|trećom', n: 'treće|treće|trećeg|trećem|trećem|trećim' },
  Četvrti: {
    m: 'četvrti|četvrti/četvrtog|četvrtog|četvrtom|četvrtom|četvrtim',
    f: 'četvrta|četvrtu|četvrte|četvrtoj|četvrtoj|četvrtom',
    n: 'četvrto|četvrto|četvrtog|četvrtom|četvrtom|četvrtim',
  },
};

/** Her soru öbeğinin doğru cevabı, elle (AGREEMENT_ITEMS sırasıyla). */
const EXPECTED_ANSWERS = [
  'nov dvosed', 'dobrog prijatelja', 'prostranu kuhinju', 'moju tetku', 'našeg komšiju', 'prljavu posteljinu',
  'ovaj jorgan', 'taj film', 'veliko selo',
  'tople vode', 'velikog grada', 'mog ujaka', 'naše bake', 'svežeg hleba', 'ovog parka', 'lepog sela',
  'mojoj sestri', 'starom komšiji', 'dobrom prijatelju', 'mladoj majci', 'novom mostu', 'njenom bratu',
  'novom stanu', 'drvenom stolu', 'našoj selidbi', 'udobnom krevetu', 'mekom jastuku', 'mojoj torbi',
  'poslednjem spratu', 'drugom spratu', 'trećem spratu', 'prvom danu', 'velikom dvorištu',
  'mojom devojkom', 'našim domaćinom', 'plavom olovkom', 'toplim mlekom', 'novim autom', 'okruglim stolom',
  'čistom krpom',
];

const formsOf = (serbian: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.serbian === serbian && (item.tags.includes('adjective') || item.tags.includes('ordinal')));
  if (!word) throw new Error(`sıfat yok: ${serbian}`);
  return getAdjectiveForms(word.id, word.serbian)!;
};

describe('hâllerde sıfat (tekil)', () => {
  describe('bağımsız tablo', () => {
    for (const [serbian, rows] of Object.entries(TRUTH)) {
      it(`${serbian}: üç cins, altı hâl`, () => {
        for (const gender of ['m', 'f', 'n'] as Gender[]) {
          const expected = rows[gender].split('|');
          SINGULAR_CASES.forEach((singularCase, index) => {
            const [inanimate, animate = inanimate] = expected[index].split('/');
            expect(`${gender} ${singularCase}: ${declineAdjective(formsOf(serbian), gender, singularCase)}`).toBe(
              `${gender} ${singularCase}: ${inanimate}`,
            );
            expect(`${gender} ${singularCase} canlı: ${declineAdjective(formsOf(serbian), gender, singularCase, true)}`).toBe(
              `${gender} ${singularCase} canlı: ${gender === 'm' ? animate : inanimate}`,
            );
          });
        }
      });
    }
  });

  describe('işaret ve iyelik zamirleri', () => {
    it('naš, vaš, njegov, njen, njihov sıfat kuralıyla birebir çekilir', () => {
      for (const id of RULE_LIKE_DETERMINERS) {
        const forms = agreeAdjective(id);
        for (const gender of ['m', 'f', 'n'] as Gender[]) {
          for (const singularCase of SINGULAR_CASES) {
            expect(determinerForm(id, gender, singularCase, true)).toBe(declineAdjective(forms, gender, singularCase, true));
          }
        }
      }
    });

    it('moj ve ovaj kuraldan ayrılır: kısa biçim mog / mom, gövde ov-', () => {
      expect([determinerForm('moj', 'm', 'genitive'), determinerForm('moj', 'm', 'locative')]).toEqual(['mog', 'mom']);
      expect([determinerForm('ovaj', 'm', 'genitive'), determinerForm('ovaj', 'f', 'locative'), determinerForm('ovaj', 'n', 'instrumental')]).toEqual([
        'ovog',
        'ovoj',
        'ovim',
      ]);
      expect(determinerForm('taj', 'f', 'accusative')).toBe('tu');
    });

    it('eril canlı akuzatif genitife eşit, cansız yalına (Vidim mog brata / Vidim moj stan)', () => {
      for (const { id } of DETERMINERS) {
        expect(determinerForm(id, 'm', 'accusative', true)).toBe(determinerForm(id, 'm', 'genitive'));
        expect(determinerForm(id, 'm', 'accusative')).toBe(determinerForm(id, 'm', 'nominative'));
      }
    });
  });

  describe('soru öbekleri', () => {
    it('her öbek elle yazılmış cevabı üretir', () => {
      expect(AGREEMENT_ITEMS.map((item) => solveAgreement(item)?.answer)).toEqual(EXPECTED_ANSWERS);
    });

    it('şıklar doğru cevabı içermez, ismi değiştirmez ve en az üç tanedir', () => {
      for (const item of AGREEMENT_ITEMS) {
        const solved = solveAgreement(item)!;
        expect(solved.distractors).not.toContain(solved.answer);
        expect(solved.distractors.length).toBeGreaterThanOrEqual(3);
        for (const distractor of solved.distractors) expect(distractor.endsWith(` ${solved.nounText}`)).toBe(true);
      }
    });

    it('her hâlde eril ve dişil öbek var, eril canlı akuzatif de var', () => {
      for (const singularCase of ['accusative', 'genitive', 'dative', 'locative', 'instrumental'] as SingularCase[]) {
        const genders = new Set(AGREEMENT_ITEMS.filter((item) => item.case === singularCase).map((item) => solveAgreement(item)!.gender));
        expect([singularCase, genders.has('m'), genders.has('f')]).toEqual([singularCase, true, true]);
      }
      expect(AGREEMENT_ITEMS.some((item) => item.case === 'accusative' && solveAgreement(item)!.animate)).toBe(true);
    });

    it('-a ile biten eril isimde sıfat eril kalır: starom komšiji, našeg komšiju', () => {
      const komsija = AGREEMENT_ITEMS.filter((item) => item.nounId === 'home_019').map((item) => solveAgreement(item)!.answer);
      expect(komsija.sort()).toEqual(['našeg komšiju', 'starom komšiji']);
    });
  });

  describe('konu testi', () => {
    const quizzes = Array.from({ length: 40 }, () => generateGrammarQuiz('CaseAgreement', { language: 'tr' }).flatMap((group) => group.questions));

    it('12 soru, cevaplar tekrar etmez', () => {
      for (const questions of quizzes) {
        expect(questions).toHaveLength(12);
        const answers = questions.filter((question) => question.type !== 'true_false').map((question) => question.correctAnswer);
        expect(new Set(answers).size).toBe(answers.length);
      }
    });

    it('doğru cevap şıklarda bir kez geçer', () => {
      for (const question of quizzes.flat()) {
        if (question.type === 'true_false') continue;
        expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
      }
    });

    it('seçim her hâlden en az CASE_AGREEMENT_QUIZ_MIN_PER_CASE öbek alır, öbek tekrar etmez', () => {
      for (let round = 0; round < 200; round += 1) {
        const items = pickAgreementItems();
        expect(items).toHaveLength(12);
        expect(new Set(items).size).toBe(12);
        for (const singularCase of ['accusative', 'genitive', 'dative', 'locative', 'instrumental'] as SingularCase[]) {
          expect(items.filter((item) => item.case === singularCase).length).toBeGreaterThanOrEqual(CASE_AGREEMENT_QUIZ_MIN_PER_CASE);
        }
      }
    });
  });
});
