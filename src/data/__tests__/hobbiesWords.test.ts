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
 * 3 Aralık: `hobbies` partisi (50 kelime, 72. ünite "Hobiji"; Aralık kuyruğu D'nin yedinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const HOBBIES_BY_LESSON: Record<string, readonly string[]> = {
  u72_l1: ['Šah', 'Figura', 'Partija', 'Potez', 'Protivnik', 'Turnir', 'Pobednik', 'Šahovski', 'Kartati se', 'Ko je na potezu?'],
  u72_l2: ['Pletenje', 'Vez', 'Klupko', 'Keramika', 'Glina', 'Zanat', 'Plesti', 'Heklati', 'Šiti', 'Ručni rad'],
  u72_l3: ['Pecanje', 'Udica', 'Mamac', 'Jahanje', 'Ronjenje', 'Jedrenje', 'Pecati', 'Jahati', 'Roniti', 'Štap za pecanje'],
  u72_l4: ['Kolekcionar', 'Akvarijum', 'Golub', 'Bilijar', 'Kockica', 'Gajiti', 'Poštanska marka', 'Sakupljati marke', 'Ukrštene reči', 'Društvena igra'],
  u72_l5: ['Klub', 'Član', 'Bend', 'Učlaniti se', 'Opustiti se', 'Amaterski', 'Omiljeni', 'Zabavan', 'Spretan', 'Čime se baviš?'],
};

/** Temel boş zaman kelimeleri freetime, sport, culture, travel2 ve household'da: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'hobi', 'slobodno vreme', 'slagalica', 'ples', 'plesati', 'gitara', 'harmonika', 'šetnja', 'izlet', 'piknik', 'igra', 'igrica', 'zbirka',
  'planinarenje', 'planinar', 'kamp', 'šator', 'kampovati', 'crtati', 'svirati', 'pevati', 'slikati', 'sakupljati', 'uživati', 'odmarati se',
  'vuna', 'igla', 'konac', 'kviz', 'hor', 'proba', 'radionica', 'teretana', 'zanimljiv', 'dosadan', 'kreativan', 'slobodan', 'zabava',
];

/**
 * Alınmayanlar: zagonetka (datifte zagonetki / zagoneci tartışmalı), varati (prepisivati "kopya çekmek" ile aynı çeviri),
 * skupljati (sakupljati ile eşanlamlı), kurs (obuka "kurs" ile çakışır), pikado ve karaoke (çekimi kararsız),
 * grnčarija (keramika ile aynı şık).
 */
const DROPPED = ['zagonetka', 'varati', 'skupljati', 'kurs', 'pikado', 'karaoke', 'grnčarija'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'hobbies');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const find = (serbian: string) => byCategory.find((candidate) => candidate.serbian === serbian)!;
/** Parantez içi açıklama ("Yem (balık için)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()!.]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('hobiler ve boş zaman (u72)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u72')!;
    for (const [lessonId, words] of Object.entries(HOBBIES_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('27 isim, 10 fiil, 5 sıfat, 8 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([27, 10, 5, 8]);
  });

  it('var olan boş zaman kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'hobbies']).toEqual([serbian, 1, false]);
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
      Šah: 'm', Partija: 'f', Pletenje: 'n', Vez: 'm', Klupko: 'n', Zanat: 'm', Mamac: 'm', Kockica: 'f', Član: 'm', Bend: 'm',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = find(serbian);
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('canlılar yalnızca kişiler ve güvercin; çoğul-only yok', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(27);
      const animate = nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian);
      expect(animate).toEqual(['Protivnik', 'Pobednik', 'Kolekcionar', 'Golub', 'Član']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem pobednika", "Idem kod mamca" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: plesti plet-, šiti -j- (piti gibi), jahati h → š (pisati → pišem gibi).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      'Kartati se': ['kartam se', 'kartaš se', 'karta se', 'kartamo se', 'kartate se', 'kartaju se'],
      Plesti: ['pletem', 'pleteš', 'plete', 'pletemo', 'pletete', 'pletu'],
      Heklati: ['heklam', 'heklaš', 'hekla', 'heklamo', 'heklate', 'heklaju'],
      Šiti: ['šijem', 'šiješ', 'šije', 'šijemo', 'šijete', 'šiju'],
      Pecati: ['pecam', 'pecaš', 'peca', 'pecamo', 'pecate', 'pecaju'],
      Jahati: ['jašem', 'jašeš', 'jaše', 'jašemo', 'jašete', 'jašu'],
      Roniti: ['ronim', 'roniš', 'roni', 'ronimo', 'ronite', 'rone'],
      Gajiti: ['gajim', 'gajiš', 'gaji', 'gajimo', 'gajite', 'gaje'],
      'Učlaniti se': ['učlanim se', 'učlaniš se', 'učlani se', 'učlanimo se', 'učlanite se', 'učlane se'],
      'Opustiti se': ['opustim se', 'opustiš se', 'opusti se', 'opustimo se', 'opustite se', 'opuste se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const entry = getConjugation(find(serbian).id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  it('plesti: geçmiş pleo / plela, gelecek plešću (mesti gibi; *plesao, *plesću)', () => {
    const plesti = find('Plesti');
    expect([getParticiple(plesti.id, 'Plesti')?.mSg, getParticiple(plesti.id, 'Plesti')?.fSg]).toEqual(['pleo', 'plela']);
    expect(fusedFuture(plesti.id, 'Plesti', 'ja')).toBe('plešću');
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Šahovski: ['šahovski klub', 'šahovski turnir', 'šahovska figura', 'šahovska partija'],
      Amaterski: ['amaterski bend', 'amaterski klub', 'amaterski turnir', 'amaterska predstava'],
      Omiljeni: ['omiljena igra', 'omiljeni film', 'omiljena pesma', 'omiljeni hobi'],
      Zabavan: ['zabavna igra', 'zabavan film', 'zabavna žurka', 'zabavna predstava'],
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

    it('spretan yalnızca kişilerle (aile + dete): spretno dete', () => {
      const word = find('Spretan');
      const nouns = (adjectiveNounIds(word.id) ?? []).map((id) => byId.get(id)!.serbian);
      expect(nouns).toContain('Dete');
      expect(nouns).toContain('Baka');
    });
  });
});
