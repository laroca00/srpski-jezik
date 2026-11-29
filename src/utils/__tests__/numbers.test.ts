import {
  COUNTABLE_IDS,
  COUNT_FRAMES,
  FEW_EXAMPLES,
  GENITIVE_PLURAL_OVERRIDES,
  INSERT_A_EXAMPLES,
  IRREGULAR_EXAMPLES,
  MANY_EXAMPLES,
  ONE_EXAMPLES,
  PRICE_SENTENCES,
  TIME_SENTENCES,
} from '@data/countData';
import { getMessages } from '@/i18n';
import { COUNT_QUIZ_MIX, GRAMMAR_QUIZ_LENGTH, buildCountQuestion, generateGrammarQuiz } from '@services/quizService';
import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  countDistractors,
  countForm,
  countNounFor,
  countPhrase,
  countedNoun,
  explainCount,
  fillCountFrame,
  fillCountSentence,
  numeralWord,
  toGenitivePlural,
} from '@utils/numbers';

/**
 * Bağımsız çoğul genitif tablosu: dil bilgisinden yazıldı ("pet ___"
 * kalıbıyla düşünülerek), kuraldan türetilmedi. Anahtar yalın tekil.
 */
const GENITIVE_PLURAL: Record<string, string> = {
  Sat: 'sati', Minut: 'minuta', Dan: 'dana', Nedelja: 'nedelja', Mesec: 'meseci', Godina: 'godina',
  Jabuka: 'jabuka', Kruška: 'krušaka', Šljiva: 'šljiva', Jaje: 'jaja', Kafa: 'kafa', Čaj: 'čajeva', Pivo: 'piva',
  Sok: 'sokova', Banana: 'banana', Limun: 'limuna', Krompir: 'krompira', Kolač: 'kolača', Pica: 'pica',
  Sendvič: 'sendviča', Paradajz: 'paradajza',
  Flaša: 'flaša', Čaša: 'čaša', Šolja: 'šolja', Kašika: 'kašika', Viljuška: 'viljušaka', Nož: 'noževa',
  Tanjir: 'tanjira', Sto: 'stolova', Stolica: 'stolica', Knjiga: 'knjiga', Olovka: 'olovaka', Sveska: 'svezaka',
  Torba: 'torbi', Tašna: 'tašni', Ključ: 'ključeva', Telefon: 'telefona', Karta: 'karata', Lampa: 'lampi',
  Krevet: 'kreveta', Kompjuter: 'kompjutera', Kesa: 'kesa', Paket: 'paketa', Poklon: 'poklona', Prozor: 'prozora',
  Majica: 'majica', Haljina: 'haljina', Jakna: 'jakni',
  Brat: 'braće', Sestra: 'sestara', Sin: 'sinova', Ćerka: 'ćerki', Dete: 'dece', Žena: 'žena',
  Prijatelj: 'prijatelja', Student: 'studenata', Učenik: 'učenika',
  Grad: 'gradova', Selo: 'sela', Ulica: 'ulica', Kuća: 'kuća', Stan: 'stanova', Soba: 'soba', Banka: 'banaka',
  Prodavnica: 'prodavnica', Autobus: 'autobusa', Voz: 'vozova', Restoran: 'restorana', Hotel: 'hotela',
  Muzej: 'muzeja', Park: 'parkova', Most: 'mostova', Reka: 'reka', Planina: 'planina',
  Mačka: 'mačaka', Pas: 'pasa', Ptica: 'ptica', Ruka: 'ruku', Noga: 'nogu', Zub: 'zuba', Prst: 'prstiju',
  Film: 'filmova', Koncert: 'koncerata', Čas: 'časova', Ispit: 'ispita', Zadatak: 'zadataka', Reč: 'reči',
  Pesma: 'pesama', Dinar: 'dinara', Evro: 'evra',
};

const wordOf = (id: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id);
  if (!word) throw new Error(id);
  return word;
};

describe('sayı → ismin biçimi', () => {
  // Elle: 1, 21, 31, 101 yalın; 2-4, 22-24 tekil genitif; 11-14 ve geri kalan çoğul genitif.
  it.each([
    [1, 'nominative'], [2, 'paucal'], [3, 'paucal'], [4, 'paucal'], [5, 'genitive_plural'], [0, 'genitive_plural'],
    [10, 'genitive_plural'], [11, 'genitive_plural'], [12, 'genitive_plural'], [13, 'genitive_plural'],
    [14, 'genitive_plural'], [15, 'genitive_plural'], [20, 'genitive_plural'], [21, 'nominative'], [22, 'paucal'],
    [24, 'paucal'], [25, 'genitive_plural'], [31, 'nominative'], [100, 'genitive_plural'], [101, 'nominative'],
    [111, 'genitive_plural'], [112, 'genitive_plural'], [122, 'paucal'],
  ] as const)('%i → %s', (n, form) => {
    expect(countForm(n)).toBe(form);
  });
});

describe('sayının yazımı', () => {
  it.each([
    [1, 'm', 'jedan'], [1, 'f', 'jedna'], [1, 'n', 'jedno'], [2, 'm', 'dva'], [2, 'f', 'dve'], [2, 'n', 'dva'],
    [3, 'f', 'tri'], [11, 'm', 'jedanaest'], [20, 'm', 'dvadeset'], [21, 'f', 'dvadeset jedna'],
    [22, 'f', 'dvadeset dve'], [22, 'm', 'dvadeset dva'], [25, 'm', 'dvadeset pet'], [47, 'f', 'četrdeset sedam'],
    [100, 'm', 'sto'],
  ] as const)('%i (%s) → %s', (n, gender, word) => {
    expect(numeralWord(n, gender)).toBe(word);
  });

  // 29 Kasım: 101-9999, elle yazıldı (kuraldan türetilmedi).
  it.each([
    [101, 'm', 'sto jedan'], [102, 'f', 'sto dve'], [102, 'm', 'sto dva'], [111, 'm', 'sto jedanaest'],
    [115, 'm', 'sto petnaest'], [200, 'm', 'dvesta'], [250, 'm', 'dvesta pedeset'], [300, 'f', 'trista'],
    [452, 'm', 'četiristo pedeset dva'], [500, 'm', 'petsto'], [600, 'm', 'šeststo'], [701, 'n', 'sedamsto jedno'],
    [800, 'm', 'osamsto'], [999, 'm', 'devetsto devedeset devet'], [1000, 'm', 'hiljadu'], [1001, 'm', 'hiljadu jedan'],
    [1200, 'm', 'hiljadu dvesta'], [2000, 'm', 'dve hiljade'], [2500, 'm', 'dve hiljade petsto'],
    [3400, 'm', 'tri hiljade četiristo'], [4021, 'f', 'četiri hiljade dvadeset jedna'], [5000, 'm', 'pet hiljada'],
    [7350, 'm', 'sedam hiljada trista pedeset'], [9999, 'm', 'devet hiljada devetsto devedeset devet'],
  ] as const)('%i (%s) → %s', (n, gender, word) => {
    expect(numeralWord(n, gender)).toBe(word);
  });

  it('desteklenmeyen sayı gürültülü hata verir', () => {
    expect(() => numeralWord(0, 'm')).toThrow();
    expect(() => numeralWord(10000, 'm')).toThrow();
    expect(() => numeralWord(2.5, 'm')).toThrow();
  });
});

describe('çoğul genitif', () => {
  it('tablo sayılabilen listenin tamamını kapsar', () => {
    const names = COUNTABLE_IDS.map((id) => wordOf(id).serbian).sort();
    expect(names).toEqual(Object.keys(GENITIVE_PLURAL).sort());
    expect(new Set(COUNTABLE_IDS).size).toBe(COUNTABLE_IDS.length);
  });

  it.each(COUNTABLE_IDS.map((id) => [wordOf(id).serbian, id] as const))('%s', (serbian, id) => {
    const item = countNounFor(id);
    expect(item).toBeDefined();
    if (!item) return;
    expect(toGenitivePlural(item.noun, item.genitivePlural)).toBe(GENITIVE_PLURAL[serbian]);
  });

  it('gereksiz istisna yok: her istisna kuralın yanıldığı bir kelime', () => {
    for (const [id, form] of Object.entries(GENITIVE_PLURAL_OVERRIDES)) {
      const item = countNounFor(id);
      if (!item) throw new Error(id);
      expect(toGenitivePlural(item.noun, { ...item.genitivePlural, genitivePlural: undefined })).not.toBe(form);
    }
  });

  it('listede çoğul-only isim yok (vrata, cipele toplu sayı ister)', () => {
    for (const id of COUNTABLE_IDS) expect(countNounFor(id)?.genitive.pluralOnly).toBeFalsy();
  });

  // Listede olmayan, elle seçilmiş kelimeler: küme kuralının sınırları.
  it.each([
    ['Mesto', 'n', 'mesta'], ['Gnezdo', 'n', 'gnezda'], ['Pismo', 'n', 'pisama'], ['Jutro', 'n', 'jutara'],
    ['Devojka', 'f', 'devojaka'], ['Marka', 'f', 'maraka'], ['Nedelja', 'f', 'nedelja'], ['Noć', 'f', 'noći'],
    ['Broj', 'm', 'brojeva'], ['Agent', 'm', 'agenata'], ['Novac', 'm', 'novaca'], ['Turista', 'm', 'turista'],
  ] as const)('%s (%s) → %s', (noun, gender, expected) => {
    expect(toGenitivePlural(noun, { gender })).toBe(expected);
  });

  it('çoğul-only isimde tekil genitifle aynı', () => {
    expect(toGenitivePlural('Vrata', { gender: 'n', pluralOnly: true })).toBe('vrata');
    expect(toGenitivePlural('Naočare', { gender: 'f', pluralOnly: true })).toBe('naočara');
  });
});

describe('sayı + isim ifadeleri', () => {
  const phrase = (n: number, serbian: string) => {
    const id = COUNTABLE_IDS.find((item) => wordOf(item).serbian === serbian);
    const item = id ? countNounFor(id) : undefined;
    if (!item) throw new Error(serbian);
    return countPhrase(n, item);
  };

  // Elle yazılmış: market, kafe, saat ve fiyat cümlelerinden.
  it.each([
    [1, 'Sto', 'jedan sto'], [2, 'Sto', 'dva stola'], [5, 'Sto', 'pet stolova'],
    [1, 'Kafa', 'jedna kafa'], [3, 'Kafa', 'tri kafe'], [10, 'Kafa', 'deset kafa'],
    [4, 'Jabuka', 'četiri jabuke'], [11, 'Jabuka', 'jedanaest jabuka'], [21, 'Jabuka', 'dvadeset jedna jabuka'],
    [2, 'Sat', 'dva sata'], [5, 'Sat', 'pet sati'], [24, 'Sat', 'dvadeset četiri sata'],
    [5, 'Minut', 'pet minuta'], [1, 'Minut', 'jedan minut'], [2, 'Dan', 'dva dana'], [7, 'Dan', 'sedam dana'],
    [3, 'Mesec', 'tri meseca'], [6, 'Mesec', 'šest meseci'], [2, 'Godina', 'dve godine'], [5, 'Godina', 'pet godina'],
    [2, 'Sestra', 'dve sestre'], [5, 'Sestra', 'pet sestara'], [2, 'Brat', 'dva brata'], [5, 'Brat', 'pet braće'],
    [2, 'Dete', 'dva deteta'], [5, 'Dete', 'pet dece'], [1, 'Jaje', 'jedno jaje'], [4, 'Jaje', 'četiri jajeta'],
    [6, 'Jaje', 'šest jaja'], [12, 'Student', 'dvanaest studenata'], [22, 'Grad', 'dvadeset dva grada'],
    [25, 'Grad', 'dvadeset pet gradova'], [2, 'Reč', 'dve reči'], [8, 'Olovka', 'osam olovaka'],
  ] as const)('%i %s → %s', (n, serbian, expected) => {
    expect(phrase(n, serbian)).toBe(expected);
  });
});

const itemOf = (id: string) => {
  const item = countNounFor(id);
  if (!item) throw new Error(id);
  return item;
};

const frameOf = (key: string) => {
  const frame = COUNT_FRAMES.find((item) => item.key === key);
  if (!frame) throw new Error(key);
  return frame;
};

describe('sayı soruları: kalıplar', () => {
  // Elle yazılmış tam cümleler; kalıp + kuraldan çıkan cümle bunlarla aynı olmalı.
  it.each([
    ['order', 'food_003', 1, 'Jedna kafa, molim.'],
    ['order', 'kitchen_043', 2, 'Dva piva, molim.'],
    ['order', 'food_004', 5, 'Pet čajeva, molim.'],
    ['order', 'kitchen_024', 3, 'Tri kolača, molim.'],
    ['price_euro', 'shopping_014', 1, 'Karta košta jedan evro.'],
    ['price_euro', 'shopping_014', 3, 'Karta košta tri evra.'],
    ['price_euro', 'shopping_014', 12, 'Karta košta dvanaest evra.'],
    ['price_dinar', 'shopping_013', 21, 'Kafa košta dvadeset jedan dinar.'],
    ['price_dinar', 'shopping_013', 100, 'Kafa košta sto dinara.'],
    ['price_bread', 'shopping_013', 101, 'Hleb košta sto jedan dinar.'],
    ['price_bread', 'shopping_013', 102, 'Hleb košta sto dva dinara.'],
    ['price_bread', 'shopping_013', 111, 'Hleb košta sto jedanaest dinara.'],
    ['price_lunch', 'shopping_013', 452, 'Ručak košta četiristo pedeset dva dinara.'],
    ['price_lunch', 'shopping_013', 1000, 'Ručak košta hiljadu dinara.'],
    ['price_lunch', 'shopping_013', 1001, 'Ručak košta hiljadu jedan dinar.'],
    ['price_lunch', 'shopping_013', 2000, 'Ručak košta dve hiljade dinara.'],
    ['price_lunch', 'shopping_013', 3400, 'Ručak košta tri hiljade četiristo dinara.'],
    ['wait', 'numbers_016', 10, 'Čekam deset minuta.'],
    ['wait', 'numbers_015', 2, 'Čekam dva sata.'],
    ['wait', 'numbers_015', 5, 'Čekam pet sati.'],
    ['learn', 'numbers_020', 2, 'Učim srpski dve godine.'],
    ['learn', 'numbers_019', 11, 'Učim srpski jedanaest meseci.'],
    ['learn', 'numbers_018', 3, 'Učim srpski tri nedelje.'],
    ['buy', 'food_019', 4, 'Kupujem četiri jabuke.'],
    ['buy', 'food_016', 12, 'Kupujem dvanaest jaja.'],
    ['buy', 'objects_024', 5, 'Kupujem pet viljušaka.'],
    ['buy', 'objects_016', 3, 'Kupujem tri sveske.'],
    ['buy', 'objects_025', 6, 'Kupujem šest noževa.'],
    ['have', 'objects_014', 2, 'Imam dva ključa.'],
    ['have', 'body_015', 7, 'Imam sedam jakni.'],
    ['family', 'family_006', 2, 'Imam dve sestre.'],
    ['family', 'family_007', 5, 'Imam pet sinova.'],
    ['brothers', 'family_005', 3, 'Imam tri brata.'],
    ['today', 'schoolwork_007', 5, 'Danas imam pet zadataka.'],
    ['today', 'schoolwork_005', 4, 'Danas imam četiri časa.'],
    ['see', 'animals_001', 6, 'Vidim šest pasa.'],
    ['see', 'animals_002', 22, 'Vidim dvadeset dve mačke.'],
    ['see', 'jobs_003', 14, 'Vidim četrnaest studenata.'],
    ['city', 'places_011', 3, 'U gradu ima tri muzeja.'],
    ['city', 'shopping_001', 20, 'U gradu ima dvadeset prodavnica.'],
    ['city', 'city_006', 5, 'U gradu ima pet mostova.'],
  ] as const)('%s / %s / %i → %s', (key, id, n, expected) => {
    const frame = frameOf(key);
    expect(frame.ids).toContain(id);
    expect(frame.numbers).toContain(n);
    const item = itemOf(id);
    expect(fillCountFrame(frame.template, n, item.genitive.gender).replace('___', countedNoun(n, item))).toBe(expected);
  });

  it('her kalıp kimliği sayılabilen bir isim, her sayı yazılabilir', () => {
    for (const frame of COUNT_FRAMES) {
      for (const id of frame.ids) expect(COUNTABLE_IDS).toContain(id);
      for (const n of frame.numbers) expect(() => numeralWord(n, 'm')).not.toThrow();
      expect(frame.template).toContain('___');
    }
  });

  it('akuzatif kalıplarında son basamağı 1 olan sayı yok (Imam jednu sestru: yalın değil)', () => {
    const nominativeFrames = new Set(['order', 'price_dinar', 'price_euro', 'price_bread', 'price_lunch']);
    for (const frame of COUNT_FRAMES) {
      if (nominativeFrames.has(frame.key)) continue;
      expect(frame.numbers.filter((n) => countForm(n) === 'nominative')).toEqual([]);
    }
  });

  it('fiyat kalıbında 1 yalnızca cansız erille (košta jedan evro: akuzatif = yalın)', () => {
    for (const key of ['price_dinar', 'price_euro', 'price_bread', 'price_lunch']) {
      for (const id of frameOf(key).ids) expect(itemOf(id).genitive.gender).toBe('m');
    }
  });

  it('dete hiçbir kalıpta yok (5+ toplu sayı ister: petoro dece)', () => {
    for (const frame of COUNT_FRAMES) expect(frame.ids).not.toContain('family_011');
  });

  it('brat yalnızca 2-4 ile sorulur', () => {
    for (const frame of COUNT_FRAMES.filter((item) => item.ids.includes('family_005'))) {
      expect(frame.numbers.every((n) => countForm(n) === 'paucal')).toBe(true);
    }
  });
});

describe('sayı soruları: şıklar ve soru', () => {
  const t = getMessages('tr');

  it.each([
    [5, 'food_003', ['kafe', 'kafom']],
    [3, 'food_003', ['kafa', 'kafom']],
    [1, 'shopping_014', ['evra', 'evrom']],
    [5, 'numbers_015', ['sat', 'sata', 'satom']],
    [2, 'objects_006', ['sto', 'stolova', 'stolom']],
  ] as const)('%i %s → yanlış şıklar %j', (n, id, expected) => {
    expect([...countDistractors(n, itemOf(id))].sort()).toEqual([...expected].sort());
  });

  it('her kalıp × isim × sayı geçerli bir soru kurar; doğru cevap şıklarda, bir kez', () => {
    for (const frame of COUNT_FRAMES) {
      for (const id of frame.ids) {
        for (const n of frame.numbers) {
          const question = buildCountQuestion(frame, id, n, t);
          expect(question).not.toBeNull();
          if (!question) continue;
          expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
          expect(new Set(question.options).size).toBe(question.options.length);
          expect(question.options.length).toBeGreaterThanOrEqual(3);
          expect(question.contextSentence).toContain('___');
        }
      }
    }
  });

  it('kalıba ait olmayan isim ya da sayı soru kurmaz', () => {
    expect(buildCountQuestion(frameOf('brothers'), 'family_005', 5, t)).toBeNull();
    expect(buildCountQuestion(frameOf('family'), 'family_011', 2, t)).toBeNull();
  });

  it('konu testi 12 soru, her isim bir kez, en az bir 11-14 tuzağı', () => {
    expect(Object.values(COUNT_QUIZ_MIX).reduce((a, b) => a + b, 0)).toBe(GRAMMAR_QUIZ_LENGTH);
    for (let i = 0; i < 30; i++) {
      const questions = generateGrammarQuiz('Numbers', { language: 'tr' }).flatMap((group) => group.questions);
      expect(questions).toHaveLength(GRAMMAR_QUIZ_LENGTH);
      expect(new Set(questions.map((question) => question.word.id)).size).toBe(GRAMMAR_QUIZ_LENGTH);
      expect(questions.some((question) => /jedanaest|dvanaest|trinaest|četrnaest/.test(question.contextSentence ?? ''))).toBe(true);
    }
  });

  it('açıklama sayının türünü ve düzensiz biçimi söyler', () => {
    expect(explainCount(t, 1, itemOf('food_003'))).toContain('jedna kafa');
    expect(explainCount(t, 3, itemOf('food_003'))).toContain('2, 3, 4');
    expect(explainCount(t, 12, itemOf('food_019'))).toContain('11, 12, 13, 14');
    expect(explainCount(t, 5, itemOf('numbers_015'))).toContain('sat → sati');
    expect(explainCount(t, 5, itemOf('food_003'))).not.toContain('→');
    expect(explainCount(getMessages('en'), 5, itemOf('numbers_015'))).toContain('pet sati');
  });
});

describe('sayı ekranı', () => {
  it('örnek kimliklerinin hepsi sayılabilen isim', () => {
    const all = [
      ...ONE_EXAMPLES, ...FEW_EXAMPLES, ...MANY_EXAMPLES, ...INSERT_A_EXAMPLES, ...IRREGULAR_EXAMPLES,
      ...PRICE_SENTENCES, ...TIME_SENTENCES,
    ];
    for (const { id } of all) expect(countNounFor(id)).toBeDefined();
  });

  it('bölümler kendi kuralını gösterir', () => {
    for (const { n } of ONE_EXAMPLES) expect(countForm(n)).toBe('nominative');
    for (const { n } of FEW_EXAMPLES) expect(countForm(n)).toBe('paucal');
    for (const { n } of [...MANY_EXAMPLES, ...INSERT_A_EXAMPLES, ...IRREGULAR_EXAMPLES]) expect(countForm(n)).toBe('genitive_plural');
    for (const { id } of IRREGULAR_EXAMPLES) expect(GENITIVE_PLURAL_OVERRIDES[id]).toBeDefined();
  });

  // Elle yazılmış: ekranda görünecek cümleler.
  it('fiyat ve saat cümleleri', () => {
    expect(PRICE_SENTENCES.map((item) => fillCountSentence(item.template, item.n, itemOf(item.id)))).toEqual([
      'Kafa košta osamdeset dinara.',
      'Karta košta dva evra.',
      'Pivo košta tri evra.',
      'Sok košta dvadeset jedan dinar.',
      'Hleb košta sto dva dinara.',
      'Ručak košta hiljadu dvesta dinara.',
    ]);
    expect(TIME_SENTENCES.map((item) => fillCountSentence(item.template, item.n, itemOf(item.id)))).toEqual([
      'Sada je jedan sat.',
      'Sada su dva sata.',
      'Sada je pet sati.',
      'Čekam deset minuta.',
      'Učim srpski tri meseca.',
      'Nedelja ima sedam dana.',
      'Godina ima dvanaest meseci.',
    ]);
  });

  it('ekran ifadeleri', () => {
    const phrases = (list: { n: number; id: string }[]) => list.map(({ n, id }) => countPhrase(n, itemOf(id)));
    expect(phrases(ONE_EXAMPLES)).toEqual(['jedan sto', 'jedna kafa', 'jedno pivo', 'dvadeset jedan dan']);
    expect(phrases(FEW_EXAMPLES)).toEqual(['dva stola', 'dve kafe', 'tri piva', 'četiri dana', 'dvadeset dva evra']);
    expect(phrases(MANY_EXAMPLES)).toEqual(['pet stolova', 'deset kafa', 'šest piva', 'jedanaest jabuka', 'sto dinara']);
    expect(phrases(INSERT_A_EXAMPLES)).toEqual(['pet sestara', 'pet olovaka', 'pet viljušaka', 'pet studenata', 'pet koncerata']);
    expect(phrases(IRREGULAR_EXAMPLES)).toEqual(['pet sati', 'šest meseci', 'pet braće', 'pet pasa', 'deset prstiju', 'pet svezaka', 'pet evra']);
  });
});
