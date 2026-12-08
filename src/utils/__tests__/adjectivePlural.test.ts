import { agreeAdjective, agreeAdjectivePlural } from '@utils/adjective';
import { solveAdjectivePlural } from '@utils/adjectivePlural';
import { ADJECTIVE_IDS, ADJECTIVE_PLURAL_ITEMS, COLLECTIVE_ADJECTIVE_SENTENCES, getAdjectiveForms } from '@data/adjectiveData';
import { PLURAL_IDS } from '@data/pluralData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getMessages } from '@/i18n';
import {
  ADJECTIVE_PLURAL_QUIZ_MIX,
  GRAMMAR_QUIZ_LENGTH,
  buildAdjectivePluralQuestion,
  generateGrammarQuiz,
} from '@services/quizService';

/**
 * BAĞIMSIZ doğruluk tablosu: 123 sıfatın eril yalın çoğulu ("Ovo su ___
 * stolovi" diye düşünülerek), dil bilgisinden yazıldı; kuraldan ya da
 * tekil tablodan türetilmedi.
 */
const MASCULINE_PLURAL: Record<string, string> = {
  Veliki: 'veliki', Mali: 'mali', Dobar: 'dobri', Loš: 'loši', Nov: 'novi', Star: 'stari', Lep: 'lepi',
  Mlad: 'mladi', Topao: 'topli', Hladan: 'hladni', Lak: 'laki', Težak: 'teški', Brz: 'brzi', Spor: 'spori',
  Srećan: 'srećni', Umoran: 'umorni', Gladan: 'gladni', Žedan: 'žedni', Crven: 'crveni', Plav: 'plavi',
  Zelen: 'zeleni', Beo: 'beli', Crn: 'crni', Narandžast: 'narandžasti', Ljubičast: 'ljubičasti', Visok: 'visoki', Nizak: 'niski', Dug: 'dugi', Kratak: 'kratki',
  Širok: 'široki', Uzak: 'uski', Debeo: 'debeli', Tanak: 'tanki', Mršav: 'mršavi', Jak: 'jaki', Slab: 'slabi',
  Bogat: 'bogati', Siromašan: 'siromašni', Čist: 'čisti', Prljav: 'prljavi', Pun: 'puni', Prazan: 'prazni',
  Otvoren: 'otvoreni', Zatvoren: 'zatvoreni', Važan: 'važni', Zanimljiv: 'zanimljivi', Dosadan: 'dosadni',
  Tužan: 'tužni', Ljut: 'ljuti', Miran: 'mirni', Zauzet: 'zauzeti', Slobodan: 'slobodni', Zdrav: 'zdravi',
  Ljubazan: 'ljubazni', Pametan: 'pametni', Vredan: 'vredni', Hrabar: 'hrabri', Glasan: 'glasni', Tih: 'tihi',
  Mek: 'meki', Tvrd: 'tvrdi', Sladak: 'slatki', Kiseo: 'kiseli', Gorak: 'gorki', Slan: 'slani', Svež: 'sveži',
  Isti: 'isti', Drugačiji: 'drugačiji', Moderan: 'moderni', Poznat: 'poznati', Žut: 'žuti', Siv: 'sivi',
  Taman: 'tamni', Svetao: 'svetli', Mokar: 'mokri',
  Lažan: 'lažni', Zgodan: 'zgodni',
  Uznemiren: 'uznemireni', Povređen: 'povređeni', Odmoran: 'odmorni', Strpljiv: 'strpljivi', Druželjubiv: 'druželjubivi', Tvrdoglav: 'tvrdoglavi', Velikodušan: 'velikodušni', Pošten: 'pošteni', Sposoban: 'sposobni',
  Uspešan: 'uspešni', Zavisan: 'zavisni', Udoban: 'udobni', Prostran: 'prostrani', Mračan: 'mračni', Uredan: 'uredni',
  Neuredan: 'neuredni', Drven: 'drveni', Staklen: 'stakleni', Siguran: 'sigurni', Spreman: 'spremni', Zadovoljan: 'zadovoljni',
  Nervozan: 'nervozni', Ponosan: 'ponosni', Zaljubljen: 'zaljubljeni', Usamljen: 'usamljeni', Zaposlen: 'zaposleni', Poseban: 'posebni',
  Običan: 'obični', Jednostavan: 'jednostavni', Šaren: 'šareni', Tačan: 'tačni', Pogrešan: 'pogrešni', Prijatan: 'prijatni',
  Opasan: 'opasni', Bezbedan: 'bezbedni', Jeftin: 'jeftini', Skup: 'skupi', Svilen: 'svileni', Vunen: 'vuneni',
  Poslednji: 'poslednji', Sledeći: 'sledeći', Prošli: 'prošli', Praznični: 'praznični', Dečji: 'dečji', Kućni: 'kućni',
  Odrastao: 'odrasli', Veseo: 'veseli', Divan: 'divni', Strašan: 'strašni', Čudan: 'čudni', Slavan: 'slavni',
  Radostan: 'radosni', Suv: 'suvi', Oštar: 'oštri', Okrugao: 'okrugli', Ceo: 'celi', Ukusan: 'ukusni',
  Koristan: 'korisni', Lenj: 'lenji',
  Hitan: 'hitni', Lični: 'lični', Važeći: 'važeći', Besplatan: 'besplatni',
  Zabrinut: 'zabrinuti', Iznenađen: 'iznenađeni', Uplašen: 'uplašeni', Razočaran: 'razočarani', Zbunjen: 'zbunjeni', Opušten: 'opušteni', Uzbuđen: 'uzbuđeni', Ljubomoran: 'ljubomorni', Stidljiv: 'stidljivi', Nestrpljiv: 'nestrpljivi', Smiren: 'smireni', Pospan: 'pospani', Srdačan: 'srdačni', Iskren: 'iskreni', Ozbiljan: 'ozbiljni',
  Glavni: 'glavni', Gradski: 'gradski', Direktan: 'direktni', Prometan: 'prometni',
  // 30 Kasım: sıra sayıları.
  Prvi: 'prvi', Drugi: 'drugi', Treći: 'treći', Četvrti: 'četvrti', Peti: 'peti', Šesti: 'šesti', Sedmi: 'sedmi', Osmi: 'osmi', Deveti: 'deveti', Deseti: 'deseti',
  Jutarnji: 'jutarnji', Večernji: 'večernji', Noćni: 'noćni', Svakodnevni: 'svakodnevni', Radni: 'radni',
  Stalan: 'stalni', Privremen: 'privremeni', Odgovoran: 'odgovorni', Stručan: 'stručni', Profesionalan: 'profesionalni', Nezaposlen: 'nezaposleni', Poslovni: 'poslovni', Prekovremeni: 'prekovremeni', Zahtevan: 'zahtevni',
  // 28 Kasım: education.
  Odličan: 'odlični', Obavezan: 'obavezni', Izborni: 'izborni', Pismeni: 'pismeni', Usmeni: 'usmeni', Školski: 'školski', Studentski: 'studentski',
  // 28 Kasım: media.
  Popularan: 'popularni', Aktuelan: 'aktuelni', Lokalni: 'lokalni', Svetski: 'svetski', Javni: 'javni', Zvaničan: 'zvanični',
  // 28 Kasım: relationships.
  Veran: 'verni', Grub: 'grubi', Sebičan: 'sebični', Nežan: 'nežni', Razveden: 'razvedeni', Zajednički: 'zajednički', Ljubavni: 'ljubavni',
  // 28 Kasım: sport.
  Sportski: 'sportski', Fizički: 'fizički', Aktivan: 'aktivni', Izdržljiv: 'izdržljivi', Olimpijski: 'olimpijski', Timski: 'timski', Nerešen: 'nerešeni',
  // 28 Kasım: environment.
  Ekološki: 'ekološki', Zagađen: 'zagađeni', Organski: 'organski', Obnovljiv: 'obnovljivi', Prirodan: 'prirodni', Divlji: 'divlji', Zaštićen: 'zaštićeni',
  // 29 Kasım: celebrations.
  Svečan: 'svečani', Božićni: 'božićni', Uskršnji: 'uskršnji', Novogodišnji: 'novogodišnji', Rođendanski: 'rođendanski', Tradicionalan: 'tradicionalni',
  // 29 Kasım: abstract.
  Moguć: 'mogući', Nemoguć: 'nemogući', Jasan: 'jasni', Konkretan: 'konkretni', Apstraktan: 'apstraktni', Sličan: 'slični',
  // 29 Kasım: cooking.
  Kuvan: 'kuvani', Pečen: 'pečeni', Pržen: 'prženi', Sirov: 'sirovi', Mlak: 'mlaki', Hrskav: 'hrskavi', Domaći: 'domaći',
  // 29 Kasım: shopping2.
  Snižen: 'sniženi', Povoljan: 'povoljni', Polovan: 'polovni', Tesan: 'tesni', Kvalitetan: 'kvalitetni', Elegantan: 'elegantni', Ograničen: 'ograničeni',
  // 29 Kasım: internet.
  Bežičan: 'bežični', Dostupan: 'dostupni', Zaključan: 'zaključani', Digitalni: 'digitalni', Mobilni: 'mobilni',
  // 30 Kasım: culture.
  Muzički: 'muzički', Klasičan: 'klasični', Savremen: 'savremeni', Umetnički: 'umetnički', Kulturni: 'kulturni', Narodni: 'narodni',
  // 30 Kasım: health2.
  Hroničan: 'hronični', Zarazan: 'zarazni', Bolan: 'bolni', Zdravstveni: 'zdravstveni',
  // 30 Kasım: travel2.
  Međunarodni: 'međunarodni', Putni: 'putni', Planinski: 'planinski', Primorski: 'primorski',
  // 2 Aralık: body2.
  Ćelav: 'ćelavi', Kovrdžav: 'kovrdžavi', Pegav: 'pegavi', Bradat: 'bradati', Mišićav: 'mišićavi',
  // 3 Aralık: feelings2.
  Radoznao: 'radoznali', Skroman: 'skromni', Uporan: 'uporni', Ambiciozan: 'ambiciozni', Pristojan: 'pristojni', Hvalisav: 'hvalisavi', Škrt: 'škrti', Zahvalan: 'zahvalni',
  Osetljiv: 'osetljivi', Smešan: 'smešni', Strastven: 'strastveni', Razmažen: 'razmaženi', Samouveren: 'samouvereni', Sumnjičav: 'sumnjičavi', Očajan: 'očajni', Glup: 'glupi',
  // 3 Aralık: chores.
  Lepljiv: 'lepljivi', Blistav: 'blistavi', Vlažan: 'vlažni', Prašnjav: 'prašnjavi', Izgužvan: 'izgužvani', Ispeglan: 'ispeglani', Smrdljiv: 'smrdljivi', Mirisan: 'mirisni',
  // 3 Aralık: jobsearch.
  Iskusan: 'iskusni', Pouzdan: 'pouzdani', Kvalifikovan: 'kvalifikovani', Fleksibilan: 'fleksibilni', Motivisan: 'motivisani', Organizovan: 'organizovani', Kreativan: 'kreativni', Komunikativan: 'komunikativni',
  // 3 Aralık: officialdom.
  Nevažeći: 'nevažeći', Overen: 'overeni', Istekao: 'istekli', Nepotpun: 'nepotpuni', Birokratski: 'birokratski', Punoletan: 'punoletni', Nadležan: 'nadležni', Strani: 'strani',
  // 3 Aralık: city2.
  Komunalni: 'komunalni', Zakrčen: 'zakrčeni', Osvetljen: 'osvetljeni', Neravan: 'neravni', Stambeni: 'stambeni',
  // 3 Aralık: nature2.
  Stenovit: 'stenoviti', Peskovit: 'peskoviti', Strm: 'strmi', Ravan: 'ravni', Dubok: 'duboki', Plitak: 'plitki', Tropski: 'tropski', Plodan: 'plodni', Šumovit: 'šumoviti',
  // 3 Aralık: hobbies.
  Šahovski: 'šahovski', Amaterski: 'amaterski', Omiljeni: 'omiljeni', Zabavan: 'zabavni', Spretan: 'spretni',
  // 3 Aralık: family2.
  Porodični: 'porodični', Usvojen: 'usvojeni', Stariji: 'stariji', Mlađi: 'mlađi', Pokojni: 'pokojni',
  // 3 Aralık: home2.
  Pokvaren: 'pokvareni', Labav: 'labavi', Vodootporan: 'vodootporni', Električni: 'električni', Metalni: 'metalni',
  // 3 Aralık: food3. mastan → masni (t düşer).
  Dimljen: 'dimljeni', Mastan: 'masni', Začinjen: 'začinjeni',
  // 8 Aralık: comparison.
  Dalek: 'daleki', Blizak: 'bliski', Redak: 'retki', Čest: 'česti', Gust: 'gusti', Drag: 'dragi', Strog: 'strogi', Krupan: 'krupni', Sitan: 'sitni', Gladak: 'glatki',
};

/**
 * Dört biçimin tamamı, elle: [eril, dişil, nötr yalın çoğul, eril akuzatif
 * çoğul, -im biçimi]. Kuralın zorlandığı yerler: kayan a, -ao/-eo, ž → š,
 * palatal sonrası nötr çoğul (loša, sveža: tekilde loše, sveže), sıfatta
 * k / g / h'nin değişmemesi (jaki, dugi, tihi).
 */
const FULL: Record<string, [string, string, string, string, string]> = {
  Nov: ['novi', 'nove', 'nova', 'nove', 'novim'],
  Dobar: ['dobri', 'dobre', 'dobra', 'dobre', 'dobrim'],
  Loš: ['loši', 'loše', 'loša', 'loše', 'lošim'],
  Svež: ['sveži', 'sveže', 'sveža', 'sveže', 'svežim'],
  Topao: ['topli', 'tople', 'topla', 'tople', 'toplim'],
  Beo: ['beli', 'bele', 'bela', 'bele', 'belim'],
  Težak: ['teški', 'teške', 'teška', 'teške', 'teškim'],
  Sladak: ['slatki', 'slatke', 'slatka', 'slatke', 'slatkim'],
  Veliki: ['veliki', 'velike', 'velika', 'velike', 'velikim'],
  Jak: ['jaki', 'jake', 'jaka', 'jake', 'jakim'],
  Dug: ['dugi', 'duge', 'duga', 'duge', 'dugim'],
  Tih: ['tihi', 'tihe', 'tiha', 'tihe', 'tihim'],
  Srećan: ['srećni', 'srećne', 'srećna', 'srećne', 'srećnim'],
  Drugačiji: ['drugačiji', 'drugačije', 'drugačija', 'drugačije', 'drugačijim'],
};

const pluralOf = (id: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id);
  const forms = word ? getAdjectiveForms(id, word.serbian) : undefined;
  if (!word || !forms) throw new Error(id);
  return { serbian: word.serbian, plural: agreeAdjectivePlural(forms) };
};

describe('sıfatın çoğul uyumu', () => {
  it('tablo her sıfatı kapsıyor', () => {
    expect(ADJECTIVE_IDS.map((id) => pluralOf(id).serbian).sort()).toEqual(Object.keys(MASCULINE_PLURAL).sort());
  });

  it.each(ADJECTIVE_IDS)('%s eril çoğulu bağımsız tabloyla aynı', (id) => {
    const { serbian, plural } = pluralOf(id);
    expect(plural.nominative.m).toBe(MASCULINE_PLURAL[serbian]);
  });

  it.each(Object.keys(FULL))('%s: dört biçim elle yazılmış tabloyla aynı', (serbian) => {
    const id = ADJECTIVE_IDS.find((item) => pluralOf(item).serbian === serbian);
    if (!id) throw new Error(serbian);
    const { plural } = pluralOf(id);
    const [m, f, n, accusativeM, oblique] = FULL[serbian];
    expect(plural.nominative).toEqual({ m, f, n });
    expect(plural.accusative).toEqual({ m: accusativeM, f, n });
    expect(plural.oblique).toBe(oblique);
  });

  it('nötr çoğul palatalden sonra da -a (tekilde -e)', () => {
    const singular = agreeAdjective('loš');
    expect(singular.n).toBe('loše');
    expect(agreeAdjectivePlural(singular).nominative.n).toBe('loša');
  });
});

const t = getMessages('tr');

/** Her çiftin cümlesi, elle: sıra ADJECTIVE_PLURAL_ITEMS ile aynı. */
const SENTENCES = [
  'Ovo su novi telefoni.',
  'Ovo su zanimljive knjige.',
  'Ovo su sveža jaja.',
  'Gde su crvene olovke?',
  'Ovo su lepa sela.',
  'Ovo su zelene jabuke.',
  'Ovo su slatki kolači.',
  'Ovde su dobri hoteli.',
  'Gde su čiste čaše?',
  'Ovo su loše stolice.',
  'Kupujem nove krevete.',
  'Volim stare filmove.',
  'Kupujem žute banane.',
  'Perem prljave tanjire.',
  'Radim teške zadatke.',
  'Volim lepe pesme.',
  'Kupujem sveža jaja.',
  'Vidim velike mostove.',
  'Živimo u velikim gradovima.',
  'Pričamo o novim filmovima.',
  'Idem u park sa dobrim prijateljima.',
  'Pomažem vrednim učenicima.',
  'Pričam sa pametnim studentima.',
  'Živimo u malim kućama.',
  'Pričamo o zanimljivim knjigama.',
];

const solve = (index: number) => {
  const solved = solveAdjectivePlural(ADJECTIVE_PLURAL_ITEMS[index]);
  if (!solved) throw new Error(String(index));
  return solved;
};

describe('çoğul sıfat sorusu', () => {
  it('her çiftin cümlesi elle yazılmış listeyle aynı', () => {
    expect(ADJECTIVE_PLURAL_ITEMS.map((_, index) => solve(index).sentence)).toEqual(SENTENCES);
  });

  it('çiftler sıfat + çoğulu olan isim; toplu ve ikil çoğullar yok', () => {
    for (const item of ADJECTIVE_PLURAL_ITEMS) {
      expect(ADJECTIVE_IDS).toContain(item.adjectiveId);
      expect(PLURAL_IDS).toContain(item.nounId);
      expect(['family_005', 'family_011', 'body_004', 'body_005']).not.toContain(item.nounId);
      expect(item.template).toContain('___');
      expect(item.template).toContain('{n}');
    }
  });

  it('her çift soru kurar: doğru cevap şıklarda bir kez, en az iki yanlış', () => {
    for (const item of ADJECTIVE_PLURAL_ITEMS) {
      const question = buildAdjectivePluralQuestion(item, t);
      expect(question).not.toBeNull();
      if (!question) continue;
      expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
      expect(question.options.length).toBeGreaterThanOrEqual(3);
      expect(question.contextSentence).toContain('___');
    }
  });

  it('şıklarda tipik hatalar: eril akuzatifte yalın, -im yerine -ima, nötrde -e', () => {
    const optionsOf = (sentence: string) => {
      const index = SENTENCES.indexOf(sentence);
      return buildAdjectivePluralQuestion(ADJECTIVE_PLURAL_ITEMS[index], t)?.options ?? [];
    };
    expect(optionsOf('Volim stare filmove.')).toContain('stari');
    expect(optionsOf('Živimo u velikim gradovima.')).toContain('velikima');
    expect(optionsOf('Ovo su sveža jaja.')).toContain('sveže');
  });

  it('açıklama: -im kuralı, eril akuzatif, palatal sonrası nötr çoğul', () => {
    const explain = (sentence: string) => buildAdjectivePluralQuestion(ADJECTIVE_PLURAL_ITEMS[SENTENCES.indexOf(sentence)], t)?.explanation ?? '';
    expect(explain('Živimo u velikim gradovima.')).toContain('-im');
    expect(explain('Volim stare filmove.')).toContain('stari filmovi → stare filmove');
    expect(explain('Ovo su sveža jaja.')).toContain('sveže');
    expect(explain('Ovo su zanimljive knjige.')).toContain('dişil');
  });

  it('eril akuzatif sorusu veriden garanti: dişil/nötr akuzatif çifti akuzatif sayısından az', () => {
    const accusative = ADJECTIVE_PLURAL_ITEMS.filter((item) => item.case === 'accusative');
    const notMasculine = accusative.filter((item) => solveAdjectivePlural(item)?.gender !== 'm');
    expect(notMasculine.length).toBeLessThan(ADJECTIVE_PLURAL_QUIZ_MIX.accusative);
  });

  it('konu testi 12 soru; palatal nötr ve eril akuzatif her zaman var', () => {
    const total = ADJECTIVE_PLURAL_QUIZ_MIX.nominative + ADJECTIVE_PLURAL_QUIZ_MIX.accusative + ADJECTIVE_PLURAL_QUIZ_MIX.oblique;
    expect(total).toBe(GRAMMAR_QUIZ_LENGTH);
    for (let i = 0; i < 30; i++) {
      const questions = generateGrammarQuiz('AdjectivePlural', { language: 'tr' }).flatMap((group) => group.questions);
      expect(questions).toHaveLength(GRAMMAR_QUIZ_LENGTH);
      const contexts = questions.map((question) => question.contextSentence ?? '');
      expect(new Set(contexts).size).toBe(GRAMMAR_QUIZ_LENGTH);
      expect(contexts.some((context) => /jaja/.test(context))).toBe(true);
      expect(contexts.some((context) => /filmove|krevete|mostove|zadatke|tanjire/.test(context))).toBe(true);
    }
  });

  it('toplu çoğul cümleleri (elle) iki dilde', () => {
    expect(COLLECTIVE_ADJECTIVE_SENTENCES.map((sentence) => sentence.serbian)).toEqual([
      'Mala deca su u parku.',
      'Vidim malu decu.',
      'Imam dobru braću.',
      'Ona ima plave oči.',
    ]);
    for (const sentence of COLLECTIVE_ADJECTIVE_SENTENCES) {
      expect(sentence.turkish.length).toBeGreaterThan(0);
      expect(sentence.english.length).toBeGreaterThan(0);
    }
  });
});
