import type { QuizQuestionType } from '@/types/quiz';

/**
 * Ders seviyeleri (1-5): aynı kelimeler, artan zorluk. Duolingo'daki taç
 * mantığı — içerik değişmez, soruların istediği beceri değişir:
 *
 * 1  tanıma      — Sırpçayı gör/duy, anlamını seç (ve tersi), doğru/yanlış
 * 2  bağlam      — boşluk doldurma, cümle dizme, gramer soruları başlar
 * 3  kelime bankası — cümleyi kutucuklarla çevir (iki yön), dinleyip diz
 * 4  üretim      — klavyeyle yaz, dikte; eşleştirme bloğu yok
 * 5  ustalık     — yalnızca üretim ve çeviri; şıklı tanıma sorusu yok
 *
 * Seviye 1 dersin kendisidir (kartlarla tanışma); 2-5 quiz oturumudur.
 */
export const MIN_LESSON_LEVEL = 1;
export const MAX_LESSON_LEVEL = 5;
/** Kategori quizleri ve ünite sınavı seviyesiz: karışık, orta zorluk. */
export const DEFAULT_QUIZ_LEVEL = 3;

export interface LevelProfile {
  generalTypes: QuizQuestionType[];
  includeGrammar: boolean;
  includeWordMatch: boolean;
  /** Hâl soruları şıksız: biçim klavyeyle yazılır (üretim seviyeleri). */
  typeGrammar: boolean;
}

const PROFILES: Record<number, LevelProfile> = {
  1: {
    generalTypes: ['multiple_choice', 'pronunciation', 'translate_choice', 'true_false'],
    includeGrammar: false,
    includeWordMatch: true,
    typeGrammar: false,
  },
  2: {
    generalTypes: ['multiple_choice', 'pronunciation', 'fill_blank', 'sentence_order', 'translate_choice', 'true_false'],
    includeGrammar: true,
    includeWordMatch: true,
    typeGrammar: false,
  },
  3: {
    generalTypes: ['fill_blank', 'translate_bank', 'reverse_bank', 'listen_order', 'pronunciation', 'true_false'],
    includeGrammar: true,
    includeWordMatch: true,
    typeGrammar: false,
  },
  4: {
    generalTypes: ['typing', 'dictation', 'translate_bank', 'reverse_bank'],
    includeGrammar: true,
    includeWordMatch: false,
    typeGrammar: true,
  },
  5: {
    generalTypes: ['typing', 'dictation', 'translate_bank', 'listen_order'],
    includeGrammar: true,
    includeWordMatch: false,
    typeGrammar: true,
  },
};

export const AUDIO_TYPES: ReadonlySet<QuizQuestionType> = new Set(['pronunciation', 'dictation', 'listen_order', 'speak']);

export function clampLevel(level: number): number {
  return Math.min(MAX_LESSON_LEVEL, Math.max(MIN_LESSON_LEVEL, Math.round(level)));
}

/**
 * Seviyenin soru tipleri. Ses kapalıysa ("Şu an dinleyemiyorum") dinleme
 * tipleri düşer; geriye tip kalmazsa çoktan seçmeliye döner — boş döngü
 * soru üretemez.
 */
export function levelProfile(level: number, audioEnabled = true): LevelProfile {
  const profile = PROFILES[clampLevel(level)];
  if (audioEnabled) return profile;
  const generalTypes = profile.generalTypes.filter((type) => !AUDIO_TYPES.has(type));
  return { ...profile, generalTypes: generalTypes.length > 0 ? generalTypes : ['multiple_choice'] };
}

/**
 * "Seviye N'e/N'ye" — rakamın okunuşuna göre yönelme eki. Sabit "'e" yazmak
 * "2'e" gibi yanlış bir biçim üretiyordu (iki → ikiye).
 */
const DATIVE_SUFFIX: Record<number, string> = { 1: "'e", 2: "'ye", 3: "'e", 4: "'e", 5: "'e" };

export function levelWithDative(level: number): string {
  return `${level}${DATIVE_SUFFIX[level] ?? "'e"}`;
}
