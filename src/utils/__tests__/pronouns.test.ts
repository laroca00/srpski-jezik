import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  LONG_EXAMPLES,
  LONG_FRAMES,
  MI_EXAMPLES,
  ORDER_FRAMES,
  ORDER_SENTENCES,
  PRONOUNS,
  SHORT_EXAMPLES,
  SHORT_FRAMES,
  type PronounCase,
  type PronounId,
} from '@data/pronounData';
import {
  fillPronounTemplate,
  giveItCluster,
  giveItDistractors,
  joinClitics,
  explainOrderSentence,
  orderSentence,
  pronounAsWord,
  pronounDistractors,
  pronounForm,
  type Clitic,
} from '@utils/pronouns';
import {
  PRONOUN_QUIZ_MIX,
  buildPronounOrderQuestion,
  buildPronounQuestion,
  generateGrammarQuiz,
  outcomeFromAnswer,
} from '@services/quizService';
import { getMessages } from '@/i18n';

/**
 * Bağımsız doğruluk tablosu: dil bilgisinden yazıldı, `pronounData`'dan
 * kopyalanmadı. Sütunlar: genitiv uzun/kısa | datif uzun/kısa | akuzatif
 * uzun/kısa | instrumental | lokativ. Kısa biçimi olmayan hâlde "-".
 */
const TRUTH = `
ja    mene me   | meni mi   | mene me   | mnom   | meni
ti    tebe te   | tebi ti   | tebe te   | tobom  | tebi
on    njega ga  | njemu mu  | njega ga  | njim   | njemu
ona   nje je    | njoj joj  | nju je    | njom   | njoj
ono   njega ga  | njemu mu  | njega ga  | njim   | njemu
mi    nas nas   | nama nam  | nas nas   | nama   | nama
vi    vas vas   | vama vam  | vas vas   | vama   | vama
oni   njih ih   | njima im  | njih ih   | njima  | njima
one   njih ih   | njima im  | njih ih   | njima  | njima
sebe  sebe se   | sebi si   | sebe se   | sobom  | sebi
`;

interface TruthRow {
  id: PronounId;
  forms: Record<PronounCase, { long: string; short: string }>;
}

function parseTruth(): TruthRow[] {
  return TRUTH.trim()
    .split('\n')
    .map((line) => {
      const [head, dat, acc, ins, loc] = line.split('|').map((cell) => cell.trim().split(/\s+/));
      const [id, genLong, genShort] = head;
      return {
        id: id as PronounId,
        forms: {
          genitive: { long: genLong, short: genShort },
          dative: { long: dat[0], short: dat[1] },
          accusative: { long: acc[0], short: acc[1] },
          instrumental: { long: ins[0], short: '-' },
          locative: { long: loc[0], short: '-' },
        },
      };
    });
}

const CASES: PronounCase[] = ['genitive', 'dative', 'accusative', 'instrumental', 'locative'];
const t = getMessages('tr');

describe('zamir tablosu', () => {
  const truth = parseTruth();

  it('tablo bütün zamirleri kapsar', () => {
    expect(truth.map((row) => row.id).sort()).toEqual(PRONOUNS.map((item) => item.id).sort());
  });

  it.each(truth.map((row) => [row.id, row] as const))('%s: beş hâlin uzun ve kısa biçimi doğru', (_id, row) => {
    for (const pronounCase of CASES) {
      const expected = row.forms[pronounCase];
      expect(pronounForm(row.id, pronounCase, 'long')).toBe(expected.long);
      if (expected.short === '-') {
        expect(() => pronounForm(row.id, pronounCase, 'short')).toThrow();
      } else {
        expect(pronounForm(row.id, pronounCase, 'short')).toBe(expected.short);
      }
    }
  });

  it('akuzatif ile genitiv yalnızca "ona"da ayrılır (nju / nje)', () => {
    const differing = PRONOUNS.filter((item) => item.forms.accusative.long !== item.forms.genitive.long).map((item) => item.id);
    expect(differing).toEqual(['ona']);
  });
});

describe('ekran örnekleri', () => {
  it('şablonlar elle yazılmış cümlelere dolar', () => {
    expect(SHORT_EXAMPLES.map((item) => fillPronounTemplate(item.template))).toEqual([
      'Volim te.',
      'Vidim ga.',
      'On me čeka.',
      'Dajem joj knjigu.',
      'Mama mi piše pismo.',
    ]);
    expect(LONG_EXAMPLES.map((item) => fillPronounTemplate(item.template))).toEqual([
      'Idem sa tobom.',
      'Pričamo o njemu.',
      'Idem kod nje.',
      'Mislim na tebe.',
      'Volim tebe, ne njega.',
    ]);
    expect(MI_EXAMPLES.map((item) => fillPronounTemplate(item.template))).toEqual(['Mi smo ovde.', 'On mi piše.']);
  });

  it('her örneğin Türkçe ve İngilizce çevirisi var', () => {
    for (const example of [...SHORT_EXAMPLES, ...LONG_EXAMPLES, ...MI_EXAMPLES]) {
      expect(example.turkish.trim()).not.toBe('');
      expect(example.english.trim()).not.toBe('');
    }
  });

  it('geçersiz yuva gürültülü hata verir', () => {
    expect(() => fillPronounTemplate('Volim {xx.accusative.short}.')).toThrow();
    expect(() => fillPronounTemplate('Idem sa {ti.instrumental.short}.')).toThrow();
  });
});

describe('klitik sırası', () => {
  const c = (form: string, role: Clitic['role']): Clitic => ({ form, role });

  // Her satır elle yazılmış bir cümleden: klitikler karışık sırayla verilir.
  it.each([
    ['Dajem ti ga.', [c('ga', 'accusative'), c('ti', 'dative')], 'ti ga'],
    ['Dao mi ga je.', [c('je', 'auxiliary_je'), c('ga', 'accusative'), c('mi', 'dative')], 'mi ga je'],
    ['Sviđa mi se.', [c('se', 'reflexive'), c('mi', 'dative')], 'mi se'],
    ['Da li si mu ga dao?', [c('ga', 'accusative'), c('mu', 'dative'), c('si', 'auxiliary'), c('li', 'li')], 'li si mu ga'],
    ['Bojim ga se.', [c('se', 'reflexive'), c('ga', 'genitive')], 'ga se'],
    ['Ja ću ti ga dati.', [c('ga', 'accusative'), c('ti', 'dative'), c('ću', 'auxiliary')], 'ću ti ga'],
    ['Dajem mu je.', [c('je', 'accusative'), c('mu', 'dative')], 'mu je'],
    ['Dala joj ga je.', [c('ga', 'accusative'), c('je', 'auxiliary_je'), c('joj', 'dative')], 'joj ga je'],
    ['Video sam je.', [c('je', 'accusative'), c('sam', 'auxiliary')], 'sam je'],
  ] as const)('%s', (_sentence, clitics, expected) => {
    expect(joinClitics([...clitics])).toBe(expected);
  });

  it('"Poklon? Dajem ___" kümesi her alıcı için datif + ga', () => {
    const expected: Partial<Record<PronounId, string>> = {
      ja: 'mi ga',
      ti: 'ti ga',
      on: 'mu ga',
      ona: 'joj ga',
      mi: 'nam ga',
      vi: 'vam ga',
      oni: 'im ga',
    };
    for (const [id, cluster] of Object.entries(expected)) expect(giveItCluster(id as PronounId)).toBe(cluster);
  });

  it('sıra şıkları: ters sıra, uzun datif, akuzatif — doğru küme ve "ga ga" asla', () => {
    expect(giveItDistractors('ti').sort()).toEqual(['ga ti', 'te ga', 'tebi ga']);
    expect(giveItDistractors('on').sort()).toEqual(['ga mu', 'njemu ga']);
    for (const id of ['ja', 'ti', 'on', 'ona', 'mi', 'vi', 'oni'] as PronounId[]) {
      expect(giveItDistractors(id)).not.toContain(giveItCluster(id));
    }
  });

  it('cümle kurma kalıpları (Ö5): elle yazılmış tam cümleler, sırada', () => {
    // Fiil önde, li → datif → ga ikinci yerde, zarf sonda; ekavski Latin.
    expect(ORDER_SENTENCES.map(orderSentence)).toEqual([
      'Daješ li mi ga?',
      'Dajem ti ga sutra.',
      'Kupujem mu ga danas.',
      'Dajem joj ga danas.',
      'Kupuješ li nam ga?',
      'Dajemo vam ga sutra.',
      'Kupujemo im ga danas.',
      'Daješ li mu ga sutra?',
    ]);
  });

  it('cümle kurma açıklaması: li yalnız soruda, zarf notu yalnız zarflı cümlede', () => {
    const en = getMessages('en');
    expect(explainOrderSentence(en, ORDER_SENTENCES[0])).toBe(
      'When two short pronouns meet, the dative (to whom: mi) comes first, then the accusative (what: ga): mi ga. The question word li goes at the very start of the cluster: li mi ga. Short pronouns sit in second place, right after the first word (Daješ).',
    );
    expect(explainOrderSentence(en, ORDER_SENTENCES[1])).toBe(
      'When two short pronouns meet, the dative (to whom: ti) comes first, then the accusative (what: ga): ti ga. Short pronouns sit in second place, right after the first word (Dajem); the adverb comes after them.',
    );
  });

  it('cümle kurma kalıpları öznesiz ve iki dilde çevirili', () => {
    for (const entry of ORDER_SENTENCES) {
      expect(['ja', 'ti', 'on', 'ona', 'mi', 'vi', 'oni']).not.toContain(entry.verb.toLowerCase());
      expect(entry.turkish.length).toBeGreaterThan(0);
      expect(entry.english.length).toBeGreaterThan(0);
      expect(entry.turkish.endsWith('?')).toBe(entry.question);
      expect(entry.english.endsWith('?')).toBe(entry.question);
    }
  });
});

describe('zamir soruları', () => {
  it('kısa kalıpta aynı hâlin uzun biçimi şık olmaz ("Volim tebe" de doğru)', () => {
    expect(pronounDistractors('ti', { case: 'accusative', form: 'short' }).sort()).toEqual(['tebi', 'ti', 'tobom']);
    expect(pronounDistractors('ti', { case: 'dative', form: 'short' }).sort()).toEqual(['te', 'tebe', 'tobom']);
    for (const frame of SHORT_FRAMES) {
      for (const pronoun of PRONOUNS) {
        const options = pronounDistractors(pronoun.id, frame);
        expect(options).not.toContain(pronoun.forms[frame.case].long);
        expect(options).not.toContain(pronounForm(pronoun.id, frame.case, 'short'));
      }
    }
  });

  it('edattan sonra kısa biçim tuzak olarak sorulur (*kod ga, *o ti), akuzatifte değil', () => {
    expect(pronounDistractors('on', { case: 'genitive', form: 'long' })).toContain('ga');
    expect(pronounDistractors('ti', { case: 'dative', form: 'long' })).toContain('ti');
    expect(pronounDistractors('ti', { case: 'accusative', form: 'long' })).not.toContain('te');
    expect(pronounDistractors('ja', { case: 'instrumental', form: 'long' }).sort()).toEqual(['ja', 'mene', 'meni']);
  });

  it('kalıbın öznesi ve dönüşlü zamir sorulmaz', () => {
    const volim = SHORT_FRAMES.find((frame) => frame.sentence === 'Volim ___.');
    expect(volim).toBeDefined();
    if (!volim) return;
    expect(buildPronounQuestion('ja', volim, t)).toBeNull();
    expect(buildPronounQuestion('mi', volim, t)).toBeNull();
    expect(buildPronounQuestion('sebe', volim, t)).toBeNull();
    expect(buildPronounQuestion('ti', volim, t)?.correctAnswer).toBe('te');
  });

  it('elle yazılmış cümleler: kalıp + doğru cevap', () => {
    const fill = (sentence: string, id: PronounId) => {
      const frame = [...SHORT_FRAMES, ...LONG_FRAMES].find((item) => item.sentence === sentence);
      if (!frame) throw new Error(sentence);
      const question = buildPronounQuestion(id, frame, t);
      return question ? sentence.replace('___', question.correctAnswer) : null;
    };
    expect(fill('Mama ___ zove.', 'ja')).toBe('Mama me zove.');
    expect(fill('Dajem ___ poklon.', 'ona')).toBe('Dajem joj poklon.');
    // "mi" (biz) kısa datif kalıbında sorulmaz: yalın "mi" şıkkı "Baka mi piše pismo." (bana) kurar,
    // o da doğru; geriye tek yanlış biçim (nas) kalır (Ö5).
    expect(fill('Baka ___ piše pismo.', 'mi')).toBeNull();
    expect(pronounDistractors('mi', { case: 'dative', form: 'short' })).not.toContain('mi');
    expect(pronounDistractors('mi', { case: 'accusative', form: 'short' })).toContain('mi');
    expect(fill('Oni ___ pomažu.', 'vi')).toBe('Oni vam pomažu.');
    expect(fill('Idem kod ___.', 'ona')).toBe('Idem kod nje.');
    expect(fill('Ovaj poklon je za ___.', 'ona')).toBe('Ovaj poklon je za nju.');
    expect(fill('Ona priča sa ___.', 'ja')).toBe('Ona priča sa mnom.');
    expect(fill('Pričamo o ___.', 'oni')).toBe('Pričamo o njima.');
    expect(fill('Idem prema ___.', 'on')).toBe('Idem prema njemu.');
    const order = ORDER_FRAMES[1];
    expect(order.sentence.replace('___', buildPronounOrderQuestion('ona', order, t)?.correctAnswer ?? '')).toBe('Poklon? Mama joj ga daje sutra.');
  });

  it('her kalıp ve zamir çifti kurulabiliyorsa şıklar tek ve doğru cevap içinde', () => {
    for (const frame of [...SHORT_FRAMES, ...LONG_FRAMES]) {
      for (const pronoun of PRONOUNS) {
        const question = buildPronounQuestion(pronoun.id, frame, t);
        if (!question) continue;
        expect(new Set(question.options).size).toBe(question.options.length);
        expect(question.options).toContain(question.correctAnswer);
        expect(question.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('açıklama iki dilde ve doğru biçimi anar', () => {
    const frame = LONG_FRAMES.find((item) => item.sentence === 'Idem kod ___.');
    if (!frame) throw new Error('kalıp yok');
    const tr = buildPronounQuestion('on', frame, getMessages('tr'));
    const en = buildPronounQuestion('on', frame, getMessages('en'));
    expect(tr?.explanation).toMatch(/kod njega/);
    expect(tr?.explanation).toMatch(/\(ga\)/);
    expect(en?.explanation).toMatch(/kod njega/);
    expect(en?.explanation).not.toBe(tr?.explanation);
    const order = buildPronounOrderQuestion('ti', ORDER_FRAMES[0], getMessages('en'));
    expect(order?.explanation).toMatch(/ti ga/);
  });

  it('akuzatifte edattan sonra kısa biçim "kullanılmaz" denmez (za me, na te standart)', () => {
    const na = LONG_FRAMES.find((item) => item.sentence === 'Mislim na ___.');
    const za = LONG_FRAMES.find((item) => item.sentence === 'Ovaj poklon je za ___.');
    if (!na || !za) throw new Error('kalıp yok');
    expect(buildPronounQuestion('ti', na, getMessages('tr'))?.explanation).toBe(
      'Edattan sonra uzun biçim gelir: na tebe (ti, akuzatif).',
    );
    expect(buildPronounQuestion('ti', na, getMessages('en'))?.explanation).toBe(
      'After a preposition the long form is used: na tebe (ti, accusative).',
    );
    expect(buildPronounQuestion('ona', za, getMessages('en'))?.explanation).toBe(
      'After a preposition the long form is used: za nju (ona, accusative).',
    );
  });

  it('zamir kayıtları kelime listesinde yok (istatistiğe yazılmaz)', () => {
    const ids = new Set(INITIAL_VOCABULARY.map((word) => word.id));
    expect(PRONOUNS.some((item) => ids.has(pronounAsWord(item.id).id))).toBe(false);
  });
});

describe('zamir konu testi', () => {
  const matches = (template: string, sentence: string) => {
    const pattern = template.replace(/[.?*+^$()[\]{}|\\]/g, '\\$&').replace('___', '.+');
    return new RegExp(`^${pattern}$`).test(sentence);
  };
  const kindOf = (sentence: string) => {
    if (ORDER_FRAMES.some((frame) => matches(frame.sentence, sentence))) return 'order';
    if (SHORT_FRAMES.some((frame) => matches(frame.sentence, sentence))) return 'short';
    if (LONG_FRAMES.some((frame) => matches(frame.sentence, sentence))) return 'long';
    return 'none';
  };

  it('her türden sayı tutar, dönüşlü ve tekrar-zamirler (ono, one) sorulmaz, doğru cevap doğru sayılır', () => {
    for (let run = 0; run < 20; run++) {
      const questions = generateGrammarQuiz('Pronouns', { language: 'tr' }).flatMap((group) => group.questions);
      expect(questions).toHaveLength(12);
      const kinds = questions.map((question) => kindOf(question.contextSentence ?? ''));
      expect(kinds.filter((kind) => kind === 'short')).toHaveLength(PRONOUN_QUIZ_MIX.short);
      expect(kinds.filter((kind) => kind === 'long')).toHaveLength(PRONOUN_QUIZ_MIX.long);
      expect(kinds.filter((kind) => kind === 'order')).toHaveLength(PRONOUN_QUIZ_MIX.order);
      for (const question of questions) {
        expect(['pronoun_sebe', 'pronoun_ono', 'pronoun_one']).not.toContain(question.word.id);
        expect(outcomeFromAnswer(question, question.correctAnswer)).toBe('correct');
      }
    }
  });

  it('beş kısa sorunun zamirleri birbirinden farklı', () => {
    for (let run = 0; run < 20; run++) {
      const shortQuestions = generateGrammarQuiz('Pronouns')
        .flatMap((group) => group.questions)
        .filter((question) => question.type === 'pronoun' && SHORT_FRAMES.some((frame) => frame.sentence === question.contextSentence));
      const ids = shortQuestions.map((question) => question.word.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
