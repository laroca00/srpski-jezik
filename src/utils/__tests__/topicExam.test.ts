import {
  TOPIC_EXAM_LENGTH,
  TOPIC_EXAM_PLAN,
  TOPIC_EXAM_ROUTES,
  TOPIC_EXAM_SKILL_ORDER,
  VERB_EXAM_PLAN,
  VERB_EXAM_ROUTES,
  buildErrorSpot,
  topicExamPlan,
  examBreakdown,
  topicExamPassed,
} from '@utils/topicExam';
import { generateTopicExam } from '@services/topicExamService';
import { buildVerbTransform } from '@services/quizService';
import { getMessages } from '@/i18n';
import { advanceSession, answerCurrent, createSession } from '@utils/session';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { QuizAnswerRecord, QuizQuestion } from '@/types/quiz';

const flat = (route: (typeof TOPIC_EXAM_ROUTES)[number]) => generateTopicExam(route, 'tr').flatMap((group) => group.questions);

describe('konu sınavı (Ö1)', () => {
  it('plan 20 soru (hâl ve fiil planı)', () => {
    expect(TOPIC_EXAM_LENGTH).toBe(20);
    expect(Object.values(VERB_EXAM_PLAN).reduce((sum, count) => sum + count, 0)).toBe(20);
    expect(TOPIC_EXAM_PLAN.transform).toBe(0);
  });

  describe.each(TOPIC_EXAM_ROUTES)('%s', (route) => {
    const exam = flat(route);

    it('plandaki sayıda soru, beceri başına plan kadar', () => {
      expect(exam).toHaveLength(20);
      for (const skill of TOPIC_EXAM_SKILL_ORDER) {
        expect([skill, exam.filter((question) => question.examSkill === skill).length]).toEqual([skill, topicExamPlan(route)[skill]]);
      }
    });

    it('kolaydan zora sıralı', () => {
      const order = exam.map((question) => TOPIC_EXAM_SKILL_ORDER.indexOf(question.examSkill!));
      expect(order).toEqual([...order].sort((a, b) => a - b));
    });

    it('en az 4 farklı soru biçimi', () => {
      const shapes = new Set(exam.map((question) => `${question.type}:${question.typed ? 'typed' : question.hideCase ? 'hidden' : 'named'}`));
      expect(shapes.size).toBeGreaterThanOrEqual(4);
    });

    it('aynı kelime iki kez sorulmaz (hata bulmanın dolgu cümleleri dahil, 40 üretimde)', () => {
      // Tek üretim nadir tekrarı kaçırıyordu (26 Kasım: CaseAgreement'ta aynı isim iki öbekte).
      for (let run = 0; run < 40; run++) {
        const questions = run === 0 ? exam : flat(route);
        const ids = questions.map((question) => question.word.id);
        expect([route, run, ids.length - new Set(ids).size]).toEqual([route, run, 0]);
      }
    });

    it('beceriye uygun biçim: tanıma hâli söyler, bağlam söylemez, üretim yazdırır, önerme doğru/yanlış', () => {
      for (const question of exam) {
        if (question.examSkill === 'recognition') expect(question.hideCase).toBe(false);
        if (question.examSkill === 'context') expect([question.hideCase, question.options.length > 1]).toEqual([true, true]);
        if (question.examSkill === 'production') expect([question.typed, question.options]).toEqual([true, []]);
        if (question.examSkill === 'statement') expect(question.type).toBe('true_false');
        if (question.examSkill === 'error_spot') expect(question.type).toBe('error_spot');
        if (question.examSkill === 'transform') expect(question.type).toBe('transform');
      }
    });

    it('her sorunun açıklaması var (sonda "neden" gösterilir)', () => {
      expect(exam.filter((question) => !question.explanation).map((question) => question.word.serbian)).toEqual([]);
    });

    it('hata bulma: dört farklı cümle, cevap bunlardan biri ve boşluk kalmamış', () => {
      for (const question of exam.filter((item) => item.type === 'error_spot')) {
        expect(question.options).toHaveLength(4);
        expect(new Set(question.options).size).toBe(4);
        expect(question.options).toContain(question.correctAnswer);
        expect(question.options.some((option) => option.includes('___'))).toBe(false);
      }
    });
  });

  describe.each(VERB_EXAM_ROUTES)('fiil konusu %s (Ö3), 200 üretim × iki dil', (route) => {
    const runs = [...Array.from({ length: 100 }, () => generateTopicExam(route, 'tr')), ...Array.from({ length: 100 }, () => generateTopicExam(route, 'en'))].map((groups) =>
      groups.flatMap((group) => group.questions),
    );

    it('her üretimde plan dolar', () => {
      expect(runs.filter((exam) => exam.length !== 20).length).toBe(0);
    });

    it('şıklı sorularda boş şık, tekrarlanan şık yok; doğru cevap şıklarda', () => {
      const bad = runs.flat().filter((question) => {
        if (question.typed) return question.options.length !== 0;
        const options = question.options;
        return options.length < 2 || options.some((option) => !option.trim()) || new Set(options).size !== options.length || !options.includes(question.correctAnswer);
      });
      expect(bad.map((question) => `${question.type}: ${question.contextSentence} ${question.options.join('/')}`)).toEqual([]);
    });

    it('dönüştürme: kaynak cümle tam, hedefte tek boşluk, cevap kaynaktaki biçim değil', () => {
      const transforms = runs.flat().filter((question) => question.type === 'transform');
      expect(transforms.length).toBe(200 * 3);
      for (const question of transforms) {
        expect(question.transformFrom).toBeTruthy();
        expect(question.transformFrom).not.toContain('___');
        expect(question.contextSentence?.split('___')).toHaveLength(2);
        expect(question.transformFrom?.split(' ')).not.toContain(question.correctAnswer);
        expect(question.explanation).toContain(question.contextSentence?.replace('___', question.correctAnswer));
      }
    });

    it('çoğu soru örnek cümleden (kısa kalıp "ja ___" yedek)', () => {
      // Gelecek zamanın havuzu bilerek kısa kalıp ("___ sutra. (mi)"); orada yalnız dönüştürme örnek cümleden.
      if (route === 'Future') return;
      const sentences = runs.flat().filter((question) => question.type !== 'error_spot' && question.type !== 'true_false');
      const long = sentences.filter((question) => (question.contextSentence ?? '').split(' ').length >= 3);
      expect(long.length / sentences.length).toBeGreaterThan(0.6);
    });

    it('açıklamada çift nokta yok', () => {
      expect(runs.flat().filter((question) => question.explanation?.includes('..')).map((question) => question.explanation)).toEqual([]);
    });

    it('hata bulmada ipucu parantezi kalmaz, yanlış cümle şıklarda', () => {
      for (const question of runs.flat().filter((item) => item.type === 'error_spot')) {
        expect(question.options.some((option) => option.includes('('))).toBe(false);
        expect(question.options).toContain(question.correctAnswer);
        // Gelecekte kaynaşık kalıp hata bulmaya girmez: "Radićeš sutra." her kişiyle doğru olurdu.
        if (route === 'Future') {
          for (const option of question.options) expect(['Ja', 'Ti', 'On', 'Ona', 'Ono', 'Mi', 'Vi', 'Oni', 'One']).toContain(option.split(' ')[0]);
          // Yanlış cümlede yardımcı fiil yanlış; şimdiki zaman biçimi ("Mi jedemo večeru.") doğru bir cümledir.
          expect(question.correctAnswer.split(' ')[1]).toMatch(/^ć/);
        }
      }
    });
  });

  it('tohumlu üretimde aynı sınav, başka tohumda başka seçim', () => {
    const seeded = (seed: number) => {
      let state = seed;
      const spy = jest.spyOn(Math, 'random').mockImplementation(() => {
        state = (state * 1103515245 + 12345) % 2147483648;
        return state / 2147483648;
      });
      const shape = flat('Accusative').map((question) => `${question.word.id}|${question.type}|${question.correctAnswer}`);
      spy.mockRestore();
      return shape;
    };
    expect(seeded(7)).toEqual(seeded(7));
    expect(seeded(7)).not.toEqual(seeded(8));
  });
});

const word = (id: string, serbian: string) => {
  const found = INITIAL_VOCABULARY.find((item) => item.id === id)!;
  return { ...found, serbian };
};

const caseQuestion = (id: string, frame: string, correct: string, options: string[]): QuizQuestion => ({
  id: `q_${id}`,
  type: 'accusative',
  word: word(id, correct),
  options,
  correctAnswer: correct,
  contextSentence: frame,
  explanation: 'kural',
});

describe('buildErrorSpot', () => {
  // Bağımsız örnek: cümleler elle yazıldı.
  const target = caseQuestion('home_001', 'Vidim ___.', 'sobu', ['sobu', 'soba', 'sobi']);
  const fillers = [
    caseQuestion('home_002', 'Imam ___.', 'kuhinju', ['kuhinju', 'kuhinja']),
    caseQuestion('home_006', 'Volim ___.', 'vrt', ['vrt', 'vrta']),
    caseQuestion('home_007', 'Gledam ___.', 'zid', ['zid', 'zida']),
  ];
  const spot = buildErrorSpot(target, fillers, (wrong, right) => `${wrong} → ${right}`)!;

  it('tam bir cümle yanlış, öteki üçü doğru biçimle', () => {
    expect([...spot.options].sort()).toEqual(['Gledam zid.', 'Imam kuhinju.', 'Vidim soba.', 'Volim vrt.']);
    expect(spot.correctAnswer).toBe('Vidim soba.');
    expect(spot.explanation).toBe('Vidim soba. → Vidim sobu. kural');
  });

  it('öbek sorusunun parantez içi ipucu cümleden atılır', () => {
    const phrase = caseQuestion('home_001', 'Vidim ___. (lepa soba)', 'lepu sobu', ['lepu sobu', 'lepa soba']);
    const withHints = fillers.map((item) => ({ ...item, contextSentence: `${item.contextSentence} (ipucu)` }));
    const built = buildErrorSpot(phrase, withHints, () => '')!;
    expect([...built.options].sort()).toEqual(['Gledam zid.', 'Imam kuhinju.', 'Vidim lepa soba.', 'Volim vrt.']);
  });

  it('dolgu yetmezse ya da boşluk yoksa kurulmaz', () => {
    expect(buildErrorSpot(target, fillers.slice(0, 2), () => '')).toBeNull();
    expect(buildErrorSpot({ ...target, contextSentence: 'Vidim.' }, fillers, () => '')).toBeNull();
  });
});

const record = (skill: QuizAnswerRecord['examSkill'], correct: boolean): QuizAnswerRecord => ({
  questionId: `${skill}_${Math.random()}`,
  wordId: 'home_001',
  type: 'accusative',
  serbian: 'Soba',
  correctAnswer: 'sobu',
  outcome: correct ? 'correct' : 'incorrect',
  xpAwarded: 0,
  timeTakenMs: 0,
  examSkill: skill,
});

describe('döküm ve geçme', () => {
  it('beceri başına doğru / toplam', () => {
    expect(examBreakdown([record('recognition', true), record('recognition', false), record('production', true)])).toEqual({
      recognition: { correct: 1, total: 2 },
      production: { correct: 1, total: 1 },
    });
  });

  it('geçme %80', () => {
    expect(topicExamPassed(16, 20)).toBe(true);
    expect(topicExamPassed(15, 20)).toBe(false);
  });
});

describe('tekrarsız oturum (sınav)', () => {
  const groups = [0, 1, 2].map((index) => ({ type: 'accusative' as const, questions: [caseQuestion('home_00' + (index + 1), 'Vidim ___.', 'x', ['x', 'y'])] }));

  it('yanlış cevap kuyruğa geri eklenmez, sınav soru sayısı kadar sürer', () => {
    let state = createSession(groups, null, { retryWrong: false });
    for (let index = 0; index < 3; index++) state = advanceSession(answerCurrent(state, false));
    expect(state.items).toHaveLength(3);
    expect(state.status).toBe('won');
    expect(state.mistakes).toBe(3);
  });

  it('alıştırmada (varsayılan) yanlış yeniden sorulur', () => {
    const state = answerCurrent(createSession(groups, null), false);
    expect(state.items).toHaveLength(4);
  });
});

const verbWord = (id: string) => INITIAL_VOCABULARY.find((item) => item.id === id)!;

describe('buildVerbTransform (Ö3) — elle yazılmış cevaplar', () => {
  const t = getMessages('tr');

  it('özne değişimi: "Ona pije vodu." → "One ___ vodu." = piju', () => {
    const question = buildVerbTransform('Conjugation', verbWord('verbs_005'), t)!;
    expect([question.transformFrom, question.contextSentence, question.correctAnswer, question.transformTo]).toEqual(['Ona pije vodu.', 'One ___ vodu.', 'piju', 'person']);
  });

  it('özne değişimi: "Mi jedemo večeru." → "Ja ___ večeru." = jedem', () => {
    const question = buildVerbTransform('Conjugation', verbWord('verbs_004'), t)!;
    expect([question.contextSentence, question.correctAnswer]).toEqual(['Ja ___ večeru.', 'jedem']);
  });

  it('geçmiş: pila, radio, kuvala (isim özne)', () => {
    expect(buildVerbTransform('PastTense', verbWord('verbs_005'), t)).toMatchObject({ contextSentence: 'Ona je ___ vodu.', correctAnswer: 'pila', transformTo: 'past' });
    expect(buildVerbTransform('PastTense', verbWord('verbs_007'), t)).toMatchObject({ contextSentence: 'On je ___ u banci.', correctAnswer: 'radio' });
    expect(buildVerbTransform('PastTense', verbWord('verbs_039'), t)).toMatchObject({ contextSentence: 'Moja majka je ___ ručak.', correctAnswer: 'kuvala' });
    // "Mi jedemo": jeli da jele da doğru, sorulmaz.
    expect(buildVerbTransform('PastTense', verbWord('verbs_004'), t)).toBeNull();
  });

  it('gelecek: "Mi jedemo večeru." → "ćemo jesti"; şıklarda kaynak biçim (jedemo) tuzak', () => {
    const question = buildVerbTransform('Future', verbWord('verbs_004'), t)!;
    expect([question.contextSentence, question.correctAnswer]).toEqual(['Mi ___ večeru.', 'ćemo jesti']);
    expect(question.options).toContain('jedemo');
    expect(question.options).toHaveLength(4);
    expect(buildVerbTransform('Future', verbWord('verbs_005'), t)?.correctAnswer).toBe('će piti');
  });

  it('gelecekte durum fiilleri yok (voleti, želeti, imati)', () => {
    expect(buildVerbTransform('Future', verbWord('verbs_002'), t)).toBeNull();
    expect(buildVerbTransform('Future', verbWord('verbs_009'), t)).toBeNull();
  });
});
