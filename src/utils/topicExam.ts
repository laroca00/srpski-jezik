import type { QuizAnswerRecord, QuizQuestion, TopicExamSkill } from '@/types/quiz';
import { shuffle } from '@utils/randomizers';

/**
 * Konu sınavı (backlog Ö1, 26 Kasım, sahibin isteği: "practice makes perfect").
 * 12 soruluk konu testi alıştırma olarak kalır; sınav aynı konuyu beş beceriyle
 * ölçer ve sonucu saklanır. Saf kurgu burada; hâl sorularının kendisi
 * quizService'teki üreticilerden gelir (topicExamService birleştirir).
 */
export const TOPIC_EXAM_ROUTES = [
  'Accusative',
  'Locative',
  'Genitive',
  'Instrumental',
  'Dative',
  'Vocative',
  'CaseAgreement',
  'Conjugation',
  'PastTense',
  'Future',
  'Negation',
  'Plural',
  'PluralCases',
  'Adjective',
  'AdjectivePlural',
  'Gender',
  'Pronouns',
  'Numbers',
  'Alphabet',
  'Comparison',
] as const;
export type TopicExamRoute = (typeof TOPIC_EXAM_ROUTES)[number];

/** Fiil konuları (Ö3): planda dönüştürme becerisi var. */
export const VERB_EXAM_ROUTES = ['Conjugation', 'PastTense', 'Future'] as const;
export type VerbExamRoute = (typeof VERB_EXAM_ROUTES)[number];

export function isVerbExamRoute(route: TopicExamRoute): route is VerbExamRoute {
  return (VERB_EXAM_ROUTES as readonly string[]).includes(route);
}

export type TopicExamPlan = Readonly<Record<TopicExamSkill, number>>;

/** Hâl konularında beceri başına soru sayısı (toplam 20; sahibin isteği: soruya boğmasın). */
export const TOPIC_EXAM_PLAN: TopicExamPlan = {
  recognition: 6,
  context: 5,
  statement: 2,
  transform: 0,
  production: 5,
  error_spot: 2,
};

/**
 * Fiil konularında (Ö3): tanıma ve bağlamdan birer, üretimden bir soru dönüştürmeye
 * verildi ("Ja čekam" → "Mi ___"); toplam yine 20.
 */
export const VERB_EXAM_PLAN: TopicExamPlan = {
  recognition: 5,
  context: 4,
  statement: 2,
  transform: 3,
  production: 4,
  error_spot: 2,
};

/**
 * Küçük havuzlu konular için kısa sınav (15; Ö4): hata bulma bir, dolgu üç = 18 birim.
 * Çoğulda hâller kalıplarında 21 isim, çoğul sıfatta 25 elle çift var; 20 soru + iki
 * hata bulmanın dolguları 26 birim isterdi. Tekrar sormak yerine kısa sınav; havuz
 * büyürse 20'ye çıkar.
 */
export const SHORT_EXAM_PLAN: TopicExamPlan = {
  recognition: 4,
  context: 4,
  statement: 2,
  transform: 0,
  production: 4,
  error_spot: 1,
};

/**
 * Kiril alfabesi (Ö5): harf tanıma, kelime okuma (bağlam), kelime yazma (şıklı:
 * telefonda Kiril klavye beklenmez), bir hata bulma. Önerme ve dönüştürme yok.
 * Sorular assembleTopicExam'dan değil quizService.alphabetExam'dan (boşluklu cümle yok).
 */
export const ALPHABET_EXAM_PLAN: TopicExamPlan = {
  recognition: 5,
  context: 5,
  statement: 0,
  transform: 0,
  production: 4,
  error_spot: 1,
};

/**
 * Olumsuzluk ve soru (Ö3) de fiil planını kullanır: dönüştürme olumlu → olumsuz
 * ("Ja čekam autobus." → "Ja ___ autobus." = ne čekam).
 */
export function topicExamPlan(route: TopicExamRoute): TopicExamPlan {
  if (route === 'Alphabet') return ALPHABET_EXAM_PLAN;
  // Zamirde birim kalıp (21 kalıp): 20 soru + hata bulma dolguları 23 birim isterdi (Ö5).
  if (route === 'PluralCases' || route === 'AdjectivePlural' || route === 'Pronouns') return SHORT_EXAM_PLAN;
  return isVerbExamRoute(route) || route === 'Negation' ? VERB_EXAM_PLAN : TOPIC_EXAM_PLAN;
}

/** Konunun sınav uzunluğu (giriş kartındaki "N soru"). */
export function topicExamLength(route: TopicExamRoute): number {
  return Object.values(topicExamPlan(route)).reduce((sum, count) => sum + count, 0);
}

export const TOPIC_EXAM_LENGTH = Object.values(TOPIC_EXAM_PLAN).reduce((sum, count) => sum + count, 0);

/**
 * Kolaydan zora: tanıma (konunun adı söylenir) → bağlam (biçimi cümleden çıkar) →
 * önerme → dönüştürme (cümleyi başka özneye / zamana çevir) → üretim (yaz) → hata bulma.
 */
export const TOPIC_EXAM_SKILL_ORDER: readonly TopicExamSkill[] = ['recognition', 'context', 'statement', 'transform', 'production', 'error_spot'];

/**
 * Soruların dağıtılma sırası gösterim sırasından farklı: kıt beceriler (dönüştürme
 * yalnız bazı örnek cümlelerden kurulur, hata bulma dört kelime yer) önce kelime
 * alır; yoksa kolay beceriler uygun kelimeleri tüketir ve plan dolmazdı.
 */
const ALLOCATION_ORDER: readonly TopicExamSkill[] = ['transform', 'error_spot', 'production', 'statement', 'context', 'recognition'];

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
  /** Konunun planı (varsayılan TOPIC_EXAM_PLAN). */
  plan?: TopicExamPlan;
  /** Dönüştürme sorusu (Ö3, fiil konuları): kelimenin örnek cümlesinden; kurulamazsa null. */
  toTransform?: (question: QuizQuestion) => QuizQuestion | null;
  /**
   * Hata bulmaya uygun soru mu (hedef ve dolgu). Gelecek zamanda "___ sutra. (mi)"
   * kalıbı uymaz: ipucu atılınca "Radićeš sutra." de doğru bir cümle olur.
   */
  spotable?: (question: QuizQuestion) => boolean;
  /**
   * Hata bulmada yanlış cümleyi kuracak biçimler (varsayılan: doğru dışındaki şıklar).
   * Gelecek zamanda şıklardan biri şimdiki zaman tuzağıdır ("jedemo"); onunla kurulan
   * "Mi jedemo večeru." doğru bir cümle olurdu, yanlış cümle yalnız yanlış yardımcı fiille.
   */
  spotForms?: (question: QuizQuestion) => readonly string[];
  /**
   * Sınavda bir kez geçebilecek birimin anahtarı (varsayılan kelime kimliği).
   * Olumsuzlukta konu fiilin kendisi değil kalıp: biti hem "nisam" hem "Jesi li"
   * sorusunda geçer; anahtar fiil + kalıp türü, her biri en çok bir kez.
   */
  keyOf?: (question: QuizQuestion) => string;
  /**
   * Yazdırılabilir mi (üretim). Varsayılan: tek kelimelik cevap ya da phraseProduction.
   * Olumsuzlukta yalnız olumsuz biçim: soru kalıbında yazınca "Da li govorite" de
   * doğru olurdu (şıklı soruda o biçim bilerek yok).
   */
  typeable?: (question: QuizQuestion) => boolean;
  /**
   * Tanıma sorusu (varsayılan: havuz sorusu konunun adıyla). Cinsiyette tanıma
   * "Bu ismin cinsiyeti hangisi?" sorusudur (eril / dişil / nötr); öteki beceriler
   * zamirli cümleden ("Gde je hleb? ___ je ovde.").
   */
  toRecognition?: (question: QuizQuestion) => QuizQuestion | null;
  /**
   * Üretimde cümle kurma (Ö5, zamirde klitik sırası): soru için kutucuklu cümle
   * döndürürse o sorulur, null ise varsayılan yazma yolu (typeable).
   */
  toSentenceOrder?: (question: QuizQuestion) => QuizQuestion | null;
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
export function buildErrorSpot(
  target: QuizQuestion,
  fillers: readonly QuizQuestion[],
  explain: TopicExamParts['explainErrorSpot'],
  wrongForms: readonly string[] = target.options,
): QuizQuestion | null {
  if (!target.contextSentence?.includes('___') || fillers.length < 3) return null;
  const wrongForm = wrongForms.find((option) => option !== target.correctAnswer);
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
 * Havuzdaki sorulardan planı doldurur. Havuz önceden karıştırılmış gelir (her
 * denemede yeni seçim); bir kelime (ya da keyOf birimi) sınavda yalnızca bir kez
 * geçer (hata bulmanın dolgu cümleleri dahil). Yazdırma yalnızca tek kelimelik cevapta: iki kelimelik
 * isimde sıfat da çekilir. Dağıtım ALLOCATION_ORDER ile, gösterim kolaydan zora.
 */
export function assembleTopicExam(pool: readonly QuizQuestion[], parts: TopicExamParts): QuizQuestion[] {
  const plan = parts.plan ?? TOPIC_EXAM_PLAN;
  const spotable = parts.spotable ?? (() => true);
  const keyOf = parts.keyOf ?? ((question: QuizQuestion) => question.word.id);
  const typeable = parts.typeable ?? ((question: QuizQuestion) => !question.correctAnswer.includes(' ') || parts.phraseProduction === true);
  const used = new Set<string>();
  const available = () => pool.filter((question) => !used.has(keyOf(question)) && question.contextSentence?.includes('___'));
  const take = (question: QuizQuestion) => used.add(keyOf(question));
  const bySkill = new Map<TopicExamSkill, QuizQuestion[]>();

  for (const skill of ALLOCATION_ORDER) {
    const picked: QuizQuestion[] = [];
    for (const question of available()) {
      if (picked.length >= plan[skill]) break;
      // Liste döngü başında alındı: bu turda kullanılan kelime (hata bulmanın dolgusu ya da
      // aynı ismi paylaşan başka öbek) burada elenir, yoksa kelime iki kez sorulurdu.
      if (used.has(keyOf(question))) continue;
      let built: QuizQuestion | null = null;
      if (skill === 'recognition') {
        const named = parts.toRecognition ? parts.toRecognition(question) : question;
        built = named && { ...named, hideCase: false };
      }
      else if (skill === 'context') built = { ...question, hideCase: true };
      else if (skill === 'statement') built = parts.toStatement(question);
      else if (skill === 'transform') built = parts.toTransform?.(question) ?? null;
      else if (skill === 'production') {
        built =
          parts.toSentenceOrder?.(question) ?? (typeable(question) ? { ...question, hideCase: true, typed: true, options: [] } : null);
      }
      else if (spotable(question)) {
        const fillers = available()
          .filter((other) => keyOf(other) !== keyOf(question) && spotable(other))
          .slice(0, 3);
        built = buildErrorSpot(question, fillers, parts.explainErrorSpot, parts.spotForms?.(question));
        if (built) fillers.forEach(take);
      }
      if (!built) continue;
      take(question);
      picked.push({ ...built, examSkill: skill });
    }
    bySkill.set(skill, picked);
  }
  return TOPIC_EXAM_SKILL_ORDER.flatMap((skill) => bySkill.get(skill) ?? []);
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
