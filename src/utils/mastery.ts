import type { TopicExamSkill } from '@/types/quiz';
import type { Messages } from '@/i18n';
import {
  examPercent,
  isTopicExamRoute,
  TOPIC_EXAM_PASS_PERCENT,
  TOPIC_EXAM_ROUTES,
  TOPIC_EXAM_SKILL_ORDER,
  type SkillScore,
  type TopicExamRoute,
} from './topicExam';

/**
 * Ustalık ve tekrar döngüsü (backlog Ö7) — saf kurallar. Kayıtlar
 * `topic_exam_result` tablosundan gelir (topicExamService); ünite sınavı satırları
 * ("unit_exam:u5") aynı tabloda, konu adı olmadıkları için burada elenir.
 */

export interface ExamAttempt {
  /** Tablodaki `route` sütunu: konu adı ("Accusative") ya da "unit_exam:u5". */
  key: string;
  /** ms */
  takenAt: number;
  correct: number;
  total: number;
  breakdown: Partial<Record<TopicExamSkill, SkillScore>>;
}

export interface TopicMastery {
  route: TopicExamRoute;
  /** En iyi puan (yüzde). */
  bestPercent: number;
  /** Son denemenin puanı (yüzde). */
  lastPercent: number;
  attempts: number;
  /** En iyi puan geçme eşiğinde mi (%80). */
  mastered: boolean;
  /** Son denemelerde en zayıf alt beceri; hiç yanlış yoksa null. */
  weakSkill: TopicExamSkill | null;
}

/** Zayıf beceri son kaç denemeden hesaplanır: tek sınavda beceri başına 1-6 soru var, tek deneme az kanıt. */
export const WEAK_SKILL_RECENT_ATTEMPTS = 3;

/** Bir beceri ancak bu kadar soruda görüldüyse zayıf sayılmaya öncelikli aday olur. */
export const WEAK_SKILL_MIN_EVIDENCE = 2;

/** Hedefli alıştırmanın uzunluğu (backlog Ö7: 10 soru). */
export const SKILL_DRILL_LENGTH = 10;

const sumBreakdowns = (attempts: readonly ExamAttempt[]): Map<TopicExamSkill, SkillScore> => {
  const sum = new Map<TopicExamSkill, SkillScore>();
  for (const attempt of attempts) {
    for (const skill of TOPIC_EXAM_SKILL_ORDER) {
      const score = attempt.breakdown[skill];
      if (!score || score.total <= 0) continue;
      const current = sum.get(skill) ?? { correct: 0, total: 0 };
      sum.set(skill, { correct: current.correct + score.correct, total: current.total + score.total });
    }
  }
  return sum;
};

/**
 * Son denemelerin (en çok 3) beceri dökümleri toplanır; yanlışı olan beceriler
 * arasından oranı en düşük olan. Eşitlikte yanlışı çok olan, sonra kolay olan
 * (tanıma üretimden önce: önce temel). En az 2 soruda görülen beceri tek soruluk
 * beceriden önce gelir: tek hata bulma yanlışı, üç denemede 5/15 üretimden zayıf sayılmaz.
 */
export function weakestSkill(attempts: readonly ExamAttempt[]): TopicExamSkill | null {
  const recent = [...attempts].sort((a, b) => b.takenAt - a.takenAt).slice(0, WEAK_SKILL_RECENT_ATTEMPTS);
  const sum = sumBreakdowns(recent);
  const candidates = TOPIC_EXAM_SKILL_ORDER.flatMap((skill) => {
    const score = sum.get(skill);
    return score && score.correct < score.total ? [{ skill, ...score }] : [];
  });
  if (candidates.length === 0) return null;
  const rank = (item: (typeof candidates)[number]) => [
    item.total >= WEAK_SKILL_MIN_EVIDENCE ? 0 : 1,
    item.correct / item.total,
    -(item.total - item.correct),
    TOPIC_EXAM_SKILL_ORDER.indexOf(item.skill),
  ];
  const compare = (a: number[], b: number[]) => {
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  };
  return [...candidates].sort((a, b) => compare(rank(a), rank(b)))[0].skill;
}

/**
 * Girilen her konu sınavı için ustalık satırı, müfredattaki konu sırasıyla
 * (TOPIC_EXAM_ROUTES). Hiç girilmemiş konu ve boş sınav (0 soru) satır vermez.
 */
export function topicMastery(attempts: readonly ExamAttempt[]): TopicMastery[] {
  const byRoute = new Map<TopicExamRoute, ExamAttempt[]>();
  for (const attempt of attempts) {
    if (!isTopicExamRoute(attempt.key) || attempt.total <= 0) continue;
    byRoute.set(attempt.key, [...(byRoute.get(attempt.key) ?? []), attempt]);
  }
  return TOPIC_EXAM_ROUTES.flatMap((route) => {
    const list = byRoute.get(route);
    if (!list) return [];
    const last = list.reduce((a, b) => (b.takenAt > a.takenAt ? b : a));
    const bestPercent = Math.max(...list.map((attempt) => examPercent(attempt.correct, attempt.total)));
    return [
      {
        route,
        bestPercent,
        lastPercent: examPercent(last.correct, last.total),
        attempts: list.length,
        mastered: bestPercent >= TOPIC_EXAM_PASS_PERCENT,
        weakSkill: weakestSkill(list),
      },
    ];
  });
}

/**
 * "Zayıf konular" kartı: en iyi puanı %80'in altında kalan konular, en düşük
 * puan önce; eşitlikte müfredat sırası. Bir kez geçilen konu zayıf sayılmaz
 * (sonraki düşük deneme ustalığı silmez; tekrar döngüsü hata defterinden yürür).
 */
export function weakTopics(mastery: readonly TopicMastery[]): TopicMastery[] {
  return mastery
    .filter((item) => !item.mastered)
    .sort((a, b) => a.bestPercent - b.bestPercent || TOPIC_EXAM_ROUTES.indexOf(a.route) - TOPIC_EXAM_ROUTES.indexOf(b.route));
}

/** Hedefli alıştırmanın planı: yalnız zayıf beceri, 10 soru. */
export function skillDrillPlan(skill: TopicExamSkill): Readonly<Record<TopicExamSkill, number>> {
  const plan: Record<TopicExamSkill, number> = { recognition: 0, context: 0, statement: 0, transform: 0, production: 0, error_spot: 0 };
  plan[skill] = SKILL_DRILL_LENGTH;
  return plan;
}

/**
 * Hedefli alıştırmanın quiz kimliği: Quiz ekranı soruları hazır alır (hata defteri
 * gibi), sonuç ekranındaki "Yeni quiz" aynı konudan yeni bir alıştırma kurar.
 */
export const SKILL_DRILL_ID_PREFIX = 'skill_drill:';

export const skillDrillQuizId = (route: TopicExamRoute, skill: TopicExamSkill) => `${SKILL_DRILL_ID_PREFIX}${route}:${skill}`;

export function parseSkillDrillQuizId(id: string): { route: TopicExamRoute; skill: TopicExamSkill } | null {
  if (!id.startsWith(SKILL_DRILL_ID_PREFIX)) return null;
  const [route, skill, ...rest] = id.slice(SKILL_DRILL_ID_PREFIX.length).split(':');
  if (rest.length > 0 || !isTopicExamRoute(route)) return null;
  const found = TOPIC_EXAM_SKILL_ORDER.find((item) => item === skill);
  return found ? { route, skill: found } : null;
}

/** Konunun ekrandaki adı: kural ekranının başlığıyla aynı ("Akuzatif", "Sayı ve İsim"). */
const TITLE_KEY: Record<TopicExamRoute, keyof Messages['nav']> = {
  Accusative: 'accusative',
  Locative: 'locative',
  Genitive: 'genitive',
  Instrumental: 'instrumental',
  Dative: 'dative',
  Vocative: 'vocative',
  CaseAgreement: 'caseAgreement',
  Conjugation: 'conjugation',
  PastTense: 'pastTense',
  Future: 'future',
  Negation: 'negation',
  Plural: 'plural',
  PluralCases: 'pluralCases',
  Adjective: 'adjective',
  AdjectivePlural: 'adjectivePlural',
  Gender: 'gender',
  Pronouns: 'pronouns',
  Numbers: 'numbers',
  Alphabet: 'alphabet',
  Comparison: 'comparison',
};

export function topicTitle(t: Messages, route: TopicExamRoute): string {
  const title = t.nav[TITLE_KEY[route]];
  return typeof title === 'string' ? title : route;
}

/** Hedefli alıştırmanın adı (sonuç ekranı, quiz geçmişi): "Akuzatif · Yazma". */
export function skillDrillName(t: Messages, id: string): string | undefined {
  const drill = parseSkillDrillQuizId(id);
  return drill ? t.quizNames.skillDrill(topicTitle(t, drill.route), t.topicExam.skill[drill.skill]) : undefined;
}
