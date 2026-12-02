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
 * 3 Aralık: `jobsearch` partisi (50 kelime, 68. ünite "Traženje Posla"; Aralık kuyruğu D'nin üçüncü partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const JOBSEARCH_BY_LESSON: Record<string, readonly string[]> = {
  u68_l1: ['Oglas za posao', 'Agencija za zapošljavanje', 'Zanimanje', 'Struka', 'Kvalifikacija', 'Veština', 'Motivaciono pismo', 'Pismo preporuke', 'Radna dozvola', 'Ispuniti uslove'],
  u68_l2: ['Jaka strana', 'Slaba strana', 'Očekivanje', 'Iskusan', 'Pouzdan', 'Kvalifikovan', 'Fleksibilan', 'Motivisan', 'Organizovan', 'Kreativan'],
  u68_l3: ['Ponuda za posao', 'Probni rad', 'Bruto plata', 'Neto plata', 'Bonus', 'Godišnji odmor', 'Prihvatiti', 'Odbiti', 'Ponuditi', 'Nadoknada'],
  u68_l4: ['Zaposliti', 'Zaposlenje', 'Zapošljavanje', 'Pripravnik', 'Staž', 'Ljudski resursi', 'Uslovi rada', 'Komunikativan', 'Unaprediti', 'Prekvalifikovati se'],
  u68_l5: ['Otkaz', 'Nezaposlenost', 'Sindikat', 'Štrajk', 'Štrajkovati', 'Zahtevati', 'Prihod', 'Sektor', 'Industrija', 'Penzionisati se'],
};

/** İş hayatının temel kelimeleri work, schoolwork ve errands'ta: ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'biografija', 'oglas', 'konkurs', 'plata', 'ugovor', 'intervju', 'poslodavac', 'kandidat', 'iskustvo', 'znanje', 'diploma', 'preporuka', 'praksa',
  'karijera', 'unapređenje', 'povišica', 'bolovanje', 'otpustiti', 'nezaposlen', 'zaposliti se', 'prijaviti se', 'radno mesto', 'puno radno vreme',
  'dati otkaz', 'honorarno', 'prekovremeni', 'stalan', 'privremen', 'firma', 'zahtev', 'uslov', 'penzija', 'potpisati', 'pregovarati', 'javiti se', 'vredan',
];

/**
 * Alınmayanlar: cv ve rezime (biografija ile eşanlamlı), razgovor za posao (intervju), pozicija (radno mesto), kompanija ve preduzeće
 * (firma), zarada (prihod ile çok yakın), marljiv (vredan "çalışkan"), proceniti (oceniti "değerlendirmek"), konkurisati (prijaviti se
 * "başvurmak"), pola radnog vremena (honorarno "part-time").
 */
const DROPPED = ['cv', 'rezime', 'razgovor za posao', 'pozicija', 'kompanija', 'preduzeće', 'zarada', 'marljiv', 'proceniti', 'konkurisati', 'pola radnog vremena'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'jobsearch');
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

describe('iş arama (u68)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u68')!;
    for (const [lessonId, words] of Object.entries(JOBSEARCH_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('18 isim, 9 fiil, 8 sıfat, 15 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('phrase')]).toEqual([18, 9, 8, 15]);
  });

  it('var olan iş kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'jobsearch']).toEqual([serbian, 1, false]);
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
      Veština: 'f', Zanimanje: 'n', Struka: 'f', Pripravnik: 'm', Bonus: 'm', Otkaz: 'm', Nezaposlenost: 'f', Štrajk: 'm', Industrija: 'f', Očekivanje: 'n', Staž: 'm',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('yalnızca pripravnik canlı (Firma traži pripravnika); hiçbiri çoğul-only değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(18);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian)).toEqual(['Pripravnik']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem otkaz", "Idem kod pripravnika" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: odbiti -j- (piti gibi), penzionisati se s → š, štrajkovati ve prekvalifikovati se -uj-.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Zaposliti: ['zaposlim', 'zaposliš', 'zaposli', 'zaposlimo', 'zaposlite', 'zaposle'],
      Prihvatiti: ['prihvatim', 'prihvatiš', 'prihvati', 'prihvatimo', 'prihvatite', 'prihvate'],
      Odbiti: ['odbijem', 'odbiješ', 'odbije', 'odbijemo', 'odbijete', 'odbiju'],
      Ponuditi: ['ponudim', 'ponudiš', 'ponudi', 'ponudimo', 'ponudite', 'ponude'],
      'Penzionisati se': ['penzionišem se', 'penzionišeš se', 'penzioniše se', 'penzionišemo se', 'penzionišete se', 'penzionišu se'],
      Štrajkovati: ['štrajkujem', 'štrajkuješ', 'štrajkuje', 'štrajkujemo', 'štrajkujete', 'štrajkuju'],
      Zahtevati: ['zahtevam', 'zahtevaš', 'zahteva', 'zahtevamo', 'zahtevate', 'zahtevaju'],
      Unaprediti: ['unapredim', 'unaprediš', 'unapredi', 'unapredimo', 'unapredite', 'unaprede'],
      'Prekvalifikovati se': ['prekvalifikujem se', 'prekvalifikuješ se', 'prekvalifikuje se', 'prekvalifikujemo se', 'prekvalifikujete se', 'prekvalifikuju se'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // Sekizi de iş arayan / çalışan kişilerle; kolega -a ile eril (pouzdan kolega).
    const PEOPLE = ['kandidat', 'radnik', 'kolega', 'vozač', 'profesor', 'sekretarica', 'službenica', 'konobarica'];
    const FORMS: Record<string, [string, string]> = {
      Iskusan: ['iskusan', 'iskusna'], Pouzdan: ['pouzdan', 'pouzdana'], Kvalifikovan: ['kvalifikovan', 'kvalifikovana'], Fleksibilan: ['fleksibilan', 'fleksibilna'],
      Motivisan: ['motivisan', 'motivisana'], Organizovan: ['organizovan', 'organizovana'], Kreativan: ['kreativan', 'kreativna'], Komunikativan: ['komunikativan', 'komunikativna'],
    };

    it.each(Object.entries(FORMS))('%s yalnızca çalışan kişilerle, doğru ekle', (serbian, [m, f]) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const forms = getAdjectiveForms(word.id, word.serbian)!;
      const built = (adjectiveNounIds(word.id) ?? []).map((nounId) => {
        const noun = byId.get(nounId)!;
        const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
        return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
      });
      expect(built).toEqual(PEOPLE.map((person, index) => `${index < 5 ? m : f} ${person}`));
    });
  });
});
