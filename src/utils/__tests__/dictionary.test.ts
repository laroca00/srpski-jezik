import {
  compareSerbian,
  findInflectedMatch,
  groupByInitial,
  inflectedForms,
  initialOf,
  matchesHeadword,
  normalizeForSearch,
  searchDictionary,
} from '@utils/dictionary';
import { INITIAL_VOCABULARY } from '@data/initialData';

const byWord = (serbian: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.serbian === serbian);
  if (!word) throw new Error(`Kelime yok: ${serbian}`);
  return word;
};
const serbianOf = (words: typeof INITIAL_VOCABULARY) => words.map((word) => word.serbian);

describe('normalizeForSearch', () => {
  it('Sırpça işaretleri ve đ yazımlarını tabana indirir', () => {
    expect(normalizeForSearch('Ćao')).toBe('cao');
    expect(normalizeForSearch('Šećer')).toBe('secer');
    expect(normalizeForSearch('Doviđenja')).toBe(normalizeForSearch('dovidjenja'));
    expect(normalizeForSearch('Doviđenja')).toBe(normalizeForSearch('dovidenja'));
  });

  it('Kiril girdiyi Latin karşılığıyla aynı yapar', () => {
    expect(normalizeForSearch('Хвала')).toBe(normalizeForSearch('Hvala'));
    expect(normalizeForSearch('љубав')).toBe('ljubav');
  });

  it('Türkçe karakterleri ve büyük İ\'yi katlar', () => {
    expect(normalizeForSearch('Çay')).toBe('cay');
    expect(normalizeForSearch('İyi geceler')).toBe('iyi geceler');
    expect(normalizeForSearch('Kapı')).toBe('kapi');
  });

  it('noktalamayı boşluğa çevirir', () => {
    expect(normalizeForSearch('Gde je...?')).toBe('gde je');
  });
});

describe('searchDictionary', () => {
  it('işaretsiz Sırpça yazımla bulur', () => {
    expect(serbianOf(searchDictionary(INITIAL_VOCABULARY, 'cao', 'tr'))).toContain('Ćao');
  });

  it('Kiril yazımla bulur', () => {
    expect(serbianOf(searchDictionary(INITIAL_VOCABULARY, 'хвала', 'tr'))[0]).toBe('Hvala');
  });

  it('aktif dildeki karşılıkla bulur', () => {
    expect(serbianOf(searchDictionary(INITIAL_VOCABULARY, 'cay', 'tr'))[0]).toBe('Čaj');
    expect(serbianOf(searchDictionary(INITIAL_VOCABULARY, 'tea', 'en'))[0]).toBe('Čaj');
  });

  it('tam eşleşme kısmi eşleşmeden önce gelir', () => {
    // "sok" hem Sok'un tam eşleşmesi hem "Sokak" (Ulica) karşılığının başı.
    const results = serbianOf(searchDictionary(INITIAL_VOCABULARY, 'sok', 'tr'));
    expect(results[0]).toBe('Sok');
    expect(results).toContain('Ulica');
  });

  it('ikinci dildeki karşılık yalnızca en sona düşer', () => {
    // "bread" Türkçe profilde Sırpça ya da Türkçe alanda geçmiyor, İngilizcede geçiyor.
    // "Kifla" (bread roll) da yalnızca İngilizce alanda eşleşir; tam eşleşme önde.
    const results = searchDictionary(INITIAL_VOCABULARY, 'bread', 'tr');
    expect(serbianOf(results)).toEqual(['Hleb', 'Kifla']);
  });

  it('boş sorgu sonuç döndürmez', () => {
    expect(searchDictionary(INITIAL_VOCABULARY, '   ', 'tr')).toEqual([]);
  });
});

describe('Sırpça alfabe sırası', () => {
  it('abecedada Č ve Ć C\'den sonra, D\'den önce gelir', () => {
    const sorted = ['Dan', 'Ćao', 'Cena', 'Čaj'].sort((a, b) => compareSerbian(a, b, 'latin'));
    expect(sorted).toEqual(['Cena', 'Čaj', 'Ćao', 'Dan']);
  });

  it('digraflar tek harftir: Lj L\'den sonra, Nj N\'den sonra', () => {
    expect(compareSerbian('Luk', 'Ljubav', 'latin')).toBeLessThan(0);
    expect(compareSerbian('Novac', 'Njega', 'latin')).toBeLessThan(0);
    expect(initialOf('Ljubav', 'latin')).toBe('Lj');
  });

  it('azbuka sırası abecedadan farklıdır (В Б\'den hemen sonra)', () => {
    // Latin: Banana < Cena < Voda; Kiril: Банана < Вода < Цена.
    expect(['Voda', 'Cena', 'Banana'].sort((a, b) => compareSerbian(a, b, 'latin'))).toEqual(['Banana', 'Cena', 'Voda']);
    expect(['Voda', 'Cena', 'Banana'].sort((a, b) => compareSerbian(a, b, 'cyrillic'))).toEqual(['Banana', 'Voda', 'Cena']);
    expect(initialOf('Voda', 'cyrillic')).toBe('В');
  });

  it('gruplama bütün kelimeleri bir kez ve harf sırasıyla içerir', () => {
    for (const script of ['latin', 'cyrillic'] as const) {
      const sections = groupByInitial(INITIAL_VOCABULARY, script);
      const flattened = sections.flatMap((section) => section.data);
      expect(flattened).toHaveLength(INITIAL_VOCABULARY.length);
      expect(new Set(flattened.map((word) => word.id)).size).toBe(INITIAL_VOCABULARY.length);
      const letters = sections.map((section) => section.letter);
      expect(new Set(letters).size).toBe(letters.length);
      for (const section of sections) {
        for (const word of section.data) expect(initialOf(word.serbian, script)).toBe(section.letter);
      }
    }
  });

  it('noktalama ve boşluk sıralamayı bozmaz', () => {
    expect(initialOf(byWord('Gde je...?').serbian, 'latin')).toBe('G');
  });
});

describe('çekimli biçimle arama', () => {
  const ids = (query: string) => searchDictionary(INITIAL_VOCABULARY, query, 'tr').map((word) => word.serbian);

  it('fiilin şimdiki zaman biçimi mastarı bulur', () => {
    expect(ids('idem')[0]).toBe('Ići');
    expect(ids('hoce')[0]).toBe('Hteti'); // işaretsiz
    expect(ids('kažem')[0]).toBe('Reći');
  });

  it('geçmiş zaman ortacı mastarı bulur', () => {
    expect(ids('rekao')[0]).toBe('Reći');
    expect(ids('išla')[0]).toBe('Ići');
  });

  it('ismin akuzatifi yalın hâli bulur', () => {
    expect(ids('kafu')[0]).toBe('Kafa');
    expect(ids('oca')[0]).toBe('Otac');
    expect(ids('brata')[0]).toBe('Brat');
  });

  it('ismin lokativi yalın hâli bulur (ses değişimiyle: banka → banci)', () => {
    expect(ids('banci')[0]).toBe('Banka');
    const banka = byWord('Banka');
    expect(findInflectedMatch(banka, 'banci')).toEqual({ form: 'banci', kind: 'locative' });
  });

  it('ismin genitivi yalın hâli bulur (ses değişimi yok: knjige; kayan a: polaska)', () => {
    expect(ids('knjige')[0]).toBe('Knjiga');
    expect(findInflectedMatch(byWord('Knjiga'), 'knjige')).toEqual({ form: 'knjige', kind: 'genitive' });
    expect(ids('polaska')[0]).toBe('Polazak');
    expect(ids('hleba')[0]).toBe('Hleb');
    expect(ids('deteta')[0]).toBe('Dete');
  });

  it('ismin instrumentali yalın hâli bulur (-om / -em, kayan a, override)', () => {
    expect(ids('ocem')[0]).toBe('Otac');
    expect(findInflectedMatch(byWord('Otac'), 'ocem')).toEqual({ form: 'ocem', kind: 'instrumental' });
    expect(ids('olovkom')[0]).toBe('Olovka');
    expect(ids('autoputem')[0]).toBe('Autoput');
    expect(ids('solju')[0]).toBe('So');
  });

  it('datif lokativ satırıyla bulunur (tekilde aynı biçim, ayrı satır yok)', () => {
    expect(ids('majci')[0]).toBe('Majka');
    expect(ids('četki')[0]).toBe('Četka');
    const majka = byWord('Majka');
    expect(findInflectedMatch(majka, 'majci')?.kind).toBe('locative');
    expect(inflectedForms(majka).filter((entry) => entry.kind === 'dative')).toEqual([]);
  });

  it('her hâl isim başına en fazla bir satır verir ve yalın hâli tekrarlamaz (kişi isminde vokativ de)', () => {
    const otac = byWord('Otac');
    const kinds = inflectedForms(otac).map((entry) => entry.kind);
    expect(kinds).toEqual(['accusative', 'locative', 'genitive', 'instrumental', 'vocative']);
    expect(inflectedForms(otac).map((entry) => entry.form)).toEqual(['oca', 'ocu', 'oca', 'ocem', 'oče']);
    expect(inflectedForms(byWord('Hleb')).some((entry) => entry.kind === 'vocative')).toBe(false);
  });

  it('düzensiz lokativ doğru kelimeyi bulur (stolu → masa, sayı olan Sto değil)', () => {
    const results = searchDictionary(INITIAL_VOCABULARY, 'stolu', 'tr');
    expect(results[0]?.id).toBe('objects_006');
    expect(results.map((word) => word.id)).not.toContain('numbers_013');
  });

  it('sözlük biçiminin kendisi çekimli eşleşmenin önündedir', () => {
    // "Da" (evet) birebir sözlük biçimi; "da" aynı zamanda Dati'nin 3. tekili.
    const results = ids('da');
    expect(results[0]).toBe('Da');
    expect(results).toContain('Dati');
  });

  it('eşleşen biçim ve kişisi raporlanır', () => {
    const moci = INITIAL_VOCABULARY.find((word) => word.serbian === 'Moći')!;
    expect(findInflectedMatch(moci, 'mogu')).toEqual({ form: 'mogu', kind: 'present', persons: ['ja', 'oni/one/ona'] });
    const kafa = INITIAL_VOCABULARY.find((word) => word.serbian === 'Kafa')!;
    expect(findInflectedMatch(kafa, 'kafu')).toEqual({ form: 'kafu', kind: 'accusative' });
  });

  it('kısa sorguda çekimli biçimlerde önek araması yapılmaz', () => {
    const govoriti = INITIAL_VOCABULARY.find((word) => word.serbian === 'Govoriti')!;
    expect(findInflectedMatch(govoriti, 'go')).toBeNull();
    expect(findInflectedMatch(govoriti, 'govori')?.form).toBe('govori');
  });

  it('sözlük biçimi zaten eşleşiyorsa satırda biçim notu gerekmez', () => {
    const kafa = INITIAL_VOCABULARY.find((word) => word.serbian === 'Kafa')!;
    expect(matchesHeadword(kafa, 'kaf', 'tr')).toBe(true);
    expect(matchesHeadword(kafa, 'kafu', 'tr')).toBe(false);
  });

  it('değişmeyen biçimler listelenmez (hleb akuzatifte hleb)', () => {
    const hleb = INITIAL_VOCABULARY.find((word) => word.serbian === 'Hleb')!;
    expect(inflectedForms(hleb).filter((entry) => entry.kind === 'accusative')).toEqual([]);
  });
});
