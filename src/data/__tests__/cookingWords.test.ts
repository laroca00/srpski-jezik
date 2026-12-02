import { INITIAL_VOCABULARY } from '@data/initialData';
import { UNITS } from '@data/lessonData';
import { adjectiveNounIds, getAdjectiveForms } from '@data/adjectiveData';
import { PERSONS, getConjugation } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { adjectivePhrase } from '@utils/adjective';

/**
 * 29 Kasım: `cooking` partisi (50 kelime, 59. ünite; 2300 planının ilk partisi).
 * Tablolar elle yazıldı, kuraldan türetilmedi.
 */
const COOKING_BY_LESSON: Record<string, readonly string[]> = {
  u59_l1: ['Sastojak', 'Začin', 'Peršun', 'Mirođija', 'Bosiljak', 'Cimet', 'Vanila', 'Beli luk', 'Prstohvat', 'Po ukusu'],
  u59_l2: ['Testo', 'Kvasac', 'Kora', 'Pita', 'Gibanica', 'Prašak za pecivo', 'Peći', 'Umutiti', 'Pečen', 'Domaći'],
  u59_l3: ['Varjača', 'Cediljka', 'Kecelja', 'Kriška', 'Seckati', 'Mešati', 'Oljuštiti', 'Rendati', 'Ocediti', 'Sirov'],
  u59_l4: ['Pržiti', 'Dinstati', 'Prokuvati', 'Sipati', 'Zagoreti', 'Mleveno meso', 'Na laganoj vatri', 'Kuvan', 'Pržen', 'Hrskav'],
  u59_l5: ['Sos', 'Kečap', 'Senf', 'Majonez', 'Šlag', 'Dodati', 'Posoliti', 'Ohladiti', 'Poslužiti', 'Mlak'],
};

/**
 * Var olan bir kelimeyle aynı anlama geldiği için alınmayanlar (parantezde var olan eşi).
 * Sonraki bir parti bunları eklerse şıkta iki doğru cevap çıkar.
 */
const DROPPED_SYNONYMS: Record<string, string> = {
  tava: 'tiganj',
  pećnica: 'rerna',
  puter: 'maslac',
  posuda: 'činija',
  'crni luk': 'luk',
  zagrejati: 'grejati',
  umesiti: 'mesiti',
  kušati: 'probati',
  mekan: 'mek',
  'kisela pavlaka': 'pavlaka',
  seći: 'seckati',
};

const byCategory = INITIAL_VOCABULARY.filter((word) => word.category === 'cooking');
const bySerbian = (serbian: string) => INITIAL_VOCABULARY.filter((word) => word.serbian.toLowerCase() === serbian);
/** Parantez içi açıklama ("(Yemek) yanmak", "To cool (down)") anlam sayılmaz, karşılaştırmaya girmez. */
const glossParts = (gloss: string) =>
  gloss
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;()]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 3);

describe('yemek pişirme (u59)', () => {
  it('50 kelime, beş derste elle yazılan sırayla, tekrar dersinde hepsi', () => {
    const unit = UNITS.find((candidate) => candidate.id === 'u59')!;
    const serbianOf = (id: string) => INITIAL_VOCABULARY.find((word) => word.id === id)!.serbian;
    for (const [lessonId, words] of Object.entries(COOKING_BY_LESSON)) {
      const lesson = unit.lessons.find((candidate) => candidate.id === lessonId)!;
      expect([lessonId, lesson.wordIds.map(serbianOf)]).toEqual([lessonId, words]);
    }
    expect(byCategory).toHaveLength(50);
    expect(new Set(unit.lessons.find((lesson) => lesson.kind === 'review')!.wordIds)).toEqual(new Set(byCategory.map((word) => word.id)));
  });

  it('eşanlamlı olduğu için atılanlar sözlükte yok, var olan eşleri duruyor', () => {
    for (const [dropped, kept] of Object.entries(DROPPED_SYNONYMS)) {
      expect([dropped, bySerbian(dropped).length, bySerbian(kept).length]).toEqual([dropped, 0, 1]);
    }
  });

  it('"recept" ikinci kez eklenmedi: aynı yazılışlı iki kelime aynı soruda iki doğru şık olurdu', () => {
    expect(bySerbian('recept').map((word) => word.id)).toEqual(['health_010']);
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

  describe('fiillerin şimdiki zamanı (elle)', () => {
    // Bağımsız tablo: peći düzensiz (č, ama oni peku), -iti (pržiti, posoliti), -eti → -im (zagoreti), -ati (seckati, dodati).
    const TABLE: Record<string, [string, string, string, string, string, string]> = {
      cooking_023: ['pečem', 'pečeš', 'peče', 'pečemo', 'pečete', 'peku'],
      cooking_024: ['pržim', 'pržiš', 'prži', 'pržimo', 'pržite', 'prže'],
      cooking_025: ['seckam', 'seckaš', 'secka', 'seckamo', 'seckate', 'seckaju'],
      cooking_028: ['dodam', 'dodaš', 'doda', 'dodamo', 'dodate', 'dodaju'],
      cooking_033: ['posolim', 'posoliš', 'posoli', 'posolimo', 'posolite', 'posole'],
      cooking_037: ['zagorim', 'zagoriš', 'zagori', 'zagorimo', 'zagorite', 'zagore'],
    };

    it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
      const entry = getConjugation(id);
      expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
    });
  });

  describe('sıfatların elle seçilmiş isimleri', () => {
    // Ortaçlar ve sirov / mlak / hrskav yalnız dişil-nötr isimlerle (eril isimde doğal biçim belirli -i: prženi krompir).
    const PHRASES: Record<string, string[]> = {
      cooking_039: ['kuvano jaje', 'kuvano meso', 'kuvana šargarepa'],
      cooking_040: ['pečena paprika', 'pečeno meso', 'pečena riba', 'pečena piletina'],
      cooking_041: ['pržena riba', 'prženo jaje', 'pržena piletina'],
      cooking_042: ['sirovo meso', 'sirovo jaje', 'sirova riba', 'sirova šargarepa'],
      cooking_043: ['mlaka voda', 'mlako mleko', 'mlaka supa'],
      cooking_044: ['hrskava kora', 'hrskavo pecivo', 'hrskava piletina'],
      cooking_045: ['domaći hleb', 'domaća pita', 'domaće mleko', 'domaći sir', 'domaći džem'],
    };
    const vocabulary = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

    it.each(Object.entries(PHRASES))('%s yalnızca tablodaki öbekleri kurar', (id, phrases) => {
      const forms = getAdjectiveForms(id, vocabulary.get(id)!.serbian)!;
      const built = (adjectiveNounIds(id) ?? []).map((nounId) => {
        const noun = vocabulary.get(nounId)!;
        const gender = getNounGender(nounId, noun.serbian, noun.category)!.gender;
        return adjectivePhrase(forms, gender, noun.serbian.toLowerCase());
      });
      expect(built).toEqual(phrases);
    });
  });
});
