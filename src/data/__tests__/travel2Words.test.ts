import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 30 Kasım: `travel2` partisi (50 kelime, 64. ünite; 2300 planının altıncı ve son partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const TRAVEL2_BY_LESSON: Record<string, readonly string[]> = {
  u64_l1: ['Turistička agencija', 'Aranžman', 'Rezervisati', 'Otkazati', 'Valuta', 'Putni', 'Međunarodni', 'Jednosmerna karta', 'Inostranstvo', 'Turizam'],
  u64_l2: ['Spakovati', 'Raspakovati', 'Poneti', 'Pasoška kontrola', 'Ukrcati se', 'Trajekt', 'Vagon', 'Krstarenje', 'Navigacija', 'Srećan put!'],
  u64_l3: ['Recepcioner', 'Noćenje', 'Boravak', 'Prenoćiti', 'Vikendica', 'Kampovati', 'Vreća za spavanje', 'Letovanje', 'Zimovanje', 'Uživati'],
  u64_l4: ['Turista', 'Vodič', 'Razgledanje', 'Znamenitost', 'Dvorac', 'Tvrđava', 'Manastir', 'Vidikovac', 'Istraživati', 'Nacionalni park'],
  u64_l5: ['Planinarenje', 'Planinar', 'Kompas', 'Kanjon', 'Suncobran', 'Ležaljka', 'Kupaći kostim', 'Sunčati se', 'Planinski', 'Primorski'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  destinacija: 'odredište',
  apartman: 'stan',
  obilazak: 'razgledanje',
  ruksak: 'ranac',
  fotografisati: 'slikati',
  doživljaj: 'iskustvo',
};

/** Biçimi kararsız, anlamı ikili ya da çevirisi var olan bir kelimeyle çakıştığı için alınmayanlar. */
const DROPPED_UNSETTLED = ['odseti', 'boraviti', 'turistički', 'pansion', 'kurs', 'kupe', 'turistkinja'];

/** Aday listesinde olup zaten sözlükte bulunanlar: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'smeštaj', 'prtljag', 'presedanje', 'let', 'kofer', 'izlet', 'kamp', 'šator', 'hostel', 'rezervacija', 'recepcija', 'pogled', 'plaža',
  'viza', 'carina', 'prevoz', 'suvenir', 'razglednica', 'spomenik', 'sleteti', 'poleteti', 'razgledati', 'propustiti', 'iznajmiti',
  'kapija', 'terminal', 'menjačnica', 'kašnjenje', 'osiguranje', 'uvala', 'stjuardesa', 'povratna karta',
];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'travel2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("Rehber (kişi)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('seyahat ve tatil (u64)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u64')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(TRAVEL2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map(serbianOf)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('2300 planı bu partiyle tamam: sözlükte en az 2300 kelime', () => {
    expect(INITIAL_VOCABULARY.length).toBeGreaterThanOrEqual(2300);
  });

  it('eşanlamlı ya da kararsız olduğu için atılanlar sözlükte yok, var olan eşleri bir kez duruyor', () => {
    for (const [dropped, kept] of Object.entries(DROPPED_SYNONYMS)) {
      expect([dropped, bySerbian(dropped).length, bySerbian(kept).length]).toEqual([dropped, 0, 1]);
    }
    for (const unsettled of DROPPED_UNSETTLED) {
      expect([unsettled, bySerbian(unsettled).length]).toEqual([unsettled, 0]);
    }
  });

  it('zaten var olan adaylar ikinci kez eklenmedi', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length]).toEqual([serbian, 1]);
      expect([serbian, bySerbian(serbian)[0].category === 'travel2']).toEqual([serbian, false]);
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

  describe('isimlerin cinsiyeti (elle)', () => {
    // turista -a ile eril (istisna); znamenitost -ost ile dişil (istisna); -nje / -stvo nötr; dvorac, boravak, turizam ünsüzle eril.
    const TABLE: Record<string, 'm' | 'f' | 'n'> = {
      Turista: 'm', Znamenitost: 'f', Razgledanje: 'n', Inostranstvo: 'n', Dvorac: 'm', Boravak: 'm', Turizam: 'm', Ležaljka: 'f', Tvrđava: 'f',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('vodič, recepcioner ve planinar canlı; turista (-a ile), dvorac ve kompas canlı sayılmaz', () => {
      const animate = (serbian: string) => {
        const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
        return getNounGender(word.id, word.serbian, word.category)?.animate === true;
      };
      expect(['Vodič', 'Recepcioner', 'Planinar', 'Turista', 'Dvorac', 'Kompas'].map(animate)).toEqual([true, true, true, false, false, false]);
    });
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: s → š (rezervisati), z → ž (otkazati), -ovati / -ivati → -uj-, poneti → pones-, -ati, -iti, iki dönüşlü.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      travel2_029: ['rezervišem', 'rezervišeš', 'rezerviše', 'rezervišemo', 'rezervišete', 'rezervišu'],
      travel2_030: ['otkažem', 'otkažeš', 'otkaže', 'otkažemo', 'otkažete', 'otkažu'],
      travel2_031: ['spakujem', 'spakuješ', 'spakuje', 'spakujemo', 'spakujete', 'spakuju'],
      travel2_032: ['raspakujem', 'raspakuješ', 'raspakuje', 'raspakujemo', 'raspakujete', 'raspakuju'],
      travel2_033: ['ukrcam se', 'ukrcaš se', 'ukrca se', 'ukrcamo se', 'ukrcate se', 'ukrcaju se'],
      travel2_034: ['kampujem', 'kampuješ', 'kampuje', 'kampujemo', 'kampujete', 'kampuju'],
      travel2_035: ['prenoćim', 'prenoćiš', 'prenoći', 'prenoćimo', 'prenoćite', 'prenoće'],
      travel2_036: ['uživam', 'uživaš', 'uživa', 'uživamo', 'uživate', 'uživaju'],
      travel2_037: ['ponesem', 'poneseš', 'ponese', 'ponesemo', 'ponesete', 'ponesu'],
      travel2_038: ['istražujem', 'istražuješ', 'istražuje', 'istražujemo', 'istražujete', 'istražuju'],
      travel2_039: ['sunčam se', 'sunčaš se', 'sunča se', 'sunčamo se', 'sunčate se', 'sunčaju se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      travel2_040: ['međunarodni aerodrom', 'međunarodni let'],
      travel2_041: ['putno osiguranje', 'putna torba'],
      travel2_042: ['planinski vazduh', 'planinsko selo', 'planinska reka'],
      travel2_043: ['primorski grad', 'primorsko selo'],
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
