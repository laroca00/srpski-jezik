import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { NEW_PERSON_IDS, NEW_THING_IDS, NEW_TOPIC_IDS } from '@data/caseRolesData';
import { SITUATION_PLACE_IDS } from '@data/locativeData';
import { TRANSPORT_IDS } from '@data/instrumentalData';
import { adjectivePhrase } from '@utils/adjective';
import { getLessonIntro } from '@data/lessonIntroData';

/**
 * 3 Aralık: `chores` partisi (50 kelime, 67. ünite "Kućni Poslovi"; Aralık kuyruğu D'nin ikinci partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const CHORES_BY_LESSON: Record<string, readonly string[]> = {
  u67_l1: ['Čišćenje', 'Prljavština', 'Paučina', 'Mesti', 'Ribati', 'Dezinfikovati', 'Glancati', 'Brisati prašinu', 'Prašnjav', 'Blistav'],
  u67_l2: ['Mrvica', 'Kamenac', 'Izbeljivač', 'Gumene rukavice', 'Mašina za sudove', 'Prati sudove', 'Isprati', 'Lepljiv', 'Postaviti sto', 'Temeljno'],
  u67_l3: ['Štipaljka', 'Vešalica', 'Vešeraj', 'Korpa za veš', 'Daska za peglanje', 'Prati veš', 'Složiti', 'Izgužvan', 'Ispeglan', 'Mirisan'],
  u67_l4: ['Kućni poslovi', 'Domaćinstvo', 'Ostava', 'Džoger', 'Đubrovnik', 'Vreća za smeće', 'Iznositi đubre', 'Raspremiti sto', 'Skloniti', 'Pokupiti'],
  u67_l5: ['Kosilica', 'Lopata', 'Korov', 'Travnjak', 'Ljubimac', 'Kositi travu', 'Provetriti', 'Vlažan', 'Smrdljiv', 'Red je na tebe!'],
};

/** Ev işinin temel kelimeleri önceki ünitelerde: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'usisavati', 'usisivač', 'prašina', 'sudopera', 'peglati', 'pegla', 'sušilica', 'omekšivač', 'đubre', 'smeće', 'kanta', 'metla', 'krpa', 'sunđer',
  'kofa', 'deterdžent', 'sredstvo', 'veš', 'veš-mašina', 'posuđe', 'lavor', 'nered', 'red', 'prljav', 'mrlja', 'okačiti', 'domaćica', 'čistiti',
  'prati', 'oprati', 'brisati', 'sušiti', 'zalivati', 'spremati', 'spremanje', 'pranje', 'nameštati', 'uredan', 'neuredan', 'otirač', 'kecelja',
];

/**
 * Alınmayanlar: fleka (mrlja ile eşanlamlı), usisati ve obrisati (usisavati / brisati ile görünüş çifti, çeviri aynı), srediti ve
 * pospremiti (spremati ile "toplamak"), namestiti krevet (nameštati "yatağı toplamak" zaten var), grablje
 * (çoğul-only), slagati ("yalan söylemek" anlamı da var; yerine složiti).
 */
const DROPPED = ['fleka', 'usisati', 'obrisati', 'srediti', 'pospremiti', 'namestiti krevet', 'grablje', 'slagati'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'chores');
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

describe('ev işleri (u67)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u67')!;
    for (const [lessonId, words] of Object.entries(CHORES_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('18 isim, 9 fiil, 8 sıfat, 1 zarf, 14 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('adverb'), count('phrase')]).toEqual([18, 9, 8, 1, 14]);
  });

  it('var olan ev işi kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'chores']).toEqual([serbian, 1, false]);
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
      Čišćenje: 'n', Štipaljka: 'f', Džoger: 'm', Đubrovnik: 'm', Izbeljivač: 'm', Korov: 'm', Travnjak: 'm', Ljubimac: 'm', Domaćinstvo: 'n',
      Kamenac: 'm', Vešeraj: 'm', Ostava: 'f',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('yalnızca ljubimac canlı (Imam ljubimca); hiçbiri çoğul-only değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(18);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian)).toEqual(['Ljubimac']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem paučinu", "Idem kod ljubimca" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: mesti met-, isprati isper- (prati → perem gibi), dezinfikovati -uj-.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Mesti: ['metem', 'meteš', 'mete', 'metemo', 'metete', 'metu'],
      Provetriti: ['provetrim', 'provetriš', 'provetri', 'provetrimo', 'provetrite', 'provetre'],
      Ribati: ['ribam', 'ribaš', 'riba', 'ribamo', 'ribate', 'ribaju'],
      Složiti: ['složim', 'složiš', 'složi', 'složimo', 'složite', 'slože'],
      Pokupiti: ['pokupim', 'pokupiš', 'pokupi', 'pokupimo', 'pokupite', 'pokupe'],
      Skloniti: ['sklonim', 'skloniš', 'skloni', 'sklonimo', 'sklonite', 'sklone'],
      Dezinfikovati: ['dezinfikujem', 'dezinfikuješ', 'dezinfikuje', 'dezinfikujemo', 'dezinfikujete', 'dezinfikuju'],
      Isprati: ['isperem', 'ispereš', 'ispere', 'isperemo', 'isperete', 'isperu'],
      Glancati: ['glancam', 'glancaš', 'glanca', 'glancamo', 'glancate', 'glancaju'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Lepljiv: ['lepljiv sto', 'lepljiv pod', 'lepljiva šolja', 'lepljiva kašika', 'lepljiva ruka'],
      Blistav: ['blistav pod', 'blistav prozor', 'blistava kuhinja', 'blistavo kupatilo', 'blistavo ogledalo'],
      Vlažan: ['vlažna krpa', 'vlažan peškir', 'vlažan pod', 'vlažna kosa'],
      Prašnjav: ['prašnjava polica', 'prašnjav sto', 'prašnjav ormar', 'prašnjavo ogledalo', 'prašnjav prozor'],
      Izgužvan: ['izgužvana košulja', 'izgužvana haljina', 'izgužvana suknja', 'izgužvan džemper', 'izgužvan čaršav'],
      Ispeglan: ['ispeglana košulja', 'ispeglana haljina', 'ispeglana suknja', 'ispeglan čaršav'],
      Smrdljiv: ['smrdljiva čarapa', 'smrdljivo đubre', 'smrdljiv sir', 'smrdljiva kanta'],
      Mirisan: ['mirisan sapun', 'mirisno cveće', 'mirisna posteljina', 'mirisan čaj'],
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

/**
 * 5 Aralık dil incelemesi: varlık bildiren "ima" (there is) kütle isimlerini genitifte ister:
 * "ima paučine / prljavštine / kamenca / korova", *"Ima paučina iznad prozora".
 * Yalın biçimler elle yazıldı.
 */
describe('u67 ders girişleri: "ima"dan sonra kütle ismi genitifte', () => {
  const NOMINATIVE_MASS = new Set(['paučina', 'prljavština', 'kamenac', 'korov', 'prašina', 'vlaga']);
  const tokens = (sentence: string) => sentence.toLowerCase().split(/[\s,.!?;:]+/).filter(Boolean);

  it.each(['u67_l1', 'u67_l2', 'u67_l3', 'u67_l4', 'u67_l5'])('%s', (lessonId) => {
    const intro = getLessonIntro(lessonId);
    expect(intro).toBeDefined();
    const sentences = [...(intro?.examples ?? []), ...(intro?.dialogue ?? [])].map((line) => line.serbian);
    for (const sentence of sentences) {
      const words = tokens(sentence);
      words.forEach((word, index) => {
        if (word !== 'ima') return;
        const following = words.slice(index + 1, index + 3);
        expect({ sentence, mass: following.filter((next) => NOMINATIVE_MASS.has(next)) }).toEqual({ sentence, mass: [] });
      });
    }
  });
});
