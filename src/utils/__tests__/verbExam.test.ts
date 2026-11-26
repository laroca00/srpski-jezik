import { futureFrame, pastFrame, personSwapFrame, presentFrame, type VerbForms } from '@utils/verbExam';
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
