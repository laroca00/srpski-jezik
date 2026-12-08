import { buildPlacementQuestions, bandWordIds, PLACEMENT_TYPES } from '@services/placementService';
import { PLACEMENT_BANDS } from '@utils/placement';
import type { QuizQuestionType } from '@/types/quiz';

// Dilbilgisi konusu → o konunun testinin soru tipleri (Doğru/Yanlış hariç; elle yazıldı).
const ROUTE_TYPES: Record<string, QuizQuestionType[]> = {
  Alphabet: ['letter_to_latin', 'letter_to_cyrillic', 'script_match'],
  Conjugation: ['conjugation'],
  Gender: ['gender'],
  Accusative: ['accusative'],
  PastTense: ['past_tense'],
  Adjective: ['adjective'],
  Locative: ['locative'],
  Genitive: ['genitive'],
  Instrumental: ['instrumental'],
  Dative: ['dative'],
  Vocative: ['vocative'],
  Future: ['future'],
  Pronouns: ['pronoun'],
  Numbers: ['count'],
  Negation: ['negation'],
  Plural: ['plural'],
  PluralCases: ['plural'],
  AdjectivePlural: ['adjective'],
  CaseAgreement: ['adjective'],
};

describe('seviye testi soruları', () => {
  const runs = Array.from({ length: 15 }, (_, index) => buildPlacementQuestions(index % 2 === 0 ? 'tr' : 'en', 'latin'));

  it('her kuşaktan tam iki soru, toplam 28, kimlikler tekil', () => {
    for (const bands of runs) {
      expect(bands).toHaveLength(PLACEMENT_BANDS.length);
      for (const questions of bands) expect(questions).toHaveLength(2);
      const ids = bands.flat().map((question) => question.id);
      expect(new Set(ids).size).toBe(28);
    }
  });

  it('yalnızca şıklı, sessiz tipler; Doğru/Yanlış ve yazma yok; ön kural kartı yok', () => {
    for (const question of runs.flat(2)) {
      expect(PLACEMENT_TYPES.has(question.type)).toBe(true);
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.options).toContain(question.correctAnswer);
      expect(question.tip).toBeUndefined();
    }
  });

  it('kelime sorusu kuşağın kelimesinden, dilbilgisi sorusu kuşağın konularından', () => {
    for (const bands of runs) {
      bands.forEach((questions, bandIndex) => {
        const band = PLACEMENT_BANDS[bandIndex];
        const words = new Set(bandWordIds(band));
        const grammarTypes = new Set(band.grammar.flatMap((route) => ROUTE_TYPES[route]));
        for (const question of questions) {
          const isVocabulary = question.type === 'multiple_choice' || question.type === 'translate_choice';
          if (isVocabulary) expect(words.has(question.word.id)).toBe(true);
          else expect(grammarTypes.has(question.type)).toBe(true);
        }
        // Kuşak içinde aynı kelime iki kez sorulmaz.
        expect(new Set(questions.map((question) => question.word.id)).size).toBe(questions.length);
      });
    }
  });

  it('kelimesi ve dilbilgisi olan kuşakta önce kelime, sonra dilbilgisi sorusu', () => {
    for (const bands of runs) {
      const [first, second] = bands[1]; // u4-u6: kelime + Gender/Accusative/PastTense
      expect(['multiple_choice', 'translate_choice']).toContain(first.type);
      expect(['gender', 'accusative', 'past_tense']).toContain(second.type);
    }
  });

  it('iki dilbilgisi sorulu kuşakta iki ayrı konu', () => {
    for (const bands of runs) {
      const [a, b] = bands[4]; // u12-u13: Genitive + Instrumental
      expect([a.type, b.type].sort()).toEqual(['genitive', 'instrumental']);
    }
  });

  it('u33-u34 kuşağı: iki çoğul sorusu', () => {
    for (const bands of runs) expect(bands[10].map((question) => question.type)).toEqual(['plural', 'plural']);
  });

  it('u37-u43 kuşağı: önce u37-u42 kelimesi, sonra hâllerde sıfat öbeği', () => {
    for (const bands of runs) {
      const [first, second] = bands[13];
      expect(['multiple_choice', 'translate_choice']).toContain(first.type);
      expect(second.type).toBe('adjective');
      expect(second.correctAnswer).toMatch(/^\S+ \S+$/);
    }
  });
});

/*
 * Yeni kuşakların cevapları — bağımsız tablolar (2 Aralık, elle yazıldı; kural
 * modüllerinden türetilmedi). Bir kelime tabloda varsa cevap tablodaki
 * biçimlerden biri olmalı. Kapsama: her tablo yeterince sık vurulur.
 */

// Çoğul yalın ve akuzatif (u34).
const PLURAL_NOM_ACC: Record<string, string[]> = {
  animals_001: ['psi', 'pse'],
  city_006: ['mostovi', 'mostove'],
  family_003: ['očevi', 'očeve'],
  family_005: ['braća', 'braću'],
  family_006: ['sestre'],
  family_007: ['sinovi', 'sinove'],
  family_009: ['muževi', 'muževe'],
  family_011: ['deca', 'decu'],
  family_014: ['prijatelji', 'prijatelje'],
  food_016: ['jaja'],
  freetime_004: ['filmovi', 'filmove'],
  health_011: ['zubi', 'zube'],
  jobs_003: ['studenti', 'studente'],
  objects_001: ['kuće'],
  objects_002: ['stanovi', 'stanove'],
  objects_003: ['knjige'],
  objects_006: ['stolovi', 'stolove'],
  objects_014: ['ključevi', 'ključeve'],
  objects_025: ['noževi', 'noževe'],
  places_001: ['gradovi', 'gradove'],
  places_002: ['sela'],
  places_006: ['parkovi', 'parkove'],
  schoolwork_001: ['učenici', 'učenike'],
  schoolwork_007: ['zadaci', 'zadatke'],
  schoolwork_012: ['reči'],
  travel_002: ['vozovi', 'vozove'],
  travel_011: ['hoteli', 'hotele'],
};

// Datif / lokativ / instrumental çoğul (u35). brat ve dete topluluk ismi: tekil dişil gibi.
const PLURAL_DLI: Record<string, string[]> = {
  animals_001: ['psima'],
  animals_002: ['mačkama'],
  family_005: ['braći', 'braćom'],
  family_006: ['sestrama'],
  family_007: ['sinovima'],
  family_008: ['ćerkama'],
  family_011: ['deci', 'decom'],
  family_014: ['prijateljima'],
  freetime_004: ['filmovima'],
  freetime_005: ['pesmama'],
  jobs_002: ['profesorima'],
  jobs_003: ['studentima'],
  objects_001: ['kućama'],
  objects_002: ['stanovima'],
  objects_003: ['knjigama'],
  places_001: ['gradovima'],
  places_002: ['selima'],
  schoolwork_001: ['učenicima'],
  schoolwork_002: ['učenicama'],
  schoolwork_007: ['zadacima'],
  schoolwork_008: ['ispitima'],
};

// Sıfatın çoğul biçimleri (u36): -i, -e, -a, -im.
const ADJECTIVE_PLURAL: Record<string, string[]> = {
  adjectives_001: ['veliki', 'velike', 'velika', 'velikim'],
  adjectives_002: ['mali', 'male', 'mala', 'malim'],
  adjectives_003: ['dobri', 'dobre', 'dobra', 'dobrim'],
  adjectives_004: ['loši', 'loše', 'loša', 'lošim'],
  adjectives_005: ['novi', 'nove', 'nova', 'novim'],
  adjectives_006: ['stari', 'stare', 'stara', 'starim'],
  adjectives_007: ['lepi', 'lepe', 'lepa', 'lepim'],
  adjectives_012: ['teški', 'teške', 'teška', 'teškim'],
  adjectives_020: ['crveni', 'crvene', 'crvena', 'crvenim'],
  adjectives_022: ['zeleni', 'zelene', 'zelena', 'zelenim'],
  qualities_014: ['čisti', 'čiste', 'čista', 'čistim'],
  qualities_015: ['prljavi', 'prljave', 'prljava', 'prljavim'],
  qualities_021: ['zanimljivi', 'zanimljive', 'zanimljiva', 'zanimljivim'],
  qualities_030: ['pametni', 'pametne', 'pametna', 'pametnim'],
  qualities_031: ['vredni', 'vredne', 'vredna', 'vrednim'],
  qualities_037: ['slatki', 'slatke', 'slatka', 'slatkim'],
  qualities_041: ['sveži', 'sveže', 'sveža', 'svežim'],
  qualities_046: ['žuti', 'žute', 'žuta', 'žutim'],
};

// Hâllerde sıfat (u43): isim biçimi → hâl; hâl + cins → sıfatın sonu.
type CaseTag = 'nom' | 'gen' | 'dat' | 'acc' | 'ins';
const NOUN_FORMS: Record<string, { gender: 'm' | 'f' | 'n'; forms: Record<string, CaseTag> }> = {
  city_006: { gender: 'm', forms: { most: 'nom', mosta: 'gen', mostu: 'dat', mostom: 'ins' } },
  family_002: { gender: 'f', forms: { majka: 'nom', majke: 'gen', majci: 'dat', majku: 'acc', majkom: 'ins' } },
  family_005: { gender: 'm', forms: { brat: 'nom', brata: 'gen', bratu: 'dat', bratom: 'ins' } },
  family_006: { gender: 'f', forms: { sestra: 'nom', sestre: 'gen', sestri: 'dat', sestru: 'acc', sestrom: 'ins' } },
  family_012: { gender: 'f', forms: { baka: 'nom', bake: 'gen', baki: 'dat', baku: 'acc', bakom: 'ins' } },
  family_014: { gender: 'm', forms: { prijatelj: 'nom', prijatelja: 'gen', prijatelju: 'dat', prijateljem: 'ins' } },
  food_001: { gender: 'm', forms: { hleb: 'nom', hleba: 'gen', hlebu: 'dat', hlebom: 'ins' } },
  food_002: { gender: 'f', forms: { voda: 'nom', vode: 'gen', vodi: 'dat', vodu: 'acc', vodom: 'ins' } },
  food_005: { gender: 'n', forms: { mleko: 'nom', mleka: 'gen', mleku: 'dat', mlekom: 'ins' } },
  objects_002: { gender: 'm', forms: { stan: 'nom', stana: 'gen', stanu: 'dat', stanom: 'ins' } },
  objects_006: { gender: 'm', forms: { sto: 'nom', stola: 'gen', stolu: 'dat', stolom: 'ins' } },
  objects_010: { gender: 'm', forms: { krevet: 'nom', kreveta: 'gen', krevetu: 'dat', krevetom: 'ins' } },
  objects_012: { gender: 'f', forms: { torba: 'nom', torbe: 'gen', torbi: 'dat', torbu: 'acc', torbom: 'ins' } },
  objects_015: { gender: 'f', forms: { olovka: 'nom', olovke: 'gen', olovci: 'dat', olovku: 'acc', olovkom: 'ins' } },
  places_001: { gender: 'm', forms: { grad: 'nom', grada: 'gen', gradu: 'dat', gradom: 'ins' } },
  places_002: { gender: 'n', forms: { selo: 'nom', sela: 'gen', selu: 'dat', selom: 'ins' } },
  places_006: { gender: 'm', forms: { park: 'nom', parka: 'gen', parku: 'dat', parkom: 'ins' } },
};
// Lokativ datifle aynı biçimde (dat). Canlı eril akuzatif genitif gibi (gen).
const ADJECTIVE_ENDING: Record<'m' | 'f' | 'n', Record<CaseTag, RegExp>> = {
  m: { nom: /([^aeiou]|i)$/, gen: /(og|eg)$/, dat: /(om|em)$/, acc: /([^aeiou]|i)$/, ins: /im$/ },
  n: { nom: /(o|e)$/, gen: /(og|eg)$/, dat: /(om|em)$/, acc: /(o|e)$/, ins: /im$/ },
  f: { nom: /a$/, gen: /e$/, dat: /oj$/, acc: /u$/, ins: /om$/ },
};

describe('seviye testi — yeni kuşakların cevapları bağımsız tablolarla', () => {
  const runs = Array.from({ length: 60 }, (_, index) => buildPlacementQuestions(index % 2 === 0 ? 'tr' : 'en', 'latin'));
  const answers = (bandIndex: number, type: QuizQuestionType) =>
    runs.flatMap((bands) => bands[bandIndex]).filter((question) => question.type === type);

  function checkTable(bandIndex: number, type: QuizQuestionType, table: Record<string, string[]>, minHits: number) {
    let hits = 0;
    for (const question of answers(bandIndex, type)) {
      const expected = table[question.word.id];
      if (!expected) continue;
      hits += 1;
      expect({ word: question.word.id, answer: question.correctAnswer, ok: expected.includes(question.correctAnswer) }).toEqual({
        word: question.word.id,
        answer: question.correctAnswer,
        ok: true,
      });
    }
    expect(hits).toBeGreaterThanOrEqual(minHits);
  }

  it('çoğul yalın / akuzatif', () => checkTable(10, 'plural', PLURAL_NOM_ACC, 20));
  it('çoğulda datif / lokativ / instrumental', () => checkTable(11, 'plural', PLURAL_DLI, 20));
  it('çoğul sıfat', () => checkTable(12, 'adjective', ADJECTIVE_PLURAL, 20));

  it('hâllerde sıfat: isim tablodaki biçimde, sıfat o hâlin ve cinsin sonuyla', () => {
    let hits = 0;
    for (const question of answers(13, 'adjective')) {
      const noun = NOUN_FORMS[question.word.id];
      if (!noun) continue;
      const [adjective, nounForm] = question.correctAnswer.split(' ');
      const caseTag = noun.forms[nounForm];
      expect({ answer: question.correctAnswer, known: caseTag !== undefined }).toEqual({ answer: question.correctAnswer, known: true });
      // Canlı eril isimde akuzatif genitif biçimindedir (brata, prijatelja): sıfat -og / -eg.
      expect({ answer: question.correctAnswer, ok: ADJECTIVE_ENDING[noun.gender][caseTag].test(adjective) }).toEqual({
        answer: question.correctAnswer,
        ok: true,
      });
      hits += 1;
    }
    expect(hits).toBeGreaterThanOrEqual(10);
  });
});
