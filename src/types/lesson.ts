import type { VocabularyLevel } from './vocabulary';

/**
 * Ders türü, dersin nasıl çalışılacağını ve nasıl "tamamlandı" sayılacağını belirler.
 *
 * - `vocabulary`: kelime kartlarıyla çalışılır, kartların tamamı görülünce biter.
 * - `grammar`: bir dilbilgisi referans ekranına götürür (alfabe/çekim/cinsiyet),
 *   ekran açıldığında tamamlanmış sayılır — burada ölçülecek bir performans yok.
 * - `review`: ünitedeki kelimeler üzerinden quiz; doğruluk eşiği geçilince biter.
 * - `dialogue`: durum diyaloğu replik replik okunur ve dinlenir, ardından
 *   "sıradaki cevabı seç" + çeviri alıştırması; alıştırma bitince biter.
 * - `story`: kısa hikâye okunur, ardından anlama soruları + çeviri; alıştırma bitince biter.
 * - `roleplay`: dallanan rol yapma sahnesi (data/roleplayData.ts); sahne sona
 *   ulaşınca biter. XP ve can yok (bkz. learning.md, Rol Yapma Sahneleri).
 */
export type LessonKind = 'vocabulary' | 'grammar' | 'review' | 'dialogue' | 'story' | 'roleplay';

/** Dilbilgisi dersinin açacağı referans ekranı (LessonsStackParamList ile aynı isimler). */
export type GrammarRoute = 'Alphabet' | 'Conjugation' | 'Gender' | 'PastTense' | 'Accusative' | 'Adjective' | 'Locative' | 'Genitive' | 'Instrumental' | 'Dative' | 'Vocative' | 'Future' | 'Pronouns' | 'Numbers' | 'Negation' | 'Plural' | 'PluralCases' | 'AdjectivePlural' | 'CaseAgreement' | 'Comparison';

export interface Lesson {
  id: string;
  unitId: string;
  /** Ünite içindeki sıra (1'den başlar). */
  order: number;
  titleTr: string;
  titleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  kind: LessonKind;
  /**
   * vocabulary ve review derslerinde çalışılacak kelimeler; dialogue ve story
   * ve roleplay derslerinde metinde geçen kelimeler (ders ekranında listelenir, sorulmaz).
   */
  wordIds: string[];
  /** Sadece grammar dersleri için. */
  grammarRoute?: GrammarRoute;
  /** Sadece dialogue dersleri için (data/dialogueData.ts). */
  dialogueId?: string;
  /** Sadece story dersleri için (data/storyData.ts). */
  storyId?: string;
  /** Sadece roleplay dersleri için (data/roleplayData.ts). */
  roleplayId?: string;
}

export interface Unit {
  id: string;
  order: number;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  /** Ionicons adı. */
  icon: string;
  /** hex renk kodu — kategori renkleriyle aynı dilde. */
  color: string;
  /** CEFR bölümü; sıradan türetilir (bkz. lessonData `A2_FIRST_UNIT_ID`). */
  level: VocabularyLevel;
  lessons: Lesson[];
}

/** Bir dersin kalıcı ilerleme kaydı (lesson_progress satırının düz karşılığı). */
export interface LessonProgressEntry {
  lessonId: string;
  completedAt: Date;
  /** review dersleri için 0-100; diğerlerinde 100. */
  bestAccuracy: number;
  timesCompleted: number;
  /** 1-5 ders seviyesi (bkz. utils/difficulty.ts). */
  level: number;
}

/** UI'ın ihtiyaç duyduğu, ilerlemeyle birleştirilmiş ders görünümü. */
export interface LessonState {
  lesson: Lesson;
  isCompleted: boolean;
  /**
   * Kilit durumu KAYDEDİLMEZ, sıradan ve önceki dersin tamamlanmışlığından
   * türetilir — iki ayrı yerde tutulsaydı senkron hatası kaçınılmaz olurdu.
   */
  isLocked: boolean;
  bestAccuracy?: number;
  /** 0 = henüz tamamlanmadı; 1-5 = ulaşılan seviye. */
  level: number;
}

export interface UnitState {
  unit: Unit;
  lessons: LessonState[];
  completedCount: number;
  totalCount: number;
  /** 0-1 arası ilerleme oranı. */
  ratio: number;
  isLocked: boolean;
}
