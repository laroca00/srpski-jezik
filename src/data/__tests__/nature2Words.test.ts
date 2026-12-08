import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { NEW_PERSON_IDS, NEW_THING_IDS, NEW_TOPIC_IDS } from '@data/caseRolesData';
import { SITUATION_PLACE_IDS } from '@data/locativeData';
import { TRANSPORT_IDS } from '@data/instrumentalData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 3 Aralık: `nature2` partisi (50 kelime, 71. ünite "Zemlja i Predeli"; Aralık kuyruğu D'nin altıncı partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const NATURE2_BY_LESSON: Record<string, readonly string[]> = {
  u71_l1: ['Visoravan', 'Klisura', 'Greben', 'Padina', 'Glečer', 'Lavina', 'Strm', 'Šumovit', 'Planinski venac', 'Nadmorska visina'],
  u71_l2: ['Ušće', 'Delta', 'Močvara', 'Rečno korito', 'Slatka voda', 'Teći', 'Ulivati se', 'Izliti se', 'Dubok', 'Plitak'],
  u71_l3: ['Zaliv', 'Poluostrvo', 'Rt', 'Moreuz', 'Šljunak', 'Plima', 'Oseka', 'Morska struja', 'Stenovit', 'Peskovit'],
  u71_l4: ['Kontinent', 'Ravnica', 'Prašuma', 'Dina', 'Oaza', 'Tropski', 'Severni pol', 'Južni pol', 'Ledeno doba', 'Isušiti se'],
  u71_l5: ['Lava', 'Krater', 'Livada', 'Plodan', 'Ravan', 'Šumski požar', 'Divlja priroda', 'Izlazak sunca', 'Zalazak sunca', 'Planinska staza'],
};

/** Temel yer şekilleri nature, journeys, environment ve travel2'de: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'vulkan', 'kanjon', 'dolina', 'planina', 'brdo', 'vrh', 'stena', 'pećina', 'jezero', 'potok', 'reka', 'vodopad', 'uvala', 'ostrvo', 'obala',
  'plaža', 'pesak', 'pustinja', 'šuma', 'led', 'zemljotres', 'poplava', 'suša', 'talas', 'okean', 'more', 'geografija', 'polje', 'kamen',
  'nacionalni park', 'pejzaž', 'priroda', 'požar', 'topiti se', 'penjati se', 'uzak', 'širok',
];

/** Alınmayanlar: njiva (polje "tarla"), litica ve ponor (stena "uçurum" ile karışır), kvart / kej (city2'de de alınmadı), pol (cinsiyet anlamı da var; öbek olarak alındı). */
const DROPPED = ['njiva', 'litica', 'ponor', 'pol'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'nature2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
/** Parantez içi açıklama ("İyimser (kişi)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()!.]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('coğrafya ve yer şekilleri (u71)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u71')!;
    for (const [lessonId, words] of Object.entries(NATURE2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('24 isim, 4 fiil, 9 sıfat, 13 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([24, 4, 9, 13]);
  });

  it('var olan doğa kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'nature2']).toEqual([serbian, 1, false]);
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
      Visoravan: 'f', Klisura: 'f', Greben: 'm', Ušće: 'n', Poluostrvo: 'n', Rt: 'm', Šljunak: 'm', Glečer: 'm', Oseka: 'f', Kontinent: 'm', Livada: 'f',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('hiçbiri canlı ya da çoğul-only değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(24);
      const flagged = nouns.filter((word) => {
        const noun = getNounGender(word.id, word.serbian, word.category);
        return noun?.pluralOnly === true || noun?.animate === true;
      });
      expect(flagged).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem lavu", "Idem kod glečera" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: teći teč- / tek- (peći gibi), izliti se -j- (piti gibi).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Teći: ['tečem', 'tečeš', 'teče', 'tečemo', 'tečete', 'teku'],
      'Ulivati se': ['ulivam se', 'ulivaš se', 'uliva se', 'ulivamo se', 'ulivate se', 'ulivaju se'],
      'Izliti se': ['izlijem se', 'izliješ se', 'izlije se', 'izlijemo se', 'izlijete se', 'izliju se'],
      'Isušiti se': ['isušim se', 'isušiš se', 'isuši se', 'isušimo se', 'isušite se', 'isuše se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Stenovit: ['stenovita obala', 'stenovita planina', 'stenovito ostrvo', 'stenovit put'],
      Peskovit: ['peskovita plaža', 'peskovita obala', 'peskovit put'],
      Strm: ['strm put', 'strma ulica', 'strmo brdo'],
      Ravan: ['ravan put', 'ravan pod', 'ravno polje', 'ravna ulica'],
      Dubok: ['duboko jezero', 'duboka reka', 'duboko more', 'dubok tanjir'],
      Plitak: ['plitko jezero', 'plitka reka', 'plitko more', 'plitak tanjir'],
      Tropski: ['tropska šuma', 'tropsko ostrvo', 'tropski dan'],
      Plodan: ['plodno polje', 'plodna dolina', 'plodna godina'],
      Šumovit: ['šumovito brdo', 'šumovita planina', 'šumovito ostrvo'],
    };

    it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (serbian, phrases) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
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

/** 3 Aralık dil incelemesi: klisura bir vadi (gorge), dağ geçidi (prevoj, "mountain pass") değil. Çeviri elle. */
it('klisura "Sarp vadi" olarak çevrilir, "dağ geçidi" olarak değil', () => {
  const [klisura] = bySerbian('klisura');
  expect(klisura.turkish).toBe('Sarp vadi');
  expect(klisura.english).toBe('Gorge');
  expect(`${klisura.turkish} ${klisura.exampleTurkishFull}`.toLowerCase()).not.toContain('geçid');
});
