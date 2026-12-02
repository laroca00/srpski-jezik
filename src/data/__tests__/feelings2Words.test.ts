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
 * 3 Aralık: `feelings2` partisi (50 kelime, 66. ünite "Karakter i Osećanja"; Aralık kuyruğu D'nin ilk partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const FEELINGS2_BY_LESSON: Record<string, readonly string[]> = {
  u66_l1: ['Karakter', 'Osobina', 'Radoznao', 'Skroman', 'Uporan', 'Ambiciozan', 'Pristojan', 'Samouveren', 'Strastven', 'Osetljiv'],
  u66_l2: ['Ponašanje', 'Hvalisav', 'Škrt', 'Razmažen', 'Glup', 'Sumnjičav', 'Kukavica', 'Lenjost', 'Inat', 'Pesimista'],
  u66_l3: ['Radoznalost', 'Upornost', 'Skromnost', 'Ambicija', 'Savest', 'Ljubaznost', 'Iskrenost', 'Zahvalnost', 'Optimista', 'Svaka čast!'],
  u66_l4: ['Uzdah', 'Usamljenost', 'Nostalgija', 'Krivica', 'Saosećanje', 'Očajan', 'Kajati se', 'Šteta!', 'Ne brini!', 'Žao mi je'],
  u66_l5: ['Nervirati', 'Razočarati', 'Uvrediti', 'Zavideti', 'Poštovati', 'Ceniti', 'Dosađivati se', 'Zbuniti', 'Smešan', 'Zahvalan'],
};

/** Aday listesinde olup zaten sözlükte bulunanlar (feelings, descriptions, wellbeing, abstract…): ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'sreća', 'tuga', 'radost', 'strah', 'ljubav', 'nada', 'ljutnja', 'briga', 'sumnja', 'osmeh', 'suza', 'stres', 'umor', 'raspoloženje',
  'srećan', 'umoran', 'tužan', 'ljut', 'hrabar', 'strpljiv', 'plakati', 'smejati se', 'ljutiti se', 'nadati se', 'sumnjati', 'osećati se',
  'nema veze', 'drago mi je',
];

/**
 * Alınmayanlar (gerekçe grammar.md): eşanlamlı ya da çeviri çakışması (emocija, samoća, čežnja, oduševljen, besan, duhovit, mudar,
 * drzak, zao, ličnost, sažaljenje, uvređen…), görünüş çifti (naljutiti se, nasmejati se), cinsiyeti kararsız (budala), Türkçede
 * sahte arkadaş (merak: Sırpçada "keyif", Türkçede "merak" radoznalost ile karışır).
 */
const DROPPED = [
  'emocija', 'samoća', 'čežnja', 'oduševljenje', 'oduševljen', 'oduševiti', 'iznerviran', 'besan', 'naljutiti se', 'nasmejati se',
  'postiđen', 'zadivljen', 'duhovit', 'mudar', 'drzak', 'nepristojan', 'zao', 'plašljiv', 'ličnost', 'temperament', 'sažaljenje',
  'pažljiv', 'nepažljiv', 'uvređen', 'žaliti', 'budala', 'merak', 'dobroćudan', 'ganut', 'rastužiti', 'uzdahnuti',
];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'feelings2');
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

describe('duygular ve karakter 2 (u66)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u66')!;
    for (const [lessonId, words] of Object.entries(FEELINGS2_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('21 isim, 16 sıfat, 9 fiil, 4 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('adjective'), count('verb'), count('phrase')]).toEqual([21, 16, 9, 4]);
  });

  it('var olan duygu kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'feelings2']).toEqual([serbian, 1, false]);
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

  describe('isimlerin cinsiyeti (elle)', () => {
    // -ost'lular ve savest ünsüzle biter ama dişil; optimista / pesimista -a ile biter ama eril; kukavica dişil (erkeğe de söylenir).
    const TABLE: Record<string, 'm' | 'f' | 'n'> = {
      Uzdah: 'm', Usamljenost: 'f', Zahvalnost: 'f', Lenjost: 'f', Radoznalost: 'f', Upornost: 'f', Skromnost: 'f', Ljubaznost: 'f',
      Iskrenost: 'f', Savest: 'f', Inat: 'm', Karakter: 'm', Optimista: 'm', Pesimista: 'm', Kukavica: 'f', Ponašanje: 'n', Saosećanje: 'n',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('hiçbiri çoğul-only ya da canlı eril değil (optimista -a ile çekilir: optimistu)', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(21);
      const flagged = nouns.filter((word) => {
        const noun = getNounGender(word.id, word.serbian, word.category);
        return noun?.pluralOnly === true || noun?.animate === true;
      });
      expect(flagged).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Idem kod kukavice", "Kupujem savest" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: kajati se -ja- düşer, poštovati ve dosađivati se -uj-, -iti / -eti fiilleri -im.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Nervirati: ['nerviram', 'nerviraš', 'nervira', 'nerviramo', 'nervirate', 'nerviraju'],
      'Kajati se': ['kajem se', 'kaješ se', 'kaje se', 'kajemo se', 'kajete se', 'kaju se'],
      Razočarati: ['razočaram', 'razočaraš', 'razočara', 'razočaramo', 'razočarate', 'razočaraju'],
      Uvrediti: ['uvredim', 'uvrediš', 'uvredi', 'uvredimo', 'uvredite', 'uvrede'],
      Zavideti: ['zavidim', 'zavidiš', 'zavidi', 'zavidimo', 'zavidite', 'zavide'],
      Poštovati: ['poštujem', 'poštuješ', 'poštuje', 'poštujemo', 'poštujete', 'poštuju'],
      Ceniti: ['cenim', 'ceniš', 'ceni', 'cenimo', 'cenite', 'cene'],
      'Dosađivati se': ['dosađujem se', 'dosađuješ se', 'dosađuje se', 'dosađujemo se', 'dosađujete se', 'dosađuju se'],
      Zbuniti: ['zbunim', 'zbuniš', 'zbuni', 'zbunimo', 'zbunite', 'zbune'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // Glup ve smešan şeye ("glupo pitanje", "smešan film"), razmažen yalnız çocuğa ve kardeşe; hiçbiri bebeğe değil.
    const PHRASES: Record<string, string[]> = {
      Razmažen: ['razmaženo dete', 'razmažen sin', 'razmažena ćerka', 'razmažen brat', 'razmažena sestra'],
      Glup: ['glup film', 'glupo pitanje', 'glupa šala', 'glup vic', 'glupa ideja'],
      Smešan: ['smešan film', 'smešan vic', 'smešna priča', 'smešan komentar'],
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

    it('kişi sıfatlarının hiçbiri bebeğe, genç yetişkin sıfatları (hırslı, kendinden emin, tutkulu) baka / deda\'ya sorulmaz', () => {
      const BABY = 'family_015';
      const OLD = ['family_012', 'family_013'];
      const adjectives = byCategory.filter((word) => word.tags.includes('adjective'));
      expect(adjectives.filter((word) => (adjectiveNounIds(word.id) ?? []).includes(BABY)).map((word) => word.serbian)).toEqual([]);
      const young = ['Ambiciozan', 'Samouveren', 'Strastven'].map((serbian) => byCategory.find((word) => word.serbian === serbian)!.id);
      expect(young.filter((id) => (adjectiveNounIds(id) ?? []).some((nounId) => OLD.includes(nounId)))).toEqual([]);
      // Her kişi sıfatında eril ve dişil isim var: soru eki gerçekten sınar.
      for (const word of adjectives) {
        const genders = new Set((adjectiveNounIds(word.id) ?? []).map((nounId) => getNounGender(nounId, byId.get(nounId)!.serbian, byId.get(nounId)!.category)!.gender));
        expect([word.serbian, genders.has('m') && genders.has('f')]).toEqual([word.serbian, true]);
      }
    });
  });
});
