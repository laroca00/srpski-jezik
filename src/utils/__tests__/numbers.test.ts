import { COUNTABLE_IDS, GENITIVE_PLURAL_OVERRIDES } from '@data/countData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { countForm, countNounFor, countPhrase, numeralWord, toGenitivePlural } from '@utils/numbers';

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
  Pesma: 'pesama',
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

  it('desteklenmeyen sayı gürültülü hata verir', () => {
    expect(() => numeralWord(0, 'm')).toThrow();
    expect(() => numeralWord(101, 'm')).toThrow();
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
