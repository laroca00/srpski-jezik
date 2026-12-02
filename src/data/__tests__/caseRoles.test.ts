import { NEW_PERSON_IDS, NEW_THING_IDS, NEW_TOPIC_IDS } from '@data/caseRolesData';
import { SITUATION_PLACE_IDS, locativePreposition } from '@data/locativeData';
import { TOWARD_PLACE_IDS } from '@data/dativeData';
import { TRANSPORT_IDS } from '@data/instrumentalData';
import { originPreposition } from '@data/genitiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import {
  accusativeKind,
  dativeKind,
  dativeFrames,
  generateQuizGroups,
  genitiveFrames,
  genitiveKind,
  instrumentalFrames,
  instrumentalKind,
  locativeKind,
} from '@services/quizService';
import { toAccusative } from '@utils/accusative';
import { toLocative } from '@utils/locative';
import { toGenitive } from '@utils/genitive';
import { toInstrumental } from '@utils/instrumental';
import { toDative } from '@utils/dative';
import type { VocabularyItem } from '@/types/vocabulary';

/**
 * 22-27. ünitelerin isimlerinin hâl sorularındaki rolü (caseRolesData).
 * Biçimlerin kendisi altı doğruluk tablosunda sınanıyor; burada kalıp
 * seçimi ve edat sınanır. Beklenen cümleler elle yazıldı.
 */

const NEW_CATEGORIES = ['schoolwork', 'wellbeing', 'kitchen', 'clothing', 'technology', 'journeys', 'furniture', 'household', 'life'];
const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));
const word = (id: string): VocabularyItem => byId.get(id)!;
const noun = (id: string) => getNounGender(id, word(id).serbian, word(id).category)!;

const NEW_PLACE_IDS = [...SITUATION_PLACE_IDS].filter((id) => NEW_CATEGORIES.includes(word(id).category));

/** Bağımsız edat tablosu: "Ja sam ___ (yer)". Dil bilgisinden yazıldı. */
const PREPOSITIONS: Record<string, 'u' | 'na'> = {
  schoolwork_004: 'u', // u učionici
  schoolwork_005: 'na', // na času
  schoolwork_008: 'na', // na ispitu
  schoolwork_031: 'na', // na sastanku
  schoolwork_034: 'u', // u firmi
  schoolwork_037: 'na', // na pauzi
  wellbeing_012: 'u', // u ordinaciji
  wellbeing_044: 'u', // u teretani
  clothing_029: 'u', // u kabini
  clothing_036: 'u', // u supermarketu
  clothing_037: 'u', // u butiku
  technology_033: 'u', // u hodniku
  technology_034: 'u', // u podrumu
  technology_035: 'na', // na tavanu
  technology_036: 'na', // na balkonu
  technology_037: 'u', // u garaži
  journeys_004: 'na', // na kapiji
  journeys_006: 'na', // na carini
  journeys_008: 'na', // na recepciji
  journeys_009: 'u', // u hostelu
  journeys_010: 'u', // u kampu
  journeys_014: 'u', // u menjačnici
  journeys_015: 'na', // na peronu
  journeys_020: 'na', // na pumpi
  journeys_026: 'u', // u luci
  journeys_034: 'u', // u pećini
  journeys_036: 'u', // u dolini
  furniture_003: 'u', // u trpezariji
  furniture_004: 'u', // u predsoblju
  furniture_043: 'na', // na spratu
  furniture_044: 'u', // u prizemlju
};

describe('22-27. ünitelerin hâl rolleri', () => {
  it('37-39. ünitelerin kelimeleri doğal kalıplarla hâl sorusuna girer (elle yazılmış biçimler)', () => {
    // Kişi: Pomažem tetki, Pričam sa gostom, Idem kod ujaka; eşya: Kupujem jorgan; konu: o selidbi; yer: na spratu.
    expect([toDative(word('life_030').serbian, noun('life_030')), toInstrumental(word('household_047').serbian, noun('household_047')), toGenitive(word('life_031').serbian, noun('life_031'))].map((form) => form.toLowerCase())).toEqual(['tetki', 'gostom', 'ujaka']);
    expect([dativeKind(word('life_030')), instrumentalKind(word('household_047')), genitiveKind(word('life_031'))]).toEqual(['person', 'person', 'person']);
    expect(accusativeKind(word('furniture_032'))).toBe('thing');
    expect([locativeKind(word('furniture_048')), toLocative(word('furniture_048').serbian, noun('furniture_048')).toLowerCase()]).toEqual(['topic', 'selidbi']);
    expect([locativeKind(word('furniture_043')), locativePreposition('furniture_043'), toLocative(word('furniture_043').serbian, noun('furniture_043')).toLowerCase()]).toEqual(['place', 'na', 'spratu']);
    // Yapı parçaları, maddeler ve eylem isimleri dışarıda: "Kupujem pod", "Imam plin" kurulmaz.
    for (const id of ['furniture_017', 'household_006', 'household_036', 'life_005']) {
      expect([id, accusativeKind(word(id)), locativeKind(word(id))]).toEqual([id, null, null]);
    }
  });


  it('bütün kimlikler tek kelimelik birer isim', () => {
    for (const id of [...NEW_PERSON_IDS, ...NEW_THING_IDS, ...NEW_TOPIC_IDS, ...NEW_PLACE_IDS]) {
      expect([id, byId.has(id)]).toEqual([id, true]);
      expect([id, getNounGender(id, word(id).serbian, word(id).category) !== undefined]).toEqual([id, true]);
      expect([id, word(id).serbian.includes(' ')]).toEqual([id, false]);
    }
  });

  it('bir isim tek bir role sahiptir (kişi, eşya, konu, yer)', () => {
    const all = [...NEW_PERSON_IDS, ...NEW_THING_IDS, ...NEW_TOPIC_IDS, ...NEW_PLACE_IDS];
    expect(all.length).toBe(new Set(all).size);
  });

  it('yeni yerlerin edatı bağımsız tabloyla aynı, köken edatı ona uyar (na → sa)', () => {
    expect(NEW_PLACE_IDS.sort()).toEqual(Object.keys(PREPOSITIONS).sort());
    for (const [id, preposition] of Object.entries(PREPOSITIONS)) {
      expect([id, locativePreposition(id)]).toEqual([id, preposition]);
      expect([id, originPreposition(id)]).toEqual([id, preposition === 'na' ? 'sa' : 'iz']);
    }
  });

  it('her rol beklenen kalıplara düşer', () => {
    for (const id of NEW_PERSON_IDS) {
      const item = word(id);
      expect([id, accusativeKind(item), genitiveKind(item), instrumentalKind(item), dativeKind(item), locativeKind(item)]).toEqual([
        id, 'person', 'person', 'person', 'person', 'topic',
      ]);
    }
    for (const id of NEW_THING_IDS) {
      const item = word(id);
      expect([id, accusativeKind(item), genitiveKind(item), locativeKind(item), dativeKind(item)]).toEqual([id, 'thing', 'thing', 'topic', null]);
    }
    for (const id of NEW_TOPIC_IDS) {
      const item = word(id);
      expect([id, accusativeKind(item), genitiveKind(item), instrumentalKind(item), dativeKind(item), locativeKind(item)]).toEqual([
        id, null, null, null, null, 'topic',
      ]);
    }
    for (const id of NEW_PLACE_IDS) {
      const item = word(id);
      expect([id, accusativeKind(item), genitiveKind(item), locativeKind(item)]).toEqual([id, null, 'place', 'place']);
    }
  });

  it('listede olmayan yeni isimler hâl sorusuna girmez (Stomak, Ukus, Vuna, Raspust)', () => {
    for (const id of ['wellbeing_018', 'kitchen_042', 'clothing_022', 'schoolwork_021', 'kitchen_048']) {
      const item = word(id);
      expect([id, accusativeKind(item), genitiveKind(item), instrumentalKind(item), dativeKind(item), locativeKind(item)]).toEqual([
        id, null, null, null, null, null,
      ]);
    }
  });

  describe('elle yazılmış cümleler', () => {
    it.each([
      ['schoolwork_044', 'Idem kod zubara'],
      ['schoolwork_049', 'Idem kod kupca'],
      ['schoolwork_048', 'Ja sam kod konobarice'],
    ])('genitiv kişi: %s → %s', (id, sentence) => {
      const frames = genitiveFrames(word(id), 'person');
      const form = toGenitive(word(id).serbian, noun(id)).toLowerCase();
      expect(frames.map((frame) => frame.replace('___', form))).toContain(`${sentence}.`);
    });

    it.each([
      ['schoolwork_031', 'sa sastanka'],
      ['schoolwork_008', 'sa ispita'],
      ['wellbeing_044', 'iz teretane'],
      ['journeys_026', 'iz luke'],
    ])('genitiv köken: %s → %s', (id, phrase) => {
      expect(`${originPreposition(id)} ${toGenitive(word(id).serbian, noun(id)).toLowerCase()}`).toBe(phrase);
      expect(genitiveFrames(word(id), 'place')).toContain(`Dolazim ${originPreposition(id)} ___.`);
    });

    it.each([
      ['kitchen_017', 'Nema maslaca'],
      ['technology_029', 'Nema četke'],
      ['kitchen_036', 'Nema kajmaka'],
    ])('genitiv yokluk: %s → %s', (id, sentence) => {
      const form = toGenitive(word(id).serbian, noun(id)).toLowerCase();
      expect(genitiveFrames(word(id), 'thing').map((frame) => frame.replace('___', form))).toContain(`${sentence}.`);
    });

    it.each([
      ['schoolwork_030', 'Pričam sa šefom'],
      ['schoolwork_047', 'Pričam sa piscem'],
      ['clothing_041', 'Idem sa prodavačicom'],
      ['schoolwork_046', 'Idem sa seljakom'],
      ['journeys_024', 'Idem motorom'],
      ['journeys_023', 'Putujem kamionom'],
    ])('instrumental: %s → %s', (id, sentence) => {
      const kind = instrumentalKind(word(id))!;
      const form = toInstrumental(word(id).serbian, noun(id)).toLowerCase();
      expect(instrumentalFrames(word(id), kind).map((frame) => frame.replace('___', form))).toContain(`${sentence}.`);
    });

    it.each([
      ['schoolwork_049', 'Pomažem kupcu'],
      ['wellbeing_011', 'Pomažem pacijentu'],
      ['schoolwork_046', 'Pišem pismo seljaku'],
      ['schoolwork_048', 'Dajem poklon konobarici'],
      ['journeys_029', 'Idem prema severu'],
      ['journeys_035', 'Idem prema vodopadu'],
      ['wellbeing_044', 'Idem prema teretani'],
      ['journeys_026', 'Idem prema luci'],
    ])('datif: %s → %s', (id, sentence) => {
      const kind = dativeKind(word(id))!;
      const form = toDative(word(id).serbian, noun(id)).toLowerCase();
      expect(dativeFrames(kind).map((frame) => frame.replace('___', form))).toContain(`${sentence}.`);
    });

    it.each([
      ['schoolwork_031', 'na sastanku'],
      ['wellbeing_044', 'u teretani'],
      ['journeys_026', 'u luci'],
      ['technology_036', 'na balkonu'],
      ['journeys_034', 'u pećini'],
      ['clothing_036', 'u supermarketu'],
    ])('lokativ yer: %s → %s', (id, phrase) => {
      expect(`${locativePreposition(id)} ${toLocative(word(id).serbian, noun(id)).toLowerCase()}`).toBe(phrase);
    });

    it.each([
      ['schoolwork_024', 'matematici'],
      ['journeys_001', 'putovanju'],
      ['schoolwork_036', 'projektu'],
      ['journeys_016', 'kašnjenju'],
      ['kitchen_030', 'čorbi'],
      ['schoolwork_030', 'šefu'],
    ])('lokativ konu: %s → o %s', (id, form) => {
      expect(toLocative(word(id).serbian, noun(id)).toLowerCase()).toBe(form);
    });

    it.each([
      ['schoolwork_047', 'pisca'],
      ['schoolwork_044', 'zubara'],
      ['clothing_001', 'košulju'],
      ['clothing_004', 'kaput'],
      ['kitchen_017', 'maslac'],
      ['technology_042', 'sveću'],
    ])('akuzatif: %s → %s', (id, form) => {
      expect(toAccusative(word(id).serbian, noun(id)).toLowerCase()).toBe(form);
    });
  });

  it('yeni yön ve ulaşım kimlikleri yeni kategorilerde ve kelime listesinde', () => {
    for (const id of ['journeys_023', 'journeys_024']) expect(TRANSPORT_IDS.has(id)).toBe(true);
    for (const id of ['journeys_029', 'journeys_030', 'journeys_031', 'journeys_032']) expect(TOWARD_PLACE_IDS.has(id)).toBe(true);
  });

  it('karışık quizde yeni kişiler genitiv, instrumental ve datifle, yeni eşyalar akuzatifle sorulur', () => {
    // Bütün yeni kelimelerle (300) kişi sorusunun 30 quizde çıkması şansa kalıyordu; havuz rollerle sınırlı.
    const roleIds = new Set([...NEW_PERSON_IDS, ...NEW_PLACE_IDS, ...[...NEW_THING_IDS].slice(0, 20)]);
    const words = INITIAL_VOCABULARY.filter((item) => roleIds.has(item.id));
    const options = { language: 'tr' as const, includeAccusative: true, includeGenitive: true, includeInstrumental: true, includeDative: true, includeLocative: true };
    const questions = Array.from({ length: 60 }, () => generateQuizGroups(words, options))
      .flat()
      .flatMap((group) => group.questions);
    const types = new Set(questions.filter((question) => NEW_PERSON_IDS.has(question.word.id)).map((question) => question.type));
    for (const type of ['genitive', 'instrumental', 'dative'] as const) expect([type, types.has(type)]).toEqual([type, true]);
    expect(questions.some((question) => question.type === 'accusative' && NEW_THING_IDS.has(question.word.id))).toBe(true);
    expect(questions.some((question) => question.type === 'locative' && SITUATION_PLACE_IDS.has(question.word.id))).toBe(true);
    // Karışık quizde lokativ yalnızca yerle, genitiv "Nema" olmadan.
    for (const question of questions) {
      if (question.type === 'locative') expect(SITUATION_PLACE_IDS.has(question.word.id)).toBe(true);
      if (question.type === 'genitive') expect(question.contextSentence?.startsWith('Nema')).toBe(false);
    }
  });
});

describe('49. ünitenin (education) hâl rolleri', () => {
  // Elle: okul yerleri hepsi "u" alır (u menzi, u amfiteatru, u čitaonici, u gimnaziji), köken "iz".
  const PLACES: Record<string, [string, string]> = {
    education_006: ['menzi', 'menze'],
    education_007: ['amfiteatru', 'amfiteatra'],
    education_016: ['čitaonici', 'čitaonice'],
    education_021: ['gimnaziji', 'gimnazije'],
  };

  it('okul yerleri lokativ ve genitiv yer kalıplarına "u" / "iz" ile girer', () => {
    for (const [id, [locative, genitive]] of Object.entries(PLACES)) {
      const item = word(id);
      expect([id, SITUATION_PLACE_IDS.has(id), locativeKind(item), genitiveKind(item), locativePreposition(id), originPreposition(id)]).toEqual([id, true, 'place', 'place', 'u', 'iz']);
      expect([id, toLocative(item.serbian, noun(id)).toLowerCase(), toGenitive(item.serbian, noun(id)).toLowerCase()]).toEqual([id, locative, genitive]);
    }
  });

  it('brucoş kişi, ders kitabı / tebeşir / kalem kutusu eşya, belgeler (indeks, lektira) hâl sorusuna eşya olarak girmez', () => {
    expect(NEW_PERSON_IDS.has('education_023')).toBe(true);
    expect(['education_010', 'education_012', 'education_018'].every((id) => NEW_THING_IDS.has(id))).toBe(true);
    expect(['education_003', 'education_011'].some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id))).toBe(false);
  });
});

describe('50. ünitenin (media) hâl rolleri', () => {
  it('medya kişileri kişi kalıbına, -lac isimleri elle yazılmış -oca biçimiyle girer', () => {
    // Elle: Vidim gledaoca, Idem kod slušaoca, Pričam sa čitaocem, Pomažem uredniku.
    const PEOPLE: Record<string, [string, string, string]> = {
      media_009: ['voditelja', 'voditeljem', 'voditelju'],
      media_010: ['gledaoca', 'gledaocem', 'gledaocu'],
      media_011: ['slušaoca', 'slušaocem', 'slušaocu'],
      media_012: ['čitaoca', 'čitaocem', 'čitaocu'],
      media_027: ['urednika', 'urednikom', 'uredniku'],
    };
    for (const [id, [genitive, instrumental, dative]] of Object.entries(PEOPLE)) {
      const item = word(id);
      expect([id, NEW_PERSON_IDS.has(id)]).toEqual([id, true]);
      expect([id, toGenitive(item.serbian, noun(id)).toLowerCase(), toInstrumental(item.serbian, noun(id)).toLowerCase(), toDative(item.serbian, noun(id)).toLowerCase()]).toEqual([id, genitive, instrumental, dative]);
    }
  });

  it('dergi ve anten eşya; haberler ve yayınlar konu; çoğul-only novine ve soyut istina / tajna hiçbir kalıpta değil', () => {
    expect(['media_005', 'media_021'].every((id) => NEW_THING_IDS.has(id))).toBe(true);
    expect(['media_001', 'media_002', 'media_006', 'media_008', 'media_014', 'media_024', 'media_025', 'media_026', 'media_028', 'media_029'].every((id) => NEW_TOPIC_IDS.has(id))).toBe(true);
    expect(['media_004', 'media_023', 'media_030'].some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
  });
});

describe('51. ünitenin (relationships) hâl rolleri', () => {
  it('ilişki kişileri kişi kalıbına, kayan a ile girer', () => {
    // Elle: Vidim svekra, Idem kod kuma, Pričam sa svekrvom, Pomažem partneru.
    const PEOPLE: Record<string, [string, string, string]> = {
      relationships_002: ['poznanika', 'poznanikom', 'poznaniku'],
      relationships_012: ['svedoka', 'svedokom', 'svedoku'],
      relationships_013: ['kuma', 'kumom', 'kumu'],
      relationships_015: ['svekrve', 'svekrvom', 'svekrvi'],
      relationships_016: ['svekra', 'svekrom', 'svekru'],
      relationships_026: ['partnera', 'partnerom', 'partneru'],
    };
    for (const [id, [genitive, instrumental, dative]] of Object.entries(PEOPLE)) {
      const item = word(id);
      expect([id, NEW_PERSON_IDS.has(id)]).toEqual([id, true]);
      expect([id, toGenitive(item.serbian, noun(id)).toLowerCase(), toInstrumental(item.serbian, noun(id)).toLowerCase(), toDative(item.serbian, noun(id)).toLowerCase()]).toEqual([id, genitive, instrumental, dative]);
    }
  });

  it('olaylar ve ilişki hâlleri konu; mladoženja, dul / bekâr ve soyut duygular hiçbir kalıpta değil', () => {
    expect(['relationships_001', 'relationships_003', 'relationships_004', 'relationships_009', 'relationships_010', 'relationships_011', 'relationships_018', 'relationships_020', 'relationships_027', 'relationships_028'].every((id) => NEW_TOPIC_IDS.has(id))).toBe(true);
    expect(['relationships_014', 'relationships_017', 'relationships_021', 'relationships_022', 'relationships_023', 'relationships_024'].some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
  });
});

describe('52. ünitenin (sport) hâl rolleri', () => {
  it('sporcular kişi kalıbına girer', () => {
    // Elle: Idem kod trenera, Pričam sa kapitenom, Pomažem igraču.
    const PEOPLE: Record<string, [string, string, string]> = {
      sport_005: ['igrača', 'igračem', 'igraču'],
      sport_006: ['trenera', 'trenerom', 'treneru'],
      sport_015: ['šampiona', 'šampionom', 'šampionu'],
      sport_025: ['kapitena', 'kapitenom', 'kapitenu'],
    };
    for (const [id, [genitive, instrumental, dative]] of Object.entries(PEOPLE)) {
      const item = word(id);
      expect([id, NEW_PERSON_IDS.has(id)]).toEqual([id, true]);
      expect([id, toGenitive(item.serbian, noun(id)).toLowerCase(), toInstrumental(item.serbian, noun(id)).toLowerCase(), toDative(item.serbian, noun(id)).toLowerCase()]).toEqual([id, genitive, instrumental, dative]);
    }
  });

  it('dres ve reket eşya, maç olayları konu, teren "na" ile yer; -a ile eril kişiler ve soyut isimler hiçbir kalıpta değil', () => {
    expect(['sport_026', 'sport_027'].every((id) => NEW_THING_IDS.has(id))).toBe(true);
    expect(['sport_001', 'sport_002', 'sport_003', 'sport_004', 'sport_019', 'sport_020', 'sport_021', 'sport_023'].every((id) => NEW_TOPIC_IDS.has(id))).toBe(true);
    expect([SITUATION_PLACE_IDS.has('sport_009'), locativePreposition('sport_009')]).toEqual([true, 'na']);
    expect(['sport_008', 'sport_016', 'sport_017', 'sport_022', 'sport_028'].some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
  });
});

describe('53. ünitenin (environment) hâl rolleri', () => {
  it('karton ve tohum eşya, afetler ve çevre konuları konu kalıbına girer', () => {
    // Elle: Tražim karton, Kupujem seme; Pričamo o zagađenju / o zemljotresu / o požaru.
    const TOPICS: Record<string, string> = {
      environment_001: 'zagađenju',
      environment_008: 'reciklaži',
      environment_012: 'energiji',
      environment_016: 'suši',
      environment_017: 'poplavi',
      environment_018: 'zemljotresu',
      environment_019: 'požaru',
    };
    expect(['environment_011', 'environment_025'].every((id) => NEW_THING_IDS.has(id))).toBe(true);
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
    expect(['environment_002', 'environment_006', 'environment_013', 'environment_020'].every((id) => NEW_TOPIC_IDS.has(id))).toBe(true);
  });

  it('elektrana "u" ile yer; malzemeler, hayvanlar ve soyut isimler hiçbir kalıpta değil', () => {
    expect([SITUATION_PLACE_IDS.has('environment_014'), locativePreposition('environment_014')]).toEqual([true, 'u']);
    const outside = ['environment_004', 'environment_009', 'environment_010', 'environment_015', 'environment_023', 'environment_026', 'environment_027', 'environment_028'];
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
  });
});

describe('54. ünitenin (celebrations) hâl rolleri', () => {
  it('papaz, gelin, müzisyen kişi; kart, kostüm, yemek ve çalgılar eşya; bayramlar konu', () => {
    // Elle: Vidim sveštenika / nevestu, Pričam sa muzičarom; Kupujem kostim / harmoniku; Pričamo o Bajramu / o postu.
    expect(['celebrations_022', 'celebrations_024', 'celebrations_025'].every((id) => NEW_PERSON_IDS.has(id))).toBe(true);
    expect(['celebrations_001', 'celebrations_002', 'celebrations_007', 'celebrations_010', 'celebrations_011', 'celebrations_021', 'celebrations_027', 'celebrations_028'].every((id) => NEW_THING_IDS.has(id))).toBe(true);
    const TOPICS: Record<string, string> = {
      celebrations_003: 'vatrometu',
      celebrations_004: 'dočeku',
      celebrations_005: 'karnevalu',
      celebrations_015: 'imendanu',
      celebrations_016: 'bajramu',
      celebrations_017: 'ramazanu',
      celebrations_018: 'postu',
    };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
  });

  it('vašar "na", džamija "u" ile yer; melek, sofra, ziyafet ve evde yapılan česnica / badnjak hiçbir kalıpta değil', () => {
    expect([SITUATION_PLACE_IDS.has('celebrations_006'), locativePreposition('celebrations_006')]).toEqual([true, 'na']);
    expect([SITUATION_PLACE_IDS.has('celebrations_019'), locativePreposition('celebrations_019')]).toEqual([true, 'u']);
    const outside = ['celebrations_008', 'celebrations_009', 'celebrations_012', 'celebrations_013', 'celebrations_020', 'celebrations_023'];
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
  });
});

describe('57. ünitenin (abstract) hâl rolleri', () => {
  it('soyut kavramlar yalnızca konu: o ideji, o slobodi, o napretku, o riziku', () => {
    // Elle: Pričamo o ideji / o teoriji / o razlici / o slobodi / o pravdi / o napretku / o riziku.
    const TOPICS: Record<string, string> = {
      abstract_001: 'ideji',
      abstract_009: 'teoriji',
      abstract_010: 'razlici',
      abstract_013: 'situaciji',
      abstract_014: 'sudbini',
      abstract_018: 'napretku',
      abstract_020: 'odgovornosti',
      abstract_021: 'slobodi',
      abstract_022: 'pravdi',
      abstract_026: 'uticaju',
      abstract_027: 'sistemu',
      abstract_029: 'riziku',
      abstract_030: 'opasnosti',
    };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
  });

  it('soyut isimler eşya ya da kişi değil; "o ___" ile tuhaf duran mišljenje, stav, utisak, sumnja, pažnja konu da değil', () => {
    const all = Array.from({ length: 30 }, (_, index) => `abstract_${String(index + 1).padStart(3, '0')}`);
    expect(all.some((id) => NEW_THING_IDS.has(id) || NEW_PERSON_IDS.has(id))).toBe(false);
    expect(['abstract_002', 'abstract_003', 'abstract_004', 'abstract_015', 'abstract_016'].some((id) => NEW_TOPIC_IDS.has(id))).toBe(false);
  });
});

describe('59. ünitenin (cooking) hâl rolleri', () => {
  it('aletler, baharat, sos ve hazır yiyecek eşya: Kupujem varjaču, Nemam kvasca', () => {
    // Elle: Kupujem varjaču / cediljku / kecelju / gibanicu / pitu; Nemam kvasca / cimeta / senfa / šlaga.
    const THINGS: Record<string, [accusative: string, genitive: string]> = {
      cooking_002: ['varjaču', 'varjače'],
      cooking_003: ['cediljku', 'cediljke'],
      cooking_005: ['sos', 'sosa'],
      cooking_006: ['začin', 'začina'],
      cooking_007: ['peršun', 'peršuna'],
      cooking_008: ['kecelju', 'kecelje'],
      cooking_009: ['gibanicu', 'gibanice'],
      cooking_013: ['mirođiju', 'mirođije'],
      cooking_014: ['bosiljak', 'bosiljka'],
      cooking_015: ['cimet', 'cimeta'],
      cooking_016: ['kvasac', 'kvasca'],
      cooking_017: ['šlag', 'šlaga'],
      cooking_019: ['pitu', 'pite'],
      cooking_020: ['kečap', 'kečapa'],
      cooking_021: ['senf', 'senfa'],
      cooking_022: ['majonez', 'majoneza'],
    };
    for (const [id, [accusative, genitive]] of Object.entries(THINGS)) {
      const w = word(id);
      expect([id, NEW_THING_IDS.has(id), accusativeKind(w), genitiveKind(w)]).toEqual([id, true, 'thing', 'thing']);
      expect([id, toAccusative(w.serbian, noun(id)).toLowerCase(), toGenitive(w.serbian, noun(id)).toLowerCase()]).toEqual([id, accusative, genitive]);
    }
  });

  it('sastojak, testo, kora, kriška, prstohvat ve vanila hiçbir kalıpta değil; ünitede kişi ve konu yok', () => {
    expect(['cooking_001', 'cooking_004', 'cooking_010', 'cooking_011', 'cooking_012', 'cooking_018'].some((id) => NEW_THING_IDS.has(id))).toBe(false);
    const all = Array.from({ length: 22 }, (_, index) => `cooking_${String(index + 1).padStart(3, '0')}`);
    expect(all.some((id) => NEW_PERSON_IDS.has(id) || NEW_TOPIC_IDS.has(id))).toBe(false);
  });
});

describe('60. ünitenin (shopping2) hâl rolleri', () => {
  it('kasiyer kişi, dükkânlar "u" ile yer, şikâyet / kampanya / değişim / ödeme / satış konu', () => {
    // Elle: Pitam kasira, Pričam sa kasirom; Ja sam u zlatari / u optici; Pričamo o reklamaciji / o akciji / o plaćanju.
    const w = word('shopping2_016');
    expect([NEW_PERSON_IDS.has('shopping2_016'), toAccusative(w.serbian, noun('shopping2_016')).toLowerCase(), toInstrumental(w.serbian, noun('shopping2_016')).toLowerCase()]).toEqual([true, 'kasira', 'kasirom']);
    const PLACES: Record<string, string> = {
      shopping2_020: 'drogeriji',
      shopping2_021: 'zlatari',
      shopping2_022: 'optici',
      shopping2_023: 'ribarnici',
      shopping2_025: 'piljarnici',
    };
    for (const [id, locative] of Object.entries(PLACES)) {
      expect([id, SITUATION_PLACE_IDS.has(id), locativePreposition(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, 'u', locative]);
    }
    const TOPICS: Record<string, string> = {
      shopping2_001: 'reklamaciji',
      shopping2_003: 'akciji',
      shopping2_015: 'zameni',
      shopping2_017: 'plaćanju',
      shopping2_019: 'prodaji',
    };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
  });

  it('kupon, etiketa, uputstvo, ölçüler, štand, pult ve potrošač hiçbir kalıpta değil; ünitede eşya yok', () => {
    const outside = ['002', '006', '007', '008', '009', '010', '011', '012', '013', '024'].map((n) => `shopping2_${n}`);
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id))).toBe(false);
    const all = Array.from({ length: 25 }, (_, index) => `shopping2_${String(index + 1).padStart(3, '0')}`);
    expect(all.some((id) => NEW_THING_IDS.has(id))).toBe(false);
  });
});

describe('61. ünitenin (internet) hâl rolleri', () => {
  it('cihaz ve video oyunu eşya, virüs ve içerik konu', () => {
    // Elle: Kupujem uređaj / igricu; Pričamo o virusu / o sadržaju.
    const THINGS: Record<string, string> = { internet_014: 'uređaj', internet_016: 'igricu' };
    for (const [id, accusative] of Object.entries(THINGS)) {
      expect([id, NEW_THING_IDS.has(id), toAccusative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative]);
    }
    const TOPICS: Record<string, string> = { internet_013: 'virusu', internet_024: 'sadržaju' };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
  });

  it('kişi ve yer yok; hesap, bağlantı, beğeni, veri, kontör hiçbir kalıpta değil', () => {
    const all = Array.from({ length: 24 }, (_, index) => `internet_${String(index + 1).padStart(3, '0')}`);
    expect(all.some((id) => NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id))).toBe(false);
    const outside = ['001', '004', '008', '012', '021'].map((n) => `internet_${n}`);
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id))).toBe(false);
  });
});

describe('62. ünitenin (culture) hâl rolleri', () => {
  it('sanatçılar kişi, çalgılar ve kitaplar eşya, sergi ve sanat konu, galeri ve opera yer', () => {
    // Elle: Idem kod fotografa, Pričam sa rediteljem; Kupujem violinu; Pričamo o izložbi; Ja sam u galeriji / u operi.
    const PERSONS: Record<string, [string, string]> = {
      culture_005: ['slikara', 'slikarom'],
      culture_006: ['pevača', 'pevačem'],
      culture_009: ['reditelja', 'rediteljem'],
      culture_035: ['fotografa', 'fotografom'],
    };
    for (const [id, [accusative, instrumental]] of Object.entries(PERSONS)) {
      const w = word(id);
      expect([id, NEW_PERSON_IDS.has(id), toAccusative(w.serbian, noun(id)).toLowerCase(), toInstrumental(w.serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative, instrumental]);
    }
    const THINGS: Record<string, string> = { culture_016: 'roman', culture_021: 'klavir', culture_022: 'violinu', culture_023: 'bubanj', culture_034: 'strip' };
    for (const [id, accusative] of Object.entries(THINGS)) {
      expect([id, NEW_THING_IDS.has(id), toAccusative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative]);
    }
    const TOPICS: Record<string, string> = { culture_001: 'izložbi', culture_002: 'predstavi', culture_004: 'umetnosti', culture_025: 'premijeri', culture_032: 'poeziji', culture_036: 'arhitekturi' };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
    const PLACES: Record<string, string> = { culture_007: 'galeriji', culture_012: 'operi' };
    for (const [id, locative] of Object.entries(PLACES)) {
      expect([id, SITUATION_PLACE_IDS.has(id), locativePreposition(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, 'u', locative]);
    }
  });

  it('scena, publika, aplauz, talenat, lik, proba hiçbir kalıpta değil', () => {
    const outside = ['008', '010', '011', '026', '030', '031'].map((n) => `culture_${n}`);
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id))).toBe(false);
  });
});

describe('63. ünitenin (health2) hâl rolleri', () => {
  it('cerrah, uzman doktor ve hasta bakıcı kişi, antibiyotik eşya, aşı ve ameliyat konu', () => {
    // Elle: Idem kod specijaliste, Pričam sa hirurgom, Pitam bolničara; Kupujem antibiotik; Pričamo o vakcini / o operaciji.
    const PERSONS: Record<string, [string, string, string]> = {
      health2_017: ['hirurga', 'hirurga', 'hirurgom'],
      health2_018: ['specijalistu', 'specijaliste', 'specijalistom'],
      health2_034: ['bolničara', 'bolničara', 'bolničarom'],
    };
    for (const [id, [accusative, genitive, instrumental]] of Object.entries(PERSONS)) {
      const w = word(id);
      expect([id, NEW_PERSON_IDS.has(id), toAccusative(w.serbian, noun(id)).toLowerCase(), toGenitive(w.serbian, noun(id)).toLowerCase(), toInstrumental(w.serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative, genitive, instrumental]);
    }
    expect([NEW_THING_IDS.has('health2_012'), toAccusative(word('health2_012').serbian, noun('health2_012')).toLowerCase(), toGenitive(word('health2_012').serbian, noun('health2_012')).toLowerCase()]).toEqual([true, 'antibiotik', 'antibiotika']);
    const TOPICS: Record<string, string> = { health2_003: 'vakcini', health2_005: 'nalazu', health2_013: 'operaciji', health2_019: 'dijagnozi', health2_020: 'terapiji' };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
  });

  it('organlar, yaralar ve belirtiler hiçbir kalıpta değil', () => {
    // "Kupujem jetru", "Pričamo o svrabu", "Ja sam u kičmi" gibi saçma öbek çıkmasın.
    const outside = ['001', '007', '008', '021', '023', '024', '025', '026', '027', '035', '036'].map((n) => `health2_${n}`);
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id))).toBe(false);
  });
});

describe('64. ünitenin (travel2) hâl rolleri', () => {
  it('rehber ve resepsiyon görevlisi kişi, pusula / şemsiye / şezlong eşya, tatiller konu, manastır / kale / hafta sonu evi yer, feribot taşıt', () => {
    // Elle: Pitam vodiča, Pričam sa recepcionerom; Kupujem kompas, Nemam suncobrana; Pričamo o letovanju; Ja sam u manastiru; Putujemo trajektom.
    const PERSONS: Record<string, [string, string]> = {
      travel2_002: ['vodiča', 'vodičem'],
      travel2_003: ['recepcionera', 'recepcionerom'],
    };
    for (const [id, [accusative, instrumental]] of Object.entries(PERSONS)) {
      const w = word(id);
      expect([id, NEW_PERSON_IDS.has(id), toAccusative(w.serbian, noun(id)).toLowerCase(), toInstrumental(w.serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative, instrumental]);
    }
    const THINGS: Record<string, [string, string]> = { travel2_025: ['kompas', 'kompasa'], travel2_022: ['suncobran', 'suncobrana'], travel2_023: ['ležaljku', 'ležaljke'] };
    for (const [id, [accusative, genitive]] of Object.entries(THINGS)) {
      expect([id, NEW_THING_IDS.has(id), toAccusative(word(id).serbian, noun(id)).toLowerCase(), toGenitive(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, accusative, genitive]);
    }
    const TOPICS: Record<string, string> = { travel2_005: 'krstarenju', travel2_006: 'aranžmanu', travel2_013: 'letovanju', travel2_014: 'zimovanju', travel2_027: 'turizmu' };
    for (const [id, locative] of Object.entries(TOPICS)) {
      expect([id, NEW_TOPIC_IDS.has(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, locative]);
    }
    const PLACES: Record<string, string> = { travel2_010: 'tvrđavi', travel2_011: 'manastiru', travel2_018: 'vikendici' };
    for (const [id, locative] of Object.entries(PLACES)) {
      expect([id, SITUATION_PLACE_IDS.has(id), locativePreposition(id), toLocative(word(id).serbian, noun(id)).toLowerCase()]).toEqual([id, true, 'u', locative]);
    }
    expect([TRANSPORT_IDS.has('travel2_007'), toInstrumental(word('travel2_007').serbian, noun('travel2_007')).toLowerCase()]).toEqual([true, 'trajektom']);
  });

  it('turista, planinar, vidikovac, kanjon, inostranstvo, vagon, znamenitost hiçbir kalıpta değil', () => {
    // "Idem kod turiste", "Ja sam u vidikovcu" (doğrusu na vidikovcu), "Kupujem vagon" çıkmasın.
    const outside = ['001', '021', '028', '017', '015', '016', '008'].map((n) => `travel2_${n}`);
    expect(outside.some((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id))).toBe(false);
  });
});
