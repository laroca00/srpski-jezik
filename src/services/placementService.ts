import type { QuizQuestion, QuizQuestionType } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import type { ScriptPreference } from '@/types/alphabet';
import { UNITS } from '@data/lessonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { bandQuestionSources, PLACEMENT_BANDS, placementUnitId, type PlacementBand } from '@utils/placement';
import { shuffle } from '@utils/randomizers';
import { buildQuizOptions, generateQuizGroups } from './quizService';
import { completeLessonsThroughUnit } from './lessonService';
import { getSetting, saveSetting } from './settingsService';

// Seviye testi: soruların seçimi ve sonucun uygulanması (kural: utils/placement.ts).

/**
 * Seviye testinde sorulan tipler: hepsi şıklı ve sessiz. Yazma ve sesli
 * sorular yok (onboarding sonunda klavye/ses beklemek testi uzatır),
 * Doğru/Yanlış yok (yarı yarıya tahminle geçilir, iki yanlış kuralını bozar).
 */
export const PLACEMENT_TYPES: ReadonlySet<QuizQuestionType> = new Set([
  'multiple_choice',
  'translate_choice',
  'fill_blank',
  'conjugation',
  'gender',
  'adjective',
  'past_tense',
  'accusative',
  'locative',
  'genitive',
  'instrumental',
  'dative',
  'vocative',
  'future',
  'pronoun',
  'count',
  'negation',
  'plural',
  'letter_to_latin',
  'letter_to_cyrillic',
  'script_match',
]);

/** Kelime sorusu tipleri — kuşağın kelimesinin anlamı (iki yönde). */
const VOCABULARY_TYPES: ReadonlySet<QuizQuestionType> = new Set(['multiple_choice', 'translate_choice']);

const SETTING_KEY = 'placement.result';

const WORDS_BY_ID = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

/** Kuşağın kelime derslerindeki kelimeler. */
export function bandWordIds(band: PlacementBand): string[] {
  return UNITS.filter((unit) => band.unitIds.includes(unit.id))
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => lesson.kind === 'vocabulary')
    .flatMap((lesson) => lesson.wordIds);
}

function pickVocabularyQuestion(band: PlacementBand, language: AppLanguage, script: ScriptPreference, used: Set<string>): QuizQuestion | null {
  const words = bandWordIds(band)
    .map((id) => WORDS_BY_ID.get(id))
    .filter((word): word is NonNullable<typeof word> => word !== undefined);
  // Seviye 1 profili tanıma soruları üretir; birkaç kez denenir çünkü üretici karışık tip seçer.
  for (let attempt = 0; attempt < 6; attempt++) {
    const options = buildQuizOptions(words, script, { language, level: 1, audioEnabled: false, speakingEnabled: false });
    const found = generateQuizGroups(words, options)
      .flatMap((group) => group.questions)
      .find((question) => VOCABULARY_TYPES.has(question.type) && !used.has(question.word.id));
    if (found) return found;
  }
  return null;
}

function pickGrammarQuestion(band: PlacementBand, language: AppLanguage, used: Set<string>, usedRoutes: Set<string>): QuizQuestion | null {
  // Önce bu kuşakta henüz sorulmamış konu: iki dilbilgisi sorusu varsa iki ayrı konudan.
  const routes = [...shuffle(band.grammar.filter((route) => !usedRoutes.has(route))), ...shuffle([...band.grammar])];
  for (const route of routes) {
    const found = generateQuizGroups([], { language, grammarQuiz: route, singleTopic: true })
      .flatMap((group) => group.questions)
      .find((question) => PLACEMENT_TYPES.has(question.type) && !used.has(question.word.id));
    if (found) {
      usedRoutes.add(route);
      return found;
    }
  }
  return null;
}

/**
 * Testin soruları, kuşak kuşak (her kuşakta 2). Bir soru üretilemezse o
 * kuşağın listesi kısa kalır; puanlama kuşak boylarını bu listeden okur.
 */
export function buildPlacementQuestions(language: AppLanguage, script: ScriptPreference): QuizQuestion[][] {
  return PLACEMENT_BANDS.map((band, bandIndex) => {
    const used = new Set<string>();
    const usedRoutes = new Set<string>();
    const hasVocabulary = bandWordIds(band).length > 0;
    const questions: QuizQuestion[] = [];
    for (const source of bandQuestionSources(band, hasVocabulary)) {
      const question =
        source === 'vocabulary' ? pickVocabularyQuestion(band, language, script, used) : pickGrammarQuestion(band, language, used, usedRoutes);
      if (!question) continue;
      used.add(question.word.id);
      questions.push({ ...question, id: `placement_${bandIndex}_${questions.length}`, tip: undefined });
    }
    return questions;
  });
}

export interface PlacementRecord {
  /** Yerleştirilen son ünite; null = baştan başla. */
  unitId: string | null;
  at: number;
}

/**
 * Sonucu uygular: geçilen kuşakların sonuna kadarki dersler ünite sınavındaki
 * gibi tamamlanır (zaten tamamlanmış kayıtlara dokunulmaz; test yeniden
 * yapıldığında daha düşük bir sonuç ilerlemeyi geri ALMAZ). Sonuç Ayarlar'da
 * göstermek için saklanır.
 */
export async function applyPlacement(passedBands: number, now: number = Date.now()): Promise<PlacementRecord> {
  const unitId = placementUnitId(passedBands);
  if (unitId) await completeLessonsThroughUnit(unitId);
  const record: PlacementRecord = { unitId, at: now };
  await saveSetting(SETTING_KEY, JSON.stringify(record));
  return record;
}

export async function getPlacementRecord(): Promise<PlacementRecord | null> {
  const raw = await getSetting(SETTING_KEY);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const { unitId, at } = value as Record<string, unknown>;
    if ((unitId !== null && typeof unitId !== 'string') || typeof at !== 'number') return null;
    return { unitId, at };
  } catch {
    return null;
  }
}
