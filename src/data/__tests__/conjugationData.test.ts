import { CONJUGATIONS, PERSONS, getConjugation, getIrregularVerbs, hasConjugation } from '@data/conjugationData';
import { INITIAL_VOCABULARY } from '@data/initialData';

// Fiiller iki kategoride: temel fiiller (verbs) ve 20. ünitenin günlük eylemleri (actions).
const VERB_CATEGORIES = new Set(['verbs', 'actions', 'moreverbs', 'aspect', 'motion']);
/** Karışık kategoriler (isim, fiil, sıfat bir arada): yalnızca "verb" etiketliler fiil. */
const MIXED_CATEGORIES = new Set(['errands', 'feelings', 'directions', 'routine', 'work', 'education', 'media', 'relationships', 'sport', 'environment', 'celebrations', 'abstract', 'cooking', 'shopping2', 'internet', 'culture', 'health2', 'travel2', 'body2', 'feelings2', 'chores', 'jobsearch', 'officialdom', 'city2', 'nature2', 'hobbies', 'family2', 'home2', 'food3']);
const VERBS = INITIAL_VOCABULARY.filter(
  (word) => VERB_CATEGORIES.has(word.category) || (MIXED_CATEGORIES.has(word.category) && word.tags.includes('verb')),
);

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
      ['verbs_041', 'ležim', 'leže'], // Ležati
      ['actions_001', 'trčim', 'trče'], // Trčati — -ati ama -im sınıfı
      ['actions_006', 'ustajem', 'ustaju'], // Ustajati
      ['actions_009', 'perem', 'peru'], // Prati — gövde per-
      ['actions_011', 'pomažem', 'pomažu'], // Pomagati — g → ž
      ['actions_013', 'prodajem', 'prodaju'], // Prodavati — -ava- → -aje-
      ['actions_016', 'nađem', 'nađu'], // Naći
      ['actions_018', 'zovem', 'zovu'], // Zvati
      ['actions_021', 'počnem', 'počnu'], // Početi
      ['actions_024', 'plešem', 'plešu'], // Plesati — s → š
      ['actions_029', 'ostanem', 'ostanu'], // Ostati
      ['actions_031', 'uđem', 'uđu'], // Ući
      ['actions_032', 'izađem', 'izađu'], // Izaći
      ['actions_033', 'odem', 'odu'], // Otići
      ['actions_034', 'pošaljem', 'pošalju'], // Poslati
      ['actions_035', 'dobijem', 'dobiju'], // Dobiti
      ['actions_037', 'pokažem', 'pokažu'], // Pokazati — z → ž
      ['actions_041', 'smejem se', 'smeju se'], // Smejati se
      ['actions_042', 'plačem', 'plaču'], // Plakati — k → č
      ['actions_044', 'verujem', 'veruju'], // Verovati — -ova- → -uj-
      ['actions_048', 'doručkujem', 'doručkuju'], // Doručkovati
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

    it('mastarı "se" ile biten her fiilin altı biçiminde de "se" var, ötekilerde yok', () => {
      for (const entry of CONJUGATIONS) {
        const reflexive = entry.infinitive.endsWith(' se');
        for (const { person } of PERSONS) {
          expect(/ se$/.test(entry.forms[person])).toBe(reflexive);
        }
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

describe('relationships fiillerinin şimdiki zamanı (28 Kasım, elle)', () => {
  // Bağımsız tablo: gövde değiştiren beş fiil, altı kişi. Örnek cümle yalnızca bir kişiyi sınadığı için
  // (slažem se, ćutiš) öteki kişiler ancak burada yakalanır.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    relationships_032: ['slažem se', 'slažeš se', 'slaže se', 'slažemo se', 'slažete se', 'slažu se'],
    relationships_033: ['razvedem se', 'razvedeš se', 'razvede se', 'razvedemo se', 'razvedete se', 'razvedu se'],
    relationships_035: ['raskinem', 'raskineš', 'raskine', 'raskinemo', 'raskinete', 'raskinu'],
    relationships_036: ['sretnem', 'sretneš', 'sretne', 'sretnemo', 'sretnete', 'sretnu'],
    relationships_038: ['ćutim', 'ćutiš', 'ćuti', 'ćutimo', 'ćutite', 'ćute'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('sport fiillerinin şimdiki zamanı (28 Kasım, elle)', () => {
  // Bağımsız tablo: -em sınıfına giren zagrejati se ve şaşırtıcı kısa gövdeli smršati, altı kişi.
  // Örnek cümle yalnızca bir kişiyi sınar (zagrejemo se, smršam).
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    sport_037: ['smršam', 'smršaš', 'smrša', 'smršamo', 'smršate', 'smršaju'],
    sport_040: ['zagrejem se', 'zagreješ se', 'zagreje se', 'zagrejemo se', 'zagrejete se', 'zagreju se'],
    sport_035: ['borim se', 'boriš se', 'bori se', 'borimo se', 'borite se', 'bore se'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('environment fiillerinin şimdiki zamanı (28 Kasım, elle)', () => {
  // Bağımsız tablo: -uj- alan zagađivati, s → š olan disati ve -eti ile biten štedeti, altı kişi.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    environment_029: ['zagađujem', 'zagađuješ', 'zagađuje', 'zagađujemo', 'zagađujete', 'zagađuju'],
    environment_030: ['dišem', 'dišeš', 'diše', 'dišemo', 'dišete', 'dišu'],
    environment_035: ['štedim', 'štediš', 'štedi', 'štedimo', 'štedite', 'štede'],
    environment_037: ['topim se', 'topiš se', 'topi se', 'topimo se', 'topite se', 'tope se'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('celebrations fiillerinin şimdiki zamanı (29 Kasım, elle)', () => {
  // Bağımsız tablo: -ati (duvati, farbati) ve -iti (mesiti, postiti) sınıfları, dönüşlü moliti se, altı kişi.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    celebrations_036: ['duvam', 'duvaš', 'duva', 'duvamo', 'duvate', 'duvaju'],
    celebrations_037: ['farbam', 'farbaš', 'farba', 'farbamo', 'farbate', 'farbaju'],
    celebrations_038: ['mesim', 'mesiš', 'mesi', 'mesimo', 'mesite', 'mese'],
    celebrations_039: ['postim', 'postiš', 'posti', 'postimo', 'postite', 'poste'],
    celebrations_040: ['molim se', 'moliš se', 'moli se', 'molimo se', 'molite se', 'mole se'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('aspect fiillerinin şimdiki zamanı (29 Kasım, elle)', () => {
  // Bağımsız tablo: gövde değiştiren ve düzensiz üyeler (s → š, -gn-, -dn-, -n-, -aje-, -uj-, obuku), dönüşlüler dâhil, altı kişi.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    aspect_001: ['napišem', 'napišeš', 'napiše', 'napišemo', 'napišete', 'napišu'],
    aspect_005: ['prevedem', 'prevedeš', 'prevede', 'prevedemo', 'prevedete', 'prevedu'],
    aspect_011: ['pojedem', 'pojedeš', 'pojede', 'pojedemo', 'pojedete', 'pojedu'],
    aspect_012: ['popijem', 'popiješ', 'popije', 'popijemo', 'popijete', 'popiju'],
    aspect_014: ['operem', 'opereš', 'opere', 'operemo', 'operete', 'operu'],
    aspect_021: ['dajem', 'daješ', 'daje', 'dajemo', 'dajete', 'daju'],
    aspect_024: ['šaljem', 'šalješ', 'šalje', 'šaljemo', 'šaljete', 'šalju'],
    aspect_031: ['počinjem', 'počinješ', 'počinje', 'počinjemo', 'počinjete', 'počinju'],
    aspect_033: ['odlučujem', 'odlučuješ', 'odlučuje', 'odlučujemo', 'odlučujete', 'odlučuju'],
    aspect_035: ['setim se', 'setiš se', 'seti se', 'setimo se', 'setite se', 'sete se'],
    aspect_041: ['pomognem', 'pomogneš', 'pomogne', 'pomognemo', 'pomognete', 'pomognu'],
    aspect_044: ['posećujem', 'posećuješ', 'posećuje', 'posećujemo', 'posećujete', 'posećuju'],
    aspect_045: ['pokazujem', 'pokazuješ', 'pokazuje', 'pokazujemo', 'pokazujete', 'pokazuju'],
    aspect_046: ['sednem', 'sedneš', 'sedne', 'sednemo', 'sednete', 'sednu'],
    aspect_047: ['ustanem', 'ustaneš', 'ustane', 'ustanemo', 'ustanete', 'ustanu'],
    aspect_048: ['obučem se', 'obučeš se', 'obuče se', 'obučemo se', 'obučete se', 'obuku se'],
    aspect_049: ['istuširam se', 'istuširaš se', 'istušira se', 'istuširamo se', 'istuširate se', 'istuširaju se'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('motion fiillerinin şimdiki zamanı (29 Kasım, elle)', () => {
  // Bağımsız tablo: -ći → -đem (prići, poći, naići), -neti → -nesem, dovesti → dovedem, z → ž, popn-, -eti → -im, trčati ailesi.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    motion_006: ['stižem', 'stižeš', 'stiže', 'stižemo', 'stižete', 'stižu'],
    motion_009: ['priđem', 'priđeš', 'priđe', 'priđemo', 'priđete', 'priđu'],
    motion_013: ['pođem', 'pođeš', 'pođe', 'pođemo', 'pođete', 'pođu'],
    motion_015: ['naiđem', 'naiđeš', 'naiđe', 'naiđemo', 'naiđete', 'naiđu'],
    motion_016: ['popnem se', 'popneš se', 'popne se', 'popnemo se', 'popnete se', 'popnu se'],
    motion_017: ['penjem se', 'penješ se', 'penje se', 'penjemo se', 'penjete se', 'penju se'],
    motion_022: ['odnesem', 'odneseš', 'odnese', 'odnesemo', 'odnesete', 'odnesu'],
    motion_026: ['unesem', 'uneseš', 'unese', 'unesemo', 'unesete', 'unesu'],
    motion_028: ['dovedem', 'dovedeš', 'dovede', 'dovedemo', 'dovedete', 'dovedu'],
    motion_035: ['sletim', 'sletiš', 'sleti', 'sletimo', 'sletite', 'slete'],
    motion_037: ['otrčim', 'otrčiš', 'otrči', 'otrčimo', 'otrčite', 'otrče'],
    motion_040: ['preplivam', 'preplivaš', 'prepliva', 'preplivamo', 'preplivate', 'preplivaju'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});

describe('abstract fiillerinin şimdiki zamanı (29 Kasım, elle)', () => {
  // Bağımsız tablo: z → ž (dokazati) ve c → č (uticati) gövde değişimi, -iti (tvrditi, pretpostaviti) ve -ati (sumnjati) sınıfları.
  const TABLE: Record<string, [string, string, string, string, string, string]> = {
    abstract_031: ['sumnjam', 'sumnjaš', 'sumnja', 'sumnjamo', 'sumnjate', 'sumnjaju'],
    abstract_035: ['dokažem', 'dokažeš', 'dokaže', 'dokažemo', 'dokažete', 'dokažu'],
    abstract_037: ['pretpostavim', 'pretpostaviš', 'pretpostavi', 'pretpostavimo', 'pretpostavite', 'pretpostave'],
    abstract_038: ['tvrdim', 'tvrdiš', 'tvrdi', 'tvrdimo', 'tvrdite', 'tvrde'],
    abstract_039: ['utičem', 'utičeš', 'utiče', 'utičemo', 'utičete', 'utiču'],
  };

  it.each(Object.entries(TABLE))('%s altı kişide tabloyla aynı', (id, forms) => {
    const entry = getConjugation(id);
    expect(PERSONS.map(({ person }) => entry?.forms[person])).toEqual(forms);
  });
});
