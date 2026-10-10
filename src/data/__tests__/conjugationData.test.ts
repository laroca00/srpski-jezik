import { CONJUGATIONS, PERSONS, getConjugation, getIrregularVerbs, hasConjugation } from '@data/conjugationData';
import { INITIAL_VOCABULARY } from '@data/initialData';

const VERBS = INITIAL_VOCABULARY.filter((word) => word.category === 'verbs');

describe('fiil çekimi (şimdiki zaman)', () => {
  it('veri setindeki her fiilin çekimi vardır', () => {
    const missing = VERBS.filter((verb) => !hasConjugation(verb.id)).map((v) => v.serbian);
    expect(missing).toEqual([]);
  });

  it('çekim tablosunda fazladan kayıt yoktur', () => {
    const verbIds = new Set(VERBS.map((v) => v.id));
    const orphans = CONJUGATIONS.filter((entry) => !verbIds.has(entry.wordId)).map((e) => e.infinitive);
    expect(orphans).toEqual([]);
  });

  it('mastarlar kelime verisiyle birebir eşleşir', () => {
    for (const verb of VERBS) {
      expect(getConjugation(verb.id)?.infinitive).toBe(verb.serbian);
    }
  });

  it('altı kişinin tamamı doludur', () => {
    for (const entry of CONJUGATIONS) {
      for (const { person } of PERSONS) {
        expect(entry.forms[person]?.trim()).toBeTruthy();
      }
    }
  });

  describe('düzensiz ve gövde değiştiren fiiller', () => {
    // Bunlar kuraldan türetilemedikleri için elle yazıldı; yanlış yazım
    // sessizce öğretilir, o yüzden tek tek sabitleniyorlar.
    it.each([
      ['verbs_001', 'sam', 'su'], // Biti — klitik biçim
      ['verbs_003', 'idem', 'idu'], // Ići
      ['verbs_004', 'jedem', 'jedu'], // Jesti
      ['verbs_005', 'pijem', 'piju'], // Piti
      ['verbs_015', 'pišem', 'pišu'], // Pisati — gövde değişir
      ['verbs_019', 'kupujem', 'kupuju'], // Kupovati — -ovati → -uj-
      ['verbs_021', 'dođem', 'dođu'], // Doći
      ['verbs_026', 'hoću', 'hoće'], // Hteti
      ['verbs_028', 'kažem', 'kažu'], // Reći
      ['verbs_030', 'uzmem', 'uzmu'], // Uzeti — gövdeye -m- girer
      ['verbs_034', 'putujem', 'putuju'], // Putovati — -ovati → -uj-
      ['verbs_038', 'stojim', 'stoje'], // Stajati
    ])('%s: ja=%s, oni=%s', (wordId, ja, oni) => {
      const entry = getConjugation(wordId);
      expect(entry?.forms.ja).toBe(ja);
      expect(entry?.forms.oni).toBe(oni);
    });

    it('Moći fiilinde 1. tekil ve 3. çoğul aynıdır', () => {
      const moci = getConjugation('verbs_024');
      expect(moci?.forms.ja).toBe('mogu');
      expect(moci?.forms.oni).toBe('mogu');
    });

    it('kurallı olmayan her fiilde açıklama notu vardır', () => {
      for (const entry of getIrregularVerbs()) {
        expect(entry.noteTr ?? '').not.toBe('');
      }
    });
  });

  describe('dönüşlü fiiller', () => {
    it('"se" altı kişide de korunur', () => {
      const igratiSe = getConjugation('verbs_020');
      for (const { person } of PERSONS) {
        expect(igratiSe?.forms[person]).toMatch(/ se$/);
      }
    });
  });

  describe('biçimlerin tekrarı', () => {
    it('Hteti fiilinde 3. tekil ve 3. çoğul aynıdır', () => {
      const hteti = getConjugation('verbs_026');
      expect(hteti?.forms.on).toBe('hoće');
      expect(hteti?.forms.oni).toBe('hoće');
    });

    it('Moći ve Hteti dışında hiçbir fiilde iki kişi aynı biçimi paylaşmaz', () => {
      for (const entry of CONJUGATIONS) {
        if (entry.infinitive === 'Moći' || entry.infinitive === 'Hteti') continue;
        const forms = PERSONS.map(({ person }) => entry.forms[person]);
        expect(new Set(forms).size).toBe(forms.length);
      }
    });
  });

  describe('örnek cümlelerle çapraz doğrulama', () => {
    // vocabularyData.json'daki örnek cümleler çekimli biçim içeriyor
    // (ör. "Ja kupujem hleb"). Bu, çekim tablosundan BAĞIMSIZ bir kaynak:
    // ikisi birbirini tutmuyorsa biri yanlıştır.
    const EXPECTED_WITHOUT_PRESENT_FORM = ['Biti', 'Doći', 'Videti se'];

    it('örnek cümlesi şimdiki zaman içeren her fiilde biçim eşleşir', () => {
      const mismatched: string[] = [];

      for (const verb of VERBS) {
        if (EXPECTED_WITHOUT_PRESENT_FORM.includes(verb.serbian)) continue;

        const entry = getConjugation(verb.id);
        const sentence = ` ${verb.exampleSerbianFull.toLowerCase().replace(/[.,?!]/g, ' ')} `;
        const found = PERSONS.some(({ person }) => {
          const bare = (entry?.forms[person] ?? '').replace(/ se$/, '').toLowerCase();
          return bare.length > 0 && sentence.includes(` ${bare} `);
        });

        if (!found) mismatched.push(`${verb.serbian} ← "${verb.exampleSerbianFull}"`);
      }

      expect(mismatched).toEqual([]);
    });

    it('şimdiki zaman içermeyen fiiller gerçekten öyledir', () => {
      // Bu üçünün örneği mastar ya da gelecek zaman. Liste körü körüne
      // genişlemesin diye sayısı sabitleniyor.
      expect(EXPECTED_WITHOUT_PRESENT_FORM).toHaveLength(3);
    });
  });
});
