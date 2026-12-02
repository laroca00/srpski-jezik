import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 30 Kasım: `health2` partisi (50 kelime, 63. ünite; 2300 planının beşinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const HEALTH2_BY_LESSON: Record<string, readonly string[]> = {
  u63_l1: ['Simptom', 'Dijagnoza', 'Uput', 'Nalaz', 'Specijalista', 'Medicinska sestra', 'Dom zdravlja', 'Pritisak', 'Puls', 'Analiza krvi'],
  u63_l2: ['Infekcija', 'Astma', 'Dijabetes', 'Proliv', 'Vrtoglavica', 'Zubobolja', 'Kašljati', 'Povraćati', 'Prehladiti se', 'Zarazan'],
  u63_l3: ['Ožiljak', 'Modrica', 'Opekotina', 'Prelom', 'Krv', 'Svrab', 'Osip', 'Krvariti', 'Slomiti', 'Bolan'],
  u63_l4: ['Jetra', 'Bubreg', 'Kost', 'Zglob', 'Kičma', 'Rendgen', 'Ultrazvuk', 'Operacija', 'Gutati', 'Hroničan'],
  u63_l5: ['Vakcina', 'Injekcija', 'Antibiotik', 'Terapija', 'Doza', 'Nuspojava', 'Hirurg', 'Bolničar', 'Lečiti', 'Zdravstveni'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  termometar: 'toplomer',
  doktor: 'lekar',
  pilula: 'tableta',
  stomatolog: 'zubar',
  kijavica: 'prehlada',
  sanitet: 'hitna pomoć',
  uvo: 'uho',
  'krvni pritisak': 'pritisak',
  dijareja: 'proliv',
};

/** Biçimi kararsız, çoğul-only ya da anlamı ikili olduğu için alınmayanlar. */
// pluća 2 Aralık'ta 65. ünitede (body2) çoğul-only nötr olarak eklendi (leđa gibi); bu listeden çıkarıldı.
const DROPPED_UNSETTLED = ['kapi', 'oteći', 'boleti', 'mast', 'otok', 'alergičan', 'kijati', 'izlečiti', 'krvna grupa'];

/** Aday listesinde olup zaten sözlükte bulunanlar: ikinci kez eklenmedi. */
const ALREADY_THERE = ['alergija', 'prehlada', 'kašalj', 'grip', 'upala', 'rana', 'zavoj', 'flaster', 'tableta', 'sirup', 'pregled', 'bol', 'glavobolja', 'mučnina', 'groznica', 'pacijent', 'zubar', 'bolovanje', 'lek', 'bolnica', 'apoteka', 'temperatura', 'bolest', 'zdravlje', 'ordinacija', 'čekaonica', 'lekar', 'toplomer', 'povreda'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'health2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("Yanık (deride)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('sağlık ve tedavi (u63)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u63')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(HEALTH2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map(serbianOf)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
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
      expect([serbian, bySerbian(serbian)[0].category === 'health2']).toEqual([serbian, false]);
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
    // krv, kost ünsüzle dişil (istisna); specijalista -a ile eril (istisna); pritisak, ožiljak, bubreg ünsüzle eril; jetra -a dişil.
    const TABLE: Record<string, 'm' | 'f' | 'n'> = { Krv: 'f', Kost: 'f', Specijalista: 'm', Pritisak: 'm', Ožiljak: 'm', Bubreg: 'm', Jetra: 'f', Nuspojava: 'f' };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('hirurg ve bolničar canlı, specijalista ve organlar canlı sayılmaz', () => {
      const animate = (serbian: string) => {
        const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
        return getNounGender(word.id, word.serbian, word.category)?.animate === true;
      };
      expect(['Hirurg', 'Bolničar', 'Bubreg', 'Zglob', 'Pritisak'].map(animate)).toEqual([true, true, false, false, false]);
    });
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: kašljati -lje- (kašljem, kašlju); -ati (povraćati, gutati); -iti (krvariti, slomiti, lečiti, prehladiti se).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      health2_037: ['kašljem', 'kašlješ', 'kašlje', 'kašljemo', 'kašljete', 'kašlju'],
      health2_038: ['povraćam', 'povraćaš', 'povraća', 'povraćamo', 'povraćate', 'povraćaju'],
      health2_039: ['krvarim', 'krvariš', 'krvari', 'krvarimo', 'krvarite', 'krvare'],
      health2_040: ['prehladim se', 'prehladiš se', 'prehladi se', 'prehladimo se', 'prehladite se', 'prehlade se'],
      health2_041: ['slomim', 'slomiš', 'slomi', 'slomimo', 'slomite', 'slome'],
      health2_042: ['lečim', 'lečiš', 'leči', 'lečimo', 'lečite', 'leče'],
      health2_043: ['gutam', 'gutaš', 'guta', 'gutamo', 'gutate', 'gutaju'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // hroničan, zarazan, bolan kayan a (hronična, zarazna, bolna); zdravstveni -i'li, nötrde -o (zdravstveno osiguranje).
    const PHRASES: Record<string, string[]> = {
      health2_044: ['hronična bolest', 'hroničan kašalj', 'hroničan umor', 'hronična upala'],
      health2_045: ['zarazna bolest', 'zarazna infekcija'],
      health2_046: ['bolan zglob', 'bolno koleno', 'bolno rame', 'bolna rana', 'bolna opekotina'],
      health2_047: ['zdravstveno osiguranje', 'zdravstveni problem'],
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
