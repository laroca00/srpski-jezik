import { buildQuizOptions, extraGrammarTypes, generateQuizGroups } from '@services/quizService';
import { taughtRoutesForWords } from '@utils/unitExam';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import type { QuizQuestion } from '@/types/quiz';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * Backlog "Karışık quiz'e eksik tipler": zamir, sayı + isim, olumsuzluk ve hâllerde
 * sıfat karışık quizde ve tekrarda. Konu yalnızca dersi havuzun en geç tanıtılan
 * kelimesinden önce geldiyse sorulur. Beklenen konu kümeleri müfredat sırasından elle
 * yazıldı (u30 zamir, u31 sayı, u32 olumsuzluk, u43 hâllerde sıfat).
 */

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
function unitWords(...unitIds: string[]): VocabularyItem[] {
  const ids = new Set(UNITS.filter((unit) => unitIds.includes(unit.id)).flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.wordIds)));
  return [...ids].flatMap((id) => byId.get(id) ?? []);
}

const EXTRA_TYPES = new Set(['pronoun', 'count', 'negation', 'comparison']);
const isAgreement = (question: QuizQuestion) => question.id.startsWith('agr_');
const isExtra = (question: QuizQuestion) => EXTRA_TYPES.has(question.type) || isAgreement(question);

function questions(words: VocabularyItem[], language: 'tr' | 'en' = 'tr', level = 3): QuizQuestion[][] {
  const runs: QuizQuestion[][] = [];
  for (let i = 0; i < 150; i++) {
    runs.push(generateQuizGroups(words, buildQuizOptions(words, 'latin', { language, level })).flatMap((group) => group.questions));
  }
  return runs;
}

describe('taughtRoutesForWords', () => {
  it('kelimenin ilk dersine göre: erken ünitede bu konular yok, geç ünitede var', () => {
    const early = taughtRoutesForWords(unitWords('u1', 'u2', 'u3').map((word) => word.id));
    for (const route of ['Pronouns', 'Numbers', 'Negation', 'CaseAgreement'] as const) expect(early.has(route)).toBe(false);
    expect(early.has('Conjugation')).toBe(true);

    const u31 = taughtRoutesForWords(unitWords('u31').map((word) => word.id));
    expect(u31.has('Pronouns')).toBe(true);
    expect(u31.has('Numbers')).toBe(true);
    expect(u31.has('Negation')).toBe(false);
    expect(u31.has('CaseAgreement')).toBe(false);

    const u44 = taughtRoutesForWords(unitWords('u44').map((word) => word.id));
    for (const route of ['Pronouns', 'Numbers', 'Negation', 'CaseAgreement'] as const) expect(u44.has(route)).toBe(true);
  });

  it('31. ünitenin tekrarında yeniden geçen sayılar (u3) tek başına sayı konusunu açmaz', () => {
    const numbers = INITIAL_VOCABULARY.filter((word) => word.category === 'numbers').map((word) => word.id);
    expect(taughtRoutesForWords(numbers).has('Numbers')).toBe(false);
  });

  it('boş ya da derste geçmeyen havuz hiçbir konuyu açmaz', () => {
    expect(taughtRoutesForWords([]).size).toBe(0);
    expect(taughtRoutesForWords(['yok_999']).size).toBe(0);
  });
});

describe('extraGrammarTypes', () => {
  it('erken üniteler: hiçbiri; 31. ünite: zamir + sayı; bütün kelimeler: beşi', () => {
    expect(extraGrammarTypes(unitWords('u1', 'u2', 'u3', 'u4', 'u5'))).toEqual([]);
    expect(extraGrammarTypes(unitWords('u31')).sort()).toEqual(['count', 'pronoun']);
    expect(extraGrammarTypes(INITIAL_VOCABULARY).sort()).toEqual(['case_agreement', 'comparison', 'count', 'negation', 'pronoun']);
  });

  it('seviye 1 (dilbilgisi yok) ek konu açmaz', () => {
    expect(buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language: 'tr', level: 1 }).extraGrammar).toEqual([]);
  });
});

describe('karışık quizde ek konular', () => {
  it('quiz başına en fazla bir ek soru; quiz yine 12 soru', () => {
    for (const run of questions(INITIAL_VOCABULARY)) {
      expect(run.filter(isExtra).length).toBeLessThanOrEqual(1);
      expect(run.length).toBe(12);
    }
  });

  it('bütün kelimelerle beş konu da çıkar', () => {
    // Hâllerde sıfat ancak örneklenen kelimelerden biri elle yazılmış öbek listesindeyse
    // kurulur: 2670 kelimede quizlerin ~%2'sinde. Sabit 150 quizde görülmeme olasılığı
    // ~%3,5'ti ve her kelime partisiyle artıyordu (3 Aralık CI). Dördü görülene kadar
    // üretilir; 3000 quizde birinin hiç görülmemesi pratikte imkânsız (~1e-29), kural
    // bozuksa (konu hiç kurulamıyorsa) test yine kırılır.
    const seen = new Set<string>();
    for (let i = 0; i < 3000 && seen.size < 5; i++) {
      const run = generateQuizGroups(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language: 'tr', level: 3 })).flatMap(
        (group) => group.questions,
      );
      for (const q of run.filter(isExtra)) seen.add(isAgreement(q) ? 'agreement' : q.type);
    }
    expect([...seen].sort()).toEqual(['agreement', 'comparison', 'count', 'negation', 'pronoun']);
  });

  it('erken ünitelerde hiç çıkmaz', () => {
    for (const run of questions(unitWords('u1', 'u2', 'u3', 'u4', 'u5', 'u6'))) expect(run.filter(isExtra)).toEqual([]);
  });

  it('31. ünitenin tekrarında sayı sorusu havuzdaki para birimiyle kurulur', () => {
    const pool = unitWords('u31');
    const poolIds = new Set(pool.map((word) => word.id));
    const counts = questions(pool).flat().filter((q) => q.type === 'count');
    expect(counts.length).toBeGreaterThan(0);
    for (const q of counts) expect(poolIds.has(q.word.id)).toBe(true);
    expect(questions(pool).flat().filter((q) => q.type === 'negation')).toEqual([]);
  });

  it('olumsuzluk ve hâllerde sıfat havuzdaki fiil / isimle; her ek soru öğretir ve tek doğrusu var', () => {
    for (const language of ['tr', 'en'] as const) {
      for (const run of questions(INITIAL_VOCABULARY, language)) {
        const ids = new Set(run.map((q) => q.word.id));
        for (const q of run.filter(isExtra)) {
          if (q.type !== 'pronoun') expect(ids.has(q.word.id)).toBe(true);
          expect(q.explanation?.trim()).toBeTruthy();
          expect(q.options).toContain(q.correctAnswer);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.options.length).toBeGreaterThanOrEqual(3);
          expect(q.contextSentence?.split('___').length).toBe(2);
        }
      }
    }
  });
});
