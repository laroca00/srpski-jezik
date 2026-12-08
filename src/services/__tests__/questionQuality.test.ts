import {
  buildQuizOptions,
  generateDialogueQuiz,
  generateGrammarQuiz,
  generateLessonFlow,
  generateListeningStoryQuiz,
  generatePresentQuiz,
  generateQuizGroups,
  generateStoryQuiz,
} from '@services/quizService';
import { generateExam } from '@services/examService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { DIALOGUES } from '@data/dialogueData';
import { STORIES } from '@data/storyData';
import {
  ADJECTIVE_IDS,
  GENERIC_THING_ADJECTIVES,
  adjectiveKind,
  adjectiveNounIds,
} from '@data/adjectiveData';
import { getNounGender, isPluralNoun } from '@data/nounData';
import { drawSoundRounds } from '@utils/soundPairs';
import { meaningOf } from '@utils/localize';
import { getMessages } from '@/i18n';
import type { QuizQuestion } from '@/types/quiz';
import type { GrammarRoute } from '@/types/lesson';
import type { AppLanguage } from '@/types/profile';

/**
 * Soru kalitesi denetimi (26 Kasım, backlog Ö0). Bütün soru üreticilerinden tohumlu
 * örnekler üretilir ve sahibin kalite ilkeleri sınanır: boş / tekrarlanan şık yok,
 * doğru cevap şıklarda tam bir kez, aynı anlamlı iki şık yok, dilbilgisi sorusunda
 * "neden" açıklaması var, boşluklu cümlede tam bir ___, arayüz dilinin karşısındaki
 * dilden metin sızmıyor. Ayrıntı: learning.md, "Soru kalitesi".
 */

const ROUTES: GrammarRoute[] = [
  'Alphabet', 'Conjugation', 'Gender', 'PastTense', 'Accusative', 'Adjective', 'Locative', 'Genitive', 'Instrumental',
  'Dative', 'Vocative', 'Future', 'Pronouns', 'Numbers', 'Negation', 'Plural', 'PluralCases', 'AdjectivePlural', 'CaseAgreement', 'Comparison',
];

const SAMPLES = 200;

/** Şıkları serbest metin ya da kutucuk olan tipler: şık kuralları onlara uymaz. */
const FREE_OR_TILE = new Set([
  'typing', 'dictation', 'speak', 'sentence_order', 'translate_bank', 'reverse_bank', 'listen_order', 'word_match', 'conjugation_typing',
]);

/** Kural öğreten tipler: yanlış cevapta "neden" açıklaması olmadan soru üretilmez (ilke 1). */
const NEEDS_EXPLANATION = new Set([
  'conjugation', 'conjugation_typing', 'past_tense', 'gender', 'adjective', 'accusative', 'locative', 'genitive', 'instrumental',
  'dative', 'vocative', 'future', 'pronoun', 'count', 'negation', 'plural', 'comparison', 'letter_to_latin', 'letter_to_cyrillic',
  'reading_comprehension', 'listening_comprehension',
]);

/** Boşluklu cümle zorunlu olan tipler. */
const NEEDS_BLANK = new Set([
  'conjugation', 'conjugation_typing', 'past_tense', 'adjective', 'accusative', 'locative', 'genitive', 'instrumental', 'dative',
  'vocative', 'pronoun', 'count', 'plural', 'comparison', 'fill_blank',
]);

/** Şıkları Sırpça kelime olan tipler: iki şık aynı anlama gelmemeli. */
const SERBIAN_WORD_OPTIONS = new Set(['translate_choice', 'script_match', 'fill_blank']);

/** Türkçeye özgü harfler (Sırpçada yok; ş/ç Sırpçanın š/č'si değil). */
const TURKISH_ONLY = /[ğıİöüşçĞÖÜŞÇ]/;
/** Türkçe metinde görünmemesi gereken sık İngilizce sözcükler. */
const ENGLISH_WORDS = /\b(the|with|means|noun|verb|after|plural|correct|ending)\b/i;

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seeded<T>(seed: number, run: () => T): T {
  const spy = jest.spyOn(Math, 'random').mockImplementation(mulberry32(seed));
  try {
    return run();
  } finally {
    spy.mockRestore();
  }
}

interface Sample {
  source: string;
  language: AppLanguage;
  question: QuizQuestion;
}

function unitWords(index: number) {
  const unit = UNITS[index % UNITS.length];
  const ids = new Set(unit.lessons.filter((lesson) => lesson.kind === 'review').flatMap((lesson) => lesson.wordIds));
  return { unit, words: INITIAL_VOCABULARY.filter((word) => ids.has(word.id)) };
}

function collect(): Sample[] {
  const samples: Sample[] = [];
  const push = (source: string, language: AppLanguage, groups: { questions: QuizQuestion[] }[]) => {
    for (const group of groups) for (const question of group.questions) samples.push({ source, language, question });
  };
  for (const language of ['tr', 'en'] as const) {
    for (let i = 0; i < SAMPLES; i++) {
      const seed = i * 7919 + (language === 'en' ? 1 : 0);
      seeded(seed, () => {
        for (const route of ROUTES) push(`grammar:${route}`, language, generateGrammarQuiz(route, { language }));
        const { unit, words } = unitWords(i);
        if (words.length >= 4) {
          const level = (i % 5) + 1;
          push(`mixed:${unit.id}`, language, generateQuizGroups(words, buildQuizOptions(words, 'both', { language, level })));
          const lesson = words.slice(0, 6);
          push(
            `lesson:${unit.id}`,
            language,
            generateLessonFlow(lesson, { ...buildQuizOptions(lesson, 'latin', { language, lessonFlow: true }), distractorPool: INITIAL_VOCABULARY }),
          );
        }
        if (i < 50) {
          push('exam', language, generateExam(language, true));
          push('present', language, generatePresentQuiz({ language }));
        }
        if (i < 5) {
          for (const dialogue of DIALOGUES) push(`dialogue:${dialogue.id}`, language, generateDialogueQuiz(dialogue, { language }));
          for (const story of STORIES) {
            push(`story:${story.id}`, language, generateStoryQuiz(story, { language }));
            push(`listening:${story.id}`, language, generateListeningStoryQuiz(story, { language }));
          }
        }
      });
    }
  }
  return samples;
}

const SAMPLES_ALL = collect();
const describeSample = ({ source, question }: Sample) => `${source} ${question.type} ${question.word.id}`;

describe('soru kalitesi denetimi', () => {
  it('denetim gerçekten her üreticiyi ve her konuyu kapsar', () => {
    const sources = new Set(SAMPLES_ALL.map((sample) => sample.source.split(':')[0]));
    expect([...sources].sort()).toEqual(['dialogue', 'exam', 'grammar', 'lesson', 'listening', 'mixed', 'present', 'story']);
    const routes = new Set(SAMPLES_ALL.filter((s) => s.source.startsWith('grammar:')).map((s) => s.source));
    expect(routes.size).toBe(ROUTES.length);
  });

  it('şıklı soruda boş şık yok, şık tekrarı yok, en az iki şık var', () => {
    const broken = SAMPLES_ALL.filter(({ question }) => !FREE_OR_TILE.has(question.type) && !question.typed)
      .filter(({ question }) =>
        question.options.length < 2 ||
        question.options.some((option) => option.trim() === '') ||
        new Set(question.options).size !== question.options.length,
      )
      .map(describeSample);
    expect(broken).toEqual([]);
  });

  it('doğru cevap şıklarda tam bir kez geçer', () => {
    const broken = SAMPLES_ALL.filter(({ question }) => !FREE_OR_TILE.has(question.type) && !question.typed)
      .filter(({ question }) => question.options.filter((option) => option === question.correctAnswer).length !== 1)
      .map(describeSample);
    expect(broken).toEqual([]);
  });

  it('Sırpça kelime şıklarında iki şık aynı anlama gelmez', () => {
    const broken: string[] = [];
    for (const sample of SAMPLES_ALL) {
      const { question, language } = sample;
      if (!SERBIAN_WORD_OPTIONS.has(question.type)) continue;
      const answerMeaning = meaningOf(question.word, language);
      for (const option of question.options) {
        if (option === question.correctAnswer) continue;
        const sameMeaning = INITIAL_VOCABULARY.some((word) => word.serbian === option && meaningOf(word, language) === answerMeaning);
        if (sameMeaning) broken.push(`${describeSample(sample)} ${option}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('eşanlamlı çiftlerle dolu havuzda bile aynı anlam iki şıkta görünmez', () => {
    // Elle: aynı karşılığı paylaşan çiftler (Skup/Skupo, Jeftin/Jeftino, Muž/Suprug, Zato što/Jer, Kapa/Šešir, Sto/Lice "yüz").
    const ids = ['descriptions_028', 'shopping_005', 'descriptions_027', 'shopping_006', 'family_009', 'life_036', 'basics_014', 'connectors_022', 'body_016', 'clothing_025', 'numbers_013', 'wellbeing_022'];
    const pool = INITIAL_VOCABULARY.filter((word) => ids.includes(word.id));
    expect(pool).toHaveLength(ids.length);
    const broken: string[] = [];
    for (const language of ['tr', 'en'] as const) {
      for (let i = 0; i < SAMPLES; i++) {
        const groups = seeded(i, () => generateQuizGroups(pool, buildQuizOptions(pool, 'both', { language, level: (i % 5) + 1 })));
        for (const question of groups.flatMap((group) => group.questions)) {
          if (FREE_OR_TILE.has(question.type)) continue;
          const answerMeaning = meaningOf(question.word, language);
          const meanings = question.options.map((option) => {
            const word = pool.find((item) => item.serbian === option);
            return word ? meaningOf(word, language) : option;
          });
          if (meanings.filter((meaning) => meaning === answerMeaning).length > 1) broken.push(`${language} ${question.type} ${question.word.serbian}: ${question.options.join(' | ')}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('kural öğreten her soruda açıklama var', () => {
    const broken = SAMPLES_ALL.filter(({ question }) => NEEDS_EXPLANATION.has(question.type) && !question.explanation?.trim()).map(describeSample);
    expect(broken).toEqual([]);
  });

  it('yanlış önermeli Doğru/Yanlış sorusu doğrusunu söyler', () => {
    const broken = SAMPLES_ALL.filter(({ question, language }) => question.type === 'true_false' && question.correctAnswer === getMessages(language).exercise.falseLabel)
      .filter(({ question }) => !question.explanation?.trim())
      .map(describeSample);
    expect(broken).toEqual([]);
  });

  it('boşluklu cümlede tam bir ___ var', () => {
    const broken = SAMPLES_ALL.filter(({ question }) => {
      const sentence = question.contextSentence ?? '';
      const blanks = sentence.split('___').length - 1;
      return NEEDS_BLANK.has(question.type) ? blanks !== 1 : blanks > 1;
    }).map((sample) => `${describeSample(sample)} ${sample.question.contextSentence}`);
    expect(broken).toEqual([]);
  });

  it('İngilizce arayüzde Türkçe metin, Türkçe arayüzde İngilizce açıklama yok', () => {
    const broken: string[] = [];
    for (const sample of SAMPLES_ALL) {
      const { question, language } = sample;
      if (language === 'en') {
        const texts = [question.explanation, question.tip, question.claim, ...(FREE_OR_TILE.has(question.type) ? [] : question.options)];
        for (const text of texts) if (text && TURKISH_ONLY.test(text)) broken.push(`${describeSample(sample)} :: ${text}`);
      } else {
        for (const text of [question.explanation, question.tip]) if (text && ENGLISH_WORDS.test(text)) broken.push(`${describeSample(sample)} :: ${text}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('"Č mi, Ć mi?" turlarında cevap iki şıktan biri ve şıklar farklı', () => {
    for (let i = 0; i < SAMPLES; i++) {
      for (const round of drawSoundRounds(INITIAL_VOCABULARY, mulberry32(i))) {
        expect(round.options).toContain(round.answer);
        expect(new Set(round.options).size).toBe(round.options.length);
        expect(round.masked.split('_').length - 1).toBeGreaterThan(0);
      }
    }
  });
});

describe('sıfat + isim eşleşmesi (anlamlı öbek)', () => {
  const thingAdjectives = ADJECTIVE_IDS.filter((id) => adjectiveKind(id) === 'thing');
  const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

  /** Malzeme sıfatları: eril isimle doğal biçim belirli -i (drveni sto), sorunun beklediği yalın biçim değil. */
  const MATERIAL = ['descriptions_008', 'descriptions_009', 'descriptions_029', 'descriptions_030'];

  it('her "thing" sıfatı ya genel listede ya da elle seçilmiş isimleri var', () => {
    const missing = thingAdjectives.filter((id) => !GENERIC_THING_ADJECTIVES.includes(id) && !adjectiveNounIds(id));
    expect(missing).toEqual([]);
    for (const id of GENERIC_THING_ADJECTIVES) expect(adjectiveKind(id)).toBe('thing');
  });

  it('elle seçilmiş her isim tekil, tek kelimelik ve cinsiyeti bilinen bir isim', () => {
    const broken: string[] = [];
    for (const id of ADJECTIVE_IDS) {
      for (const nounId of adjectiveNounIds(id) ?? []) {
        const noun = byId.get(nounId);
        if (!noun || noun.serbian.includes(' ') || isPluralNoun(nounId) || !getNounGender(nounId, noun.serbian, noun.category)) {
          broken.push(`${id} → ${nounId}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('malzeme sıfatları yalnızca dişil isimlerle', () => {
    for (const id of MATERIAL) {
      const nouns = adjectiveNounIds(id) ?? [];
      expect(nouns.length).toBeGreaterThan(0);
      for (const nounId of nouns) {
        const noun = byId.get(nounId)!;
        expect(getNounGender(nounId, noun.serbian, noun.category)?.gender).toBe('f');
      }
    }
  });

  it('sıfat sorusu yalnızca izin listesindeki isimle kurulur ("hitna olovka" çıkmaz)', () => {
    const broken: string[] = [];
    for (const { question } of SAMPLES_ALL) {
      // Yalnızca tekil uyum sorusu ("___ jakna"); çoğul sıfat soruları elle yazılmış cümlelerden gelir.
      if (question.type !== 'adjective' || !/^___ \S+$/.test(question.contextSentence ?? '')) continue;
      const allowed = adjectiveNounIds(question.word.id);
      if (!allowed) continue;
      const nounText = question.contextSentence?.replace('___ ', '');
      const ok = allowed.some((nounId) => byId.get(nounId)?.serbian.toLowerCase() === nounText);
      if (!ok) broken.push(`${question.word.serbian} + ${nounText}`);
    }
    expect(broken).toEqual([]);
    // Elle bilinen saçma öbekler hiç üretilmez.
    const phrases = new Set(
      SAMPLES_ALL.filter(({ question }) => question.type === 'adjective').map(({ question }) => question.contextSentence?.replace('___', question.correctAnswer)),
    );
    for (const nonsense of ['hitna olovka', 'važeći ormar', 'oštar grad', 'lična stolica', 'drven sto', 'vunen džemper']) {
      expect(phrases.has(nonsense)).toBe(false);
    }
  });
});

describe('kişi sıfatı + isim eşleşmesi', () => {
  const personAdjectives = ADJECTIVE_IDS.filter((id) => adjectiveKind(id) === 'person');
  const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
  const serbianOf = (id: string) => byId.get(id)!.serbian;

  it('her kişi sıfatının elle seçilmiş isimleri var; boş olmayan listede eril ve dişil isim', () => {
    expect(personAdjectives.filter((id) => adjectiveNounIds(id) === undefined)).toEqual([]);
    const oneGender: string[] = [];
    for (const id of personAdjectives) {
      const nouns = adjectiveNounIds(id) ?? [];
      if (nouns.length === 0) continue;
      const genders = new Set(nouns.map((nounId) => getNounGender(nounId, serbianOf(nounId), byId.get(nounId)!.category)?.gender));
      if (!genders.has('m') || !genders.has('f')) oneGender.push(serbianOf(id));
    }
    expect(oneGender).toEqual([]);
  });

  // Elle yazıldı: tümleçsiz tuhaf (zavisan od…) ya da bebeğe/yaşlıya uymayan öbekler.
  const NONSENSE: [string, string][] = [
    ['Zavisan', 'Brat'],
    ['Siguran', 'Otac'],
    ['Spreman', 'Sestra'],
    ['Velikodušan', 'Beba'],
    ['Pametan', 'Beba'],
    ['Lenj', 'Beba'],
    ['Mlad', 'Baka'],
    ['Zaposlen', 'Beba'],
    ['Stručan', 'Brat'],
    ['Odrastao', 'Beba'],
  ];
  it.each(NONSENSE)('%s + %s eşleşmez', (adjective, noun) => {
    const adjectiveId = INITIAL_VOCABULARY.find((word) => word.serbian === adjective)!.id;
    const nounId = INITIAL_VOCABULARY.find((word) => word.serbian === noun)!.id;
    expect(adjectiveNounIds(adjectiveId) ?? []).not.toContain(nounId);
  });

  it('doğal öbekler listede (gladna beba, tvrdoglavo dete, stručna konobarica, srećna porodica)', () => {
    const allowed = (adjective: string, noun: string) =>
      (adjectiveNounIds(INITIAL_VOCABULARY.find((word) => word.serbian === adjective)!.id) ?? []).includes(
        INITIAL_VOCABULARY.find((word) => word.serbian === noun)!.id,
      );
    expect(allowed('Gladan', 'Beba')).toBe(true);
    expect(allowed('Tvrdoglav', 'Dete')).toBe(true);
    expect(allowed('Stručan', 'Konobarica')).toBe(true);
    expect(allowed('Profesionalan', 'Kuvar')).toBe(true);
    expect(allowed('Srećan', 'Porodica')).toBe(true);
  });
});

describe('çekim ve geçmiş zaman açıklamaları', () => {
  const tr = getMessages('tr');
  const en = getMessages('en');

  it('düzenli fiilde sınıfın ekleri, düzensizde not, açıklamada doğru biçim', () => {
    const conjugation = SAMPLES_ALL.filter(({ question }) => question.type === 'conjugation' || question.type === 'conjugation_typing');
    expect(conjugation.length).toBeGreaterThan(100);
    for (const { question } of conjugation) {
      expect(question.explanation).toContain(question.correctAnswer);
    }
    // Elle: imati düzenli a-fiili (oni imaju), ići düzensiz (notu "id-").
    const imati = conjugation.find(({ question, language }) => question.word.id === 'verbs_002' && language === 'tr');
    expect(imati?.question.explanation).toContain('-ju');
    const ici = conjugation.find(({ question, language }) => question.word.id === 'verbs_003' && language === 'en');
    expect(ici?.question.explanation).toContain('id-');
    expect(tr.grammar.conjugation.regular('Imati', 'a', 'ju', 'vi imate')).toContain('vi imate');
    expect(en.grammar.conjugation.regular('Imati', 'a', 'ju', 'vi imate')).toContain('vi imate');
  });

  it('geçmiş zaman açıklaması özneyi, cinsi ve tam biçimi söyler', () => {
    const past = SAMPLES_ALL.filter(({ question }) => question.type === 'past_tense');
    expect(past.length).toBeGreaterThan(100);
    for (const { question, language } of past) {
      const t = getMessages(language);
      expect(question.explanation).toContain(`${question.contextSentence?.replace('___', question.correctAnswer)}`);
      const subject = question.contextSentence!.split(' ')[0];
      const plural = question.contextSentence!.includes(' su ');
      // Elle: on → eril, ona je → dişil tekil, ono → nötr; oni → eril çoğul, one → dişil çoğul, ona su → nötr çoğul.
      const expected = plural
        ? { oni: t.grammar.pastTense.label.mPl, one: t.grammar.pastTense.label.fPl, ona: t.grammar.pastTense.label.nPl }[subject]
        : { on: t.grammar.pastTense.label.m, ona: t.grammar.pastTense.label.f, ono: t.grammar.pastTense.label.n }[subject];
      expect(question.explanation).toContain(expected);
    }
  });
});
