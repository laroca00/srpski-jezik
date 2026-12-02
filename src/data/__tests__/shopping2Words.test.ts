import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 29 Kasım: `shopping2` partisi (50 kelime, 60. ünite; 2300 planının ikinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const SHOPPING2_BY_LESSON: Record<string, readonly string[]> = {
  u60_l1: ['Drogerija', 'Zlatara', 'Optika', 'Ribarnica', 'Piljarnica', 'Štand', 'Tržni centar', 'Pokretne stepenice', 'Razgledati', 'Samo gledam'],
  u60_l2: ['Akcija', 'Kupon', 'Etiketa', 'Prodaja', 'Potrošač', 'Sniziti', 'Koštati', 'Snižen', 'Povoljan', 'Ograničen'],
  u60_l3: ['Komad', 'Kilogram', 'Gram', 'Litar', 'Roba', 'Proizvod', 'Spisak za kupovinu', 'Izmeriti', 'Kvalitetan', 'Polovan'],
  u60_l4: ['Pristajati', 'Tesan', 'Elegantan', 'Zamena', 'Reklamacija', 'Uputstvo', 'Upakovati', 'Cenkati se', 'Naručiti', 'Dostaviti'],
  u60_l5: ['Kasir', 'Pult', 'Plaćanje', 'Rata', 'Trošak', 'Fiskalni račun', 'Ukupno', 'Platiti karticom', 'U gotovini', 'Na rate'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  zameniti: 'promeniti',
  potrošiti: 'trošiti',
  uštedeti: 'štedeti',
  isprobati: 'probati',
  mušterija: 'kupac',
  isporuka: 'dostava',
  porudžbina: 'narudžbina',
  poručiti: 'naručiti',
  originalan: 'original',
};

/** Aday listesinde olup zaten sözlükte bulunanlar: ikinci kez eklenmedi. */
const ALREADY_THERE = ['popust', 'rasprodaja', 'garancija', 'veličina', 'kabina', 'kasa', 'kesa', 'korpa', 'izlog', 'cenovnik', 'red', 'vratiti'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'shopping2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("(Sıvı) dökmek") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('alışveriş 2 (u60)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u60')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(SHOPPING2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map(serbianOf)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('eşanlamlı olduğu için atılanlar sözlükte yok, var olan eşleri bir kez duruyor', () => {
    for (const [dropped, kept] of Object.entries(DROPPED_SYNONYMS)) {
      expect([dropped, bySerbian(dropped).length, bySerbian(kept).length]).toEqual([dropped, 0, 1]);
    }
  });

  it('zaten var olan adaylar ikinci kez eklenmedi', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length]).toEqual([serbian, 1]);
      expect([serbian, bySerbian(serbian)[0].category === 'shopping2']).toEqual([serbian, false]);
    }
  });

  it('hiçbir kelimenin çevirisi başka bir kelimenin çevirisiyle parça paylaşmaz (şıkta iki doğru cevap olmasın)', () => {
    const clashes: string[] = [];
    for (const word of byCategory) {
      for (const other of INITIAL_VOCABULARY) {
        if (other.id === word.id) continue;
        for (const field of ['turkish', 'english'] as const) {
          const shared = glossParts(word[field]).filter((part) => glossParts(other[field]).includes(part));
          if (shared.length > 0) clashes.push(`${word.serbian} / ${other.serbian}: ${shared.join(', ')}`);
        }
      }
    }
    expect(clashes).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: -ovati → -uj- (upakovati), -ajati → -aje- (pristajati), dönüşlü (cenkati se), -iti (sniziti, izmeriti), -ati (koštati).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      shopping2_026: ['snizim', 'sniziš', 'snizi', 'snizimo', 'snizite', 'snize'],
      shopping2_028: ['upakujem', 'upakuješ', 'upakuje', 'upakujemo', 'upakujete', 'upakuju'],
      shopping2_029: ['cenkam se', 'cenkaš se', 'cenka se', 'cenkamo se', 'cenkate se', 'cenkaju se'],
      shopping2_031: ['pristajem', 'pristaješ', 'pristaje', 'pristajemo', 'pristajete', 'pristaju'],
      shopping2_032: ['koštam', 'koštaš', 'košta', 'koštamo', 'koštate', 'koštaju'],
      shopping2_033: ['izmerim', 'izmeriš', 'izmeri', 'izmerimo', 'izmerite', 'izmere'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // snižen ve ograničen (ortaç) yalnız dişil-nötr isimlerle; çoğul-only cipele / pantalone yok.
    const PHRASES: Record<string, string[]> = {
      shopping2_035: ['snižena cena', 'snižena jakna', 'snižena haljina', 'sniženo odelo'],
      shopping2_036: ['povoljna cena', 'povoljan kredit', 'povoljna ponuda', 'povoljan stan'],
      shopping2_037: ['polovan bicikl', 'polovan auto', 'polovna knjiga', 'polovan telefon'],
      shopping2_038: ['tesna suknja', 'tesna haljina', 'tesan džemper', 'tesna košulja'],
      shopping2_039: ['kvalitetna roba', 'kvalitetan proizvod', 'kvalitetan nameštaj', 'kvalitetna jakna'],
      shopping2_040: ['elegantna haljina', 'elegantno odelo', 'elegantan kaput', 'elegantna tašna'],
      shopping2_041: ['ograničena ponuda', 'ograničeno vreme'],
    };
    const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

    it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
      const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
      const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
        const noun = vocabulary.get(nounId)!;
        const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
        return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
      });
      expect(built).toEqual(phrases);
    });
  });
});
