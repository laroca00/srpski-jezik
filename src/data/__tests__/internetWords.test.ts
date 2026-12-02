import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 29 Kasım: `internet` partisi (50 kelime, 61. ünite; 2300 planının üçüncü partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const INTERNET_BY_LESSON: Record<string, readonly string[]> = {
  u61_l1: ['Nalog', 'Profil', 'Korisnik', 'Korisničko ime', 'Pristup', 'Pratilac', 'Odjaviti se', 'Blokirati', 'Zaključan', 'Onlajn'],
  u61_l2: ['Link', 'Pretraživač', 'Kliknuti', 'Ukucati', 'Brzina', 'Bežičan', 'Dostupan', 'Lokacija', 'Podatak', 'Mobilni podaci'],
  u61_l3: ['Uređaj', 'Memorija', 'Virus', 'Ažuriranje', 'Ažurirati', 'Instalirati', 'Preuzeti', 'Sačuvati', 'Igrica', 'Digitalni'],
  u61_l4: ['Lajk', 'Emotikon', 'Grupa', 'Obaveštenje', 'Sadržaj', 'Snimak ekrana', 'Glasovna poruka', 'Proslediti', 'Slikati', 'Mobilni'],
  u61_l5: ['Kontakt', 'Imenik', 'Dopuna', 'Taster', 'Napuniti', 'Povezati se', 'Propušteni poziv', 'Govorna pošta', 'Nema signala', 'Pametni telefon'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  lozinka: 'šifra',
  stranica: 'strana',
  datoteka: 'fajl',
  obrisati: 'brisati',
  pretražiti: 'tražiti',
  odštampati: 'štampati',
  displej: 'ekran',
};

/** Aday listesinde olup zaten sözlükte bulunanlar: ikinci kez eklenmedi. */
const ALREADY_THERE = ['aplikacija', 'šifra', 'poruka', 'mreža', 'veza', 'ekran', 'punjač', 'signal', 'poziv', 'sajt', 'prijaviti se', 'poslati', 'podeliti', 'snimiti', 'zvoniti', 'društvene mreže'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'internet');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("(Sıvı) dökmek") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('internet ve telefon (u61)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u61')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(INTERNET_BY_LESSON)) {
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
      expect([serbian, bySerbian(serbian)[0].category === 'internet']).toEqual([serbian, false]);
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

  it('kelimeler "technology" etiketi taşımaz (hız / ses sıfatları isim listesi olmadan bunlarla eşleşmesin: "brz lajk" çıkmasın)', () => {
    expect(byCategory.filter((word) => word.tags.includes('technology')).map((word) => word.serbian)).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: -m- girer (preuzeti, uzeti gibi), -nuti → -nem (kliknuti), z → ž (povezati se), dönüşlü (odjaviti se), -irati (instalirati).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      internet_025: ['preuzmem', 'preuzmeš', 'preuzme', 'preuzmemo', 'preuzmete', 'preuzmu'],
      internet_027: ['odjavim se', 'odjaviš se', 'odjavi se', 'odjavimo se', 'odjavite se', 'odjave se'],
      internet_028: ['instaliram', 'instaliraš', 'instalira', 'instaliramo', 'instalirate', 'instaliraju'],
      internet_031: ['kliknem', 'klikneš', 'klikne', 'kliknemo', 'kliknete', 'kliknu'],
      internet_032: ['prosledim', 'proslediš', 'prosledi', 'prosledimo', 'prosledite', 'proslede'],
      internet_034: ['povežem se', 'povežeš se', 'poveže se', 'povežemo se', 'povežete se', 'povežu se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // zaključan (ortaç) yalnız dişil isimlerle; mobilni ve digitalni -i'li biçim.
    const PHRASES: Record<string, string[]> = {
      internet_037: ['bežična mreža', 'bežičan internet', 'bežičan punjač', 'bežična tastatura'],
      internet_038: ['dostupan internet', 'dostupna aplikacija', 'dostupan sajt'],
      internet_039: ['zaključana fioka', 'zaključana garaža', 'zaključana kapija'],
      internet_040: ['digitalni fotoaparat', 'digitalna kamera'],
      internet_041: ['mobilni telefon', 'mobilna mreža', 'mobilna aplikacija', 'mobilni internet'],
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
