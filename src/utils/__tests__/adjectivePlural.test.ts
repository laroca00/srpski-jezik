import { agreeAdjective, agreeAdjectivePlural } from '@utils/adjective';
import { ADJECTIVE_IDS, getAdjectiveForms } from '@data/adjectiveData';
import { INITIAL_VOCABULARY } from '@data/initialData';

/**
 * BAĞIMSIZ doğruluk tablosu: 73 sıfatın eril yalın çoğulu ("Ovo su ___
 * stolovi" diye düşünülerek), dil bilgisinden yazıldı; kuraldan ya da
 * tekil tablodan türetilmedi.
 */
const MASCULINE_PLURAL: Record<string, string> = {
  Veliki: 'veliki', Mali: 'mali', Dobar: 'dobri', Loš: 'loši', Nov: 'novi', Star: 'stari', Lep: 'lepi',
  Mlad: 'mladi', Topao: 'topli', Hladan: 'hladni', Lak: 'laki', Težak: 'teški', Brz: 'brzi', Spor: 'spori',
  Srećan: 'srećni', Umoran: 'umorni', Gladan: 'gladni', Žedan: 'žedni', Crven: 'crveni', Plav: 'plavi',
  Zelen: 'zeleni', Beo: 'beli', Crn: 'crni', Visok: 'visoki', Nizak: 'niski', Dug: 'dugi', Kratak: 'kratki',
  Širok: 'široki', Uzak: 'uski', Debeo: 'debeli', Tanak: 'tanki', Mršav: 'mršavi', Jak: 'jaki', Slab: 'slabi',
  Bogat: 'bogati', Siromašan: 'siromašni', Čist: 'čisti', Prljav: 'prljavi', Pun: 'puni', Prazan: 'prazni',
  Otvoren: 'otvoreni', Zatvoren: 'zatvoreni', Važan: 'važni', Zanimljiv: 'zanimljivi', Dosadan: 'dosadni',
  Tužan: 'tužni', Ljut: 'ljuti', Miran: 'mirni', Zauzet: 'zauzeti', Slobodan: 'slobodni', Zdrav: 'zdravi',
  Ljubazan: 'ljubazni', Pametan: 'pametni', Vredan: 'vredni', Hrabar: 'hrabri', Glasan: 'glasni', Tih: 'tihi',
  Mek: 'meki', Tvrd: 'tvrdi', Sladak: 'slatki', Kiseo: 'kiseli', Gorak: 'gorki', Slan: 'slani', Svež: 'sveži',
  Isti: 'isti', Drugačiji: 'drugačiji', Moderan: 'moderni', Poznat: 'poznati', Žut: 'žuti', Siv: 'sivi',
  Taman: 'tamni', Svetao: 'svetli', Mokar: 'mokri',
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
