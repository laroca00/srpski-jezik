import { explainVocative, toVocative, vocativeDistractors } from '@utils/vocative';
import { getNounGender } from '@data/nounData';
import { VOCATIVE_DOUBLE_FORM_IDS, VOCATIVE_OVERRIDES, VOCATIVE_PERSON_IDS, isAskableVocative, vocativeInput } from '@data/vocativeData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { findInflectedMatch, searchDictionary } from '@utils/dictionary';
import { UNITS } from '@data/lessonData';
import {
  VOCATIVE_QUIZ_MIN_PER_KIND,
  buildQuizOptions,
  generateGrammarQuiz,
  generateQuizGroups,
  vocativeFrames,
  vocativeKind,
} from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: seslenilen 49 kişi isminin vokativ tekili.
 * Kuraldan türetilmedi, dil bilgisinden yazıldı ("Zdravo, ___!"). İki
 * biçimin de yaygın olduğu kelimelerde (konobaru / konobare, deda / dedo)
 * ikisi de yazılır; kural birini vermeli, bu kelimeler quizde sorulmaz.
 */
const TRUTH: Record<string, string | [string, string]> = {
  family_002: 'majko', family_003: 'oče', family_005: 'brate', family_006: 'sestro', family_007: 'sine',
  family_008: 'ćerko', family_009: 'mužu', family_010: 'ženo', family_011: 'dete', family_012: 'bako',
  family_013: ['deda', 'dedo'], family_014: 'prijatelju',

  jobs_001: 'učitelju', jobs_002: 'profesore', jobs_003: 'studente', jobs_004: 'prodavče',
  jobs_005: ['kuvaru', 'kuvare'], jobs_006: ['pekaru', 'pekare'], jobs_007: ['apotekaru', 'apotekare'],
  jobs_008: ['poštaru', 'poštare'], jobs_009: ['frizeru', 'frizere'], jobs_010: ['mesaru', 'mesare'],
  jobs_011: 'glumče', jobs_012: 'vozaču', jobs_013: 'radniče', jobs_014: 'policajče',

  restaurant_001: ['konobaru', 'konobare'], health_001: ['lekaru', 'lekare'], home_019: ['komšija', 'komšijo'],
  countries_018: 'srbine', countries_019: 'turčine', countries_020: 'stranče',

  schoolwork_001: 'učeniče', schoolwork_002: 'učenice', schoolwork_029: 'direktore', schoolwork_030: 'šefe',
  schoolwork_040: ['inženjeru', 'inženjere'], schoolwork_041: 'advokate', schoolwork_042: ['programeru', 'programere'],
  schoolwork_043: ['novinaru', 'novinare'], schoolwork_044: ['zubaru', 'zubare'], schoolwork_045: 'pilote',
  schoolwork_046: 'seljače', schoolwork_047: 'pišče', schoolwork_048: 'konobarice', schoolwork_049: 'kupče',
  schoolwork_050: 'sekretarice',

  wellbeing_011: 'pacijente', clothing_041: 'prodavačice',
};

const byId = (id: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id)!;
  return { word, noun: getNounGender(word.id, word.serbian, word.category)! };
};
const ruleVocative = (id: string) => {
  const { word, noun } = byId(id);
  return toVocative(word.serbian, vocativeInput(id, noun)).toLowerCase();
};
const t = getMessages('tr');

describe('vokativ', () => {
  it('tablo seslenilen kişi listesinin tamamını kapsar', () => {
    expect(Object.keys(TRUTH).sort()).toEqual([...VOCATIVE_PERSON_IDS].sort());
    expect(Object.keys(TRUTH)).toHaveLength(49);
  });

  it('kural + veri bağımsız tabloyu birebir üretir', () => {
    const mismatches = Object.entries(TRUTH)
      .filter(([id, expected]) => (Array.isArray(expected) ? !expected.includes(ruleVocative(id)) : ruleVocative(id) !== expected))
      .map(([id, expected]) => `${id}: beklenen ${String(expected)}, kural ${ruleVocative(id)}`);
    expect(mismatches).toEqual([]);
  });

  it('iki biçimli kelimeler tam olarak "iki biçimli" listesindekiler ve quizde sorulmaz', () => {
    const doubles = Object.entries(TRUTH).filter(([, expected]) => Array.isArray(expected)).map(([id]) => id);
    expect(doubles.sort()).toEqual([...VOCATIVE_DOUBLE_FORM_IDS].sort());
    for (const id of doubles) expect(isAskableVocative(id)).toBe(false);
  });

  it('veride yazılı her biçim gerçekten kuraldan farklıdır', () => {
    for (const [id, form] of Object.entries(VOCATIVE_OVERRIDES)) {
      const { word, noun } = byId(id);
      expect(toVocative(word.serbian, noun).toLowerCase()).not.toBe(form);
    }
  });

  it('akuzatif, datif ve yalın hâlden ayrılır: brata / bratu / brat → brate', () => {
    expect(ruleVocative('family_005')).toBe('brate');
    expect(vocativeDistractors('Brat', 'brate')).toEqual(expect.arrayContaining(['brat', 'bratu']));
    expect(vocativeDistractors('Radnik', 'radniče')).toContain('radnike');
    expect(vocativeDistractors('Sestra', 'sestro')).toEqual(expect.arrayContaining(['sestra', 'sestre', 'sestru']));
  });

  it('açıklama kuralın doğru dalını söyler', () => {
    const explain = (id: string) => {
      const { word, noun } = byId(id);
      return explainVocative(t, word.serbian, vocativeInput(id, noun));
    };
    expect(explain('family_003')).toBe(t.grammar.vocative.irregular('otac', 'oče'));
    expect(explain('family_011')).toBe(t.grammar.vocative.unchanged('dete'));
    expect(explain('schoolwork_002')).toBe(t.grammar.vocative.ica('učenica', 'učenice'));
    expect(explain('family_006')).toBe(t.grammar.vocative.feminineA('sestra', 'sestro'));
    expect(explain('jobs_004')).toBe(t.grammar.vocative.ac('prodavac', 'prodavče'));
    expect(explain('jobs_013')).toBe(t.grammar.vocative.velar('radnik', 'radniče'));
    expect(explain('family_009')).toBe(t.grammar.vocative.soft('muž', 'mužu'));
    expect(explain('family_005')).toBe(t.grammar.vocative.masculine('brat', 'brate'));
  });

  describe('soru üretimi', () => {
    it('aile samimi, öteki kişiler selamlaşma kalıbıyla sorulur', () => {
      expect(vocativeKind(byId('family_005').word)).toBe('family');
      expect(vocativeKind(byId('jobs_002').word)).toBe('person');
      expect(vocativeKind(byId('objects_006').word)).toBeNull();
      expect(vocativeKind(byId('restaurant_001').word)).toBeNull(); // iki biçimli
      expect(vocativeFrames('family').every((frame) => frame.includes('___'))).toBe(true);
    });

    it('konu testi: 12 soru, aile ve öteki kişilerden en az 4\'er, doğru cevap tablodaki biçim', () => {
      for (let run = 0; run < 10; run++) {
        const questions = generateGrammarQuiz('Vocative', { language: 'tr' }).flatMap((group) => group.questions);
        expect(questions).toHaveLength(12);
        const kinds = questions.map((question) => vocativeKind(question.word));
        expect(kinds.filter((kind) => kind === 'family').length).toBeGreaterThanOrEqual(VOCATIVE_QUIZ_MIN_PER_KIND);
        expect(kinds.filter((kind) => kind === 'person').length).toBeGreaterThanOrEqual(VOCATIVE_QUIZ_MIN_PER_KIND);
        for (const question of questions.filter((item) => item.type === 'vocative')) {
          expect(question.correctAnswer).toBe(TRUTH[question.word.id]);
          expect(new Set(question.options).size).toBe(question.options.length);
        }
      }
    });

    it('karışık quizde yalnızca 28. ünitenin tekrarında çıkar', () => {
      const lessonWords = (unitId: string) => {
        const unit = UNITS.find((item) => item.id === unitId)!;
        const ids = new Set(unit.lessons.flatMap((lesson) => lesson.wordIds));
        return INITIAL_VOCABULARY.filter((word) => ids.has(word.id));
      };
      const vocativeCount = (unitId: string) => {
        let count = 0;
        for (let run = 0; run < 20; run++) {
          const words = lessonWords(unitId);
          const groups = generateQuizGroups(words, buildQuizOptions(words, 'latin', { language: 'tr' }));
          count += groups.flatMap((group) => group.questions).filter((question) => question.type === 'vocative').length;
        }
        return count;
      };
      expect(vocativeCount('u28')).toBeGreaterThan(0);
      expect(vocativeCount('u1')).toBe(0);
      expect(vocativeCount('u8')).toBe(0);
    });
  });

  it('sözlük hitap biçimini bulur (brate → Brat, oče → Otac)', () => {
    expect(searchDictionary(INITIAL_VOCABULARY, 'brate', 'tr')[0]?.serbian).toBe('Brat');
    // "oče" işaretsiz "oce"ye katlanır; Ocena da baştan eşleştiği için ilk sırada olmayabilir.
    expect(searchDictionary(INITIAL_VOCABULARY, 'oče', 'tr').map((word) => word.serbian)).toContain('Otac');
    expect(findInflectedMatch(byId('family_003').word, 'oče')).toEqual({ form: 'oče', kind: 'vocative' });
    expect(findInflectedMatch(byId('family_006').word, 'sestro')).toEqual({ form: 'sestro', kind: 'vocative' });
    // Kişi olmayan isimde vokativ satırı yok.
    expect(findInflectedMatch(byId('objects_006').word, 'stole')).toBeNull();
  });
});
