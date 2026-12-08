import type { QuizQuestionType } from '@/types/quiz';

/**
 * İlerleme panelinin beceri yüzdeleri — saf fonksiyonlar.
 *
 * Yüzdeler "şu soruların %X'ini bildin" değil, A1 BECERİSİNE ne kadar hâkim
 * olduğunun tahmini. İki tuzaktan kaçınılır:
 * - 3 sorudan 3'ünü bilen kullanıcı "%100 dinleme" görmemeli → az kanıtta
 *   puan aşağı çekilir (MIN_EVIDENCE).
 * - Aylar önceki hatalar bugünkü puanı ezmemeli → her yeni cevapta eski
 *   sayaçlar DECAY ile küçülür (yaklaşık son ~50 cevap belirleyici).
 *
 * Konuşma puanlanmıyor (kullanıcı söylediğini onaylar, bkz. Müfredat); bu
 * yüzden konuşma yüzdesi doğruluk değil KAPSAMDIR: A1 örnek cümlelerinin
 * kaçı sesli tekrar edildi. Kelime yüzdesi de öğrenilen kelime / A1 kelimesi.
 */

export type ScoredSkill = 'grammar' | 'listening' | 'reading';
export type Skill = 'vocabulary' | ScoredSkill | 'speaking';

export const DECAY = 0.97;
export const MIN_EVIDENCE = 20;

const SKILL_BY_TYPE: Partial<Record<QuizQuestionType, ScoredSkill>> = {
  conjugation: 'grammar',
  conjugation_typing: 'grammar',
  past_tense: 'grammar',
  gender: 'grammar',
  accusative: 'grammar',
  locative: 'grammar',
  genitive: 'grammar',
  instrumental: 'grammar',
  dative: 'grammar',
  vocative: 'grammar',
  future: 'grammar',
  pronoun: 'grammar',
  count: 'grammar',
  negation: 'grammar',
  plural: 'grammar',
  comparison: 'grammar',
  adjective: 'grammar',
  transform: 'grammar',
  pronunciation: 'listening',
  dictation: 'listening',
  listen_order: 'listening',
  script_match: 'reading',
  script_write: 'reading',
  letter_to_latin: 'reading',
  letter_to_cyrillic: 'reading',
  sentence_order: 'reading',
  fill_blank: 'reading',
  dialogue_reply: 'reading',
  reading_comprehension: 'reading',
  listening_comprehension: 'listening',
};

/** Kelime soruları (çeviri, eşleştirme…) kelime becerisine yazılmaz: kelime yüzdesi öğrenilen kelimeden gelir. */
export function skillOfType(type: QuizQuestionType): ScoredSkill | null {
  return SKILL_BY_TYPE[type] ?? null;
}

export interface SkillCounter {
  correct: number;
  total: number;
  answered: number;
}

export const EMPTY_COUNTER: SkillCounter = { correct: 0, total: 0, answered: 0 };

export function applyAnswer(counter: SkillCounter, correct: boolean): SkillCounter {
  return {
    correct: counter.correct * DECAY + (correct ? 1 : 0),
    total: counter.total * DECAY + 1,
    answered: counter.answered + 1,
  };
}

/** 0-1. Kanıt azken payda MIN_EVIDENCE'a çekilir: 3/3 doğru → 0.15, 30/30 → ~1. */
export function skillScore(counter: SkillCounter): number {
  if (counter.total <= 0) return 0;
  return Math.min(1, counter.correct / Math.max(counter.total, MIN_EVIDENCE));
}

export function ratio(part: number, whole: number): number {
  return whole > 0 ? Math.min(1, part / whole) : 0;
}

export interface SkillSnapshot {
  vocabulary: number;
  grammar: number;
  listening: number;
  speaking: number;
  reading: number;
  /** Müfredatta tamamlanan ders oranı. */
  curriculum: number;
}

/**
 * A1 hâkimiyeti: becerilerin ve müfredatın ortalaması. Tek bir beceriyi
 * şişirerek (ör. yalnızca hızlı tur oynayarak) seviyeyi bitirmek mümkün olmasın
 * diye düz ortalama, ağırlıksız.
 */
export function levelProgress(snapshot: SkillSnapshot): number {
  const parts = [snapshot.vocabulary, snapshot.grammar, snapshot.listening, snapshot.speaking, snapshot.reading, snapshot.curriculum];
  return parts.reduce((sum, value) => sum + value, 0) / parts.length;
}

/** Bu değerin üstünde seviye "tamamlandı" sayılır (tam %100 beklemek, hiç hata yapmamayı şart koşardı). */
export const LEVEL_COMPLETE_THRESHOLD = 0.9;

export interface WeeklyFeedbackInput {
  newWordsThisWeek: number;
  activeDaysThisWeek: number;
  /** En zayıf becerinin adı ve puanı; yeterli kanıt yoksa null. */
  weakestSkill: { skill: Skill; score: number } | null;
}

export type WeeklyFeedback =
  | { kind: 'newWords'; count: number }
  | { kind: 'activeDays'; count: number }
  | { kind: 'weakSkill'; skill: Skill }
  | { kind: 'start' };

/**
 * Paneldeki geri bildirim cümleleri, en anlamlıdan başlayarak en fazla iki
 * tane: önce öğrenilen (somut başarı), sonra düzenlilik, sonra yönlendirme.
 */
export function pickWeeklyFeedback(input: WeeklyFeedbackInput): WeeklyFeedback[] {
  const messages: WeeklyFeedback[] = [];
  if (input.newWordsThisWeek > 0) messages.push({ kind: 'newWords', count: input.newWordsThisWeek });
  if (input.activeDaysThisWeek >= 2) messages.push({ kind: 'activeDays', count: input.activeDaysThisWeek });
  if (input.weakestSkill && input.weakestSkill.score < 0.6) messages.push({ kind: 'weakSkill', skill: input.weakestSkill.skill });
  return messages.length > 0 ? messages.slice(0, 2) : [{ kind: 'start' }];
}
