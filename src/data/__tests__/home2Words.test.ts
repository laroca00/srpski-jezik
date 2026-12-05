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
import { getLessonIntro } from '@data/lessonIntroData';

/**
 * 3 Aralık: `home2` partisi (50 kelime, 74. ünite "Popravke u Kući"; Aralık kuyruğu D'nin dokuzuncu partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const HOME2_BY_LESSON: Record<string, readonly string[]> = {
  u74_l1: ['Bušilica', 'Testera', 'Libela', 'Burgija', 'Tipl', 'Bušiti', 'Zašrafiti', 'Zakucati', 'Francuski ključ', 'Kutija za alat'],
  u74_l2: ['Slavina', 'Ventil', 'Vodoinstalater', 'Oluk', 'Curiti', 'Odvrnuti', 'Vodootporan', 'Labav', 'Slavina curi', 'Zvati majstora'],
  u74_l3: ['Osigurač', 'Žica', 'Električar', 'Montirati', 'Električni', 'Metalni', 'Pokvaren', 'Produžni kabl', 'Nestalo je struje', 'Kratak spoj'],
  u74_l4: ['Valjak', 'Kreč', 'Gips', 'Silikon', 'Pukotina', 'Vlaga', 'Moler', 'Farba', 'Zalepiti', 'Brusni papir'],
  u74_l5: ['Stolar', 'Keramičar', 'Cigla', 'Malter', 'Izolacija', 'Rastaviti', 'Sastaviti', 'Renovirati', 'Kao nov', 'Pod garancijom'],
};

/** Temel alet ve tamir kelimeleri technology, household, furniture ve home'da: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'šrafciger', 'čekić', 'ekser', 'šraf', 'merdevine', 'lepak', 'sijalica', 'utičnica', 'prekidač', 'kabl', 'alat', 'bojler', 'radijator',
  'odvod', 'pločica', 'parket', 'plafon', 'krov', 'zid', 'majstor', 'kvar', 'popraviti', 'farbati', 'kvaka', 'struja', 'česma', 'garancija',
];

/**
 * Alınmayanlar: zavrtanj (šraf ile "vida"), klešta (nötr çoğul-only), cev ve buđ (instrumental cevi / cevlju, buđi / buđu: iki doğru biçim),
 * šarka (datif šarki / šarci tartışmalı), zameniti (promeniti ile eşanlamlı; shopping2'de de atılmıştı), zapušen (zakrčen "tıkalı" ile çakışır),
 * krečiti ve zategnuti (yer kalmadı; kreč ve odvrnuti yeterli), zaptivka (datif tartışmalı), beton (İngilizcesi "concrete" konkretan ile çakışır; yerine malter).
 */
const DROPPED = ['zavrtanj', 'klešta', 'cev', 'buđ', 'šarka', 'zameniti', 'zapušen', 'krečiti', 'zategnuti', 'zaptivka', 'beton'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'home2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const find = (serbian: string) => byCategory.find((candidate) => candidate.serbian === serbian)!;
/** Parantez içi açıklama ("Batarya (musluk)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()!.]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('ev aletleri ve tamir (u74)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u74')!;
    for (const [lessonId, words] of Object.entries(HOME2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('25 isim, 10 fiil, 5 sıfat, 10 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([25, 10, 5, 10]);
  });

  it('var olan alet kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'home2']).toEqual([serbian, 1, false]);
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
      Bušilica: 'f', Valjak: 'm', Osigurač: 'm', Slavina: 'f', Kreč: 'm', Vlaga: 'f', Cigla: 'f', Izolacija: 'f', Tipl: 'm', Oluk: 'm',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = find(serbian);
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('canlılar yalnızca usta adları; çoğul-only yok', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(25);
      const animate = nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian);
      expect(animate).toEqual(['Električar', 'Vodoinstalater', 'Moler', 'Stolar', 'Keramičar']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });

    it('valjak kayan a ile çekilir (valjka, valjku, valjkom), akuzatif yalınla aynı', () => {
      const word = find('Valjak');
      const noun = getNounGender(word.id, word.serbian, word.category)!;
      expect([noun.genitive, noun.locative, noun.instrumental, noun.accusative]).toEqual(['valjka', 'valjku', 'valjkom', undefined]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem moleru", "Idem kod oluka" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: odvrnuti -nuti (-nu- düşer), montirati / renovirati -irati, geri kalanı -i / -a fiilleri.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Bušiti: ['bušim', 'bušiš', 'buši', 'bušimo', 'bušite', 'buše'],
      Curiti: ['curim', 'curiš', 'curi', 'curimo', 'curite', 'cure'],
      Zalepiti: ['zalepim', 'zalepiš', 'zalepi', 'zalepimo', 'zalepite', 'zalepe'],
      Zašrafiti: ['zašrafim', 'zašrafiš', 'zašrafi', 'zašrafimo', 'zašrafite', 'zašrafe'],
      Odvrnuti: ['odvrnem', 'odvrneš', 'odvrne', 'odvrnemo', 'odvrnete', 'odvrnu'],
      Rastaviti: ['rastavim', 'rastaviš', 'rastavi', 'rastavimo', 'rastavite', 'rastave'],
      Montirati: ['montiram', 'montiraš', 'montira', 'montiramo', 'montirate', 'montiraju'],
      Sastaviti: ['sastavim', 'sastaviš', 'sastavi', 'sastavimo', 'sastavite', 'sastave'],
      Zakucati: ['zakucam', 'zakucaš', 'zakuca', 'zakucamo', 'zakucate', 'zakucaju'],
      Renovirati: ['renoviram', 'renoviraš', 'renovira', 'renoviramo', 'renovirate', 'renoviraju'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const entry = getConjugation(find(serbian).id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  it('odvrnuti: odvrnuo / odvrnula, odvrnuću; curiti: curio, curiću (hepsi kuraldan)', () => {
    const odvrnuti = find('Odvrnuti');
    const curiti = find('Curiti');
    expect([getParticiple(odvrnuti.id, 'Odvrnuti')?.mSg, getParticiple(odvrnuti.id, 'Odvrnuti')?.fSg]).toEqual(['odvrnuo', 'odvrnula']);
    expect(getParticiple(curiti.id, 'Curiti')?.mSg).toBe('curio');
    expect([fusedFuture(odvrnuti.id, 'Odvrnuti', 'ja'), fusedFuture(curiti.id, 'Curiti', 'ja')]).toEqual(['odvrnuću', 'curiću']);
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Pokvaren: ['pokvaren frižider', 'pokvaren telefon', 'pokvaren lift', 'pokvarena bušilica', 'pokvarena slavina'],
      Labav: ['labav šraf', 'labava kvaka', 'labav ekser', 'labav tipl'],
      Vodootporan: ['vodootporna farba', 'vodootporan silikon', 'vodootporan telefon', 'vodootporna jakna'],
      Električni: ['električna bušilica', 'električna testera', 'električni šporet', 'električni bojler'],
      Metalni: ['metalna kutija', 'metalna stolica', 'metalni sto'],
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

/**
 * 3 Aralık dil incelemesi: bitmiş (perfektif) fiilin şimdiki zamanı tek başına "şu an yapıyorum" demez;
 * ders girişinde "da"dan sonra gelmeli ("Moram da zakucam ekser", *"Zakucam ekser čekićem").
 * Biçimler elle yazıldı.
 */
describe('u74 ders girişleri: perfektif şimdiki zaman yalnızca "da" ile', () => {
  const PERFECTIVE_PRESENT = new Set([
    'zakucam', 'zakucaš', 'zakuca', 'zakucamo', 'zakucate', 'zakucaju',
    'zašrafim', 'zašrafiš', 'zašrafi', 'zašrafimo', 'zašrafite', 'zašrafe',
    'zalepim', 'zalepiš', 'zalepi', 'zalepimo', 'zalepite', 'zalepe',
    'odvrnem', 'odvrneš', 'odvrne', 'odvrnemo', 'odvrnete', 'odvrnu',
    'rastavim', 'rastaviš', 'rastavi', 'rastavimo', 'rastavite', 'rastave',
    'sastavim', 'sastaviš', 'sastavi', 'sastavimo', 'sastavite', 'sastave',
  ]);
  const tokens = (sentence: string) => sentence.toLowerCase().split(/[\s,.!?;:]+/).filter(Boolean);

  it.each(['u74_l1', 'u74_l2', 'u74_l3', 'u74_l4', 'u74_l5'])('%s', (lessonId) => {
    const intro = getLessonIntro(lessonId);
    expect(intro).toBeDefined();
    const sentences = [...(intro?.examples ?? []), ...(intro?.dialogue ?? [])].map((line) => line.serbian);
    for (const sentence of sentences) {
      const words = tokens(sentence);
      words.forEach((word, index) => {
        if (PERFECTIVE_PRESENT.has(word)) expect(`${sentence}: ${words[index - 1]}`).toBe(`${sentence}: da`);
      });
    }
  });
});
