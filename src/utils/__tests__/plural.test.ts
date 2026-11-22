import { PLURAL_IDS, PLURAL_OVERRIDES } from '@data/pluralData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { pluralFor, pluralInputFor, toPlural } from '@utils/plural';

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
    expect(pluralFor(id)).toEqual({ nominative, accusative });
  });

  it('kural, istisnasız isimlerin çoğunu tek başına çözüyor', () => {
    const ruled = PLURAL_IDS.filter((id) => !PLURAL_OVERRIDES[id]);
    expect(ruled.length).toBeGreaterThanOrEqual(85);
    expect(Object.keys(PLURAL_OVERRIDES).every((id) => PLURAL_IDS.includes(id))).toBe(true);
  });

  it('her istisna gerçekten gerekli (kural başka bir biçim verirdi)', () => {
    for (const [id, forms] of Object.entries(PLURAL_OVERRIDES)) {
      const input = pluralInputFor(id);
      if (!input) throw new Error(id);
      expect(toPlural(input.noun, { ...input, override: undefined })).not.toEqual(forms);
    }
  });

  it('akuzatifte ses değişimi yok, yalında var', () => {
    expect(toPlural('Učenik', { gender: 'm' })).toEqual({ nominative: 'učenici', accusative: 'učenike' });
    expect(toPlural('bubreg', { gender: 'm' })).toEqual({ nominative: 'bubrezi', accusative: 'bubrege' });
    expect(toPlural('monah', { gender: 'm' })).toEqual({ nominative: 'monasi', accusative: 'monahe' });
  });

  it('-a ile biten eril dişil gibi çoğullanır', () => {
    expect(toPlural('Deda', { gender: 'm' })).toEqual({ nominative: 'dede', accusative: 'dede' });
    expect(toPlural('Tata', { gender: 'm' })).toEqual({ nominative: 'tate', accusative: 'tate' });
  });

  it('kelime listesi dışındaki tipik isimler', () => {
    expect(toPlural('broj', { gender: 'm' })).toEqual({ nominative: 'brojevi', accusative: 'brojeve' });
    expect(toPlural('more', { gender: 'n' })).toEqual({ nominative: 'mora', accusative: 'mora' });
    expect(toPlural('stvar', { gender: 'f' })).toEqual({ nominative: 'stvari', accusative: 'stvari' });
    expect(toPlural('novac', { gender: 'm' })).toEqual({ nominative: 'novci', accusative: 'novce' });
  });

  it('isim olmayan ve çoğul-only kelimede çoğul yok', () => {
    const door = INITIAL_VOCABULARY.find((item) => item.serbian === 'Vrata');
    expect(door && pluralFor(door.id)).toBeUndefined();
    expect(pluralFor('counting_040')).toBeUndefined();
  });
});
