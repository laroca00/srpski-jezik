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
 * 3 Aralık: `city2` partisi (50 kelime, 70. ünite "Grad i Infrastruktura"; Aralık kuyruğu D'nin beşinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const CITY2_BY_LESSON: Record<string, readonly string[]> = {
  u70_l1: ['Kružni tok', 'Ivičnjak', 'Rupa', 'Neravan', 'Obilaznica', 'Ćorsokak', 'Jednosmerna ulica', 'Saobraćajni znak', 'Radovi na putu', 'Asfaltirati'],
  u70_l2: ['Podvožnjak', 'Nadvožnjak', 'Pothodnik', 'Naplatna rampa', 'Kolovoz', 'Zakrčen', 'Preusmeriti', 'Kočiti', 'Trubiti', 'Parking mesto'],
  u70_l3: ['Biciklistička staza', 'Biciklista', 'Pešačka zona', 'Šetalište', 'Igralište', 'Javni toalet', 'Gradski prevoz', 'Autobuska stanica', 'Železnička stanica', 'Parkirati'],
  u70_l4: ['Gradilište', 'Dizalica', 'Bager', 'Srušiti', 'Toranj', 'Soliter', 'Graditi', 'Stambeni', 'Poštansko sanduče', 'Oglasna tabla'],
  u70_l5: ['Kanalizacija', 'Vodovod', 'Bandera', 'Ulična rasveta', 'Osvetljen', 'Hidrant', 'Kontejner', 'Komunalni', 'Gradonačelnik', 'Vatrogasna stanica'],
};

/** Şehrin temel kelimeleri city, directions ve journeys'te: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'pešački prelaz', 'semafor', 'trotoar', 'raskrsnica', 'tramvaj', 'stajalište', 'most', 'tunel', 'parking', 'autoput', 'gužva', 'skretanje',
  'fontana', 'spomenik', 'trg', 'predgrađe', 'naselje', 'zgrada', 'bulevar', 'stanica', 'pumpa', 'komšiluk', 'preći', 'skrenuti', 'saobraćaj',
  'pešak', 'znak', 'prolaz', 'ograda', 'linija', 'pokretne stepenice', 'stanar', 'blokirati', 'gradski', 'prometan', 'putokaz',
];

/**
 * Alınmayanlar: ćošak (ugao), benzinska pumpa (pumpa "petrol station"), kvart ("semt" naselje'de), stanovnik (stanar "resident"),
 * zakrčiti (blokirati "to block"), podzemni prolaz (pothodnik), kej (instrumentali kararsız), metro (Belgrad'da yok, -o ile eril).
 */
const DROPPED = ['ćošak', 'benzinska pumpa', 'kvart', 'stanovnik', 'zakrčiti', 'podzemni prolaz', 'kej', 'metro'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'city2');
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

describe('şehir altyapısı (u70)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u70')!;
    for (const [lessonId, words] of Object.entries(CITY2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('22 isim, 7 fiil, 5 sıfat, 16 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([22, 7, 5, 16]);
  });

  it('var olan şehir kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'city2']).toEqual([serbian, 1, false]);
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
      Podvožnjak: 'm', Gradilište: 'n', Kanalizacija: 'f', Bandera: 'f', Soliter: 'm', Rupa: 'f', Gradonačelnik: 'm', Igralište: 'n', Biciklista: 'm', Toranj: 'm', Ćorsokak: 'm',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('yalnızca gradonačelnik canlı (biciklista -a ile çekilir: biciklistu); hiçbiri çoğul-only değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(22);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian)).toEqual(['Gradonačelnik']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem hidrant", "Idem kod gradonačelnika" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Parkirati: ['parkiram', 'parkiraš', 'parkira', 'parkiramo', 'parkirate', 'parkiraju'],
      Srušiti: ['srušim', 'srušiš', 'sruši', 'srušimo', 'srušite', 'sruše'],
      Asfaltirati: ['asfaltiram', 'asfaltiraš', 'asfaltira', 'asfaltiramo', 'asfaltirate', 'asfaltiraju'],
      Preusmeriti: ['preusmerim', 'preusmeriš', 'preusmeri', 'preusmerimo', 'preusmerite', 'preusmere'],
      Graditi: ['gradim', 'gradiš', 'gradi', 'gradimo', 'gradite', 'grade'],
      Kočiti: ['kočim', 'kočiš', 'koči', 'kočimo', 'kočite', 'koče'],
      Trubiti: ['trubim', 'trubiš', 'trubi', 'trubimo', 'trubite', 'trube'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Komunalni: ['komunalni problem', 'komunalna policija', 'komunalna taksa'],
      Zakrčen: ['zakrčena ulica', 'zakrčen put', 'zakrčen most', 'zakrčen ulaz', 'zakrčen prolaz'],
      Osvetljen: ['osvetljena ulica', 'osvetljen trg', 'osvetljen park', 'osvetljen most'],
      Neravan: ['neravan put', 'neravan trotoar', 'neravna ulica', 'neravan pod'],
      Stambeni: ['stambena zgrada', 'stambeno naselje', 'stambeni kredit'],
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
