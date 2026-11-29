import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 30 Kasım: `culture` partisi (50 kelime, 62. ünite; 2300 planının dördüncü partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const CULTURE_BY_LESSON: Record<string, readonly string[]> = {
  u62_l1: ['Izložba', 'Galerija', 'Umetnik', 'Umetnost', 'Slikar', 'Portret', 'Skulptura', 'Zbirka', 'Izložiti', 'Savremen'],
  u62_l2: ['Predstava', 'Scena', 'Reditelj', 'Publika', 'Aplauz', 'Premijera', 'Proba', 'Lik', 'Glumiti', 'Režirati'],
  u62_l3: ['Pevač', 'Hor', 'Opera', 'Balet', 'Instrument', 'Klavir', 'Violina', 'Bubanj', 'Nastupiti', 'Klasičan'],
  u62_l4: ['Pesnik', 'Roman', 'Priča', 'Poezija', 'Poglavlje', 'Strip', 'Autor', 'Delo', 'Remek-delo', 'Umetnički'],
  u62_l5: ['Nastup', 'Talenat', 'Fotograf', 'Arhitektura', 'Komponovati', 'Aplaudirati', 'Muzički', 'Kulturni', 'Narodni', 'Kulturni centar'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  ulaznica: 'karta',
  biletarnica: 'blagajna',
  režiser: 'reditelj',
  bina: 'scena',
  glumica: 'glumac',
  talentovan: 'sposoban',
};

/** Kadın biçimleri: çevirileri erkek biçimle aynı ("Sanatçı"), şıkta ayırt edilemez. */
const DROPPED_FEMININE = ['umetnica', 'slikarka', 'pevačica'];

/** Aday listesinde olup zaten sözlükte bulunanlar: ikinci kez eklenmedi. */
const ALREADY_THERE = ['pesma', 'pozorište', 'bioskop', 'koncert', 'muzej', 'glumac', 'festival', 'pisac', 'muzika', 'gitara', 'ples', 'kultura', 'tradicija', 'film', 'slika', 'kritika', 'muzičar', 'fotografija', 'nošnja'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'culture');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("(Sıvı) dökmek") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('kültür ve sanat (u62)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u62')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(CULTURE_BY_LESSON)) {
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
    for (const feminine of DROPPED_FEMININE) {
      expect([feminine, bySerbian(feminine).length]).toEqual([feminine, 0]);
    }
  });

  it('zaten var olan adaylar ikinci kez eklenmedi', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length]).toEqual([serbian, 1]);
      expect([serbian, bySerbian(serbian)[0].category === 'culture']).toEqual([serbian, false]);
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
    // umetnost -ost ile dişil (istisna); remek-delo ve poglavlje nötr; bubanj, talenat ünsüzle eril.
    const TABLE: Record<string, 'm' | 'f' | 'n'> = { Umetnost: 'f', 'Remek-delo': 'n', Poglavlje: 'n', Bubanj: 'm', Talenat: 'm', Publika: 'f' };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: -ovati → -uj- (komponovati), -irati (režirati, aplaudirati), -iti (glumiti, izložiti, nastupiti).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      culture_038: ['glumim', 'glumiš', 'glumi', 'glumimo', 'glumite', 'glume'],
      culture_039: ['režiram', 'režiraš', 'režira', 'režiramo', 'režirate', 'režiraju'],
      culture_040: ['izložim', 'izložiš', 'izloži', 'izložimo', 'izložite', 'izlože'],
      culture_041: ['aplaudiram', 'aplaudiraš', 'aplaudira', 'aplaudiramo', 'aplaudirate', 'aplaudiraju'],
      culture_042: ['nastupim', 'nastupiš', 'nastupi', 'nastupimo', 'nastupite', 'nastupe'],
      culture_043: ['komponujem', 'komponuješ', 'komponuje', 'komponujemo', 'komponujete', 'komponuju'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // klasičan kayan a (klasična muzika); -ki sıfatında k değişmez (muzička škola).
    const PHRASES: Record<string, string[]> = {
      culture_044: ['muzički instrument', 'muzička škola', 'muzički festival'],
      culture_045: ['klasična muzika', 'klasičan balet', 'klasično delo'],
      culture_046: ['savremena umetnost', 'savremena muzika', 'savremena arhitektura'],
      culture_047: ['umetnička galerija', 'umetničko delo', 'umetnička fotografija'],
      culture_048: ['kulturna tradicija', 'kulturni festival', 'kulturni život'],
      culture_049: ['narodna muzika', 'narodni ples', 'narodna pesma', 'narodna nošnja'],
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
