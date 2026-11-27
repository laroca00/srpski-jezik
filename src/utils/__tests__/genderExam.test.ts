import { buildGenderPronounQuestion } from '@services/quizService';
import { generateTopicExam } from '@services/topicExamService';
import { getMessages } from '@/i18n';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Cinsiyet konu sınavı (Ö4). Zamir tablosu Sırpça bilgisinden elle yazıldı,
 * kuraldan (predictGenderFromEnding / getNounGender) türetilmedi. Tuzaklar dahil:
 * so (-o, dişil), auto ve sto (eril), deda ve komšija (-a, eril), dete / jagnje / ćebe (nötr -e).
 */
const PRONOUN_TABLE: Record<string, string> = {
  food_001: 'On', // hleb
  food_002: 'Ona', // voda
  food_005: 'Ono', // mleko
  food_008: 'Ono', // jagnje
  food_021: 'Ona', // so
  objects_005: 'On', // auto
  objects_006: 'On', // sto
  objects_026: 'Ono', // ogledalo
  family_002: 'Ona', // majka
  family_011: 'Ono', // dete
  family_013: 'On', // deda
  home_010: 'Ono', // ćebe
  home_019: 'On', // komšija
  animals_001: 'On', // pas
  animals_002: 'Ona', // mačka
  places_013: 'Ono', // more
  produce_009: 'Ono', // grožđe
  city_004: 'On', // avion
};

const word = (id: string): VocabularyItem => {
  const found = INITIAL_VOCABULARY.find((item) => item.id === id);
  if (!found) throw new Error(id);
  return found;
};

const tr = getMessages('tr');
const en = getMessages('en');

describe('cinsiyet sınavı (Ö4): zamirli cümle', () => {
  it.each(Object.entries(PRONOUN_TABLE))('%s → %s', (id, pronoun) => {
    const question = buildGenderPronounQuestion(word(id), tr)!;
    expect(question.correctAnswer).toBe(pronoun);
    expect([...question.options].sort()).toEqual(['On', 'Ona', 'Ono']);
    const noun = word(id).serbian.toLowerCase();
    expect(question.contextSentence).toMatch(new RegExp(`^Gde je ${noun}\\? ___ je (ovde|tamo)\\.$`));
    expect(question.explanation).toContain(`${noun} → ${pronoun.toLowerCase()}`);
  });

  it('istisnada açıklama nedenini söyler (so → soli)', () => {
    expect(buildGenderPronounQuestion(word('food_021'), tr)!.explanation).toContain('soli');
    expect(buildGenderPronounQuestion(word('food_021'), en)!.explanation).toContain('soli');
  });

  it('kalıba uymayanlar soru olmaz: çoğul-only, çoğul biçim, soyut / yer soran, isim olmayan, seçilmemiş kategori', () => {
    for (const id of ['objects_008', 'family_004', 'body_014', 'places_004', 'city_014', 'city_018', 'city_019', 'home_020', 'animals_020', 'kitchen_042', 'verbs_001', 'adjectives_001']) {
      expect([id, buildGenderPronounQuestion(word(id), tr)]).toEqual([id, null]);
    }
  });

  describe.each(['tr', 'en'] as const)('sınav, 100 üretim (%s)', (language) => {
    const runs = Array.from({ length: 100 }, () => generateTopicExam('Gender', language).flatMap((group) => group.questions));
    const labels = Object.values(getMessages(language).grammar.genderLabel);

    it('her üretimde 20 soru', () => {
      expect(runs.filter((exam) => exam.length !== 20)).toHaveLength(0);
    });

    it('tanıma eril / dişil / nötr sorar; öteki beceriler zamirli cümleden', () => {
      for (const question of runs.flat()) {
        if (question.examSkill === 'recognition') {
          expect([question.type, question.contextSentence, [...question.options].sort()]).toEqual(['gender', undefined, [...labels].sort()]);
        } else if (question.examSkill === 'context' || question.examSkill === 'production') {
          expect(question.contextSentence).toMatch(/^Gde je [^ ]+\? ___ je (ovde|tamo)\.$/);
          expect(['On', 'Ona', 'Ono']).toContain(question.correctAnswer);
        }
      }
    });

    it('hata bulma: tek cümlede yanlış zamir, öteki üçü doğru', () => {
      // Tablodaki isimlerde elle doğrulanır; tablo dışında yapı: dört cümleden yalnız cevap
      // kendi sorusunun zamirinden ayrılır (aynı isim için kurulan doğru soruyla karşılaştırılır).
      const parse = (sentence: string) => {
        const match = /^Gde je (.+)\? (On|Ona|Ono) je (ovde|tamo)\.$/.exec(sentence);
        if (!match) throw new Error(sentence);
        const noun = INITIAL_VOCABULARY.find((item) => item.serbian.toLowerCase() === match[1] && buildGenderPronounQuestion(item, tr) !== null)!;
        const expected = PRONOUN_TABLE[noun.id] ?? buildGenderPronounQuestion(noun, tr)!.correctAnswer;
        return expected === match[2];
      };
      const spots = runs.flat().filter((item) => item.type === 'error_spot');
      expect(spots.length).toBe(200);
      for (const question of spots) {
        expect(question.options.map((option) => [option, parse(option)])).toEqual(question.options.map((option) => [option, option !== question.correctAnswer]));
      }
    });

    it('şıklarda boş ya da tekrar yok, doğru cevap şıklarda, her soruda açıklama', () => {
      const bad = runs.flat().filter((question) => {
        if (!question.explanation) return true;
        if (question.typed) return question.options.length !== 0;
        return new Set(question.options).size !== question.options.length || question.options.some((option) => !option.trim()) || !question.options.includes(question.correctAnswer);
      });
      expect(bad).toEqual([]);
    });

    it('açıklama tek dilde', () => {
      const leak = language === 'en' ? /eril|dişil|nötr|anılır/ : /masculine|feminine|neuter|referred/;
      expect(runs.flat().filter((question) => leak.test(question.explanation ?? '')).map((question) => question.explanation)).toEqual([]);
    });
  });
});
