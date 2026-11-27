import { generateTopicExam } from '@services/topicExamService';
import { pronounTypeable } from '@services/quizService';
import { topicExamLength } from '@utils/topicExam';
import type { QuizQuestion } from '@/types/quiz';

/**
 * Zamir ve sayı konu sınavları (Ö5). Doğruluk tabloları Sırpça bilgisinden elle
 * yazıldı; pronounData / numbers kuralından türetilmedi.
 */

// Kalıp → zamir → boşluğa gelen biçim (ekavski, standart Latin).
const SHORT_ACC: Record<string, string> = { ja: 'me', ti: 'te', on: 'ga', ona: 'je', mi: 'nas', vi: 'vas', oni: 'ih' };
const SHORT_DAT: Record<string, string> = { ja: 'mi', ti: 'ti', on: 'mu', ona: 'joj', mi: 'nam', vi: 'vam', oni: 'im' };
const LONG_GEN: Record<string, string> = { ja: 'mene', ti: 'tebe', on: 'njega', ona: 'nje', mi: 'nas', vi: 'vas', oni: 'njih' };
const LONG_DAT: Record<string, string> = { ja: 'meni', ti: 'tebi', on: 'njemu', ona: 'njoj', mi: 'nama', vi: 'vama', oni: 'njima' };
const LONG_ACC: Record<string, string> = { ja: 'mene', ti: 'tebe', on: 'njega', ona: 'nju', mi: 'nas', vi: 'vas', oni: 'njih' };
const LONG_INS: Record<string, string> = { ja: 'mnom', ti: 'tobom', on: 'njim', ona: 'njom', mi: 'nama', vi: 'vama', oni: 'njima' };
const LONG_LOC = LONG_DAT;
const ORDER: Record<string, string> = { ja: 'mi ga', ti: 'ti ga', on: 'mu ga', ona: 'joj ga', mi: 'nam ga', vi: 'vam ga', oni: 'im ga' };

const PRONOUN_TRUTH: Record<string, Record<string, string>> = {
  'Volim ___.': SHORT_ACC,
  'Vidim ___ sutra.': SHORT_ACC,
  'Čekamo ___ ispred kuće.': SHORT_ACC,
  'Mama ___ zove.': SHORT_ACC,
  'On ___ razume.': SHORT_ACC,
  'Dajem ___ poklon.': SHORT_DAT,
  'Pomažem ___.': SHORT_DAT,
  'Baka ___ piše pismo.': SHORT_DAT,
  'Oni ___ pomažu.': SHORT_DAT,
  'Idem kod ___.': LONG_GEN,
  'Ne mogu bez ___.': LONG_GEN,
  'Idem prema ___.': LONG_DAT,
  'Mislim na ___.': LONG_ACC,
  'Ovaj poklon je za ___.': LONG_ACC,
  'Idem u bioskop sa ___.': LONG_INS,
  'Ona priča sa ___.': LONG_INS,
  'Pričamo o ___.': LONG_LOC,
  'Često mislim o ___.': LONG_LOC,
  'Poklon? Dajem ___ sutra.': ORDER,
  'Poklon? Mama ___ daje sutra.': ORDER,
  'Poklon? Kupujem ___ danas.': ORDER,
};

/** Yazdırılabilen kalıplar: edattan sonra (akuzatif dışında) ve sıra. Kısa kalıpta "Volim tebe" de doğru. */
const TYPEABLE = new Set([
  'Idem kod ___.',
  'Ne mogu bez ___.',
  'Idem prema ___.',
  'Idem u bioskop sa ___.',
  'Ona priča sa ___.',
  'Pričamo o ___.',
  'Često mislim o ___.',
  'Poklon? Dajem ___ sutra.',
  'Poklon? Mama ___ daje sutra.',
  'Poklon? Kupujem ___ danas.',
]);

/**
 * Klitik sırası için cümle kurma (sıra kalıbının üretimi): alıcı → kabul edilen tek dizilişler,
 * elle yazıldı. Fiil önde, li → datif → "ga" ikinci yerde, zarf sonda.
 */
const ORDER_SENTENCE_TRUTH: Record<string, string[]> = {
  ja: ['Daješ li mi ga'],
  ti: ['Dajem ti ga sutra'],
  on: ['Kupujem mu ga danas', 'Daješ li mu ga sutra'],
  ona: ['Dajem joj ga danas'],
  mi: ['Kupuješ li nam ga'],
  vi: ['Dajemo vam ga sutra'],
  oni: ['Kupujemo im ga danas'],
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const pronounOf = (question: QuizQuestion) => question.word.id.replace('pronoun_', '');

/** Tablodaki doğru cümleler (hata bulmada dolgu cümleleri bunlardan olmalı). */
const CORRECT_SENTENCES = new Map<string, string>();
for (const [frame, forms] of Object.entries(PRONOUN_TRUTH)) {
  for (const form of Object.values(forms)) CORRECT_SENTENCES.set(capital(frame.replace('___', form)), frame);
}

const runs = (route: 'Pronouns' | 'Numbers') =>
  [...Array.from({ length: 100 }, () => generateTopicExam(route, 'tr')), ...Array.from({ length: 100 }, () => generateTopicExam(route, 'en'))].map((groups) =>
    groups.flatMap((group) => group.questions),
  );

describe('zamir sınavı (Ö5), 200 üretim × iki dil', () => {
  const exams = runs('Pronouns');

  it('kısa sınav: 15 soru, her üretimde dolar', () => {
    expect(topicExamLength('Pronouns')).toBe(15);
    expect(exams.filter((exam) => exam.length !== 15).length).toBe(0);
  });

  it('her cevap elle yazılmış tabloya uyar', () => {
    const wrong: string[] = [];
    for (const question of exams.flat()) {
      if (question.type !== 'pronoun') continue;
      const expected = PRONOUN_TRUTH[question.contextSentence ?? '']?.[pronounOf(question)];
      if (question.correctAnswer !== expected) wrong.push(`${question.contextSentence} ${pronounOf(question)}: ${question.correctAnswer} ≠ ${expected}`);
    }
    expect(wrong).toEqual([]);
  });

  it('şıklı soruda tek doğru: şıklarda aynı hâlin başka doğru biçimi yok (kısa kalıpta uzun biçim, Volim tebe)', () => {
    const bad = exams
      .flat()
      .filter((question) => question.type === 'pronoun' && !question.typed)
      .filter((question) => {
        const id = pronounOf(question);
        const sentence = question.contextSentence ?? '';
        const emphatic = PRONOUN_TRUTH[sentence] === SHORT_ACC ? LONG_ACC[id] : PRONOUN_TRUTH[sentence] === SHORT_DAT ? LONG_DAT[id] : undefined;
        return question.options.length < 3 || new Set(question.options).size !== question.options.length || (emphatic !== undefined && emphatic !== question.correctAnswer && question.options.includes(emphatic));
      });
    expect(bad.map((question) => `${question.contextSentence} ${question.options.join('/')}`)).toEqual([]);
  });

  it('bir kalıp sınavda bir kez (hata bulmanın dolgu cümleleri dahil)', () => {
    for (const exam of exams) {
      const frames: string[] = [];
      for (const question of exam) {
        if (question.type === 'error_spot') {
          for (const option of question.options) {
            const frame = CORRECT_SENTENCES.get(option);
            if (frame) frames.push(frame);
          }
          // Hedefin kalıbı: yanlış cümle tablodaki hiçbir doğru cümle değil, kalıbı yanlış biçim dışında aynı.
          const target = Object.keys(PRONOUN_TRUTH).find((frame) => {
            const [before, after] = frame.split('___');
            return question.correctAnswer.startsWith(capital(before)) && question.correctAnswer.endsWith(after);
          });
          if (target) frames.push(target);
        } else if (question.type === 'true_false') {
          const frame = Object.keys(PRONOUN_TRUTH).find((item) => {
            const [before, after] = item.split('___');
            return (question.contextSentence ?? '').startsWith(before) && (question.contextSentence ?? '').endsWith(after);
          });
          frames.push(frame ?? `?${question.contextSentence}`);
        } else if (question.type === 'sentence_order') frames.push(`order:${question.correctAnswer}`);
        else frames.push(question.contextSentence ?? '?');
      }
      expect(frames.length - new Set(frames).size).toBe(0);
    }
  });

  it('hata bulma: yanlış cümle tabloda yok, öteki üçü tablodaki doğru cümle', () => {
    for (const question of exams.flat().filter((item) => item.type === 'error_spot')) {
      expect(CORRECT_SENTENCES.has(question.correctAnswer)).toBe(false);
      expect(question.options.filter((option) => option !== question.correctAnswer).every((option) => CORRECT_SENTENCES.has(option))).toBe(true);
    }
  });

  it('önerme: "Doğru" yalnız tablodaki cümlede', () => {
    for (const question of exams.flat().filter((item) => item.type === 'true_false')) {
      const isTrue = question.correctAnswer === question.options[0];
      expect([question.contextSentence, CORRECT_SENTENCES.has(capital(question.contextSentence ?? ''))]).toEqual([question.contextSentence, isTrue]);
    }
  });

  it('yazma yalnız tek doğru cevaplı kalıpta; sa mnom (sa mnome da doğru) yazdırılmaz', () => {
    const production = exams.flat().filter((question) => question.examSkill === 'production');
    expect(production.length).toBe(200 * 4);
    for (const question of production.filter((item) => item.type !== 'sentence_order')) {
      expect(question.typed).toBe(true);
      expect(TYPEABLE.has(question.contextSentence ?? '')).toBe(true);
      expect(question.correctAnswer).not.toBe('mnom');
    }
  });

  it('klitik sırası: her sınavın üretiminde en az bir cümle kurma, cevap elle tabloda', () => {
    for (const exam of exams) {
      const ordered = exam.filter((question) => question.type === 'sentence_order');
      expect(ordered.length).toBeGreaterThanOrEqual(1);
      expect(new Set(ordered.map((question) => question.correctAnswer)).size).toBe(ordered.length);
      for (const question of ordered) {
        expect(question.examSkill).toBe('production');
        expect(ORDER_SENTENCE_TRUTH[pronounOf(question)]).toContain(question.correctAnswer);
        // Kutucuklar cümlenin kelimeleri, fazla yok, karışık gelir.
        expect([...question.options].sort()).toEqual(question.correctAnswer.split(' ').sort());
        expect(question.options.join(' ')).not.toBe(question.correctAnswer);
        expect(question.explanation).toBeTruthy();
        expect(question.word.exampleTurkishFull).toBeTruthy();
        expect(question.word.exampleEnglishFull).toBeTruthy();
      }
    }
  });

  it('sıra kalıbı hata bulmaya girmez (üretimde cümle kurmaya ayrılır)', () => {
    const orderFrames = Object.keys(PRONOUN_TRUTH).filter((frame) => PRONOUN_TRUTH[frame] === ORDER);
    for (const question of exams.flat().filter((item) => item.type === 'error_spot')) {
      for (const option of question.options) expect(orderFrames.some((frame) => option.startsWith(frame.split('___')[0]))).toBe(false);
    }
  });

  it('pronounTypeable: elle tablo', () => {
    const q = (sentence: string, id: string) => ({ contextSentence: sentence, word: { id: `pronoun_${id}` } }) as QuizQuestion;
    expect(pronounTypeable(q('Volim ___.', 'ti'))).toBe(false);
    expect(pronounTypeable(q('Dajem ___ poklon.', 'on'))).toBe(false);
    expect(pronounTypeable(q('Mislim na ___.', 'ona'))).toBe(false);
    expect(pronounTypeable(q('Ovaj poklon je za ___.', 'ja'))).toBe(false);
    expect(pronounTypeable(q('Ona priča sa ___.', 'ja'))).toBe(false);
    expect(pronounTypeable(q('Ona priča sa ___.', 'on'))).toBe(true);
    expect(pronounTypeable(q('Idem kod ___.', 'ona'))).toBe(true);
    expect(pronounTypeable(q('Pričamo o ___.', 'vi'))).toBe(true);
    expect(pronounTypeable(q('Poklon? Dajem ___ sutra.', 'ti'))).toBe(true);
  });

  it('zamirler dağılır: her sınavda en az 5 farklı zamir; kısa, uzun ve sıra kalıbı birlikte', () => {
    for (const exam of exams) {
      const asked = exam.filter((question) => question.type === 'pronoun' || question.type === 'sentence_order');
      expect(new Set(asked.map(pronounOf)).size).toBeGreaterThanOrEqual(5);
    }
    const kinds = (exam: QuizQuestion[]) =>
      new Set(exam.filter((question) => question.type === 'pronoun' || question.type === 'sentence_order').map((question) => {
        if (question.type === 'sentence_order') return 'order';
        const forms = PRONOUN_TRUTH[question.contextSentence ?? ''];
        return forms === ORDER ? 'order' : forms === SHORT_ACC || forms === SHORT_DAT ? 'short' : 'long';
      }));
    expect(exams.filter((exam) => kinds(exam).size === 3).length / exams.length).toBeGreaterThan(0.8);
  });
});

// Sayı + isim: n → biçim (yalın / tekil genitif / çoğul genitif), elle yazılmış; düzensizler dahil.
const COUNT_TRUTH: Record<string, [string, string, string]> = {
  objects_006: ['sto', 'stola', 'stolova'],
  numbers_015: ['sat', 'sata', 'sati'],
  numbers_017: ['dan', 'dana', 'dana'],
  numbers_019: ['mesec', 'meseca', 'meseci'],
  animals_001: ['pas', 'psa', 'pasa'],
  family_005: ['brat', 'brata', 'braće'],
  family_008: ['ćerka', 'ćerke', 'ćerki'],
  objects_016: ['sveska', 'sveske', 'svezaka'],
  objects_012: ['torba', 'torbe', 'torbi'],
  shopping_014: ['evro', 'evra', 'evra'],
  shopping_013: ['dinar', 'dinara', 'dinara'],
  food_003: ['kafa', 'kafe', 'kafa'],
  kitchen_043: ['pivo', 'piva', 'piva'],
};

/** Hangi sayı hangi biçimi ister: son iki basamak 11-14 → çoğul genitif; son basamak 1 → yalın; 2-4 → tekil genitif. */
function expectedSlot(n: number): 0 | 1 | 2 {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return 2;
  if (n % 10 === 1) return 0;
  if (n % 10 >= 2 && n % 10 <= 4) return 1;
  return 2;
}

const NUMBER_WORDS: Record<string, number> = {
  jedan: 1, jedna: 1, jedno: 1, dva: 2, dve: 2, tri: 3, četiri: 4, pet: 5, šest: 6, sedam: 7, osam: 8, devet: 9, deset: 10,
  jedanaest: 11, dvanaest: 12, trinaest: 13, četrnaest: 14, petnaest: 15, dvadeset: 20, trideset: 30, pedeset: 50,
  šezdeset: 60, osamdeset: 80, devedeset: 90, sto: 100,
};

/** "Kupujem dvadeset dve ___." → 22 (cümleden, kuraldan bağımsız okunur). */
function numberIn(sentence: string): number | null {
  const words = sentence.toLowerCase().replace(/[.,]/g, '').split(' ');
  let total = 0;
  let found = false;
  for (const word of words) {
    if (word === 'sto' && found) continue;
    if (NUMBER_WORDS[word] !== undefined && !(word === 'sto' && !sentence.includes('košta'))) {
      total += NUMBER_WORDS[word];
      found = true;
    }
  }
  return found ? total : null;
}

describe('sayı sınavı (Ö5), 200 üretim × iki dil', () => {
  const exams = runs('Numbers');

  it('20 soru, her üretimde dolar', () => {
    expect(topicExamLength('Numbers')).toBe(20);
    expect(exams.filter((exam) => exam.length !== 20).length).toBe(0);
  });

  it('tablodaki isimlerde cevap elle yazılmış biçim', () => {
    let checked = 0;
    const wrong: string[] = [];
    for (const question of exams.flat()) {
      if (question.type !== 'count') continue;
      const forms = COUNT_TRUTH[question.word.id];
      const n = numberIn(question.contextSentence ?? '');
      if (!forms || n === null) continue;
      checked += 1;
      const expected = forms[expectedSlot(n)];
      if (question.correctAnswer !== expected) wrong.push(`${question.contextSentence}: ${question.correctAnswer} ≠ ${expected}`);
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  });

  it('her sınavda fiyat (košta) ve 11-14 tuzağı var', () => {
    // \\b Latin dışı harfte (č) çalışmaz: boşlukla sınırlanır.
    const teen = /(^|\s)(jedanaest|dvanaest|trinaest|četrnaest)\s/i;
    for (const exam of exams) {
      const text = exam.flatMap((question) => [question.contextSentence ?? '', ...(question.type === 'error_spot' ? question.options : [])]).join(' | ');
      expect(text).toMatch(/košta/);
      expect(text).toMatch(teen);
    }
  });

  it('biçimler karışık: her sınavda üç biçim de cevap olarak geçer (1, 2-4, 5+)', () => {
    for (const exam of exams) {
      const slots = new Set<number>();
      for (const question of exam) {
        if (question.type !== 'count') continue;
        const n = numberIn(question.contextSentence ?? '');
        if (n !== null) slots.add(expectedSlot(n));
      }
      expect([...slots].sort()).toEqual([0, 1, 2]);
    }
  });

  it('bir isim sınavda bir kez', () => {
    for (const exam of exams) {
      const ids = exam.map((question) => question.word.id);
      expect(ids.length - new Set(ids).size).toBe(0);
    }
  });
});
