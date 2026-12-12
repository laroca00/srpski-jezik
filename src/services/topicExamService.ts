import type { QuizAnswerRecord, QuizQuestion, QuizQuestionGroup, TopicExamSkill } from '@/types/quiz';
import type { AppLanguage } from '@/types/profile';
import { getMessages } from '@/i18n';
import { assembleTopicExam, examBreakdown, isVerbExamRoute, topicExamPlan, type SkillScore, type TopicExamPlan, type TopicExamRoute } from '@utils/topicExam';
import { skillDrillPlan, SKILL_DRILL_LENGTH, type ExamAttempt } from '@utils/mastery';
import { getDatabase, toDate } from './databaseService';
import {
  alphabetExam,
  isComparisonLinkQuestion,
  buildGenderQuestion,
  buildVerbTransform,
  isPronounOrderQuestion,
  negationExamKey,
  negationExamKind,
  pronounExamKey,
  pronounSentenceOrder,
  pronounTypeable,
  toNegativeTransform,
  toTrueFalse,
  topicExamPool,
} from './quizService';

/** Quiz geçmişinde ve oturumda konu sınavının kimliği: `topic_exam:Accusative`. */
export const TOPIC_EXAM_ID_PREFIX = 'topic_exam:';
export const topicExamQuizId = (route: TopicExamRoute) => `${TOPIC_EXAM_ID_PREFIX}${route}`;

/** Sınavda bir kez geçebilecek birim: kelime; olumsuzlukta fiil + kalıp türü, çoğul sıfatta çift. */
export function topicExamKeyOf(route: TopicExamRoute): (question: QuizQuestion) => string {
  if (route === 'Negation') return negationExamKey;
  // Zamirde birim kalıp: "Volim ___." bir kez (Ö5).
  if (route === 'Pronouns') return pronounExamKey;
  // Çoğul sıfatta birim elle yazılmış çift (kalıp cümlesi): "nov" hem "novi telefoni" hem "nove knjige"de.
  if (route === 'AdjectivePlural') return (question) => question.contextSentence ?? question.word.id;
  return (question) => question.word.id;
}

/**
 * Her açılışta yeni seçim: havuz quizService'te karıştırılır. `plan` verilirse
 * konunun planı yerine o (Ö7 hedefli alıştırma: tek beceriden 10 soru).
 */
export function generateTopicExam(route: TopicExamRoute, language: AppLanguage, plan?: TopicExamPlan): QuizQuestionGroup[] {
  const t = getMessages(language);
  // Kiril sınavı boşluklu cümle kurmaz: harf, okuma, yazma, hata bulma doğrudan (alphabetExam).
  if (route === 'Alphabet') return alphabetExam(t).map((question) => toGroup(question, route));
  const orderSentences = new Set<string>();
  const questions = assembleTopicExam(topicExamPool(route, t), {
    toStatement: (question) => toTrueFalse(question, t),
    explainErrorSpot: t.topicExam.errorSpotExplain,
    phraseProduction: route === 'CaseAgreement',
    plan: plan ?? topicExamPlan(route),
    toTransform: isVerbExamRoute(route)
      ? (question) => buildVerbTransform(route, question.word, t)
      : route === 'Negation'
        ? (question) => toNegativeTransform(question, t)
        : undefined,
    // Kaynaşık gelecek ("___ sutra. (mi)") ipucu atılınca her kişiyle doğru olur.
    // Zamirde sıra kalıbı hata bulmaya girmez: havuzun başındaki sıra kalıbı üretimde cümle kurmaya ayrılır (Ö5).
    spotable:
      route === 'Future'
        ? (question) => !question.contextSentence?.startsWith('___')
        : route === 'Pronouns'
          ? (question) => !isPronounOrderQuestion(question)
          : undefined,
    // Gelecekte yanlış cümle yanlış yardımcı fiille kurulur (ću, ćeš…); şimdiki zaman şıkkı doğru bir cümle verirdi.
    // Üstünlükte yalnız naj- içeren yanlış biçimler: karşılaştırma biçimi bazı cümlelerde söylenebilir.
    spotForms:
      route === 'Future'
        ? (question) => question.options.filter((option) => option.startsWith('ć'))
        : route === 'Comparison'
          ? (question) => (question.correctAnswer.startsWith('naj') ? question.options.filter((option) => option.startsWith('naj')) : question.options)
          : undefined,
    keyOf: topicExamKeyOf(route),
    // Soru kalıbını yazdırmak iki doğru verir (Govorite li / Da li govorite); yalnız olumsuz biçim yazılır.
    // Zamirde kısa kalıp yazdırılmaz: "Volim tebe" de doğru (pronounTypeable).
    typeable:
      route === 'Negation'
        ? (question) => negationExamKind(question) === 'negative'
        : route === 'Pronouns'
          ? pronounTypeable
          : route === 'Comparison'
            ? (question) => !isComparisonLinkQuestion(question)
            : undefined,
    // Cinsiyette tanıma konunun adını sorar: eril / dişil / nötr.
    toRecognition: route === 'Gender' ? (question) => buildGenderQuestion(question.word, t) : undefined,
    // Zamirde sıra kalıbının üretimi öznesiz cümle kurmadır: "Daješ li mi ga?" (Ö5).
    toSentenceOrder: route === 'Pronouns' ? (question) => pronounSentenceOrder(question, t, orderSentences) : undefined,
  });
  return questions.map((question) => toGroup(question, route));
}

/** Her soru konusunu taşır: hata defteri sınav yanlışını konusuna yazar (Ö7). */
const toGroup = (question: QuizQuestion, route: TopicExamRoute): QuizQuestionGroup => ({
  type: question.type,
  questions: [{ ...question, examRoute: route }],
});

/**
 * Sonuç tablosu konu sınavıyla ünite sınavında ortak (Ö6): `route` sütunu konu adı
 * ("Accusative") ya da ünite sınavı kimliği ("unit_exam:u5"). Şema değişmedi.
 */
export interface ExamResult {
  key: string;
  takenAt: Date;
  correct: number;
  total: number;
  breakdown: Partial<Record<TopicExamSkill, SkillScore>>;
}

export async function saveExamResult(key: string, records: readonly QuizAnswerRecord[]): Promise<ExamResult> {
  const firstAttempts = records.filter((record) => !record.isRetry);
  const result: ExamResult = {
    key,
    takenAt: new Date(),
    correct: firstAttempts.filter((record) => record.outcome === 'correct').length,
    total: firstAttempts.length,
    breakdown: examBreakdown(firstAttempts),
  };
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO topic_exam_result (route, taken_at, correct, total, breakdown_json) VALUES (?, ?, ?, ?, ?)',
    key,
    result.takenAt.getTime(),
    result.correct,
    result.total,
    JSON.stringify(result.breakdown),
  );
  return result;
}

export const saveTopicExamResult = (route: TopicExamRoute, records: readonly QuizAnswerRecord[]): Promise<ExamResult> => saveExamResult(route, records);

interface ResultRow {
  route: string;
  taken_at: number;
  correct: number;
  total: number;
  breakdown_json: string;
}

/** JSON dökümü tip sınırında daraltılır: bozuk satır boş döküm olur, ekran çökmez. */
function parseBreakdown(json: string): Partial<Record<TopicExamSkill, SkillScore>> {
  try {
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const out: Partial<Record<TopicExamSkill, SkillScore>> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'object' && value !== null && 'correct' in value && 'total' in value) {
        const { correct, total } = value as { correct: unknown; total: unknown };
        if (typeof correct === 'number' && typeof total === 'number') out[key as TopicExamSkill] = { correct, total };
      }
    }
    return out;
  } catch {
    return {};
  }
}

const toResult = (row: ResultRow): ExamResult => ({
  key: row.route,
  takenAt: toDate(row.taken_at),
  correct: row.correct,
  total: row.total,
  breakdown: parseBreakdown(row.breakdown_json),
});

export interface ExamStats {
  best: ExamResult | null;
  last: ExamResult | null;
}

/** Giriş kartı için: en iyi ve son sonuç (hiç girilmediyse null). */
export async function getExamStats(key: string): Promise<ExamStats> {
  const db = await getDatabase();
  const last = await db.getFirstAsync<ResultRow>('SELECT * FROM topic_exam_result WHERE route = ? ORDER BY taken_at DESC LIMIT 1', key);
  const best = await db.getFirstAsync<ResultRow>(
    'SELECT * FROM topic_exam_result WHERE route = ? AND total > 0 ORDER BY CAST(correct AS REAL) / total DESC, taken_at DESC LIMIT 1',
    key,
  );
  return { best: best ? toResult(best) : null, last: last ? toResult(last) : null };
}

/** Kural ekranındaki giriş için. */
export const getTopicExamStats = (route: TopicExamRoute): Promise<ExamStats> => getExamStats(route);

/** İlerleme ekranındaki ustalık için bütün sınav sonuçları (ünite sınavları dahil; mastery eler). */
export async function getAllExamAttempts(): Promise<ExamAttempt[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ResultRow>('SELECT * FROM topic_exam_result');
  return rows.map((row) => {
    const result = toResult(row);
    return { key: result.key, takenAt: result.takenAt.getTime(), correct: result.correct, total: result.total, breakdown: result.breakdown };
  });
}

/**
 * Alfabe sınavı sabit planla kurulur; hedefli alıştırma birkaç sınavdan o becerinin
 * sorularını toplar. Hedef: sınavdaki beceri payı × 4 (en çok 10; hata bulma 1 × 4 = 4).
 * Aynı soru iki sınavda çıkarsa (seyrek) hedef dolana kadar en çok 8 sınava kadar devam.
 */
const ALPHABET_DRILL_ROUNDS = 4;
const ALPHABET_DRILL_MAX_ROUNDS = ALPHABET_DRILL_ROUNDS * 2;

/**
 * Hedefli alıştırma (Ö7): konunun tek becerisinden en çok 10 soru, sınavın
 * üreticileriyle. Sınav değil, alıştırma: oturum geri bildirimli açılır. Havuz
 * küçükse (hata bulma dört birim yer) daha az soru çıkabilir.
 */
export function generateSkillDrill(route: TopicExamRoute, skill: TopicExamSkill, language: AppLanguage): QuizQuestionGroup[] {
  if (route !== 'Alphabet') return generateTopicExam(route, language, skillDrillPlan(skill));
  const seen = new Set<string>();
  const picked: QuizQuestionGroup[] = [];
  let target = SKILL_DRILL_LENGTH;
  for (let round = 0; round < ALPHABET_DRILL_MAX_ROUNDS && picked.length < target; round += 1) {
    const exam = generateTopicExam(route, language);
    if (round === 0) {
      const perExam = exam.filter((group) => group.questions[0]?.examSkill === skill).length;
      target = Math.min(SKILL_DRILL_LENGTH, perExam * ALPHABET_DRILL_ROUNDS);
    }
    for (const group of exam) {
      const [question] = group.questions;
      const key = `${question.type}|${question.correctAnswer}`;
      if (question.examSkill !== skill || seen.has(key) || picked.length >= target) continue;
      seen.add(key);
      picked.push(group);
    }
  }
  return picked;
}
