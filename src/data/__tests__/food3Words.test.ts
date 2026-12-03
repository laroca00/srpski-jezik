import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { NEW_PERSON_IDS, NEW_THING_IDS, NEW_TOPIC_IDS } from '@data/caseRolesData';
import { SITUATION_PLACE_IDS } from '@data/locativeData';
import { TRANSPORT_IDS } from '@data/instrumentalData';
import { adjectivePhrase } from '@utils/adjective';
import { getParticiple } from '@utils/pastTense';
import { fusedFuture } from '@utils/future';

/**
 * 3 Aralık: `food3` partisi (30 kelime, 75. ünite "Srpska Kuhinja"; Aralık kuyruğu D'nin onuncu ve son partisi, sözlük 3000).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const FOOD3_BY_LESSON: Record<string, readonly string[]> = {
  u75_l1: ['Proja', 'Prebranac', 'Podvarak', 'Teletina', 'Kačamak', 'Lepinja', 'Ražnjić', 'Puniti', 'Karađorđeva šnicla', 'Punjene paprike'],
  u75_l2: ['Urnebes', 'Turšija', 'Slanina', 'Kulen', 'Pršuta', 'Dimljen', 'Mastan', 'Začinjen', 'Srpska salata', 'Kiseli kupus'],
  u75_l3: ['Krofna', 'Tulumba', 'Baklava', 'Vanilica', 'Krempita', 'Pekmez', 'Kompot', 'Šljivovica', 'Zasladiti', 'Kuvano vino'],
};

/** Sırp mutfağının bilinen adları kitchen, cooking, celebrations ve produce'ta: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'sarma', 'ajvar', 'kajmak', 'gibanica', 'pljeskavica', 'burek', 'pasulj', 'gulaš', 'čorba', 'rakija', 'pečenje', 'kobasica', 'žito', 'kifla',
  'džem', 'med', 'mesiti', 'pržiti', 'hrskav', 'domaći', 'nazdraviti', 'živeli!',
];

/**
 * Alınmayanlar: musaka (datif musaki / musaci tartışmalı), jagnjetina (jagnje "kuzu / lamb" ile çakışır), ćevapi, čvarci, pihtije ve uštipci
 * (çoğul-only, kuralda eril çoğul-only yok), slatko (reçel anlamında sıfat gibi çekilir: slatkog), pohovati ve mućkalica (yer kalmadı), prasetina.
 */
const DROPPED = ['musaka', 'jagnjetina', 'ćevapi', 'ćevapčići', 'čvarci', 'pihtije', 'uštipci', 'slatko', 'pohovati', 'mućkalica', 'prasetina'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'food3');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const find = (serbian: string) => byCategory.find((candidate) => candidate.serbian === serbian)!;
/** Parantez içi açıklama ("Kulen (acılı sucuk)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()!.]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('Sırp mutfağı (u75)', () => {
  it('30 kelime, üç derste elle yazılan sırayla, tekrar dersinde hepsi; sözlük 3000', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u75')!;
    for (const [lessonId, words] of Object.entries(FOOD3_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(30);
    expect(INITIAL_VOCABULARY).toHaveLength(3000);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('20 isim, 2 fiil, 3 sıfat, 5 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([20, 2, 3, 5]);
  });

  it('var olan yemek kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'food3']).toEqual([serbian, 1, false]);
    }
    for (const dropped of DROPPED) {
      expect([dropped, bySerbian(dropped).length]).toEqual([dropped, 0]);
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

  describe('isimler (elle)', () => {
    const TABLE: Record<string, 'm' | 'f' | 'n'> = {
      Proja: 'f', Prebranac: 'm', Podvarak: 'm', Urnebes: 'm', Kulen: 'm', Pršuta: 'f', Kačamak: 'm', Pekmez: 'm', Šljivovica: 'f', Ražnjić: 'm',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = find(serbian);
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('hepsi cansız; çoğul-only yok', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(20);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true)).toEqual([]);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });

    it('podvarak kayan a ile çekilir (podvarka, podvarku, podvarkom); kačamak kayan a almaz', () => {
      const podvarak = find('Podvarak');
      const noun = getNounGender(podvarak.id, podvarak.serbian, podvarak.category)!;
      expect([noun.genitive, noun.locative, noun.instrumental]).toEqual(['podvarka', 'podvarku', 'podvarkom']);
      const kacamak = find('Kačamak');
      const plain = getNounGender(kacamak.id, kacamak.serbian, kacamak.category)!;
      expect([plain.genitive, plain.locative, plain.instrumental]).toEqual([undefined, undefined, undefined]);
    });
  });

  it('hiçbir isim hâl kalıbında değil', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  it('fiillerin şimdiki zamanı, geçmişi ve geleceği (elle)', () => {
    const TABLE: Record<string, { forms: string[]; past: [string, string]; future: string }> = {
      Puniti: { forms: ['punim', 'puniš', 'puni', 'punimo', 'punite', 'pune'], past: ['punio', 'punila'], future: 'puniću' },
      Zasladiti: { forms: ['zasladim', 'zasladiš', 'zasladi', 'zasladimo', 'zasladite', 'zaslade'], past: ['zasladio', 'zasladila'], future: 'zasladiću' },
    };
    for (const [serbian, expected] of Object.entries(TABLE)) {
      const word = find(serbian);
      const entry = getConjugation(word.id);
      expect([serbian, PERSONS.map(({ person }) => entry?.forms[person])]).toEqual([serbian, expected.forms]);
      const participle = getParticiple(word.id, serbian);
      expect([serbian, participle?.mSg, participle?.fSg, fusedFuture(word.id, serbian, 'ja')]).toEqual([serbian, ...expected.past, expected.future]);
    }
  });

  describe('sıfatların elle seçilmiş isimleri (yalnız dişil / nötr: dimljeni sir, masni sir belirli biçim ister)', () => {
    const PHRASES: Record<string, string[]> = {
      Dimljen: ['dimljena slanina', 'dimljena riba', 'dimljeno meso'],
      Mastan: ['masno meso', 'masna slanina', 'masna kobasica'],
      Začinjen: ['začinjeno meso', 'začinjena kobasica'],
    };

    it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (serbian, phrases) => {
      const word = find(serbian);
      const forms = getAdjectiveForms(word.id, word.serbian)!;
      const built = (adjectiveNounIds(word.id) ?? []).map((nounId) => {
        const noun = byId.get(nounId)!;
        const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
        return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
      });
      expect(built).toEqual(phrases);
    });
  });
});
