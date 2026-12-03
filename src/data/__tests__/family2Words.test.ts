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
 * 3 Aralık: `family2` partisi (50 kelime, 73. ünite "Šira Porodica"; Aralık kuyruğu D'nin sekizinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const FAMILY2_BY_LESSON: Record<string, readonly string[]> = {
  u73_l1: ['Rodbina', 'Strina', 'Ujna', 'Nećak', 'Sestrična', 'Prababa', 'Pradeda', 'Ličiti', 'Porodični', 'Na koga ličiš?'],
  u73_l2: ['Tast', 'Tašta', 'Šurak', 'Svastika', 'Dever', 'Zaova', 'Udati se', 'Oženiti se', 'Medeni mesec', 'Mladi par'],
  u73_l3: ['Polubrat', 'Polusestra', 'Očuh', 'Kuma', 'Krštenje', 'Trudnoća', 'Krstiti', 'Usvojiti', 'Usvojen', 'Čekati bebu'],
  u73_l4: ['Dečak', 'Devojčica', 'Blizanac', 'Starac', 'Starica', 'Roditi se', 'Odrasti', 'Ostariti', 'Stariji', 'Mlađi'],
  u73_l5: ['Smrt', 'Sahrana', 'Groblje', 'Umreti', 'Sahraniti', 'Pokojni', 'Moje saučešće', 'Počivaj u miru', 'Zlatna svadba', 'Porodično stablo'],
};

/** Temel aile ve hayat olayı kelimeleri family, life ve relationships'te: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'porodica', 'rođak', 'tetka', 'ujak', 'stric', 'unuk', 'unuka', 'supruga', 'suprug', 'brak', 'snaja', 'zet', 'verenik', 'kum',
  'svekrva', 'svekar', 'mladoženja', 'nevesta', 'venčanje', 'svadba', 'rođenje', 'detinjstvo', 'mladost', 'starost', 'odrastanje',
  'udovica', 'udovac', 'razvod', 'veridba', 'godišnjica', 'venčati se', 'beba', 'baka', 'deda', 'mladić', 'momak',
];

/**
 * Alınmayanlar: nećaka, rođaka ve maćeha (datif nećaki / nećaci, rođaki / rođaci, maćehi / maćesi tartışmalı; rođaci rođak'ın çoğuluyla da aynı),
 * verenica (verenik ile aynı çeviri), neoženjen (samac "bekâr" ile çakışır), trudna ve udata (yalnızca dişil biçimi var),
 * unučad (topluluk ismi, -ad çekimi), kumče (-et- gövdesi), predak (pretka: ses benzeşmesi), srodnik (rođak "akraba" ile çakışır).
 */
const DROPPED = ['nećaka', 'rođaka', 'maćeha', 'verenica', 'neoženjen', 'trudna', 'udata', 'unučad', 'kumče', 'predak', 'srodnik'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'family2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const find = (serbian: string) => byCategory.find((candidate) => candidate.serbian === serbian)!;
/** Parantez içi açıklama ("Cenaze (töreni)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()!.]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('geniş aile ve hayat olayları (u73)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u73')!;
    for (const [lessonId, words] of Object.entries(FAMILY2_BY_LESSON)) {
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

  it('var olan aile kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'family2']).toEqual([serbian, 1, false]);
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
      Rodbina: 'f', Pradeda: 'm', Tast: 'm', Šurak: 'm', Svastika: 'f', Očuh: 'm', Krštenje: 'n', Blizanac: 'm', Smrt: 'f', Groblje: 'n',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = find(serbian);
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('canlılar eril kişiler (pradeda -a ile, akuzatifi pradedu); çoğul-only yok', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(27);
      const animate = nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian);
      expect(animate).toEqual(['Nećak', 'Tast', 'Šurak', 'Dever', 'Polubrat', 'Očuh', 'Dečak', 'Blizanac', 'Starac']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem tastu", "Idem kod groblja" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: odrasti odrast-, umreti umr-; geri kalanı -i / -a fiilleri.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Ličiti: ['ličim', 'ličiš', 'liči', 'ličimo', 'ličite', 'liče'],
      'Udati se': ['udam se', 'udaš se', 'uda se', 'udamo se', 'udate se', 'udaju se'],
      'Oženiti se': ['oženim se', 'oženiš se', 'oženi se', 'oženimo se', 'oženite se', 'ožene se'],
      Krstiti: ['krstim', 'krstiš', 'krsti', 'krstimo', 'krstite', 'krste'],
      Usvojiti: ['usvojim', 'usvojiš', 'usvoji', 'usvojimo', 'usvojite', 'usvoje'],
      'Roditi se': ['rodim se', 'rodiš se', 'rodi se', 'rodimo se', 'rodite se', 'rode se'],
      Odrasti: ['odrastem', 'odrasteš', 'odraste', 'odrastemo', 'odrastete', 'odrastu'],
      Ostariti: ['ostarim', 'ostariš', 'ostari', 'ostarimo', 'ostarite', 'ostare'],
      Umreti: ['umrem', 'umreš', 'umre', 'umremo', 'umrete', 'umru'],
      Sahraniti: ['sahranim', 'sahraniš', 'sahrani', 'sahranimo', 'sahranite', 'sahrane'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const entry = getConjugation(find(serbian).id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  it('odrasti: odrastao / odrasla, odrašću; umreti: umro / umrla, umreću (*umreo, *odrasću)', () => {
    const odrasti = find('Odrasti');
    const umreti = find('Umreti');
    expect([getParticiple(odrasti.id, 'Odrasti')?.mSg, getParticiple(odrasti.id, 'Odrasti')?.fSg]).toEqual(['odrastao', 'odrasla']);
    expect([getParticiple(umreti.id, 'Umreti')?.mSg, getParticiple(umreti.id, 'Umreti')?.fSg]).toEqual(['umro', 'umrla']);
    expect([fusedFuture(odrasti.id, 'Odrasti', 'ja'), fusedFuture(umreti.id, 'Umreti', 'ja')]).toEqual(['odrašću', 'umreću']);
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Porodični: ['porodična kuća', 'porodični ručak', 'porodična fotografija', 'porodični praznik', 'porodična firma'],
      Usvojen: ['usvojen sin', 'usvojena ćerka', 'usvojeno dete'],
      Stariji: ['stariji brat', 'starija sestra', 'stariji sin', 'starija ćerka', 'starije dete'],
      Mlađi: ['mlađi brat', 'mlađa sestra', 'mlađi sin', 'mlađa ćerka', 'mlađe dete'],
      Pokojni: ['pokojni otac', 'pokojna majka', 'pokojni deda', 'pokojna baka', 'pokojni muž'],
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
 * 3 Aralık dil incelemesi: umreti insanlar için; hayvan için uginuti denir (*Riba umre bez vode).
 * Umreti perfektiftir: şimdiki zaman biçimi (elle: umrem … umru) "da"dan sonra gelir.
 */
it('umreti örneği bir insan hakkında ve şimdiki zaman biçimi "da" ile', () => {
  const umreti = find('Umreti');
  const words = umreti.exampleSerbianFull.toLowerCase().split(/[\s,.!?]+/).filter(Boolean);
  const PRESENT = ['umrem', 'umreš', 'umre', 'umremo', 'umrete', 'umru'];
  const index = words.findIndex((word) => PRESENT.includes(word));
  expect(index).toBeGreaterThan(0);
  expect(words[index - 1]).toBe('da');
  expect(words).not.toContain('riba');
  expect(words).not.toContain('mačka');
  expect(words).not.toContain('pas');
});
