import { futureFrame, negativeFrame, pastFrame, personSwapFrame, presentFrame, type VerbForms } from '@utils/verbExam';
import type { Gender } from '@/types/grammar';

/**
 * Bağımsız tablo (Ö3): çekimler ve beklenen cümleler elle yazıldı, kuraldan
 * türetilmedi. Cümleler uygulamadaki örnek cümle biçiminde.
 */
const ČEKATI: VerbForms = { ja: 'čekam', ti: 'čekaš', on: 'čeka', mi: 'čekamo', vi: 'čekate', oni: 'čekaju' };
const PITI: VerbForms = { ja: 'pijem', ti: 'piješ', on: 'pije', mi: 'pijemo', vi: 'pijete', oni: 'piju' };
const RADITI: VerbForms = { ja: 'radim', ti: 'radiš', on: 'radi', mi: 'radimo', vi: 'radite', oni: 'rade' };
const KUVATI: VerbForms = { ja: 'kuvam', ti: 'kuvaš', on: 'kuva', mi: 'kuvamo', vi: 'kuvate', oni: 'kuvaju' };
const ZNATI: VerbForms = { ja: 'znam', ti: 'znaš', on: 'zna', mi: 'znamo', vi: 'znate', oni: 'znaju' };
const MOĆI: VerbForms = { ja: 'mogu', ti: 'možeš', on: 'može', mi: 'možemo', vi: 'možete', oni: 'mogu' };
const KASNITI: VerbForms = { ja: 'kasnim', ti: 'kasniš', on: 'kasni', mi: 'kasnimo', vi: 'kasnite', oni: 'kasne' };
const NEDOSTAJATI: VerbForms = { ja: 'nedostajem', ti: 'nedostaješ', on: 'nedostaje', mi: 'nedostajemo', vi: 'nedostajete', oni: 'nedostaju' };
const MRZETI: VerbForms = { ja: 'mrzim', ti: 'mrziš', on: 'mrzi', mi: 'mrzimo', vi: 'mrzite', oni: 'mrze' };
const IGRATI_SE: VerbForms = { ja: 'igram se', ti: 'igraš se', on: 'igra se', mi: 'igramo se', vi: 'igrate se', oni: 'igraju se' };
const TEŠITI: VerbForms = { ja: 'tešim', ti: 'tešiš', on: 'teši', mi: 'tešimo', vi: 'tešite', oni: 'teše' };
const NOSITI: VerbForms = { ja: 'nosim', ti: 'nosiš', on: 'nosi', mi: 'nosimo', vi: 'nosite', oni: 'nose' };
const OBAVESTITI: VerbForms = { ja: 'obavestim', ti: 'obavestiš', on: 'obavesti', mi: 'obavestimo', vi: 'obavestite', oni: 'obaveste' };
const PRATITI: VerbForms = { ja: 'pratim', ti: 'pratiš', on: 'prati', mi: 'pratimo', vi: 'pratite', oni: 'prate' };
const ZARAĐIVATI: VerbForms = { ja: 'zarađujem', ti: 'zarađuješ', on: 'zarađuje', mi: 'zarađujemo', vi: 'zarađujete', oni: 'zarađuju' };
const GOVORITI: VerbForms = { ja: 'govorim', ti: 'govoriš', on: 'govori', mi: 'govorimo', vi: 'govorite', oni: 'govore' };

const NOUNS: Record<string, Gender> = { majka: 'f', prijateljica: 'f', otac: 'm', dete: 'n' };
const nouns = (token: string) => NOUNS[token] ?? null;

describe('presentFrame', () => {
  it('öznesiz 1. kişide zamir başa eklenir, cümle doğru biçimle de saklanır', () => {
    expect(presentFrame('Čekam autobus na stanici.', ČEKATI, nouns)).toEqual({
      person: 'ja',
      frame: 'Ja ___ autobus na stanici.',
      sentence: 'Ja čekam autobus na stanici.',
      lead: 'ja',
      verbIndex: 1,
      simple: true,
      noun: undefined,
    });
  });

  it('başta zarf varsa zamir onun önüne, zarf küçük harfle', () => {
    expect(presentFrame('Danas nosim novu jaknu.', NOSITI, nouns)?.frame).toBe('Ja danas ___ novu jaknu.');
  });

  it('açık zamir: cümle aynen, kişi zamirden', () => {
    const frame = presentFrame('Ona pije vodu.', PITI, nouns);
    expect([frame?.frame, frame?.person, frame?.lead]).toEqual(['Ona ___ vodu.', 'on', 'ona']);
    expect(presentFrame('Ja ne znam odgovor.', ZNATI, nouns)?.frame).toBe('Ja ne ___ odgovor.');
  });

  it('isim özne: cinsiyetiyle', () => {
    const frame = presentFrame('Moja majka kuva ručak.', KUVATI, nouns);
    expect([frame?.frame, frame?.lead, frame?.noun]).toEqual(['Moja majka ___ ručak.', undefined, { index: 1, gender: 'f' }]);
    expect(presentFrame('Prijateljica me teši.', TEŠITI, nouns)?.noun).toEqual({ index: 0, gender: 'f' });
  });

  it('tek doğru cevap kurulamıyorsa null', () => {
    expect(presentFrame('Radi u banci.', RADITI, nouns)).toBeNull(); // 3. kişi, özne yok
    expect(presentFrame('Možeš li da dođeš?', MOĆI, nouns)).toBeNull(); // soru
    expect(presentFrame('Ja mogu da pomognem.', MOĆI, nouns)).toBeNull(); // mogu: ja da oni da
    expect(presentFrame('Deca se igraju u parku.', IGRATI_SE, nouns)).toBeNull(); // dönüşlü
    expect(presentFrame('Ja radim, a on radi.', RADITI, nouns)).toBeNull(); // biçim iki kez
  });

  it('zamir eklemek cümleyi bozacaksa null', () => {
    expect(presentFrame('Izvini, kasnim deset minuta.', KASNITI, nouns)).toBeNull(); // *Ja izvini, kasnim
    expect(presentFrame('Nedostaješ mi.', NEDOSTAJATI, nouns)).toBeNull(); // *Ti nedostaješ mi (doğrusu Ti mi nedostaješ)
  });

  it('öznesiz 2. çoğul emirdir, bildirime çevrilmez', () => {
    expect(presentFrame('Obavestite nas do petka.', OBAVESTITI, nouns)).toBeNull(); // *Vi ne obavestite nas do petka
    expect(presentFrame('Pratite znakove za centar.', PRATITI, nouns)).toBeNull(); // emir, "Vi pratite" bildirim olurdu
    expect(presentFrame('Vi pratite znakove.', PRATITI, nouns)?.frame).toBe('Vi ___ znakove.');
  });

  it('ikinci fiil ya da yan cümle varsa düz cümle sayılmaz', () => {
    expect(presentFrame('Ja mrzim da čekam.', MRZETI, nouns)?.simple).toBe(false);
    expect(presentFrame('Ja ne znam odgovor.', ZNATI, nouns)?.simple).toBe(true);
  });
});

describe('pastFrame', () => {
  const past = (sentence: string, forms: VerbForms) => {
    const present = presentFrame(sentence, forms, nouns);
    return present ? pastFrame(present) : null;
  };

  it('zamir özne: yardımcı fiil zamirden sonra, cins ve sayı zamirden', () => {
    expect(past('Ona pije vodu.', PITI)).toEqual({ frame: 'Ona je ___ vodu.', subject: 'ona', gender: 'f', plural: false, auxiliary: 'je' });
    expect(past('Oni rade u banci.', RADITI)).toEqual({ frame: 'Oni su ___ u banci.', subject: 'oni', gender: 'm', plural: true, auxiliary: 'su' });
    expect(past('One rade u banci.', RADITI)?.frame).toBe('One su ___ u banci.');
  });

  it('isim özne: yardımcı fiil isimden sonra', () => {
    expect(past('Moja majka kuva ručak.', KUVATI)).toEqual({ frame: 'Moja majka je ___ ručak.', subject: 'moja majka', gender: 'f', plural: false, auxiliary: 'je' });
    expect(past('Moj otac radi u banci.', RADITI)?.gender).toBe('m');
  });

  it('cinsiyet bilinmiyorsa ya da yardımcı fiil başka yere giderse null', () => {
    expect(past('Čekam autobus.', ČEKATI)).toBeNull(); // ja: čekao da čekala da doğru
    expect(past('Mi pijemo vodu.', PITI)).toBeNull(); // mi: pili da pile da doğru
    expect(past('Ja ne znam odgovor.', ZNATI)).toBeNull(); // nisam znao
    expect(past('Prijateljica me teši.', TEŠITI)).toBeNull(); // me je tešila: klitik sırası
  });
});

describe('personSwapFrame', () => {
  const swap = (sentence: string, forms: VerbForms) => {
    const present = presentFrame(sentence, forms, nouns);
    return present ? personSwapFrame(present) : null;
  };

  it('tekil ↔ çoğul aynı kişide', () => {
    expect(swap('Čekam autobus.', ČEKATI)).toEqual({ frame: 'Mi ___ autobus.', person: 'mi', subject: 'mi' });
    expect(swap('Mi pijemo vodu.', PITI)).toEqual({ frame: 'Ja ___ vodu.', person: 'ja', subject: 'ja' });
    expect(swap('Ona pije vodu.', PITI)).toEqual({ frame: 'One ___ vodu.', person: 'oni', subject: 'one' });
    expect(swap('Ja ne znam odgovor.', ZNATI)?.frame).toBe('Mi ne ___ odgovor.');
  });

  it('isim özne, "ono" ve iki fiilli cümle değiştirilmez', () => {
    expect(swap('Moja majka kuva ručak.', KUVATI)).toBeNull();
    expect(swap('Ono pije vodu.', PITI)).toBeNull();
    expect(swap('Ja mrzim da čekam.', MRZETI)).toBeNull(); // *Mi mrzimo da čekam
  });
});

describe('futureFrame', () => {
  const future = (sentence: string, forms: VerbForms) => {
    const present = presentFrame(sentence, forms, nouns);
    return present ? futureFrame(present) : null;
  };

  it('zamir + fiil ile başlayan düz cümle', () => {
    expect(future('Mi pijemo vodu.', PITI)).toEqual({ frame: 'Mi ___ vodu.' });
  });

  it('olumsuz, araya zarf giren ve isim özneli cümle yok', () => {
    expect(future('Ja ne znam odgovor.', ZNATI)).toBeNull(); // neću znati
    expect(future('Danas nosim novu jaknu.', NOSITI)).toBeNull(); // Ja danas ___
    expect(future('Moja majka kuva ručak.', KUVATI)).toBeNull();
  });
});

describe('negativeFrame (olumsuzluk sınavı) — elle yazılmış tablo', () => {
  const negative = (sentence: string, forms: VerbForms) => {
    const present = presentFrame(sentence, forms, nouns);
    return present ? negativeFrame(present)?.frame ?? null : 'çerçeve yok';
  };

  it('"ne" fiilin yerine gelir, öbür sözcükler yerinde', () => {
    expect(negative('Čekam autobus na stanici.', ČEKATI)).toBe('Ja ___ autobus na stanici.');
    expect(negative('Danas nosim novu jaknu.', NOSITI)).toBe('Ja danas ___ novu jaknu.');
    expect(negative('Moja majka kuva ručak.', KUVATI)).toBe('Moja majka ___ ručak.');
  });

  it('fiilden önceki klitik yerinde kalır: "Prijateljica me ne teši"', () => {
    expect(negative('Prijateljica me teši.', TEŠITI)).toBe('Prijateljica me ___.');
  });

  it('zaten olumsuz cümle dönüşmez', () => {
    expect(negative('Ja ne znam.', ZNATI)).toBeNull();
    expect(negative('Ja nikad ne pijem kafu.', PITI)).toBeNull();
    expect(negative('Ja ništa ne radim.', RADITI)).toBeNull();
  });

  it('olumsuzluk uyumu gereken sözcük (nešto → ništa, takođe → ni) varsa dönüşmez', () => {
    expect(negative('Ja nešto kuvam.', KUVATI)).toBeNull();
    expect(negative('Ja takođe radim u banci.', RADITI)).toBeNull();
    expect(negative('Ja samo pijem vodu.', PITI)).toBeNull();
  });

  it('sıklık zarfı fiilin önündeyse dönüşmez (*Ja uvek ne pijem)', () => {
    expect(negative('Ja uvek pijem kafu.', PITI)).toBeNull();
    expect(negative('Svaki dan radim.', RADITI)).toBeNull();
    expect(negative('Svako jutro čekam autobus.', ČEKATI)).toBeNull();
    expect(negative('Često kuvam.', KUVATI)).toBeNull();
  });

  it('tarz / miktar zarfı fiilin önündeyse dönüşmez (*On dobro ne zarađuje)', () => {
    expect(negative('On dobro zarađuje.', ZARAĐIVATI)).toBeNull();
    expect(negative('Ja malo govorim srpski.', GOVORITI)).toBeNull();
    expect(negative('Ja radim puno radno vreme.', RADITI)).toBe('Ja ___ puno radno vreme.');
  });

  it('iki yüklemli cümle dönüşmez', () => {
    expect(negative('Mrzim da čekam.', MRZETI)).toBeNull();
  });
});
