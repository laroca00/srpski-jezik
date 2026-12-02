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
 * 2 Aralık: `body2` partisi (41 kelime, 65. ünite "Ljudsko Telo"; sahibin isteği: vücut bütünüyle).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const BODY2_BY_LESSON: Record<string, readonly string[]> = {
  u65_l1: ['Obrva', 'Trepavica', 'Čelo', 'Obraz', 'Brada', 'Usna', 'Vilica', 'Slepoočnica', 'Potiljak', 'Lobanja'],
  u65_l2: ['Telo', 'Lakat', 'Ručni zglob', 'Dlan', 'Pesnica', 'Palac', 'Nokat', 'Pazuh', 'Mahati', 'Češati se'],
  u65_l3: ['Grudi', 'Rebro', 'Struk', 'Kuk', 'Pupak', 'Butina', 'Skočni zglob', 'Peta', 'Stopalo', 'Nožni prst'],
  u65_l4: ['Mozak', 'Pluća', 'Vena', 'Zevati', 'Klimati', 'Treptati', 'Ćelav', 'Kovrdžav', 'Pegav', 'Bradat', 'Mišićav'],
};

/** Vücudun temel kelimeleri önceki ünitelerde: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'glava', 'ruka', 'noga', 'uho', 'usta', 'nos', 'kosa', 'srce', 'lice', 'vrat', 'leđa', 'prst', 'koleno', 'koža', 'zub', 'rame',
  'stomak', 'grlo', 'krv', 'jetra', 'bubreg', 'kost', 'zglob', 'kičma', 'mišić', 'disati',
];

/**
 * Alınmayanlar: članak (ayak bileği) "Makale" anlamıyla zaten var, yerine skočni zglob; šaka İngilizcede "Hand" ile ruka'yla
 * çakışıyor, yerine dlan ve pesnica; trbuh "karın" stomak'la, želudac "mide" stomak'la çakışıyor; jezik (dil) "Dil / Language"
 * ile aynı yazılıyor.
 */
const DROPPED = ['šaka', 'trbuh', 'želudac'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'body2');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
/** Parantez içi açıklama ("Peta (of the foot)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('insan vücudu (u65)', () => {
  it('41 kelime, dört derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u65')!;
    for (const [lessonId, words] of Object.entries(BODY2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(41);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('temel vücut kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'body2']).toEqual([serbian, 1, false]);
    }
    for (const dropped of DROPPED) {
      expect([dropped, bySerbian(dropped).length]).toEqual([dropped, 0]);
    }
    expect(bySerbian('članak').map((word) => word.english)).toEqual(['Article']);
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
    // pluća çoğul-only nötr, grudi çoğul-only dişil (istisna); kayan a'lı erillerin yalın hâli ünsüzle biter.
    const TABLE: Record<string, ['m' | 'f' | 'n', boolean]> = {
      Pluća: ['n', true], Grudi: ['f', true], Telo: ['n', false], Brada: ['f', false], Lakat: ['m', false], Mozak: ['m', false], Stopalo: ['n', false], Slepoočnica: ['f', false],
    };

    it.each(Object.entries(TABLE))('%s', (serbian, [gender, pluralOnly]) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const noun = getNounGender(word.id, word.serbian, word.category);
      expect([noun?.gender, noun?.pluralOnly === true]).toEqual([gender, pluralOnly]);
    });

    it('hiçbiri canlı değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(28);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true)).toEqual([]);
    });
  });

  it('beden parçaları hiçbir hâl kalıbında değil ("Kupujem lakat", "Pričamo o pupku" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: h → š (mahati), t → ć (treptati), s → š (češati se), üçü -ati düz.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      body2_029: ['zevam', 'zevaš', 'zeva', 'zevamo', 'zevate', 'zevaju'],
      body2_030: ['mašem', 'mašeš', 'maše', 'mašemo', 'mašete', 'mašu'],
      body2_031: ['klimam', 'klimaš', 'klima', 'klimamo', 'klimate', 'klimaju'],
      body2_032: ['trepćem', 'trepćeš', 'trepće', 'trepćemo', 'trepćete', 'trepću'],
      body2_033: ['češem se', 'češeš se', 'češe se', 'češemo se', 'češete se', 'češu se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      body2_034: ['ćelav otac', 'ćelav muž', 'ćelav deda', 'ćelava glava'],
      body2_035: ['kovrdžava kosa', 'kovrdžav brat', 'kovrdžava sestra', 'kovrdžavo dete'],
      body2_036: ['pegavo lice', 'pegava devojka', 'pegav momak', 'pegavo dete'],
      body2_037: [],
      body2_038: ['mišićavo telo', 'mišićava ruka', 'mišićava noga', 'mišićav momak'],
    };

    it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
      const forms = getAdjectiveForms(id, byId.get(id)!.serbian)!;
      const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
        const noun = byId.get(nounId)!;
        const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
        return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
      });
      expect(built).toEqual(phrases);
    });
  });
});
