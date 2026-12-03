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
 * 3 Aralık: `officialdom` partisi (50 kelime, 69. ünite "Država i Papiri"; Aralık kuyruğu D'nin dördüncü partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const OFFICIALDOM_BY_LESSON: Record<string, readonly string[]> = {
  u69_l1: ['Čekati u redu', 'Uzeti broj', 'Lično', 'Podneti', 'Izdati', 'Izjava', 'Žalba', 'Žaliti se', 'Birokratija', 'Birokratski'],
  u69_l2: ['Matični broj', 'Izvod iz matične knjige rođenih', 'Izvod', 'Venčani list', 'Matična služba', 'Vozačka dozvola', 'Saobraćajna dozvola', 'Zdravstvena knjižica', 'Važiti', 'Rok važenja'],
  u69_l3: ['Boravišna dozvola', 'Prijaviti boravak', 'Prebivalište', 'Državljanin', 'Strani', 'Azil', 'Carinik', 'Deklaracija', 'Isteći', 'Istekao'],
  u69_l4: ['Overena kopija', 'Overen', 'Prevod', 'Sudski tumač', 'Notar', 'Apostil', 'Punomoćje', 'Ovlašćenje', 'Ovlastiti', 'Nevažeći'],
  u69_l5: ['Ministarstvo', 'Poreska uprava', 'Katastar', 'Nadležan', 'Nepotpun', 'Punoletan', 'Glasati', 'Glasanje', 'Biračko mesto', 'Obnoviti'],
};

/** Resmî işlerin temeli 44. ünitede (errands): ikinci kez eklenmedi. */
const ALREADY_THERE = [
  'opština', 'šalter', 'formular', 'potpis', 'lična karta', 'uplatnica', 'dokument', 'zahtev', 'pečat', 'službenik', 'taksa', 'rok', 'ambasada',
  'dozvola', 'potvrda', 'kopija', 'stranka', 'kazna', 'porez', 'overa', 'popuniti', 'predati', 'zakazati', 'overiti', 'uplatiti', 'važeći',
  'državljanstvo', 'prijava', 'sud', 'konzulat', 'produžiti', 'original', 'pasoš', 'viza', 'carina', 'granica', 'stranac', 'zvaničan', 'obavezan',
];

/**
 * Alınmayanlar: obrazac (formular), fotokopija (kopija), globa (kazna), naknada (taksa "fee"), uverenje (potvrda "certificate"),
 * službeni (zvaničan "official"), rešenje ("çözüm" anlamıyla var), izbori (çoğul-only), boravište (prebivalište ile karışır).
 */
const DROPPED = ['obrazac', 'fotokopija', 'globa', 'naknada', 'uverenje', 'službeni', 'izbori', 'boravište'];

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'officialdom');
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

describe('resmî işler 2 (u69)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u69')!;
    for (const [lessonId, words] of Object.entries(OFFICIALDOM_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map((id) => byId.get(id)!.serbian)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(byCategory.every((word) => word.level === 'A2')).toBe(true);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('17 isim, 8 fiil, 8 sıfat, 1 zarf, 16 öbek', () => {
    const count = (tag: string) => byCategory.filter((word) => word.tags.includes(tag)).length;
    expect([count('noun'), count('verb'), count('adjective'), count('adverb'), count('phrase')]).toEqual([17, 8, 8, 1, 16]);
  });

  it('var olan resmî iş kelimeleri ikinci kez eklenmedi, atılanlar sözlükte yok', () => {
    for (const serbian of ALREADY_THERE) {
      expect([serbian, bySerbian(serbian).length, bySerbian(serbian)[0]?.category === 'officialdom']).toEqual([serbian, 1, false]);
    }
    for (const dropped of DROPPED) {
      expect([dropped, bySerbian(dropped).length]).toEqual([dropped, 0]);
    }
    // rešenje "Çözüm" anlamıyla tek kayıt; resmî "karar" anlamı eklenmedi.
    expect(bySerbian('rešenje').map((word) => word.english)).toEqual(['Solution']);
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
      Izvod: 'm', Prebivalište: 'n', Notar: 'm', Izjava: 'f', Punomoćje: 'n', Žalba: 'f', Katastar: 'm', Državljanin: 'm', Carinik: 'm', Ovlašćenje: 'n',
    };

    it.each(Object.entries(TABLE))('%s', (serbian, gender) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      expect(getNounGender(word.id, word.serbian, word.category)?.gender).toBe(gender);
    });

    it('notar, državljanin ve carinik canlı (Idem kod notara); hiçbiri çoğul-only değil', () => {
      const nouns = byCategory.filter((word) => word.tags.includes('noun'));
      expect(nouns).toHaveLength(17);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.animate === true).map((word) => word.serbian)).toEqual(['Notar', 'Državljanin', 'Carinik']);
      expect(nouns.filter((word) => getNounGender(word.id, word.serbian, word.category)?.pluralOnly === true)).toEqual([]);
    });
  });

  it('hiçbir isim hâl kalıbında değil ("Kupujem apostil", "Pričamo o katastru" çıkmasın)', () => {
    const nouns = byCategory.filter((word) => word.tags.includes('noun')).map((word) => word.id);
    const inFrame = nouns.filter((id) => NEW_THING_IDS.has(id) || NEW_TOPIC_IDS.has(id) || NEW_PERSON_IDS.has(id) || SITUATION_PLACE_IDS.has(id) || TRANSPORT_IDS.has(id));
    expect(inFrame).toEqual([]);
  });

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: podneti podnes- (doneti gibi), isteći istekn-, izdati dati gibi.
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      Podneti: ['podnesem', 'podneseš', 'podnese', 'podnesemo', 'podnesete', 'podnesu'],
      Izdati: ['izdam', 'izdaš', 'izda', 'izdamo', 'izdate', 'izdaju'],
      Važiti: ['važim', 'važiš', 'važi', 'važimo', 'važite', 'važe'],
      Isteći: ['isteknem', 'istekneš', 'istekne', 'isteknemo', 'isteknete', 'isteknu'],
      Obnoviti: ['obnovim', 'obnoviš', 'obnovi', 'obnovimo', 'obnovite', 'obnove'],
      'Žaliti se': ['žalim se', 'žališ se', 'žali se', 'žalimo se', 'žalite se', 'žale se'],
      Ovlastiti: ['ovlastim', 'ovlastiš', 'ovlasti', 'ovlastimo', 'ovlastite', 'ovlaste'],
      Glasati: ['glasam', 'glasaš', 'glasa', 'glasamo', 'glasate', 'glasaju'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (serbian, forms) => {
      const word = byCategory.find((candidate) => candidate.serbian === serbian)!;
      const entry = getConjugation(word.id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    const PHRASES: Record<string, string[]> = {
      Nevažeći: ['nevažeći pasoš', 'nevažeći dokument', 'nevažeći potpis', 'nevažeća viza', 'nevažeća dozvola'],
      Overen: ['overen dokument', 'overen potpis', 'overen prevod', 'overena potvrda', 'overena diploma'],
      Istekao: ['istekao pasoš', 'istekao ugovor', 'istekla viza', 'istekla dozvola'],
      Nepotpun: ['nepotpun zahtev', 'nepotpun formular', 'nepotpun dokument', 'nepotpun odgovor', 'nepotpuna adresa', 'nepotpuna prijava'],
      Birokratski: ['birokratski problem', 'birokratski sistem', 'birokratsko pravilo', 'birokratski zakon'],
      Punoletan: ['punoletan brat', 'punoletna sestra', 'punoletan sin', 'punoletna ćerka'],
      Nadležan: ['nadležan službenik', 'nadležna službenica', 'nadležan sud', 'nadležna opština', 'nadležna policija'],
      Strani: ['strani državljanin', 'strani jezik', 'strani film', 'strana valuta', 'strana firma'],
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

/** 3 Aralık dil incelemesi: brat "erkek kardeş"tir; "ağabey" yalnızca stariji brat. Çeviri elle. */
it('ovlastiti örneğinde brat "erkek kardeş" olarak çevrilir, "ağabey" değil', () => {
  const [ovlastiti] = bySerbian('ovlastiti');
  expect(ovlastiti.exampleSerbianFull).toContain('brata');
  expect(ovlastiti.exampleTurkishFull).toContain('erkek kardeşimi');
  expect(ovlastiti.exampleTurkishFull).not.toMatch(/ağabey/i);
});
