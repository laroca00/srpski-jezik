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
});

/*
 * Yeni kuşaklar (u33-u43, 7 Aralık): bağımsız doğruluk tablosu. Biçimler
 * Sırpçadan elle yazıldı, kuraldan türetilmedi. Sütunlar: yalın, akuzatif,
 * datif-lokativ, instrumental çoğul (toplu çoğullarda son ikisi ayrılır).
 */
const PLURAL_TABLE: Record<string, [string, string, string, string]> = {
  šolja: ['šolje', 'šolje', 'šoljama', 'šoljama'],
  čaša: ['čaše', 'čaše', 'čašama', 'čašama'],
  viljuška: ['viljuške', 'viljuške', 'viljuškama', 'viljuškama'],
  kašika: ['kašike', 'kašike', 'kašikama', 'kašikama'],
  jabuka: ['jabuke', 'jabuke', 'jabukama', 'jabukama'],
  mačka: ['mačke', 'mačke', 'mačkama', 'mačkama'],
  žena: ['žene', 'žene', 'ženama', 'ženama'],
  ćerka: ['ćerke', 'ćerke', 'ćerkama', 'ćerkama'],
  sestra: ['sestre', 'sestre', 'sestrama', 'sestrama'],
  knjiga: ['knjige', 'knjige', 'knjigama', 'knjigama'],
  stolica: ['stolice', 'stolice', 'stolicama', 'stolicama'],
  tanjir: ['tanjiri', 'tanjire', 'tanjirima', 'tanjirima'],
  kolač: ['kolači', 'kolače', 'kolačima', 'kolačima'],
  telefon: ['telefoni', 'telefone', 'telefonima', 'telefonima'],
  student: ['studenti', 'studente', 'studentima', 'studentima'],
  profesor: ['profesori', 'profesore', 'profesorima', 'profesorima'],
  prijatelj: ['prijatelji', 'prijatelje', 'prijateljima', 'prijateljima'],
  ispit: ['ispiti', 'ispite', 'ispitima', 'ispitima'],
  učenik: ['učenici', 'učenike', 'učenicima', 'učenicima'],
  zadatak: ['zadaci', 'zadatke', 'zadacima', 'zadacima'],
  sto: ['stolovi', 'stolove', 'stolovima', 'stolovima'],
  grad: ['gradovi', 'gradove', 'gradovima', 'gradovima'],
  park: ['parkovi', 'parkove', 'parkovima', 'parkovima'],
  most: ['mostovi', 'mostove', 'mostovima', 'mostovima'],
  voz: ['vozovi', 'vozove', 'vozovima', 'vozovima'],
  sin: ['sinovi', 'sinove', 'sinovima', 'sinovima'],
  nož: ['noževi', 'noževe', 'noževima', 'noževima'],
  ključ: ['ključevi', 'ključeve', 'ključevima', 'ključevima'],
  muž: ['muževi', 'muževe', 'muževima', 'muževima'],
  otac: ['očevi', 'očeve', 'očevima', 'očevima'],
  pas: ['psi', 'pse', 'psima', 'psima'],
  selo: ['sela', 'sela', 'selima', 'selima'],
  brat: ['braća', 'braću', 'braći', 'braćom'],
  dete: ['deca', 'decu', 'deci', 'decom'],
};

/** Kalıp → hâl sütunu (0 yalın, 1 akuzatif, 2 datif-lokativ, 3 instrumental); elle. */
const FRAME_COLUMN: Record<string, 0 | 1 | 2 | 3> = {
  'Ovo su ___.': 0,
  'Gde su ___?': 0,
  'Ovde su ___.': 0,
  'Kupujem ___.': 1,
  'Vidim ___.': 1,
  'Volim ___.': 1,
  'Perem ___.': 1,
  'Učim ___.': 1,
  'Radim ___.': 1,
  'Pomažem ___.': 2,
  'Dajem poklone ___.': 2,
  'Pričamo o ___.': 2,
  'Živimo u ___.': 2,
  'Idem u park sa ___.': 3,
  'Pričam sa ___.': 3,
};

/** Çoğul sıfat ve hâllerde sıfat kuşakları: cümle → doğru cevap, elle. */
const SENTENCE_ANSWERS: Record<string, string> = {
  'Gde su ___ olovke?': 'crvene',
  'Idem u park sa ___ prijateljima.': 'dobrim',
  'Ovde su ___ hoteli.': 'dobri',
  'Ovo su ___ sela.': 'lepa',
  'Volim ___ pesme.': 'lepe',
  'Ovo su ___ stolice.': 'loše',
  'Živimo u ___ kućama.': 'malim',
  'Kupujem ___ krevete.': 'nove',
  'Ovo su ___ telefoni.': 'novi',
  'Pričamo o ___ filmovima.': 'novim',
  'Pričam sa ___ studentima.': 'pametnim',
  'Perem ___ tanjire.': 'prljave',
  'Ovo su ___ kolači.': 'slatki',
  'Volim ___ filmove.': 'stare',
  'Kupujem ___ jaja.': 'sveža',
  'Ovo su ___ jaja.': 'sveža',
  'Radim ___ zadatke.': 'teške',
  'Vidim ___ mostove.': 'velike',
  'Živimo u ___ gradovima.': 'velikim',
  'Pomažem ___ učenicima.': 'vrednim',
  'Ovo su ___ knjige.': 'zanimljive',
  'Pričamo o ___ knjigama.': 'zanimljivim',
  'Ovo su ___ jabuke.': 'zelene',
  'Gde su ___ čaše?': 'čiste',
  'Kupujem ___ banane.': 'žute',
  'Idem na posao ___. (nov auto)': 'novim autom',
  'Idem kod ___. (naša baka)': 'naše bake',
  'Dajem poklon ___. (njen brat)': 'njenom bratu',
  'Pričamo o ___. (prvi dan)': 'prvom danu',
  'Idem u bioskop sa ___. (moja devojka)': 'mojom devojkom',
  'Pričam sa ___. (naš domaćin)': 'našim domaćinom',
  'Deca su u ___. (veliko dvorište)': 'velikom dvorištu',
  'Gledam ___. (taj film)': 'taj film',
  'Dolazim iz ___. (veliki grad)': 'velikog grada',
  'Nema ___. (svež hleb)': 'svežeg hleba',
  'Mačka spava na ___. (mek jastuk)': 'mekom jastuku',
  'Kupujem ___. (ovaj jorgan)': 'ovaj jorgan',
  'Pomažem ___. (star komšija)': 'starom komšiji',
  'Čekam ___. (naš komšija)': 'našeg komšiju',
  'Spavam u ___. (udoban krevet)': 'udobnom krevetu',
  'Brišem sto ___. (čista krpa)': 'čistom krpom',
  'Pomažem ___. (mlada majka)': 'mladoj majci',
  'Kafa sa ___. (toplo mleko)': 'toplim mlekom',
  'Idem prema ___. (nov most)': 'novom mostu',
  'Pišem ___. (plava olovka)': 'plavom olovkom',
  'Stan je blizu ___. (ovaj park)': 'ovog parka',
  'Perem ___. (prljava posteljina)': 'prljavu posteljinu',
  'Pišem pismo ___. (dobar prijatelj)': 'dobrom prijatelju',
  'Vidim ___. (dobar prijatelj)': 'dobrog prijatelja',
  'Pričamo o ___. (naša selidba)': 'našoj selidbi',
  'Dolazim iz ___. (lepo selo)': 'lepog sela',
  'Vidim ___. (veliko selo)': 'veliko selo',
  'Dajem poklon ___. (moja sestra)': 'mojoj sestri',
  'Kancelarija je na ___. (treći sprat)': 'trećem spratu',
  'Stan je na ___. (drugi sprat)': 'drugom spratu',
  'Živimo na ___. (poslednji sprat)': 'poslednjem spratu',
  'Živim u ___. (nov stan)': 'novom stanu',
  'Knjiga je na ___. (drven sto)': 'drvenom stolu',
  'Sedimo za ___. (okrugao sto)': 'okruglim stolom',
  'Volim ___. (moja tetka)': 'moju tetku',
  'Ključ je u ___. (moja torba)': 'mojoj torbi',
  'Idem kod ___. (moj ujak)': 'mog ujaka',
  'Nema ___. (topla voda)': 'tople vode',
};

describe('seviye testi — u33-u43 kuşakları, bağımsız tablo', () => {
  const runs = Array.from({ length: 120 }, (_, index) => buildPlacementQuestions(index % 2 === 0 ? 'tr' : 'en', 'latin'));
  const pluralBands = [10, 11];
  const adjectiveBands = [12, 13];

  it('çoğul ve çoğulda hâller: cevap elle tablodaki biçim', () => {
    let checked = 0;
    for (const bands of runs) {
      for (const question of pluralBands.flatMap((band) => bands[band])) {
        expect(question.type).toBe('plural');
        const frame = question.contextSentence ?? '';
        expect(frame in FRAME_COLUMN).toBe(true);
        const forms = PLURAL_TABLE[question.word.serbian.toLowerCase()];
        if (!forms) continue;
        expect(question.correctAnswer).toBe(forms[FRAME_COLUMN[frame]]);
        checked += 1;
      }
    }
    // Tablo havuzun büyük kısmını kaplar; sınama boşa dönmesin.
    expect(checked).toBeGreaterThan(200);
  });

  it('çoğul kuşağında yalın/akuzatif, çoğulda hâller kuşağında yalnız datif-lokativ ve instrumental', () => {
    for (const bands of runs) {
      for (const question of bands[10]) expect(FRAME_COLUMN[question.contextSentence ?? '']).toBeLessThan(2);
      for (const question of bands[11]) expect(FRAME_COLUMN[question.contextSentence ?? '']).toBeGreaterThanOrEqual(2);
    }
  });

  it('çoğul sıfat ve hâllerde sıfat: cevap elle yazılmış cümle tablosundaki', () => {
    let checked = 0;
    for (const bands of runs) {
      for (const question of adjectiveBands.flatMap((band) => bands[band])) {
        if (question.type !== 'adjective') continue;
        const expected = SENTENCE_ANSWERS[question.contextSentence ?? ''];
        if (expected === undefined) continue;
        expect(question.correctAnswer).toBe(expected);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(60);
  });

  it('son kuşağın kelime sorusu u37-u42 kelimelerinden, dilbilgisi sorusu hâllerde sıfattan', () => {
    const words = new Set(bandWordIds(PLACEMENT_BANDS[13]));
    for (const bands of runs) {
      const [first, second] = bands[13];
      expect(['multiple_choice', 'translate_choice']).toContain(first.type);
      expect(words.has(first.word.id)).toBe(true);
      expect(second.type).toBe('adjective');
      expect(second.contextSentence).toMatch(/\(.+\)$/);
    }
  });
});
