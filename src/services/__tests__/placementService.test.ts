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
};

describe('seviye testi soruları', () => {
  const runs = Array.from({ length: 15 }, (_, index) => buildPlacementQuestions(index % 2 === 0 ? 'tr' : 'en', 'latin'));

  it('her kuşaktan tam iki soru, toplam 20, kimlikler tekil', () => {
    for (const bands of runs) {
      expect(bands).toHaveLength(PLACEMENT_BANDS.length);
      for (const questions of bands) expect(questions).toHaveLength(2);
      const ids = bands.flat().map((question) => question.id);
      expect(new Set(ids).size).toBe(20);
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
