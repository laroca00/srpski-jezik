import { adjectivePhrase, adjectiveStem, agreeAdjective } from '@utils/adjective';
import { ADJECTIVE_EXCEPTION_IDS, ADJECTIVE_IDS, getAdjectiveForms, isAdjective } from '@data/adjectiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { buildQuizOptions, generateGrammarQuiz, generateQuizGroups } from '@services/quizService';
import type { QuizQuestion } from '@/types/quiz';

/**
 * BAĞIMSIZ doğruluk tablosu: 23 sıfatın eril / dişil / nötr tekili. Kuraldan
 * türetilmedi, dil bilgisinden yazıldı — kural + istisna listesi bunu
 * üretebiliyor mu? Kayan a (dobra), -e nötr (loše), ž → š (teška) ve -ao/-eo
 * (topla, bela) tam olarak kuralın zorlandığı yerler.
 */
const TRUTH: Record<string, [m: string, f: string, n: string]> = {
  adjectives_001: ['veliki', 'velika', 'veliko'],
  adjectives_002: ['mali', 'mala', 'malo'],
  adjectives_003: ['dobar', 'dobra', 'dobro'],
  adjectives_004: ['loš', 'loša', 'loše'],
  adjectives_005: ['nov', 'nova', 'novo'],
  adjectives_006: ['star', 'stara', 'staro'],
  adjectives_007: ['lep', 'lepa', 'lepo'],
  adjectives_008: ['mlad', 'mlada', 'mlado'],
  adjectives_009: ['topao', 'topla', 'toplo'],
  adjectives_010: ['hladan', 'hladna', 'hladno'],
  adjectives_011: ['lak', 'laka', 'lako'],
  adjectives_012: ['težak', 'teška', 'teško'],
  adjectives_013: ['brz', 'brza', 'brzo'],
  adjectives_014: ['spor', 'spora', 'sporo'],
  adjectives_015: ['srećan', 'srećna', 'srećno'],
  adjectives_016: ['umoran', 'umorna', 'umorno'],
  adjectives_017: ['gladan', 'gladna', 'gladno'],
  adjectives_018: ['žedan', 'žedna', 'žedno'],
  adjectives_020: ['crven', 'crvena', 'crveno'],
  adjectives_021: ['plav', 'plava', 'plavo'],
  adjectives_022: ['zelen', 'zelena', 'zeleno'],
  adjectives_023: ['beo', 'bela', 'belo'],
  adjectives_024: ['crn', 'crna', 'crno'],
};

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

describe('sıfat uyumu', () => {
  describe('doğruluk tablosu', () => {
    it('sıfat sayılan her kelime tabloda, tablodaki her kelime sıfat', () => {
      expect([...ADJECTIVE_IDS].sort()).toEqual(Object.keys(TRUTH).sort());
    });

    it.each(Object.entries(TRUTH))('%s üç biçimi doğru verir', (id, [m, f, n]) => {
      const word = byId.get(id)!;
      expect(getAdjectiveForms(id, word.serbian)).toEqual({ m, f, n });
    });

    it('23 sıfatın 20\'si kuraldan, 3\'ü istisnadan', () => {
      expect(ADJECTIVE_EXCEPTION_IDS.sort()).toEqual(['adjectives_009', 'adjectives_012', 'adjectives_023']);
      // İstisnasız kural bu üçünde gerçekten yanılıyor (gereksiz istisna yok).
      for (const id of ADJECTIVE_EXCEPTION_IDS) {
        const word = byId.get(id)!;
        expect(agreeAdjective(word.serbian).f).not.toBe(TRUTH[id][1]);
      }
    });

    it('Boja (renk) isimdir, sıfat değil', () => {
      expect(isAdjective('adjectives_019')).toBe(false);
      expect(getNounGender('adjectives_019', 'Boja', 'adjectives')?.gender).toBe('f');
    });
  });

  describe('kural', () => {
    it('kayan a yalnızca iki heceli -an/-ar/-ak sıfatta düşer', () => {
      expect(adjectiveStem('Dobar')).toBe('dobr');
      expect(adjectiveStem('Srećan')).toBe('srećn');
      expect(adjectiveStem('Star')).toBe('star'); // tek hece: str olmaz
      expect(adjectiveStem('Lak')).toBe('lak');
    });

    it('palatal gövdeden sonra nötr -e', () => {
      expect(agreeAdjective('Loš').n).toBe('loše');
      expect(agreeAdjective('Nov').n).toBe('novo');
    });

    it('öbek ismin cinsiyetini kullanır', () => {
      const forms = agreeAdjective('Crven');
      expect(adjectivePhrase(forms, 'f', 'Jakna')).toBe('crvena jakna');
      expect(adjectivePhrase(forms, 'n', 'Vino')).toBe('crveno vino');
    });
  });

  describe('soru üretimi', () => {
    const adjectives = INITIAL_VOCABULARY.filter((word) => isAdjective(word.id));
    const collect = (runs: number) => {
      const questions: QuizQuestion[] = [];
      for (let i = 0; i < runs; i++) {
        for (const group of generateQuizGroups(adjectives, buildQuizOptions(adjectives, 'latin', { language: 'tr' }))) {
          questions.push(...group.questions.filter((q) => q.type === 'adjective'));
        }
      }
      return questions;
    };
    const questions = collect(150);

    it('sıfat kategorisi quizinde sıfat sorusu çıkar', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('doğru cevap ismin GERÇEK cinsiyetine uyan biçimdir (deda eril, auto eril)', () => {
      for (const q of questions) {
        const nounText = (q.contextSentence ?? '').replace('___ ', '');
        const nounWord = INITIAL_VOCABULARY.find((word) => word.serbian.toLowerCase() === nounText && getNounGender(word.id, word.serbian, word.category));
        expect(nounWord).toBeDefined();
        const gender = getNounGender(nounWord!.id, nounWord!.serbian, nounWord!.category)!.gender;
        const [m, f, n] = TRUTH[q.word.id];
        expect(q.correctAnswer).toBe({ m, f, n }[gender]);
        expect([...q.options].sort()).toEqual([m, f, n].sort());
      }
    });

    it('duygu sıfatı kişiyle, hız sıfatı taşıt/aletle eşleşir', () => {
      const nounOf = (q: QuizQuestion) => (q.contextSentence ?? '').replace('___ ', '');
      const family = new Set(INITIAL_VOCABULARY.filter((word) => word.category === 'family').map((word) => word.serbian.toLowerCase()));
      for (const q of questions.filter((item) => ['adjectives_015', 'adjectives_016', 'adjectives_017', 'adjectives_018'].includes(item.word.id))) {
        expect(family.has(nounOf(q))).toBe(true);
      }
      for (const q of questions.filter((item) => item.word.id === 'adjectives_013')) {
        expect(['autobus', 'voz', 'auto', 'telefon', 'kompjuter', 'televizor', 'frižider', 'tramvaj', 'taksi', 'bicikl', 'avion', 'brod']).toContain(nounOf(q));
      }
    });

    it('çoğul isimle soru kurulmaz (cipele, vrata, roditelji)', () => {
      const nouns = new Set(questions.map((q) => (q.contextSentence ?? '').replace('___ ', '')));
      for (const plural of ['cipele', 'vrata', 'naočare', 'roditelji', 'pantalone', 'usta']) {
        expect(nouns.has(plural)).toBe(false);
      }
    });

    it('konu testinde düzensiz sıfatlardan en az ikisi sorulur', () => {
      for (let run = 0; run < 20; run++) {
        const asked = generateGrammarQuiz('Adjective', { language: 'tr' }).map((group) => group.questions[0].word.id);
        expect(asked.filter((id) => ADJECTIVE_EXCEPTION_IDS.includes(id)).length).toBeGreaterThanOrEqual(2);
      }
    });
  });
});
