import type { QuizAnswerRecord, QuizQuestion, TopicExamSkill } from '@/types/quiz';
import { shuffle } from '@utils/randomizers';

/**
 * Konu sınavı (backlog Ö1, 26 Kasım, sahibin isteği: "practice makes perfect").
 * 12 soruluk konu testi alıştırma olarak kalır; sınav aynı konuyu beş beceriyle
 * ölçer ve sonucu saklanır. Saf kurgu burada; hâl sorularının kendisi
 * quizService'teki üreticilerden gelir (topicExamService birleştirir).
 */
export const TOPIC_EXAM_ROUTES = ['Accusative', 'Locative', 'Genitive', 'Instrumental', 'Dative', 'Vocative', 'CaseAgreement'] as const;
export type TopicExamRoute = (typeof TOPIC_EXAM_ROUTES)[number];

/** Beceri başına soru sayısı (toplam 20; sahibin isteği: soruya boğmasın). */
export const TOPIC_EXAM_PLAN: Readonly<Record<TopicExamSkill, number>> = {
  recognition: 6,
  context: 5,
  statement: 2,
  production: 5,
  error_spot: 2,
};

export const TOPIC_EXAM_LENGTH = Object.values(TOPIC_EXAM_PLAN).reduce((sum, count) => sum + count, 0);

/** Kolaydan zora: tanıma (hâlin adı söylenir) → bağlam (hâli cümleden çıkar) → önerme → üretim (yaz) → hata bulma. */
export const TOPIC_EXAM_SKILL_ORDER: readonly TopicExamSkill[] = ['recognition', 'context', 'statement', 'production', 'error_spot'];

/** Geçme eşiği (yüzde). */
export const TOPIC_EXAM_PASS_PERCENT = 80;

export interface TopicExamParts {
  /** Boşluklu hâl sorusundan doğru/yanlış önermesi (quizService.toTrueFalse). */
  toStatement: (question: QuizQuestion) => QuizQuestion | null;
  /** Hata bulma açıklaması: yanlış cümle ve doğrusu. */
  explainErrorSpot: (wrong: string, right: string) => string;
  /**
   * Üretimde öbek de yazdırılır mı. Hâllerde sıfat + isim konusunda evet (Ö2: konunun
   * kendisi öbek); öteki konularda iki kelimelik isim yazdırılmaz.
   */
  phraseProduction?: boolean;
}

const fill = (frame: string, form: string) => {
  // Öbek sorularının "(lepo selo)" ipucu hata bulmada gereksiz: cümle kendi başına okunur.
  const sentence = frame.replace('___', form).replace(/\s*\([^)]*\)\s*$/, '');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
};

/**
 * Dört cümleden biri yanlış: hedef sorunun boşluğu bir çeldiriciyle (aynı ismin
 * başka bir hâli ya da tipik yanlış ek), öteki üçü kendi doğru biçimiyle dolar.
 * Cevap yanlış cümlenin kendisi; açıklama doğrusunu ve kuralı söyler.
 */
export function buildErrorSpot(target: QuizQuestion, fillers: readonly QuizQuestion[], explain: TopicExamParts['explainErrorSpot']): QuizQuestion | null {
  if (!target.contextSentence?.includes('___') || fillers.length < 3) return null;
  const wrongForm = target.options.find((option) => option !== target.correctAnswer);
  if (!wrongForm) return null;
  const wrong = fill(target.contextSentence, wrongForm);
  const right = fill(target.contextSentence, target.correctAnswer);
  const others = fillers.slice(0, 3).map((item) => fill(item.contextSentence ?? '', item.correctAnswer));
  const sentences = [wrong, ...others];
  if (others.some((sentence) => !sentence || sentence.includes('___')) || new Set(sentences).size !== sentences.length) return null;
  return {
    ...target,
    id: `${target.id}_spot`,
    type: 'error_spot',
    options: shuffle(sentences),
    correctAnswer: wrong,
    contextSentence: undefined,
    hideCase: true,
    typed: undefined,
    explanation: [explain(wrong, right), target.explanation].filter(Boolean).join(' '),
  };
}

/**
 * Havuzdaki hâl sorularından planı doldurur. Havuz önceden karıştırılmış gelir
 * (her denemede yeni seçim); bir kelime sınavda yalnızca bir kez geçer (hata
 * bulmanın dolgu cümleleri dahil). Yazdırma yalnızca tek kelimelik cevapta:
 * iki kelimelik isimde sıfat da çekilir.
 */
export function assembleTopicExam(pool: readonly QuizQuestion[], parts: TopicExamParts): QuizQuestion[] {
  const used = new Set<string>();
  const available = () => pool.filter((question) => !used.has(question.word.id) && question.contextSentence?.includes('___'));
  const take = (question: QuizQuestion) => used.add(question.word.id);
  const exam: QuizQuestion[] = [];

  for (const skill of TOPIC_EXAM_SKILL_ORDER) {
    let count = 0;
    for (const question of available()) {
      if (count >= TOPIC_EXAM_PLAN[skill]) break;
      // Liste döngü başında alındı: bu turda kullanılan kelime (hata bulmanın dolgusu ya da
      // aynı ismi paylaşan başka öbek) burada elenir, yoksa kelime iki kez sorulurdu.
      if (used.has(question.word.id)) continue;
      let built: QuizQuestion | null = null;
      if (skill === 'recognition') built = { ...question, hideCase: false };
      else if (skill === 'context') built = { ...question, hideCase: true };
      else if (skill === 'statement') built = parts.toStatement(question);
      else if (skill === 'production')
        built = question.correctAnswer.includes(' ') && !parts.phraseProduction ? null : { ...question, hideCase: true, typed: true, options: [] };
      else {
        const fillers = available().filter((other) => other.word.id !== question.word.id).slice(0, 3);
        built = buildErrorSpot(question, fillers, parts.explainErrorSpot);
        if (built) fillers.forEach(take);
      }
      if (!built) continue;
      take(question);
      exam.push({ ...built, examSkill: skill });
      count++;
    }
  }
  return exam;
}

export interface SkillScore {
  correct: number;
  total: number;
}

/** Beceri başına doğru / toplam (yalnızca ilk denemeler; sınavda tekrar yok). */
export function examBreakdown(records: readonly QuizAnswerRecord[]): Partial<Record<TopicExamSkill, SkillScore>> {
  const result: Partial<Record<TopicExamSkill, SkillScore>> = {};
  for (const record of records) {
    if (!record.examSkill || record.isRetry) continue;
    const score = result[record.examSkill] ?? { correct: 0, total: 0 };
    score.total += 1;
    if (record.outcome === 'correct') score.correct += 1;
    result[record.examSkill] = score;
  }
  return result;
}

export function examPercent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export function topicExamPassed(correct: number, total: number): boolean {
  return examPercent(correct, total) >= TOPIC_EXAM_PASS_PERCENT;
}

export function isTopicExamRoute(route: string): route is TopicExamRoute {
  return (TOPIC_EXAM_ROUTES as readonly string[]).includes(route);
}
