import {
  TOPIC_EXAM_LENGTH,
  TOPIC_EXAM_PLAN,
  TOPIC_EXAM_ROUTES,
  TOPIC_EXAM_SKILL_ORDER,
  VERB_EXAM_PLAN,
  VERB_EXAM_ROUTES,
  assembleTopicExam,
  buildErrorSpot,
  topicExamPlan,
  topicExamLength,
  examBreakdown,
  topicExamPassed,
} from '@utils/topicExam';
import { generateTopicExam, topicExamKeyOf } from '@services/topicExamService';
import { buildNegativeExampleQuestion, buildVerbTransform, negationExamKind, outcomeFromAnswer } from '@services/quizService';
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
      expect(exam).toHaveLength(topicExamLength(route));
      expect(topicExamLength(route)).toBe(route === 'PluralCases' || route === 'AdjectivePlural' || route === 'Pronouns' || route === 'Alphabet' ? 15 : 20);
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
      // Olumsuzlukta birim fiil + kalıp türü: biti "nisam" ve "Jesi li"de ayrı geçer (aşağıda ayrı test).
      // Çoğul sıfatta birim elle yazılmış çift; bir sıfat birkaç çiftte geçer (aşağıda ayrı test).
      // Zamirde birim kalıp; aynı zamir birkaç kalıpta geçer (pronounCountExam.test.ts).
      if (route === 'Negation' || route === 'AdjectivePlural' || route === 'Pronouns') return;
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
        // Kiril sınavında yazma şıklı (script_write): telefonda Kiril klavye beklenmez.
        if (question.examSkill === 'production' && route === 'Alphabet') expect(question.type).toBe('script_write');
        // Zamir sınavında sıra kalıbının üretimi cümle kurma (kutucuklu, Ö5).
        else if (question.examSkill === 'production' && route === 'Pronouns' && question.type === 'sentence_order') expect(question.options.length).toBeGreaterThanOrEqual(3);
        else if (question.examSkill === 'production') expect([question.typed, question.options]).toEqual([true, []]);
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

describe('assembleTopicExam: keyOf ve typeable', () => {
  const pool = ['a', 'b', 'c', 'd', 'e', 'f'].map((key, index) => ({ ...caseQuestion(index % 2 === 0 ? 'home_001' : 'home_002', `${key} ___.`, 'x', ['x', 'y']), id: key }));
  const plan = { recognition: 6, context: 0, statement: 0, transform: 0, production: 0, error_spot: 0 };
  const parts = { toStatement: () => null, explainErrorSpot: () => '', plan };

  it('varsayılan anahtar kelime: aynı kelime bir kez', () => {
    expect(assembleTopicExam(pool, parts)).toHaveLength(2);
  });

  it('keyOf soru başına anahtar verirse aynı kelime birden çok kez', () => {
    expect(assembleTopicExam(pool, { ...parts, keyOf: (question) => question.id })).toHaveLength(6);
  });

  it('typeable yazdırılacak soruyu seçer', () => {
    const production = { ...plan, recognition: 0, production: 3 };
    const exam = assembleTopicExam(pool, { ...parts, plan: production, keyOf: (question) => question.id, typeable: (question) => question.id !== 'a' });
    expect(exam.map((question) => question.id)).toEqual(['b', 'c', 'd']);
  });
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

describe('olumsuzluk ve soru sınavı (Ö3), 200 üretim × iki dil', () => {
  const runs = (['tr', 'en'] as const).flatMap((language) =>
    Array.from({ length: 100 }, () => generateTopicExam('Negation', language).flatMap((group) => group.questions)),
  );
  const all = runs.flat();

  it('her üretimde plan dolar (fiil planı: dönüştürme 3)', () => {
    expect(topicExamPlan('Negation')).toBe(VERB_EXAM_PLAN);
    for (const exam of runs) expect(exam).toHaveLength(20);
  });

  it('aynı cümle iki kez geçmez, bir fiil en çok dört kalıp türünde (hata bulmanın dolgu cümleleri dahil)', () => {
    for (const exam of runs) {
      const sentences = exam.flatMap((question) =>
        question.type === 'error_spot'
          ? question.options
          : question.type === 'true_false'
            ? [question.contextSentence ?? '']
            : [(question.contextSentence ?? '').replace('___', question.correctAnswer)],
      );
      // Önermede gösterilen yanlış biçim başka cümleyle çakışmaz; doğru biçimle karşılaştırmak için kök yeterli.
      expect(sentences.length - new Set(sentences).size).toBe(0);
      const perVerb = new Map<string, number>();
      for (const question of exam) perVerb.set(question.word.id, (perVerb.get(question.word.id) ?? 0) + 1);
      expect(Math.max(...perVerb.values())).toBeLessThanOrEqual(4);
    }
  });

  it('soru kurma da sınanır: her sınavda en az 3 soru li / da li / soru kelimesi kalıbından', () => {
    for (const exam of runs) {
      const questionForms = exam.filter((question) => {
        const kind = negationExamKind(question);
        return kind !== null && kind !== 'negative';
      });
      const spotted = exam.filter((question) => question.type === 'error_spot' && /\?$/.test(question.correctAnswer));
      expect(questionForms.length + spotted.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('yalnız olumsuz biçim yazdırılır ("Da li govorite" de doğru olurdu)', () => {
    for (const question of all.filter((item) => item.typed)) {
      expect(negationExamKind(question)).toBe('negative');
      expect(question.correctAnswer).toMatch(/^n/);
    }
  });

  it('dönüştürme: olumlu kaynak cümle, hedefte tek boşluk, cevap "ne + fiil" ya da kaynaşık biçim', () => {
    const transforms = all.filter((question) => question.type === 'transform');
    expect(transforms.length).toBe(runs.length * 3);
    for (const question of transforms) {
      expect(question.transformTo).toBe('negative');
      expect(question.transformFrom?.split(' ')).not.toContain('ne');
      expect(question.contextSentence?.split('___')).toHaveLength(2);
      expect(question.correctAnswer).toMatch(/^(ne |ni|neć)/);
    }
  });

  it('şıklı sorularda boş / tekrarlanan şık yok, doğru cevap şıklarda, açıklama var', () => {
    for (const question of all) {
      expect(question.explanation).toBeTruthy();
      if (question.typed) continue;
      expect(question.options.every((option) => option.trim().length > 0)).toBe(true);
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.options).toContain(question.correctAnswer);
    }
  });
});

describe('olumsuzluk sınavı — elle yazılmış cevaplar', () => {
  const t = getMessages('tr');

  it('örnek cümlenin olumsuzu: "Ona pije vodu." → "Ona ___ vodu." = ne pije; bitişik yazım tuzak', () => {
    const question = buildNegativeExampleQuestion(verbWord('verbs_005'), t)!;
    expect([question.transformFrom, question.contextSentence, question.correctAnswer]).toEqual(['Ona pije vodu.', 'Ona ___ vodu.', 'ne pije']);
    expect(question.options).toEqual(expect.arrayContaining(['nepije', 'ne piju']));
    expect(buildNegativeExampleQuestion(verbWord('verbs_007'), t)).toMatchObject({ contextSentence: 'On ___ u banci.', correctAnswer: 'ne radi' });
  });

  it('kalıp türü: örnek cümleden kurulan olumsuz (yazdırılabilir), "Gde ___?" soru kelimesi', () => {
    expect(negationExamKind(buildNegativeExampleQuestion(verbWord('verbs_005'), t)!)).toBe('negative');
    const wh = { ...buildNegativeExampleQuestion(verbWord('verbs_005'), t)!, transformFrom: undefined, contextSentence: 'Gde ___?' };
    expect(negationExamKind(wh)).toBe('wh');
  });

  it('imati ve odspavati örnek cümleden kurulmaz (nemam + genitif; tamamlanmış görünüş)', () => {
    expect(buildNegativeExampleQuestion(verbWord('verbs_002'), t)).toBeNull();
    expect(buildNegativeExampleQuestion(verbWord('routine_016'), t)).toBeNull();
  });

  it('yazmada *neznam / *ne sam yanlış, "ja ne znam" doğru', () => {
    const typed = (contextSentence: string, correctAnswer: string): QuizQuestion => ({
      id: 'x',
      type: 'negation',
      word: verbWord('verbs_010'),
      options: [],
      correctAnswer,
      contextSentence,
      typed: true,
    });
    expect(outcomeFromAnswer(typed('Izvinite, ja ___.', 'ne znam'), 'neznam')).toBe('incorrect');
    expect(outcomeFromAnswer(typed('Izvinite, ja ___.', 'ne znam'), 'ja ne znam')).toBe('correct');
    expect(outcomeFromAnswer(typed('Ne, ja ___ umoran.', 'nisam'), 'ne sam')).toBe('incorrect');
    expect(outcomeFromAnswer(typed('Ne, ja ___ umoran.', 'nisam'), 'nisi')).toBe('incorrect');
  });
});

describe('sıfat sınavları (Ö4)', () => {
  it('öbek önermesinde düzeltme noktayla biter, açıklamayla birleşmez', () => {
    for (let run = 0; run < 30; run++) {
      for (const question of flat('Adjective').filter((item) => item.type === 'true_false' && item.correctAnswer === getMessages('tr').exercise.falseLabel)) {
        const phrase = (question.explanation ?? '').split('. ')[0];
        expect(phrase.split(' ')).toHaveLength(2);
      }
    }
  });

  it('anahtar: çoğul sıfatta kalıp cümlesi, sıfat + isimde kelime', () => {
    const base = caseQuestion('qualities_001', 'Ovo su ___ telefoni.', 'novi', ['novi', 'nove']);
    const other = { ...base, contextSentence: 'Volim ___ knjige.' };
    expect(topicExamKeyOf('AdjectivePlural')(base)).not.toBe(topicExamKeyOf('AdjectivePlural')(other));
    expect(topicExamKeyOf('Adjective')(base)).toBe(topicExamKeyOf('Adjective')(other));
  });

  it('çoğul sıfatta birim elle yazılmış çift: aynı kalıp cümlesi iki kez yok, sıfat tekrar edebilir', () => {
    for (let run = 0; run < 40; run++) {
      const exam = flat('AdjectivePlural');
      const frames = exam.filter((question) => question.type === 'adjective').map((question) => question.contextSentence);
      expect(frames.length - new Set(frames).size).toBe(0);
      expect(exam).toHaveLength(15);
    }
  });
});
