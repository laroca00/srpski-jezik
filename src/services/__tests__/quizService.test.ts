import {
  orderForWordMatch,
  buildClozeSentence,
  buildQuizOptions,
  generateQuizGroups,
  outcomeFromAnswer,
  summarizeQuiz,
  generateGrammarQuiz,
  generateLessonFlow,
  generatePresentQuiz,
  PRESENT_QUIZ_MIX,
  PRESENT_QUIZ_MIN_IRREGULAR,
} from '@services/quizService';
import { toAccusative } from '@utils/accusative';
import { tokenizeSentence } from '@utils/sentenceOrder';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { CONJUGATIONS, PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { NEW_PERSON_IDS, NEW_THING_IDS } from '@data/caseRolesData';
import { getMessages } from '@/i18n';
import { toCyrillic } from '@utils/transliterate';
import { getParticiple } from '@utils/pastTense';
import { meaningOf } from '@utils/localize';
import type { QuizQuestion } from '@/types/quiz';

const GENDER_LABEL = getMessages('tr').grammar.genderLabel;

const FREE_OR_TILE = new Set(['typing', 'dictation', 'sentence_order', 'translate_bank', 'reverse_bank', 'listen_order']);

const VERBS = INITIAL_VOCABULARY.filter((word) => word.category === 'verbs');
const FOOD = INITIAL_VOCABULARY.filter((word) => word.category === 'food');

/** Soru üretimi rastgele; her testi birden fazla kez koşturarak sabitliyoruz. */
function collectQuestions(words: typeof INITIAL_VOCABULARY, options: Parameters<typeof generateQuizGroups>[1], runs = 40) {
  const questions: QuizQuestion[] = [];
  for (let i = 0; i < runs; i++) {
    for (const group of generateQuizGroups(words, options)) {
      questions.push(...group.questions);
    }
  }
  return questions;
}

describe('quiz soru üretimi', () => {
  describe('genel değişmezler', () => {
    const questions = collectQuestions(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'both', { language: 'tr' }));

    it('doğru cevap her zaman şıklar arasındadır', () => {
      // Yazma/dikte (şık yok) ve kelime bankası (şıklar kutucuk) ayrı sabitleniyor.
      const broken = questions
        .filter((q) => !FREE_OR_TILE.has(q.type))
        .filter((q) => !q.options.includes(q.correctAnswer));
      expect(broken).toEqual([]);
    });

    it('hiçbir soruda tekrar eden şık yoktur', () => {
      // word_match bloğunda şıklar bilinçli olarak 4 kelimenin ortak listesidir,
      // orada da tekrar olmamalı.
      // Kelime bankasında aynı kelime cümlede iki kez geçebilir ("u stanu u centru").
      const broken = questions.filter((q) => !FREE_OR_TILE.has(q.type) && new Set(q.options).size !== q.options.length);
      expect(broken.map((q) => `${q.type}:${q.word.serbian}`)).toEqual([]);
    });

    it('her soruda en az iki şık vardır', () => {
      expect(questions.filter((q) => q.type !== 'typing' && q.type !== 'dictation').every((q) => q.options.length >= 2)).toBe(true);
    });
  });

  describe('tip seçenekleri kapalıyken', () => {
    it('Kiril sorusu üretilmez', () => {
      const questions = collectQuestions(VERBS, { includeScriptMatch: false });
      expect(questions.some((q) => q.type === 'script_match')).toBe(false);
    });

    it('çekim sorusu üretilmez', () => {
      const questions = collectQuestions(VERBS, { includeConjugation: false });
      expect(questions.some((q) => q.type === 'conjugation')).toBe(false);
    });

    it('cinsiyet sorusu üretilmez', () => {
      const questions = collectQuestions(FOOD, { includeGender: false });
      expect(questions.some((q) => q.type === 'gender')).toBe(false);
    });
  });

  describe('çekim sorusu', () => {
    const questions = collectQuestions(VERBS, { includeConjugation: true }).filter(
      (q): q is QuizQuestion => q.type === 'conjugation',
    );

    it('üretilir', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('gösterilen zamir ile doğru cevap aynı kişiye aittir', () => {
      // Bu testin yakaladığı hata sessizdir: soru "ti ___" der ama doğru cevap
      // 1. tekil biçim olur. Ekranda fark edilmez, yanlış öğretir.
      const broken = questions.filter((q) => {
        const pronoun = (q.contextSentence ?? '').replace(' ___', '');
        const personLabel = PERSONS.find((p) => p.pronoun === pronoun);
        const entry = getConjugation(q.word.id);
        return !personLabel || !entry || entry.forms[personLabel.person] !== q.correctAnswer;
      });
      expect(broken.map((q) => `${q.word.serbian} / ${q.contextSentence} → ${q.correctAnswer}`)).toEqual([]);
    });

    it('bütün şıklar AYNI fiilin biçimleridir', () => {
      // Başka fiilden şık koymak soruyu kolaylaştırır ve kişi eki öğretmez.
      const broken = questions.filter((q) => {
        const entry = getConjugation(q.word.id);
        const own = new Set(PERSONS.map(({ person }) => entry?.forms[person]));
        return q.options.some((option) => !own.has(option));
      });
      expect(broken).toEqual([]);
    });

    it('soru kökü zamir + boşluk biçimindedir', () => {
      expect(questions.every((q) => /^.+ ___$/.test(q.contextSentence ?? ''))).toBe(true);
    });
  });

  describe('geçmiş zaman sorusu', () => {
    const questions = collectQuestions(VERBS, { includePastTense: true }).filter((q) => q.type === 'past_tense');

    it('üretilir', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('bütün şıklar AYNI fiilin ortaç biçimleridir', () => {
      const broken = questions.filter((q) => {
        const entry = CONJUGATIONS.find((c) => c.wordId === q.word.id);
        const participle = entry ? getParticiple(entry.wordId, entry.infinitive) : null;
        if (!participle) return true;
        const own = new Set(Object.values(participle));
        return q.options.some((option) => !own.has(option));
      });
      expect(broken.map((q) => q.word.serbian)).toEqual([]);
    });

    it('doğru cevap o fiilin gerçek bir ortaç biçimidir', () => {
      const broken = questions.filter((q) => {
        const entry = CONJUGATIONS.find((c) => c.wordId === q.word.id);
        const participle = entry ? getParticiple(entry.wordId, entry.infinitive) : null;
        return !participle || !Object.values(participle).includes(q.correctAnswer);
      });
      expect(broken).toEqual([]);
    });

    it('soru kökü TEK bir doğru cevaba izin verir (zamir cinsiyeti belli eder)', () => {
      // "ja sam ___" / "vi ste ___" sorularında birden fazla şık doğruydu:
      // konuşanın cinsiyeti bilinmeden radio da radila da geçerli. Cihazda
      // ilk açılışta yakalandı.
      const slot: Record<string, keyof NonNullable<ReturnType<typeof getParticiple>>> = {
        'on je': 'mSg',
        'ona je': 'fSg',
        'ono je': 'nSg',
        'oni su': 'mPl',
        'one su': 'fPl',
        'ona su': 'nPl',
      };
      const broken = questions.filter((q) => {
        const key = (q.contextSentence ?? '').replace(' ___', '');
        const entry = CONJUGATIONS.find((c) => c.wordId === q.word.id);
        const participle = entry ? getParticiple(entry.wordId, entry.infinitive) : null;
        return !slot[key] || !participle || participle[slot[key]] !== q.correctAnswer;
      });
      expect(broken.map((q) => `${q.contextSentence} → ${q.correctAnswer}`)).toEqual([]);
    });

    it('dönüşlü fiillere sorulmaz ("ona je videla se" bozuk cümle olurdu)', () => {
      expect(questions.filter((q) => q.correctAnswer.includes(' '))).toEqual([]);
    });

    it('soru kökü özne + yardımcı fiil + boşluk biçimindedir', () => {
      expect(questions.every((q) => /^\S+ (sam|si|je|smo|ste|su) ___$/.test(q.contextSentence ?? ''))).toBe(true);
    });
  });

  describe('cinsiyet sorusu', () => {
    const questions = collectQuestions(FOOD, { includeGender: true }).filter((q) => q.type === 'gender');

    it('üretilir', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('şıklar her zaman üç rod\'un tamamıdır', () => {
      const expected = [GENDER_LABEL.f, GENDER_LABEL.m, GENDER_LABEL.n].sort();
      const broken = questions.filter((q) => JSON.stringify([...q.options].sort()) !== JSON.stringify(expected));
      expect(broken).toEqual([]);
    });

    it('doğru cevap kelimenin gerçek cinsiyetidir', () => {
      const broken = questions.filter((q) => {
        const noun = getNounGender(q.word.id, q.word.serbian, q.word.category);
        return !noun || GENDER_LABEL[noun.gender] !== q.correctAnswer;
      });
      expect(broken.map((q) => q.word.serbian)).toEqual([]);
    });

    it('isim olmayan kelimeye sorulmaz', () => {
      // Fiil havuzunda hiç isim yok: cinsiyet açık olsa bile soru çıkmamalı.
      const fromVerbs = collectQuestions(VERBS, { includeGender: true }).filter((q) => q.type === 'gender');
      expect(fromVerbs).toEqual([]);
    });
  });

  describe('Kiril sorusu', () => {
    const questions = collectQuestions(VERBS, { includeScriptMatch: true }).filter((q) => q.type === 'script_match');

    it('doğru cevap Latin yazımdır', () => {
      // Karşılaştırma tek kaynak (Latin) üzerinden yapılmalı; Kiril yalnızca
      // soru kökünde gösterim olarak üretilir.
      const broken = questions.filter((q) => q.correctAnswer !== q.word.serbian);
      expect(broken).toEqual([]);
    });

    it('şıkların hiçbiri Kiril değildir', () => {
      const cyrillic = /[Ѐ-ӿ]/;
      expect(questions.every((q) => q.options.every((o) => !cyrillic.test(o)))).toBe(true);
    });

    it('soru kökü olarak üretilen Kiril yazım tersine çevrilebilir', () => {
      const broken = questions.filter((q) => toCyrillic(q.correctAnswer).length === 0);
      expect(broken).toEqual([]);
    });
  });

  describe('cloze cümlesi', () => {
    it('kelime cümlede aynen geçiyorsa boşluk açar', () => {
      const word = INITIAL_VOCABULARY.find((w) => w.id === 'food_002')!; // Voda
      const sentence = buildClozeSentence(word);
      if (sentence !== null) {
        expect(sentence).toContain('___');
        expect(sentence.toLowerCase()).not.toContain(word.serbian.toLowerCase());
      }
    });

    it('çok kelimeli ifadeler için null döner', () => {
      const phrase = INITIAL_VOCABULARY.find((w) => w.serbian.includes(' '))!;
      expect(buildClozeSentence(phrase)).toBeNull();
    });
  });

  describe('sonuç özeti', () => {
    it('doğru/yanlış/atlanan sayıları ve doğruluk tutarlıdır', () => {
      const summary = summarizeQuiz('greetings', 4, [
        { questionId: '1', wordId: 'w1', type: 'multiple_choice', serbian: 'Zdravo', correctAnswer: 'Merhaba', selectedAnswer: 'Merhaba', outcome: 'correct', xpAwarded: 10, timeTakenMs: 1000 },
        { questionId: '2', wordId: 'w2', type: 'multiple_choice', serbian: 'Da', correctAnswer: 'Evet', selectedAnswer: 'Hayır', outcome: 'incorrect', xpAwarded: 0, timeTakenMs: 1000 },
        { questionId: '3', wordId: 'w3', type: 'multiple_choice', serbian: 'Ne', correctAnswer: 'Hayır', outcome: 'skipped', xpAwarded: 0, timeTakenMs: 1000 },
        { questionId: '4', wordId: 'w4', type: 'gender', serbian: 'Voda', correctAnswer: 'dişil', selectedAnswer: 'dişil', outcome: 'correct', xpAwarded: 10, timeTakenMs: 1000 },
      ]);

      expect(summary.correctCount).toBe(2);
      expect(summary.incorrectCount).toBe(1);
      expect(summary.skippedCount).toBe(1);
      expect(summary.accuracy).toBe(50);
      expect(summary.isPerfect).toBe(false);
    });
  });

  describe('cevap değerlendirme', () => {
    it('doğru cevabı tanır', () => {
      const question = { correctAnswer: 'Merhaba' } as QuizQuestion;
      expect(outcomeFromAnswer(question, 'Merhaba')).toBe('correct');
      expect(outcomeFromAnswer(question, 'Hayır')).toBe('incorrect');
    });
  });

  describe('soru dağılımı (gramer kotası)', () => {
    const OBJECTS = INITIAL_VOCABULARY.filter((word) => word.category === 'objects');
    const countType = (groups: ReturnType<typeof generateQuizGroups>, type: string) =>
      groups.filter((group) => group.type === type).length;

    it('fiil quizinde her seferinde 2 geçmiş zaman + 2 çekim sorusu çıkar', () => {
      // Eski döngü tipi kelimeye körlemesine atıyordu; geçmiş zaman 12 soruda
      // en fazla 1 kez, çoğu zaman hiç çıkmıyordu.
      for (let i = 0; i < 100; i++) {
        // Ek konu (zamir, sayı, olumsuzluk…) bir yer alır; kota mekaniği onsuz sınanır (ek konu ayrı testte).
        const groups = generateQuizGroups(VERBS, { ...buildQuizOptions(VERBS, 'latin', { language: 'tr' }), extraGrammar: [] });
        expect(countType(groups, 'past_tense')).toBe(2);
        expect(countType(groups, 'conjugation')).toBe(2);
      }
    });

    it('yiyecek quizinde her seferinde 2 akuzatif + 2 cinsiyet sorusu çıkar', () => {
      for (let i = 0; i < 100; i++) {
        const groups = generateQuizGroups(FOOD, { ...buildQuizOptions(FOOD, 'latin', { language: 'tr' }), extraGrammar: [] });
        expect(countType(groups, 'accusative')).toBe(2);
        expect(countType(groups, 'gender')).toBe(2);
      }
    });

    it('gramer soruları tekli soruların yarısını hiç geçmez', () => {
      const grammar = new Set(['past_tense', 'conjugation', 'accusative', 'gender']);
      for (let i = 0; i < 200; i++) {
        const groups = generateQuizGroups(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language: 'tr' }));
        const singles = groups.filter((group) => group.type !== 'word_match');
        const grammarCount = singles.filter((group) => grammar.has(group.type)).length;
        expect(grammarCount).toBeLessThanOrEqual(Math.floor(singles.length / 2));
      }
    });

    it('quiz her zaman 12 sorudur', () => {
      for (const pool of [VERBS, FOOD, OBJECTS, INITIAL_VOCABULARY]) {
        const groups = generateQuizGroups(pool, buildQuizOptions(pool, 'both', { language: 'tr' }));
        expect(groups.reduce((sum, group) => sum + group.questions.length, 0)).toBe(12);
      }
    });
  });

  describe('durum kategorileri (restoran, doktor, alışveriş, yolculuk)', () => {
    const SITUATIONS = ['restaurant', 'health', 'shopping', 'travel'];
    const GRAMMAR = new Set(['past_tense', 'conjugation', 'accusative', 'gender']);

    it('her biri 12 soruluk bir quiz üretir; dilbilgisinden yalnızca cinsiyet sorulur', () => {
      // İsimleri doğruluk tablosuyla nounData'da (cinsiyet sorulabilir). Akuzatif
      // sorulmaz: kalıp ve yer isimleriyle doğal "Kupujem ___" cümlesi kurulmuyor.
      for (const category of SITUATIONS) {
        const pool = INITIAL_VOCABULARY.filter((word) => word.category === category);
        expect(pool.length).toBeGreaterThanOrEqual(12);
        for (let i = 0; i < 50; i++) {
          const groups = generateQuizGroups(pool, buildQuizOptions(pool, 'both', { language: 'tr' }));
          expect(groups.reduce((sum, group) => sum + group.questions.length, 0)).toBe(12);
          expect(groups.filter((group) => GRAMMAR.has(group.type) && group.type !== 'gender').map((group) => group.type)).toEqual([]);
        }
      }
    });

    it('ders akışlarında dilbilgisi aşaması cinsiyettir', () => {
      for (const lessonId of ['u7_l1', 'u7_l2', 'u7_l3', 'u7_l4']) {
        const lesson = UNITS.flatMap((unit) => unit.lessons).find((item) => item.id === lessonId);
        const words = INITIAL_VOCABULARY.filter((word) => lesson?.wordIds.includes(word.id));
        const groups = generateQuizGroups(words, buildQuizOptions(words, 'latin', { language: 'tr', lessonFlow: true }));
        const grammar = groups.filter((group) => group.stage === 'grammar');
        expect(grammar.length).toBeGreaterThan(0);
        expect(grammar.every((group) => group.type === 'gender')).toBe(true);
      }
    });
  });

  describe('akuzatif sorusu', () => {
    const pool = INITIAL_VOCABULARY.filter((word) => word.category === 'food' || word.category === 'objects');
    const questions = collectQuestions(pool, { includeAccusative: true }, 80).filter((q) => q.type === 'accusative');

    it('üretilir', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('doğru cevap kuralın verdiği akuzatif biçimdir', () => {
      const broken = questions.filter((q) => {
        const noun = getNounGender(q.word.id, q.word.serbian, q.word.category);
        return !noun || toAccusative(q.word.serbian, noun).toLowerCase() !== q.correctAnswer;
      });
      expect(broken.map((q) => q.word.serbian)).toEqual([]);
    });

    it('yalnızca somut nesne, kişi ve yerlere sorulur (zaman isimlerine, vücuda değil)', () => {
      const all = collectQuestions(INITIAL_VOCABULARY, { includeAccusative: true }).filter((q) => q.type === 'accusative');
      const allowed = (q: QuizQuestion) =>
        ['food', 'objects', 'family', 'places', 'produce', 'jobs'].includes(q.word.category) ||
        q.word.tags.includes('clothes') ||
        NEW_THING_IDS.has(q.word.id) ||
        NEW_PERSON_IDS.has(q.word.id);
      expect(all.filter((q) => !allowed(q)).map((q) => q.word.serbian)).toEqual([]);
      // 22-27. ünitelerin vücut, zaman ve soyut isimleri sorulmaz (Stomak, Raspust, Ukus, Vuna).
      const asked = new Set(all.map((q) => q.word.id));
      expect(['wellbeing_018', 'schoolwork_021', 'kitchen_042', 'clothing_022'].filter((id) => asked.has(id))).toEqual([]);
    });

    it('çoğul-only "vrata" sorulursa -u tuzağı şıklarda bulunur', () => {
      const vrata = questions.filter((q) => q.word.id === 'objects_008');
      for (const q of vrata) {
        expect(q.correctAnswer).toBe('vrata');
        expect(q.options).toContain('vratu');
      }
    });

    it('soru kökü tam cümle, tek boşluk; ardından açıklama gelir', () => {
      // 25 Kasım: tek fiilli "Imam ___" kökü kalıp bankasına döndü; kalıp artık tam cümle.
      expect(questions.every((q) => (q.contextSentence ?? '').split('___').length === 2 && /[.?]$/.test(q.contextSentence ?? ''))).toBe(true);
      expect(questions.every((q) => (q.explanation ?? '').includes(q.correctAnswer))).toBe(true);
    });
  });

  describe('cümle kurma sorusu', () => {
    const questions = collectQuestions(INITIAL_VOCABULARY, { includeSentenceOrder: true }).filter(
      (q) => q.type === 'sentence_order',
    );

    it('üretilir', () => {
      expect(questions.length).toBeGreaterThan(0);
    });

    it('kutucuklar doğru cümlenin kelimelerinin birebir karışığıdır', () => {
      const broken = questions.filter(
        (q) => JSON.stringify([...q.options].sort()) !== JSON.stringify(q.correctAnswer.split(' ').sort()),
      );
      expect(broken.map((q) => q.correctAnswer)).toEqual([]);
    });

    it('doğru cevap örnek cümlenin kendisidir (noktalamasız)', () => {
      const broken = questions.filter((q) => q.correctAnswer !== tokenizeSentence(q.word.exampleSerbianFull).join(' '));
      expect(broken).toEqual([]);
    });

    it('kutucuklar hiçbir zaman zaten doğru sırada gelmez', () => {
      expect(questions.filter((q) => q.options.join(' ') === q.correctAnswer)).toEqual([]);
    });
  });

  describe('yazma sorusu', () => {
    const questions = collectQuestions(INITIAL_VOCABULARY, { includeTyping: true }).filter((q) => q.type === 'typing');

    it('şıksızdır ve doğru cevap kelimenin Latin yazımıdır', () => {
      expect(questions.length).toBeGreaterThan(0);
      expect(questions.every((q) => q.options.length === 0 && q.correctAnswer === q.word.serbian)).toBe(true);
    });

    it('işaretsiz yazım doğru sayılır, başka kelime sayılmaz', () => {
      const question = { type: 'typing', correctAnswer: 'Ćao' } as QuizQuestion;
      expect(outcomeFromAnswer(question, 'cao')).toBe('correct');
      expect(outcomeFromAnswer(question, 'zdravo')).toBe('incorrect');
    });
  });

  describe('seçenek üreticisi', () => {
    it('Latin tercihinde Kiril sorusu kapalıdır', () => {
      expect(buildQuizOptions(VERBS, 'latin', { language: 'tr' }).includeScriptMatch).toBe(false);
      expect(buildQuizOptions(VERBS, 'cyrillic', { language: 'tr' }).includeScriptMatch).toBe(true);
    });

    it('gramer tiplerini kelime havuzundan çıkarır', () => {
      expect(buildQuizOptions(VERBS, 'latin', { language: 'tr' })).toMatchObject({
        includeConjugation: true,
        includePastTense: true,
        includeAccusative: false,
      });
      expect(buildQuizOptions(FOOD, 'latin', { language: 'tr' })).toMatchObject({
        includeConjugation: false,
        includePastTense: false,
        includeAccusative: true,
        includeGender: true,
      });
    });

    it('küçük kelime havuzunda şıklar dikkat dağıtıcı havuzundan tamamlanır', () => {
      // Zayıf kelime quizi: birkaç kelimeyle 4 şıklı soru ancak tüm listeden şık seçilerek kurulur.
      const few = FOOD.slice(0, 6); // 4 kelime word_match bloğuna gider, 2 tekli soru kalır
      const questions = collectQuestions(few, { distractorPool: INITIAL_VOCABULARY }).filter(
        (q) => q.type === 'multiple_choice',
      );
      expect(questions.length).toBeGreaterThan(0);
      expect(questions.every((q) => q.options.length === 4)).toBe(true);
    });
  });

  describe('kelime bankası soruları', () => {
    const tileTypes = ['translate_bank', 'reverse_bank', 'listen_order'] as const;
    const questions = tileTypes.flatMap((type) =>
      collectQuestions(INITIAL_VOCABULARY, { generalTypes: [type], includeWordMatch: false }, 20).filter((q) => q.type === type),
    );

    it('üç tip de üretilir', () => {
      for (const type of tileTypes) {
        expect(questions.some((q) => q.type === type)).toBe(true);
      }
    });

    it('doğru cevabın her kelimesi kutucuklarda bulunur (tekrarlar dâhil)', () => {
      const broken = questions.filter((q) => {
        const pool = [...q.options];
        return q.correctAnswer.split(' ').some((token) => {
          const index = pool.indexOf(token);
          if (index < 0) return true;
          pool.splice(index, 1);
          return false;
        });
      });
      expect(broken.map((q) => q.correctAnswer)).toEqual([]);
    });

    it("çeviri bankalarında fazla kelime vardır, dinle-diz'de yoktur", () => {
      for (const q of questions) {
        const extra = q.options.length - q.correctAnswer.split(' ').length;
        if (q.type === 'listen_order') expect(extra).toBe(0);
        else expect(extra).toBeGreaterThan(0);
      }
    });

    it('fazla kelimeler büyük harfle başlayıp kendini ele vermez', () => {
      const broken = questions.filter((q) => {
        const correct = q.correctAnswer.split(' ');
        const extras = q.options.filter((token) => !correct.includes(token));
        return extras.some((token) => token.charAt(0) !== token.charAt(0).toLowerCase());
      });
      expect(broken.map((q) => q.options.join(' '))).toEqual([]);
    });

    it('ters bankada kutucuklar Türkçe cümlenin kelimeleridir', () => {
      const reverse = questions.filter((q) => q.type === 'reverse_bank');
      expect(reverse.every((q) => q.correctAnswer === tokenizeSentence(q.word.exampleTurkishFull).join(' '))).toBe(true);
    });
  });

  describe('çok aşamalı ders akışı', () => {
    const STAGE_ORDER = ['listening', 'translation', 'grammar', 'speaking', 'quiz'];
    const wordsOf = (lessonId: string) => {
      const lesson = UNITS.flatMap((unit) => unit.lessons).find((item) => item.id === lessonId);
      return INITIAL_VOCABULARY.filter((word) => lesson?.wordIds.includes(word.id));
    };
    const flow = (lessonId: string, audioEnabled = true) =>
      generateQuizGroups(wordsOf(lessonId), buildQuizOptions(wordsOf(lessonId), 'latin', { language: 'tr', lessonFlow: true, audioEnabled }));

    it('bütün kelime derslerinde aşamalar sabit sırayla gelir ve mini quiz hep vardır', () => {
      const vocabularyLessons = UNITS.flatMap((unit) => unit.lessons).filter((lesson) => lesson.kind === 'vocabulary');
      for (const lesson of vocabularyLessons) {
        for (let run = 0; run < 10; run++) {
          const stages = flow(lesson.id).map((group) => STAGE_ORDER.indexOf(group.stage ?? ''));
          expect(stages.every((index) => index >= 0)).toBe(true);
          expect(stages).toEqual([...stages].sort((a, b) => a - b));
          expect(stages).toContain(STAGE_ORDER.indexOf('quiz'));
          expect(stages).toContain(STAGE_ORDER.indexOf('translation'));
        }
      }
    });

    it('dilbilgisi yalnızca kuralı daha önce öğretilmiş derste sorulur, ilk sorusunda kural kartı vardır', () => {
      // Fiil dersi (u2_l3, çekimden sonra) → çekim; yiyecek dersi (cinsiyetten sonra) → cinsiyet.
      const verbGrammar = flow('u2_l3').filter((group) => group.stage === 'grammar');
      expect(verbGrammar.length).toBeGreaterThan(0);
      expect(verbGrammar.every((group) => group.type === 'conjugation')).toBe(true);
      expect(verbGrammar[0].questions[0].tip).toBeTruthy();
      expect(flow('u4_l2').filter((group) => group.stage === 'grammar').every((group) => group.type === 'gender')).toBe(true);
      // Selamlaşma ve sayılar: öğretilmiş kural yok.
      expect(flow('u1_l2').some((group) => group.stage === 'grammar')).toBe(false);
      expect(flow('u3_l1').some((group) => group.stage === 'grammar')).toBe(false);
    });

    it('ses kapalıyken dinleme ve konuşma aşaması yoktur', () => {
      const stages = new Set(flow('u2_l3', false).map((group) => group.stage));
      expect(stages.has('listening')).toBe(false);
      expect(stages.has('speaking')).toBe(false);
    });

    it('günlük konuşma hakkı bitince konuşma adımı düşer, dinleme kalır', () => {
      const words = wordsOf('u2_l3');
      const stages = new Set(
        generateQuizGroups(words, buildQuizOptions(words, 'latin', { language: 'tr', lessonFlow: true, speakingEnabled: false })).map(
          (group) => group.stage,
        ),
      );
      expect(stages.has('speaking')).toBe(false);
      expect(stages.has('listening')).toBe(true);
    });

    it('konuşma adımı cümlenin kendisini cevap olarak taşır (onay = doğru)', () => {
      const speak = flow('u4_l2').find((group) => group.type === 'speak')?.questions[0];
      expect(speak).toBeDefined();
      expect(speak?.correctAnswer).toBe(speak?.word.exampleSerbianFull);
      expect(outcomeFromAnswer(speak as QuizQuestion, speak?.word.exampleSerbianFull ?? '')).toBe('correct');
    });
  });

  describe('İngilizce arayüz', () => {
    const EN_GENDER = getMessages('en').grammar.genderLabel;
    const all = collectQuestions(INITIAL_VOCABULARY, { language: 'en', generalTypes: ['multiple_choice', 'reverse_bank'] });

    it('anlam soruları İngilizce karşılıkla sorulur', () => {
      const meaning = all.filter((q) => q.type === 'multiple_choice' || q.type === 'word_match');
      expect(meaning.length).toBeGreaterThan(0);
      expect(meaning.every((q) => q.correctAnswer === q.word.english)).toBe(true);
      const englishWords = new Set(INITIAL_VOCABULARY.map((word) => word.english));
      expect(meaning.every((q) => q.options.every((option) => englishWords.has(option)))).toBe(true);
    });

    it('ters bankada kutucuklar İngilizce cümlenin kelimeleridir', () => {
      const reverse = all.filter((q) => q.type === 'reverse_bank');
      expect(reverse.length).toBeGreaterThan(0);
      expect(reverse.every((q) => q.correctAnswer === tokenizeSentence(q.word.exampleEnglishFull).join(' '))).toBe(true);
    });

    it('cinsiyet şıkları ve açıklaması İngilizcedir', () => {
      const gender = collectQuestions(FOOD, { language: 'en', includeGender: true }).filter((q) => q.type === 'gender');
      expect(gender.length).toBeGreaterThan(0);
      expect(gender.every((q) => [...q.options].sort().join() === Object.values(EN_GENDER).sort().join())).toBe(true);
      // İstisna notu da kural açıklaması da İngilizce: Türkçe harf içermez.
      expect(gender.filter((q) => /[çğışöüİ]/.test(q.explanation ?? '')).map((q) => q.explanation)).toEqual([]);
    });

    it('aynı İngilizce anlama gelen iki kelime aynı soruda şık olmaz', () => {
      const broken = all.filter((q) => q.type === 'multiple_choice' && new Set(q.options).size !== q.options.length);
      expect(broken.map((q) => q.options)).toEqual([]);
    });
  });

  describe('dikte sorusu', () => {
    it('şıksızdır ve yazma sorusu gibi puanlanır', () => {
      const questions = collectQuestions(INITIAL_VOCABULARY, { generalTypes: ['dictation'], includeWordMatch: false }, 5).filter(
        (q) => q.type === 'dictation',
      );
      expect(questions.length).toBeGreaterThan(0);
      expect(questions.every((q) => q.options.length === 0)).toBe(true);
      const question = { type: 'dictation', correctAnswer: 'Šećer' } as QuizQuestion;
      expect(outcomeFromAnswer(question, 'secer')).toBe('correct');
    });
  });

  describe('seviyeli üretim', () => {
    it("seviye 5'te şıklı tanıma sorusu ve eşleştirme bloğu yoktur", () => {
      const recognition = new Set(['multiple_choice', 'pronunciation', 'word_match', 'script_match', 'gender']);
      for (let i = 0; i < 30; i++) {
        const groups = generateQuizGroups(FOOD, buildQuizOptions(FOOD, 'both', { language: 'tr', level: 5 }));
        const leaked = groups.filter((g) => recognition.has(g.type) && g.type !== 'gender');
        // gender gramer sorusudur; seviye 5'te de gramer açık.
        expect(leaked.map((g) => g.type)).toEqual([]);
      }
    });

    it("seviye 1'de gramer sorusu yoktur", () => {
      const grammar = new Set(['conjugation', 'past_tense', 'accusative', 'gender']);
      for (let i = 0; i < 30; i++) {
        const groups = generateQuizGroups(VERBS, buildQuizOptions(VERBS, 'latin', { language: 'tr', level: 1 }));
        expect(groups.some((g) => grammar.has(g.type))).toBe(false);
      }
    });

    it('ses kapalıyken dinleme sorusu üretilmez', () => {
      for (let level = 1; level <= 5; level++) {
        const groups = generateQuizGroups(INITIAL_VOCABULARY, buildQuizOptions(INITIAL_VOCABULARY, 'latin', { language: 'tr', level, audioEnabled: false }));
        expect(groups.some((g) => ['pronunciation', 'dictation', 'listen_order'].includes(g.type))).toBe(false);
      }
    });
  });
});

describe('doğru/yanlış ve ters çeviri soruları', () => {
  const tr = getMessages('tr');
  const questions = collectQuestions(INITIAL_VOCABULARY, { language: 'tr', generalTypes: ['true_false', 'translate_choice'] }, 20);
  const trueFalse = questions.filter((q) => q.type === 'true_false');
  const translate = questions.filter((q) => q.type === 'translate_choice');

  it('ikisi de üretilir', () => {
    expect(trueFalse.length).toBeGreaterThan(0);
    expect(translate.length).toBeGreaterThan(0);
  });

  it('kelime önermesinin cevabı iddianın gerçekten doğru olup olmadığıdır', () => {
    for (const q of trueFalse) {
      expect(q.options).toEqual([tr.exercise.trueLabel, tr.exercise.falseLabel]);
      const isTrue = q.claim === meaningOf(q.word, 'tr');
      expect(q.correctAnswer).toBe(isTrue ? tr.exercise.trueLabel : tr.exercise.falseLabel);
      // Yanlış önermede doğrusu gösterilir; doğru önermede gereksiz.
      expect(q.explanation?.includes(meaningOf(q.word, 'tr')) ?? false).toBe(!isTrue);
    }
  });

  it('iki cevap da zaman zaman doğrudur (hep "Doğru" demek kazandırmaz)', () => {
    const answers = new Set(trueFalse.map((q) => q.correctAnswer));
    expect(answers).toEqual(new Set([tr.exercise.trueLabel, tr.exercise.falseLabel]));
  });

  it('ters çeviride cevap Sırpça kelime, şıklarda aynı anlamda ikinci kelime yok', () => {
    for (const q of translate) {
      expect(q.correctAnswer).toBe(q.word.serbian);
      expect(q.options).toContain(q.word.serbian);
      const meaning = meaningOf(q.word, 'tr');
      const sameMeaning = INITIAL_VOCABULARY.filter((w) => q.options.includes(w.serbian) && w.id !== q.word.id && meaningOf(w, 'tr') === meaning);
      expect(sameMeaning).toEqual([]);
    }
  });

  it('çekim önermesi: zamire uyan biçimse Doğru, değilse Yanlış', () => {
    for (let run = 0; run < 30; run++) {
      const statements = generateGrammarQuiz('Conjugation', { language: 'tr' })
        .flatMap((g) => g.questions)
        .filter((q) => q.type === 'true_false');
      for (const q of statements) {
        const sentence = q.contextSentence ?? '';
        // Zamirde boşluk yok, dönüşlü biçimde var ("igram se"): ilk boşluktan ayır.
        const split = sentence.indexOf(' ');
        const person = PERSONS.find((p) => p.pronoun === sentence.slice(0, split));
        const entry = getConjugation(q.word.id);
        expect(person && entry).toBeTruthy();
        if (!person || !entry) continue;
        const isTrue = entry.forms[person.person] === sentence.slice(split + 1);
        expect(q.correctAnswer).toBe(isTrue ? tr.exercise.trueLabel : tr.exercise.falseLabel);
      }
    }
  });

  it('ders akışının mini quizi tek tipten oluşmaz', () => {
    const lesson = UNITS.flatMap((unit) => unit.lessons).find((item) => item.wordIds.length >= 7);
    expect(lesson).toBeTruthy();
    const words = INITIAL_VOCABULARY.filter((w) => lesson?.wordIds.includes(w.id));
    const quizTypes = new Set(
      generateLessonFlow(words, { language: 'tr' })
        .filter((g) => g.stage === 'quiz' && g.type !== 'word_match')
        .map((g) => g.type),
    );
    expect(quizTypes).toEqual(new Set(['multiple_choice', 'translate_choice', 'true_false']));
  });
});

describe('generatePresentQuiz', () => {
  const total = PRESENT_QUIZ_MIX.choice + PRESENT_QUIZ_MIX.trueFalse + PRESENT_QUIZ_MIX.typing;

  it('12 farklı fiil, karışım ve yazma soruları sonda', () => {
    for (let run = 0; run < 200; run++) {
      const questions = generatePresentQuiz({ language: 'tr' }).map((group) => group.questions[0]);
      expect(questions).toHaveLength(total);
      expect(new Set(questions.map((q) => q.word.id)).size).toBe(total);
      expect(questions.every((q) => getConjugation(q.word.id) !== undefined)).toBe(true);
      const types = questions.map((q) => q.type);
      expect(types.filter((type) => type === 'conjugation_typing')).toHaveLength(PRESENT_QUIZ_MIX.typing);
      expect(types.filter((type) => type === 'true_false')).toHaveLength(PRESENT_QUIZ_MIX.trueFalse);
      expect(types.filter((type) => type === 'conjugation')).toHaveLength(PRESENT_QUIZ_MIX.choice);
      expect(types.slice(-PRESENT_QUIZ_MIX.typing).every((type) => type === 'conjugation_typing')).toBe(true);
      const irregular = questions.filter((q) => getConjugation(q.word.id)?.regularity !== 'regular');
      expect(irregular.length).toBeGreaterThanOrEqual(PRESENT_QUIZ_MIN_IRREGULAR);
    }
  });

  it('yazma sorusunda gösterilen zamir doğru cevabın kişisiyle eşleşir', () => {
    for (let run = 0; run < 200; run++) {
      for (const q of generatePresentQuiz({ language: 'tr' }).map((group) => group.questions[0])) {
        if (q.type !== 'conjugation_typing') continue;
        const pronoun = (q.contextSentence ?? '').replace(' ___', '');
        const person = PERSONS.find((p) => p.pronoun === pronoun);
        expect(person).toBeDefined();
        expect(getConjugation(q.word.id)?.forms[person!.person]).toBe(q.correctAnswer);
        expect(outcomeFromAnswer(q, q.correctAnswer)).toBe('correct');
      }
    }
  });

  it('buildQuizOptions prezent bayrağını iletir', () => {
    const verbs = INITIAL_VOCABULARY.filter((word) => word.category === 'verbs');
    const options = buildQuizOptions(verbs, 'latin', { language: 'tr', presentQuiz: true });
    expect(generateQuizGroups(verbs, options).every((group) => group.questions[0].type !== 'multiple_choice')).toBe(true);
  });
});

describe('8-10. ünite kelimeleri', () => {
  it('prezent quizi 40 fiilin hepsini kapsar', () => {
    const asked = new Set<string>();
    // Kapsama rastgele (kupon toplama): 458 fiilde hepsini görmek ~210-290 quiz sürüyor, kuyruk
    // sabit 500'ü ara sıra aşıyordu (7 Aralık, yerelde 1 kırılma). Hepsi görülene kadar üretilir;
    // 20000 quizde birinin görülmemesi pratikte imkânsız, fiil hiç sorulamıyorsa test yine kırılır.
    const missing = () => CONJUGATIONS.some((entry) => !asked.has(entry.wordId));
    for (let run = 0; run < 20000 && missing(); run++) {
      generatePresentQuiz({ language: 'tr' }).forEach((group) => asked.add(group.questions[0].word.id));
    }
    expect(CONJUGATIONS.every((entry) => asked.has(entry.wordId))).toBe(true);
  });

  it('akuzatif sorusu isme uygun fiille kurulur', () => {
    const verbsOf = (category: string, keep: (word: (typeof INITIAL_VOCABULARY)[number]) => boolean = () => true) => {
      const words = INITIAL_VOCABULARY.filter((word) => word.category === category && keep(word));
      const verbs = new Set<string>();
      for (const q of collectQuestions(words, buildQuizOptions(words, 'latin', { language: 'tr' }), 150)) {
        if (q.type === 'accusative') verbs.add(q.contextSentence ?? '');
      }
      return [...verbs];
    };
    // Kişiye "kupujem", yere "imam / kupujem" denmez; yer kalıpları yön ya da arama.
    const buys = (sentences: string[]) => sentences.some((sentence) => /\bkupuje(m|mo)?\b/i.test(sentence));
    expect(buys(verbsOf('family'))).toBe(false);
    expect(buys(verbsOf('jobs', (word) => word.tags.includes('person')))).toBe(false);
    expect(buys(verbsOf('produce'))).toBe(true);
    expect(buys(verbsOf('body', (word) => word.tags.includes('clothes')))).toBe(true);
    for (const sentence of [...verbsOf('places'), ...verbsOf('jobs', (word) => word.tags.includes('place'))]) {
      expect([sentence, /^(Tražim ___\.|(.* )?(idem|idemo|ide|idu|žurim|dolazim|vodim brata) (u|na) ___\.)$/i.test(sentence)]).toEqual([sentence, true]);
    }
  });

  it('vücut bölümü ve takvim ismine akuzatif sorulmaz', () => {
    const words = INITIAL_VOCABULARY.filter(
      (word) => word.category === 'calendar' || (word.category === 'body' && !word.tags.includes('clothes')),
    );
    const questions = collectQuestions(words, buildQuizOptions(words, 'latin', { language: 'tr' }), 100);
    expect(questions.some((q) => q.type === 'accusative')).toBe(false);
    expect(questions.some((q) => q.type === 'gender')).toBe(true);
  });

  it('8-11. ünite ders akışında dilbilgisi aşaması var', () => {
    for (const lessonId of ['u8_l1', 'u8_l5', 'u10_l1', 'u10_l3', 'u11_l1', 'u11_l6', 'u11_l7']) {
      const lesson = UNITS.flatMap((unit) => unit.lessons).find((item) => item.id === lessonId)!;
      const words = INITIAL_VOCABULARY.filter((word) => lesson.wordIds.includes(word.id));
      const stages = generateLessonFlow(words, { language: 'tr' }).filter((group) => group.stage === 'grammar');
      expect([lessonId, stages.length > 0]).toEqual([lessonId, true]);
    }
  });
});

describe('yazılışı aynı kelimeler (Sto, Nedelja)', () => {
  it('aynı şık iki kez görünmez', () => {
    const twins = INITIAL_VOCABULARY.filter((word) => word.serbian === 'Sto' || word.serbian === 'Nedelja');
    expect(twins).toHaveLength(4);
    const others = INITIAL_VOCABULARY.filter((word) => word.category === 'greetings').slice(0, 4);
    const words = [...twins, ...others];
    const questions = collectQuestions(words, buildQuizOptions(words, 'latin', { language: 'tr' }), 300);
    const broken = questions.filter((q) => !FREE_OR_TILE.has(q.type) && new Set(q.options).size !== q.options.length);
    expect(broken.map((q) => `${q.type}:${q.word.serbian}:${q.options.join('|')}`)).toEqual([]);
  });
});

describe('eşleştirme bloğunda aynı anlam', () => {
  it('aynı anlamlı kelimeler aynı bloğa düşmez (Sto / Lice: Yüz)', () => {
    const sto = INITIAL_VOCABULARY.find((w) => w.serbian === 'Sto' && w.turkish === 'Yüz')!;
    const lice = INITIAL_VOCABULARY.find((w) => w.serbian === 'Lice')!;
    const others = INITIAL_VOCABULARY.filter((w) => w.category === 'food').slice(0, 4);
    const ordered = orderForWordMatch([sto, lice, ...others], 'tr');
    const block = ordered.slice(0, 4);
    expect(new Set(block.map((w) => w.turkish)).size).toBe(4);
    expect(ordered).toHaveLength(6);
    expect(ordered).toContain(lice);
  });

  it('karışık quizlerde eşleştirme şıkları hiç tekrar etmez', () => {
    for (let run = 0; run < 300; run++) {
      const match = generateQuizGroups(INITIAL_VOCABULARY, { language: 'tr' }).find((g) => g.type === 'word_match');
      if (!match) continue;
      const options = match.questions[0].options;
      expect(new Set(options).size).toBe(options.length);
    }
  });
});
