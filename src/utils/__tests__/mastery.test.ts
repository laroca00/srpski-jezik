import type { TopicExamSkill } from '@/types/quiz';
import { generateSkillDrill } from '@services/topicExamService';
import { getMessages } from '@/i18n';
import { specialQuizName } from '@services/practiceService';
import {
  parseSkillDrillQuizId,
  skillDrillName,
  skillDrillPlan,
  skillDrillQuizId,
  topicMastery,
  topicTitle,
  weakestSkill,
  weakTopics,
  SKILL_DRILL_LENGTH,
  type ExamAttempt,
} from '@utils/mastery';
import { mistakeKey } from '@utils/mistakeBook';
import { topicExamPlan, TOPIC_EXAM_ROUTES, TOPIC_EXAM_SKILL_ORDER, type SkillScore } from '@utils/topicExam';

type Breakdown = Partial<Record<TopicExamSkill, SkillScore>>;
const s = (correct: number, total: number): SkillScore => ({ correct, total });

const attempt = (key: string, takenAt: number, correct: number, total: number, breakdown: Breakdown = {}): ExamAttempt => ({
  key,
  takenAt,
  correct,
  total,
  breakdown,
});

describe('ustalık satırları (Ö7)', () => {
  // Elle hesaplandı: Accusative 14/20 = 70, 17/20 = 85 → en iyi 85, son 70 (zaman 3 > 2).
  // Dative 15/20 = 75 tek deneme. Genitive 16/20 = 80 tam eşik: geçti.
  const attempts = [
    attempt('Dative', 5, 15, 20),
    attempt('Accusative', 2, 17, 20),
    attempt('Accusative', 3, 14, 20),
    attempt('Genitive', 4, 16, 20),
    attempt('unit_exam:u5', 6, 3, 15),
    attempt('Locative', 7, 0, 0),
    attempt('Nope', 8, 1, 20),
  ];
  const rows = topicMastery(attempts);

  it('konu sırasıyla, ünite sınavı, boş sınav ve bilinmeyen anahtar yok', () => {
    expect(rows.map((row) => row.route)).toEqual(['Accusative', 'Genitive', 'Dative']);
  });

  it('en iyi, son, deneme sayısı, eşik', () => {
    expect(rows.map((row) => [row.route, row.bestPercent, row.lastPercent, row.attempts, row.mastered])).toEqual([
      ['Accusative', 85, 70, 2, true],
      ['Genitive', 80, 80, 1, true],
      ['Dative', 75, 75, 1, false],
    ]);
  });

  it('zayıf konular: yalnız %80 altı, en düşük önce, eşitlikte müfredat sırası', () => {
    const more = topicMastery([
      ...attempts,
      attempt('Vocative', 9, 10, 20),
      attempt('Locative', 10, 15, 20),
      attempt('Instrumental', 11, 14, 20),
    ]);
    expect(weakTopics(more).map((row) => [row.route, row.bestPercent])).toEqual([
      ['Vocative', 50],
      ['Instrumental', 70],
      ['Locative', 75],
      ['Dative', 75],
    ]);
  });

  it('hiç sınav yoksa satır da zayıf konu da yok', () => {
    expect(topicMastery([])).toEqual([]);
    expect(weakTopics([])).toEqual([]);
  });
});

describe('en zayıf beceri (Ö7)', () => {
  it('oranı en düşük, yanlışı olan beceri', () => {
    // tanıma 6/6, bağlam 4/5 (0,8), üretim 2/5 (0,4), hata bulma 1/2 (0,5) → üretim.
    expect(weakestSkill([attempt('Accusative', 1, 15, 20, { recognition: s(6, 6), context: s(4, 5), production: s(2, 5), error_spot: s(1, 2) })])).toBe(
      'production',
    );
  });

  it('hiç yanlış yoksa null', () => {
    expect(weakestSkill([attempt('Accusative', 1, 20, 20, { recognition: s(6, 6), production: s(5, 5) })])).toBeNull();
    expect(weakestSkill([])).toBeNull();
  });

  it('son üç deneme toplanır, dördüncü sayılmaz', () => {
    // Eski deneme (zaman 1) bağlamda 0/5. Son üç: bağlam 5/5 ×3 (yanlış yok), üretim 3/4 ×3 = 9/12 → üretim.
    // Dördü toplansaydı: bağlam 15/20 (0,75) < üretim 13/16 (0,81) → bağlam çıkardı.
    const list = [
      attempt('Genitive', 1, 10, 20, { context: s(0, 5), production: s(4, 4) }),
      attempt('Genitive', 2, 15, 20, { context: s(5, 5), production: s(3, 4) }),
      attempt('Genitive', 3, 15, 20, { context: s(5, 5), production: s(3, 4) }),
      attempt('Genitive', 4, 15, 20, { context: s(5, 5), production: s(3, 4) }),
    ];
    expect(weakestSkill(list)).toBe('production');
    // Sıra verilişten değil zamandan: karıştırılmış liste aynı sonucu verir.
    expect(weakestSkill([list[2], list[0], list[3], list[1]])).toBe('production');
  });

  it('tek soruluk beceri, iki ve daha çok soruda görülen zayıf beceriden sonra gelir', () => {
    // hata bulma 0/1 (oran 0, tek soru), üretim 3/5 (0,6) → üretim.
    expect(weakestSkill([attempt('Alphabet', 1, 12, 15, { error_spot: s(0, 1), production: s(3, 5) })])).toBe('production');
    // Başka yanlış yoksa tek soruluk beceri de seçilir.
    expect(weakestSkill([attempt('Alphabet', 1, 14, 15, { error_spot: s(0, 1), production: s(5, 5) })])).toBe('error_spot');
  });

  it('oran eşitse yanlışı çok olan, o da eşitse kolay beceri', () => {
    // tanıma 1/2 (1 yanlış), üretim 2/4 (2 yanlış): oran eşit → üretim (sıra tanımayı seçerdi).
    expect(weakestSkill([attempt('Dative', 1, 10, 20, { recognition: s(1, 2), production: s(2, 4) })])).toBe('production');
    // tanıma 2/4, üretim 2/4: her şey eşit → tanıma (önce temel).
    expect(weakestSkill([attempt('Dative', 1, 10, 20, { production: s(2, 4), recognition: s(2, 4) })])).toBe('recognition');
  });

  it('satırdaki zayıf beceri o konunun denemelerinden', () => {
    const rows = topicMastery([
      attempt('Accusative', 1, 14, 20, { production: s(1, 5), recognition: s(6, 6) }),
      attempt('Dative', 2, 14, 20, { recognition: s(2, 6), production: s(5, 5) }),
    ]);
    expect(rows.map((row) => [row.route, row.weakSkill])).toEqual([
      ['Accusative', 'production'],
      ['Dative', 'recognition'],
    ]);
  });
});

describe('hedefli alıştırma (Ö7)', () => {
  it('plan yalnız istenen beceriden 10 soru', () => {
    for (const skill of TOPIC_EXAM_SKILL_ORDER) {
      const plan = skillDrillPlan(skill);
      expect(plan[skill]).toBe(SKILL_DRILL_LENGTH);
      expect(Object.values(plan).reduce((a, b) => a + b, 0)).toBe(SKILL_DRILL_LENGTH);
    }
  });

  // Yalnız konunun sınavında olan beceriler zayıf çıkabilir (döküm sınavdan gelir).
  const cases = TOPIC_EXAM_ROUTES.flatMap((route) =>
    TOPIC_EXAM_SKILL_ORDER.filter((skill) => topicExamPlan(route)[skill] > 0).map((skill) => [route, skill] as const),
  );

  it.each(cases)('%s / %s: tek beceri, tekrarsız, konusu işaretli', (route, skill) => {
    for (const language of ['tr', 'en'] as const) {
      for (let round = 0; round < 3; round += 1) {
        const questions = generateSkillDrill(route, skill, language).flatMap((group) => group.questions);
        // Hata bulma dört birim yer: küçük havuzlarda (çoğulda hâller, zamir, Kiril) daha az; ama en az 4.
        expect(questions.length).toBeGreaterThanOrEqual(skill === 'error_spot' ? 4 : SKILL_DRILL_LENGTH);
        expect(questions.length).toBeLessThanOrEqual(SKILL_DRILL_LENGTH);
        for (const question of questions) {
          expect(question.examSkill).toBe(skill);
          expect(question.examRoute).toBe(route);
        }
        expect(new Set(questions.map(mistakeKey)).size).toBe(questions.length);
      }
    }
  });
});

describe('hedefli alıştırma kimliği ve adı (Ö7)', () => {
  it('kimlik gidiş-dönüş: her konu × beceri', () => {
    for (const route of TOPIC_EXAM_ROUTES) {
      for (const skill of TOPIC_EXAM_SKILL_ORDER) {
        expect(parseSkillDrillQuizId(skillDrillQuizId(route, skill))).toEqual({ route, skill });
      }
    }
  });

  it.each([
    ['mistake_book'],
    ['skill_drill:'],
    ['skill_drill:Accusative'],
    ['skill_drill:Accusative:writing'],
    ['skill_drill:Nope:production'],
    ['skill_drill:Accusative:production:x'],
    ['topic_exam:Accusative'],
  ])('%s alıştırma değil', (id) => {
    expect(parseSkillDrillQuizId(id)).toBeNull();
  });

  it('konu adı kural ekranının başlığı (elle)', () => {
    const tr = getMessages('tr');
    const en = getMessages('en');
    expect(topicTitle(tr, 'Accusative')).toBe('Akuzatif');
    expect(topicTitle(tr, 'Numbers')).toBe('Sayı ve İsim');
    expect(topicTitle(tr, 'CaseAgreement')).toBe('Hâllerde Sıfat ve Zamir');
    expect(topicTitle(en, 'Alphabet')).toBe('Cyrillic Alphabet');
    expect(topicTitle(en, 'Numbers')).toBe('Numbers and Nouns');
    // Türkçe başlık hiçbir konuda koddaki adı değil (sözlükte anahtar unutulmadı).
    for (const route of TOPIC_EXAM_ROUTES) {
      expect(topicTitle(tr, route)).not.toBe(route);
      expect(topicTitle(en, route).length).toBeGreaterThan(0);
    }
  });

  it('sonuç ekranındaki ad', () => {
    expect(specialQuizName(getMessages('tr'), skillDrillQuizId('Accusative', 'production'))).toBe('Akuzatif · Yazma');
    expect(specialQuizName(getMessages('en'), skillDrillQuizId('Negation', 'error_spot'))).toBe('Negation and Questions · Spot the mistake');
    expect(skillDrillName(getMessages('tr'), 'mistake_book')).toBeUndefined();
  });
});
