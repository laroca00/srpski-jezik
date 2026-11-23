import {
  OBLIQUE_COLLECTIVE_EXAMPLES,
  OBLIQUE_FEMININE_A_EXAMPLES,
  OBLIQUE_MASCULINE_EXAMPLES,
  OBLIQUE_OTHER_EXAMPLES,
  PLURAL_OBLIQUE_FRAMES,
  PLURAL_OBLIQUE_SENTENCES,
  FEMININE_NEUTER_EXAMPLES,
  IRREGULAR_PLURAL_EXAMPLES,
  LONG_MASCULINE_EXAMPLES,
  PLURAL_FRAMES,
  PLURAL_IDS,
  PLURAL_OVERRIDES,
  PLURAL_SENTENCES,
  SHORT_MASCULINE_EXAMPLES,
} from '@data/pluralData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { getMessages } from '@/i18n';
import {
  GRAMMAR_QUIZ_LENGTH,
  PLURAL_COLLECTIVE_IDS,
  PLURAL_OBLIQUE_MIN_FEMININE_A,
  PLURAL_OBLIQUE_QUIZ_MIX,
  PLURAL_QUIZ_MIN_MASCULINE,
  PLURAL_QUIZ_MIX,
  PLURAL_SIBILARIZATION_IDS,
  buildPluralQuestion,
  generateGrammarQuiz,
} from '@services/quizService';
import { explainPlural, fillPluralSentence, pluralDistractors, pluralFor, pluralNounFor, toPlural } from '@utils/plural';

/**
 * Bağımsız çoğul tablosu: dil bilgisinden yazıldı ("Ovo su ___." ve
 * "Vidim ___." kalıplarıyla düşünülerek), kuraldan türetilmedi.
 * Anahtar yalın tekil; değer [çoğul yalın, çoğul akuzatif].
 */
const PLURAL: Record<string, [string, string]> = {
  Sat: ['sati', 'sate'], Minut: ['minuti', 'minute'], Dan: ['dani', 'dane'], Nedelja: ['nedelje', 'nedelje'],
  Mesec: ['meseci', 'mesece'], Godina: ['godine', 'godine'],
  Jabuka: ['jabuke', 'jabuke'], Kruška: ['kruške', 'kruške'], Šljiva: ['šljive', 'šljive'], Jaje: ['jaja', 'jaja'],
  Kafa: ['kafe', 'kafe'], Čaj: ['čajevi', 'čajeve'], Pivo: ['piva', 'piva'], Sok: ['sokovi', 'sokove'],
  Banana: ['banane', 'banane'], Limun: ['limuni', 'limune'], Krompir: ['krompiri', 'krompire'],
  Kolač: ['kolači', 'kolače'], Pica: ['pice', 'pice'], Sendvič: ['sendviči', 'sendviče'],
  Paradajz: ['paradajzi', 'paradajze'],
  Flaša: ['flaše', 'flaše'], Čaša: ['čaše', 'čaše'], Šolja: ['šolje', 'šolje'], Kašika: ['kašike', 'kašike'],
  Viljuška: ['viljuške', 'viljuške'], Nož: ['noževi', 'noževe'], Tanjir: ['tanjiri', 'tanjire'],
  Sto: ['stolovi', 'stolove'], Stolica: ['stolice', 'stolice'], Knjiga: ['knjige', 'knjige'],
  Olovka: ['olovke', 'olovke'], Sveska: ['sveske', 'sveske'], Torba: ['torbe', 'torbe'], Tašna: ['tašne', 'tašne'],
  Ključ: ['ključevi', 'ključeve'], Telefon: ['telefoni', 'telefone'], Karta: ['karte', 'karte'],
  Lampa: ['lampe', 'lampe'], Krevet: ['kreveti', 'krevete'], Kompjuter: ['kompjuteri', 'kompjutere'],
  Kesa: ['kese', 'kese'], Paket: ['paketi', 'pakete'], Poklon: ['pokloni', 'poklone'], Prozor: ['prozori', 'prozore'],
  Majica: ['majice', 'majice'], Haljina: ['haljine', 'haljine'], Jakna: ['jakne', 'jakne'],
  Brat: ['braća', 'braću'], Sestra: ['sestre', 'sestre'], Sin: ['sinovi', 'sinove'], Ćerka: ['ćerke', 'ćerke'],
  Dete: ['deca', 'decu'], Žena: ['žene', 'žene'], Prijatelj: ['prijatelji', 'prijatelje'],
  Student: ['studenti', 'studente'], Učenik: ['učenici', 'učenike'],
  Grad: ['gradovi', 'gradove'], Selo: ['sela', 'sela'], Ulica: ['ulice', 'ulice'], Kuća: ['kuće', 'kuće'],
  Stan: ['stanovi', 'stanove'], Soba: ['sobe', 'sobe'], Banka: ['banke', 'banke'],
  Prodavnica: ['prodavnice', 'prodavnice'], Autobus: ['autobusi', 'autobuse'], Voz: ['vozovi', 'vozove'],
  Restoran: ['restorani', 'restorane'], Hotel: ['hoteli', 'hotele'], Muzej: ['muzeji', 'muzeje'],
  Park: ['parkovi', 'parkove'], Most: ['mostovi', 'mostove'], Reka: ['reke', 'reke'], Planina: ['planine', 'planine'],
  Mačka: ['mačke', 'mačke'], Pas: ['psi', 'pse'], Ptica: ['ptice', 'ptice'], Ruka: ['ruke', 'ruke'],
  Noga: ['noge', 'noge'], Zub: ['zubi', 'zube'], Prst: ['prsti', 'prste'],
  Film: ['filmovi', 'filmove'], Koncert: ['koncerti', 'koncerte'], Čas: ['časovi', 'časove'],
  Ispit: ['ispiti', 'ispite'], Zadatak: ['zadaci', 'zadatke'], Reč: ['reči', 'reči'], Pesma: ['pesme', 'pesme'],
  Dinar: ['dinari', 'dinare'], Evro: ['evri', 'evre'],
  Otac: ['očevi', 'očeve'], Muž: ['muževi', 'muževe'], Profesor: ['profesori', 'profesore'],
  Učenica: ['učenice', 'učenice'], Oko: ['oči', 'oči'], Uho: ['uši', 'uši'],
};

/**
 * Bağımsız datif / lokativ / instrumental çoğul tablosu: dil bilgisinden
 * yazıldı ("u ___", "sa ___", "Dajem poklone ___" diye düşünülerek), kuraldan
 * ya da yukarıdaki tablodan türetilmedi. Tek değer DLI ortak biçimi;
 * toplu çoğullarda [datif-lokativ, instrumental].
 */
const OBLIQUE: Record<string, string | [string, string]> = {
  Sat: 'satima', Minut: 'minutima', Dan: 'danima', Nedelja: 'nedeljama', Mesec: 'mesecima', Godina: 'godinama',
  Jabuka: 'jabukama', Kruška: 'kruškama', Šljiva: 'šljivama', Jaje: 'jajima', Kafa: 'kafama', Čaj: 'čajevima',
  Pivo: 'pivima', Sok: 'sokovima', Banana: 'bananama', Limun: 'limunima', Krompir: 'krompirima',
  Kolač: 'kolačima', Pica: 'picama', Sendvič: 'sendvičima', Paradajz: 'paradajzima',
  Flaša: 'flašama', Čaša: 'čašama', Šolja: 'šoljama', Kašika: 'kašikama', Viljuška: 'viljuškama',
  Nož: 'noževima', Tanjir: 'tanjirima', Sto: 'stolovima', Stolica: 'stolicama', Knjiga: 'knjigama',
  Olovka: 'olovkama', Sveska: 'sveskama', Torba: 'torbama', Tašna: 'tašnama', Ključ: 'ključevima',
  Telefon: 'telefonima', Karta: 'kartama', Lampa: 'lampama', Krevet: 'krevetima', Kompjuter: 'kompjuterima',
  Kesa: 'kesama', Paket: 'paketima', Poklon: 'poklonima', Prozor: 'prozorima',
  Majica: 'majicama', Haljina: 'haljinama', Jakna: 'jaknama',
  Brat: ['braći', 'braćom'], Sestra: 'sestrama', Sin: 'sinovima', Ćerka: 'ćerkama', Dete: ['deci', 'decom'],
  Žena: 'ženama', Prijatelj: 'prijateljima', Student: 'studentima', Učenik: 'učenicima',
  Grad: 'gradovima', Selo: 'selima', Ulica: 'ulicama', Kuća: 'kućama', Stan: 'stanovima', Soba: 'sobama',
  Banka: 'bankama', Prodavnica: 'prodavnicama', Autobus: 'autobusima', Voz: 'vozovima', Restoran: 'restoranima',
  Hotel: 'hotelima', Muzej: 'muzejima', Park: 'parkovima', Most: 'mostovima', Reka: 'rekama', Planina: 'planinama',
  Mačka: 'mačkama', Pas: 'psima', Ptica: 'pticama', Ruka: 'rukama', Noga: 'nogama', Zub: 'zubima', Prst: 'prstima',
  Film: 'filmovima', Koncert: 'koncertima', Čas: 'časovima', Ispit: 'ispitima', Zadatak: 'zadacima',
  Reč: 'rečima', Pesma: 'pesmama', Dinar: 'dinarima', Evro: 'evrima',
  Otac: 'očevima', Muž: 'muževima', Profesor: 'profesorima', Učenica: 'učenicama', Oko: 'očima', Uho: 'ušima',
};

const wordOf = (id: string) => {
  const word = INITIAL_VOCABULARY.find((item) => item.id === id);
  if (!word) throw new Error(id);
  return word;
};

describe('çoğul yalın ve akuzatif', () => {
  it('tablo listedeki her ismi kapsıyor, liste tekrarsız', () => {
    expect(new Set(PLURAL_IDS).size).toBe(PLURAL_IDS.length);
    expect(PLURAL_IDS.map((id) => wordOf(id).serbian).sort()).toEqual(Object.keys(PLURAL).sort());
  });

  it.each(PLURAL_IDS)('%s bağımsız tabloyla aynı', (id) => {
    const word = wordOf(id);
    const [nominative, accusative] = PLURAL[word.serbian];
    const oblique = OBLIQUE[word.serbian];
    const [dativeLocative, instrumental] = typeof oblique === 'string' ? [oblique, oblique] : oblique;
    expect(pluralFor(id)).toEqual({ nominative, accusative, dativeLocative, instrumental });
  });

  it('datif-lokativ-instrumental tablosu da her ismi kapsıyor', () => {
    expect(Object.keys(OBLIQUE).sort()).toEqual(Object.keys(PLURAL).sort());
  });

  it('kural, istisnasız isimlerin çoğunu tek başına çözüyor', () => {
    const ruled = PLURAL_IDS.filter((id) => !PLURAL_OVERRIDES[id]);
    expect(ruled.length).toBeGreaterThanOrEqual(85);
    expect(Object.keys(PLURAL_OVERRIDES).every((id) => PLURAL_IDS.includes(id))).toBe(true);
  });

  it('her istisna gerçekten gerekli (kural başka bir biçim verirdi)', () => {
    for (const [id, forms] of Object.entries(PLURAL_OVERRIDES)) {
      const item = pluralNounFor(id);
      if (!item) throw new Error(id);
      expect(toPlural(item.noun, { ...item.plural, override: undefined })).not.toEqual(forms);
    }
  });

  const forms4 = (nominative: string, accusative: string, oblique: string) => ({
    nominative,
    accusative,
    dativeLocative: oblique,
    instrumental: oblique,
  });

  it('akuzatifte ses değişimi yok, yalında ve -ima biçiminde var', () => {
    expect(toPlural('Učenik', { gender: 'm' })).toEqual(forms4('učenici', 'učenike', 'učenicima'));
    expect(toPlural('bubreg', { gender: 'm' })).toEqual(forms4('bubrezi', 'bubrege', 'bubrezima'));
    expect(toPlural('monah', { gender: 'm' })).toEqual(forms4('monasi', 'monahe', 'monasima'));
  });

  it('-a ile biten dişilde -ama biçiminde ses değişimi yok (tekil datif ruci, çoğul rukama)', () => {
    expect(toPlural('Ruka', { gender: 'f' }).dativeLocative).toBe('rukama');
    expect(toPlural('Knjiga', { gender: 'f' }).instrumental).toBe('knjigama');
    expect(toPlural('Snaha', { gender: 'f' }).dativeLocative).toBe('snahama');
  });

  it('-a ile biten eril dişil gibi çoğullanır', () => {
    expect(toPlural('Deda', { gender: 'm' })).toEqual(forms4('dede', 'dede', 'dedama'));
    expect(toPlural('Tata', { gender: 'm' })).toEqual(forms4('tate', 'tate', 'tatama'));
  });

  it('kelime listesi dışındaki tipik isimler', () => {
    expect(toPlural('broj', { gender: 'm' })).toEqual(forms4('brojevi', 'brojeve', 'brojevima'));
    expect(toPlural('more', { gender: 'n' })).toEqual(forms4('mora', 'mora', 'morima'));
    expect(toPlural('polje', { gender: 'n' })).toEqual(forms4('polja', 'polja', 'poljima'));
    expect(toPlural('stvar', { gender: 'f' })).toEqual(forms4('stvari', 'stvari', 'stvarima'));
    expect(toPlural('novac', { gender: 'm' })).toEqual(forms4('novci', 'novce', 'novcima'));
    expect(toPlural('zid', { gender: 'm' })).toEqual(forms4('zidovi', 'zidove', 'zidovima'));
  });

  it('isim olmayan ve çoğul-only kelimede çoğul yok', () => {
    const door = INITIAL_VOCABULARY.find((item) => item.serbian === 'Vrata');
    expect(door && pluralFor(door.id)).toBeUndefined();
    expect(pluralFor('counting_040')).toBeUndefined();
  });
});

const t = getMessages('tr');
const itemOf = (id: string) => {
  const item = pluralNounFor(id);
  if (!item) throw new Error(id);
  return item;
};
const frameOf = (key: string) => {
  const frame = PLURAL_FRAMES.find((item) => item.key === key);
  if (!frame) throw new Error(key);
  return frame;
};

describe('çoğul sorusu', () => {
  it('kalıpların isimleri listede, kalıp başına tekrarsız', () => {
    for (const frame of PLURAL_FRAMES) {
      expect(new Set(frame.ids).size).toBe(frame.ids.length);
      for (const id of frame.ids) expect(PLURAL_IDS).toContain(id);
    }
  });

  it('sayılamayan içecek, zaman birimi ve para hiçbir kalıpta yok', () => {
    // Elle: kafa, čaj, pivo, sok; sat, minut, dan, nedelja, mesec, godina; dinar, evro.
    const banned = [
      'food_003', 'food_004', 'kitchen_043', 'food_006',
      'numbers_015', 'numbers_016', 'numbers_017', 'numbers_018', 'numbers_019', 'numbers_020',
      'shopping_013', 'shopping_014',
    ];
    for (const frame of PLURAL_FRAMES) for (const id of banned) expect(frame.ids).not.toContain(id);
  });

  it('her (kalıp, isim) çifti soru kurar: doğru cevap şıklarda, en az iki yanlış şık', () => {
    for (const frame of PLURAL_FRAMES) {
      for (const id of frame.ids) {
        const question = buildPluralQuestion(frame, id, t);
        expect(question).not.toBeNull();
        if (!question) continue;
        expect(question.options).toContain(question.correctAnswer);
        expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.contextSentence).toContain('___');
      }
    }
  });

  it('elle yazılmış örnek sorular', () => {
    const see = frameOf('see');
    expect(buildPluralQuestion(see, 'schoolwork_001', t)?.correctAnswer).toBe('učenike');
    expect(buildPluralQuestion(frameOf('do'), 'schoolwork_007', t)?.correctAnswer).toBe('zadatke');
    expect(buildPluralQuestion(frameOf('where'), 'family_011', t)?.correctAnswer).toBe('deca');
    expect(buildPluralQuestion(see, 'family_011', t)?.correctAnswer).toBe('decu');
    expect(buildPluralQuestion(frameOf('these'), 'objects_006', t)?.correctAnswer).toBe('stolovi');
    expect(buildPluralQuestion(frameOf('wash'), 'health_011', t)?.correctAnswer).toBe('zube');
  });

  it('kalıba ait olmayan isim soru kurmaz', () => {
    expect(buildPluralQuestion(frameOf('love'), 'food_003', t)).toBeNull();
    expect(buildPluralQuestion(frameOf('wash'), 'wellbeing_023', t)).toBeNull();
  });

  it('şıklar: öteki hâl, tekil ve tipik eril hatalar; başka ismin gerçek çoğulu değil', () => {
    expect(pluralDistractors(itemOf('places_001'), 'accusative')).toEqual(expect.arrayContaining(['gradovi', 'grad', 'grade']));
    expect(pluralDistractors(itemOf('objects_004'), 'nominative')).toEqual(expect.arrayContaining(['telefone', 'telefonovi']));
    expect(pluralDistractors(itemOf('schoolwork_007'), 'accusative')).toEqual(expect.arrayContaining(['zadaci', 'zadace']));
    // učenice = kız öğrenciler: gerçek bir çoğul, "Vidim ___" için yanlış şık olamaz.
    expect(pluralDistractors(itemOf('schoolwork_001'), 'accusative')).not.toContain('učenice');
    expect(pluralDistractors(itemOf('family_006'), 'nominative')).toEqual(expect.arrayContaining(['sestra', 'sestru']));
    for (const id of PLURAL_IDS) {
      for (const pluralCase of ['nominative', 'accusative'] as const) {
        const item = itemOf(id);
        expect(pluralDistractors(item, pluralCase)).not.toContain(toPlural(item.noun, item.plural)[pluralCase]);
      }
    }
  });

  it('açıklama kuralı, akuzatif farkını ve ses değişimini söyler', () => {
    expect(explainPlural(t, itemOf('places_001'), 'nominative')).toContain('grad → gradovi');
    expect(explainPlural(t, itemOf('places_001'), 'accusative')).toContain('gradovi → gradove');
    expect(explainPlural(t, itemOf('schoolwork_007'), 'accusative')).toContain('k / g / h');
    expect(explainPlural(t, itemOf('objects_004'), 'nominative')).not.toContain('k / g / h');
    expect(explainPlural(t, itemOf('family_011'), 'accusative')).toContain('dete → deca, akuzatif decu');
    expect(explainPlural(t, itemOf('family_010'), 'accusative')).toContain('žena → žene');
    expect(explainPlural(getMessages('en'), itemOf('family_005'), 'nominative')).toContain('brat → braća, accusative braću');
  });

  it('konu testi 12 soru, her isim bir kez, yeterince eril, ses değişimi ve düzensiz çoğul', () => {
    expect(PLURAL_QUIZ_MIX.nominative + PLURAL_QUIZ_MIX.accusative).toBe(GRAMMAR_QUIZ_LENGTH);
    for (let i = 0; i < 30; i++) {
      const questions = generateGrammarQuiz('Plural', { language: 'tr' }).flatMap((group) => group.questions);
      const ids = questions.map((question) => question.word.id);
      expect(questions).toHaveLength(GRAMMAR_QUIZ_LENGTH);
      expect(new Set(ids).size).toBe(GRAMMAR_QUIZ_LENGTH);
      expect(ids.some((id) => PLURAL_SIBILARIZATION_IDS.includes(id))).toBe(true);
      expect(ids.some((id) => PLURAL_OVERRIDES[id])).toBe(true);
      const masculine = ids.filter((id) => {
        const item = itemOf(id);
        return item.plural.gender === 'm' && !/a$/i.test(item.noun);
      });
      expect(masculine.length).toBeGreaterThanOrEqual(PLURAL_QUIZ_MIN_MASCULINE);
    }
  });
});

describe('çoğul ekranı', () => {
  it('bölümler kendi kuralını gösterir', () => {
    for (const id of FEMININE_NEUTER_EXAMPLES) expect(itemOf(id).plural.gender).not.toBe('m');
    for (const id of [...SHORT_MASCULINE_EXAMPLES, ...LONG_MASCULINE_EXAMPLES]) {
      expect(itemOf(id).plural.gender).toBe('m');
      expect(PLURAL_OVERRIDES[id]).toBeUndefined();
    }
    for (const id of SHORT_MASCULINE_EXAMPLES) expect(pluralFor(id)?.nominative).toMatch(/[oe]vi$/);
    for (const id of LONG_MASCULINE_EXAMPLES) expect(pluralFor(id)?.nominative).not.toMatch(/[oe]vi$/);
    for (const id of IRREGULAR_PLURAL_EXAMPLES) expect(PLURAL_OVERRIDES[id]).toBeDefined();
  });

  it('cümle örnekleri (elle yazıldı)', () => {
    const sentences = PLURAL_SENTENCES.map((sentence) => {
      const forms = pluralFor(sentence.id);
      if (!forms) throw new Error(sentence.id);
      return fillPluralSentence(sentence.template, forms[sentence.case]);
    });
    expect(sentences).toEqual([
      'Ovo su knjige.',
      'Vidim knjige.',
      'Gde su učenici?',
      'Vidim učenike.',
      'Ovde su gradovi.',
      'Volim filmove.',
      'Gde su deca?',
      'Vidim decu.',
    ]);
    for (const sentence of PLURAL_SENTENCES) {
      expect(sentence.turkish.length).toBeGreaterThan(0);
      expect(sentence.english.length).toBeGreaterThan(0);
    }
  });
});

const obliqueFrameOf = (key: string) => {
  const frame = PLURAL_OBLIQUE_FRAMES.find((item) => item.key === key);
  if (!frame) throw new Error(key);
  return frame;
};

describe('datif / lokativ / instrumental çoğul sorusu', () => {
  it('kalıpların isimleri listede, kalıp başına tekrarsız; kişi kalıplarında otac ve muž yok', () => {
    for (const frame of PLURAL_OBLIQUE_FRAMES) {
      expect(new Set(frame.ids).size).toBe(frame.ids.length);
      for (const id of frame.ids) expect(PLURAL_IDS).toContain(id);
      expect(['dativeLocative', 'instrumental']).toContain(frame.case);
    }
    for (const key of ['help', 'gift', 'park', 'talk']) {
      expect(obliqueFrameOf(key).ids).not.toContain('family_003');
      expect(obliqueFrameOf(key).ids).not.toContain('family_009');
    }
  });

  it('her (kalıp, isim) çifti soru kurar: doğru cevap şıklarda bir kez, en az iki yanlış şık', () => {
    for (const frame of PLURAL_OBLIQUE_FRAMES) {
      for (const id of frame.ids) {
        const question = buildPluralQuestion(frame, id, t);
        expect(question).not.toBeNull();
        if (!question) continue;
        expect(question.options.filter((option) => option === question.correctAnswer)).toHaveLength(1);
        expect(question.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('elle yazılmış örnek sorular', () => {
    expect(buildPluralQuestion(obliqueFrameOf('help'), 'family_011', t)?.correctAnswer).toBe('deci');
    expect(buildPluralQuestion(obliqueFrameOf('park'), 'family_011', t)?.correctAnswer).toBe('decom');
    expect(buildPluralQuestion(obliqueFrameOf('talk'), 'family_005', t)?.correctAnswer).toBe('braćom');
    expect(buildPluralQuestion(obliqueFrameOf('gift'), 'schoolwork_001', t)?.correctAnswer).toBe('učenicima');
    expect(buildPluralQuestion(obliqueFrameOf('about'), 'schoolwork_007', t)?.correctAnswer).toBe('zadacima');
    expect(buildPluralQuestion(obliqueFrameOf('live'), 'places_002', t)?.correctAnswer).toBe('selima');
    expect(buildPluralQuestion(obliqueFrameOf('about'), 'freetime_005', t)?.correctAnswer).toBe('pesmama');
    expect(buildPluralQuestion(obliqueFrameOf('park'), 'animals_001', t)?.correctAnswer).toBe('psima');
    expect(buildPluralQuestion(obliqueFrameOf('talk'), 'family_006', t)?.correctAnswer).toBe('sestrama');
  });

  it('şıklar: yalın ve akuzatif çoğul, tekil, tipik hatalar; doğru cevap yok', () => {
    expect(pluralDistractors(itemOf('family_011'), 'instrumental')).toEqual(expect.arrayContaining(['deci', 'decima', 'deca', 'decu']));
    expect(pluralDistractors(itemOf('family_005'), 'dativeLocative')).toEqual(expect.arrayContaining(['braćom', 'braćima']));
    expect(pluralDistractors(itemOf('schoolwork_001'), 'dativeLocative')).toEqual(expect.arrayContaining(['učenikima', 'učenici', 'učenike', 'učeniku']));
    expect(pluralDistractors(itemOf('family_010'), 'dativeLocative')).toEqual(expect.arrayContaining(['ženima', 'žene', 'ženi']));
    expect(pluralDistractors(itemOf('places_001'), 'instrumental')).toEqual(expect.arrayContaining(['gradima', 'gradom', 'gradovi']));
    expect(pluralDistractors(itemOf('objects_004'), 'dativeLocative')).toContain('telefonovima');
    for (const id of PLURAL_IDS) {
      for (const pluralCase of ['dativeLocative', 'instrumental'] as const) {
        const item = itemOf(id);
        expect(pluralDistractors(item, pluralCase)).not.toContain(toPlural(item.noun, item.plural)[pluralCase]);
      }
    }
  });

  it('açıklama kuralı ve üç hâlin aynı olduğunu söyler; toplu çoğulda iki biçimi', () => {
    expect(explainPlural(t, itemOf('schoolwork_001'), 'dativeLocative')).toContain('učenici → učenicima');
    expect(explainPlural(t, itemOf('family_006'), 'instrumental')).toContain('sestra → sestrama');
    expect(explainPlural(t, itemOf('places_002'), 'dativeLocative')).toContain('selo → selima');
    expect(explainPlural(t, itemOf('places_001'), 'instrumental')).toContain(t.grammar.plural.obliqueSame);
    const collective = explainPlural(t, itemOf('family_011'), 'instrumental');
    expect(collective).toContain('deci');
    expect(collective).toContain('decom');
    expect(explainPlural(getMessages('en'), itemOf('family_005'), 'dativeLocative')).toContain('instrumental braćom');
  });

  it('konu testi 12 soru, her isim bir kez; toplu çoğul instrumentalde, ses değişimi ve -ama soruları var', () => {
    expect(PLURAL_OBLIQUE_QUIZ_MIX.dativeLocative + PLURAL_OBLIQUE_QUIZ_MIX.instrumental).toBe(GRAMMAR_QUIZ_LENGTH);
    const feminineA = new Set(['family_006', 'family_008', 'objects_001', 'freetime_005', 'objects_003', 'animals_002', 'schoolwork_002']);
    // 300 tur: instrumental aşaması olmadan ~%0,5 testte 11 soru çıkıyordu (kişi isimleri datifte tükeniyor).
    for (let i = 0; i < 300; i++) {
      const questions = generateGrammarQuiz('PluralCases', { language: 'tr' }).flatMap((group) => group.questions);
      const ids = questions.map((question) => question.word.id);
      expect(questions).toHaveLength(GRAMMAR_QUIZ_LENGTH);
      expect(new Set(ids).size).toBe(GRAMMAR_QUIZ_LENGTH);
      expect(ids.some((id) => PLURAL_SIBILARIZATION_IDS.includes(id))).toBe(true);
      expect(ids.some((id) => PLURAL_COLLECTIVE_IDS.includes(id))).toBe(true);
      expect(ids.filter((id) => feminineA.has(id)).length).toBeGreaterThanOrEqual(PLURAL_OBLIQUE_MIN_FEMININE_A);
      // Toplu çoğul "sa ___" kalıbında (decom / braćom; doğru-yanlışa dönmüş olabilir).
      expect(
        questions.some((question) => PLURAL_COLLECTIVE_IDS.includes(question.word.id) && / sa /.test(` ${question.contextSentence ?? ''}`)),
      ).toBe(true);
    }
  });
});

describe('çoğulda hâller ekranı', () => {
  it('-ama metni iki dilde de tekille KARŞITLIK kurar (tekil ruci, çoğul rukama)', () => {
    // Tekilde k / g / h değişir (ruka → ruci), çoğulda değişmez (rukama).
    expect(getMessages('en').pluralCasesScreen.feminineDescription).toContain('Unlike the singular');
    expect(getMessages('tr').pluralCasesScreen.feminineDescription).toContain('Tekildekinin aksine');
    expect(getMessages('tr').pluralCasesScreen.feminineDescription).not.toContain('Tekildeki gibi');
  });

  it('bölümler kendi kuralını gösterir', () => {
    for (const id of OBLIQUE_FEMININE_A_EXAMPLES) expect(pluralFor(id)?.dativeLocative).toMatch(/ama$/);
    for (const id of [...OBLIQUE_OTHER_EXAMPLES, ...OBLIQUE_MASCULINE_EXAMPLES]) expect(pluralFor(id)?.dativeLocative).toMatch(/ima$/);
    for (const id of OBLIQUE_MASCULINE_EXAMPLES) expect(itemOf(id).plural.gender).toBe('m');
    for (const id of OBLIQUE_COLLECTIVE_EXAMPLES) expect(pluralFor(id)?.dativeLocative).not.toBe(pluralFor(id)?.instrumental);
  });

  it('cümle örnekleri (elle yazıldı)', () => {
    const sentences = PLURAL_OBLIQUE_SENTENCES.map((sentence) => {
      const forms = pluralFor(sentence.id);
      if (!forms) throw new Error(sentence.id);
      return fillPluralSentence(sentence.template, forms[sentence.case]);
    });
    expect(sentences).toEqual([
      'Pomažem prijateljima.',
      'Dajem poklone deci.',
      'Pričamo o filmovima.',
      'Živimo u gradovima.',
      'Idem u park sa decom.',
      'Pričam sa sestrama.',
    ]);
  });
});
