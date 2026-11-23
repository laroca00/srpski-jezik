import type { Gender } from '@/types/grammar';
import type { AdjectiveForms } from './adjective';

/**
 * Tekilde sıfatın hâlleri: sıfat ismin hâline de uyar, yalnızca cinsiyetine
 * değil. "nov stan" → "u novom stanu", "nova kuća" → "iz nove kuće".
 *
 * Kural yine kazanıyor: gövde dişil tekilin -a'sız hâli (kayan a ve -ao/-eo
 * → -l- orada çözülmüş: dobra → dobr-, topla → topl-, cela → cel-), ekler
 * cinse göre sabit:
 *
 * |              | eril / nötr       | dişil |
 * |--------------|-------------------|-------|
 * | genitiv      | -og (-eg)         | -e    |
 * | datif/lokativ| -om (-em)         | -oj   |
 * | instrumental | -im               | -om   |
 * | akuzatif     | eril cansız = yalın, eril canlı = genitiv; nötr = yalın | -u |
 *
 * Parantezdeki -eg / -em palatal gövdeden sonra gelir (loš → lošeg, svež →
 * svežem, poslednji → poslednjem), tıpkı nötr tekilin -e alması gibi.
 * Uzun biçimler (novoga, novome) ve kısa eril genitif (nova) A1'de yok.
 * İşaret ve iyelik zamirleri (ovaj → ovog, moj → mog) bu kuraldan değil,
 * `data/caseAgreementData.ts`'teki elle yazılmış tablodan gelir.
 */

export type SingularCase = 'nominative' | 'accusative' | 'genitive' | 'dative' | 'locative' | 'instrumental';

export const SINGULAR_CASES: SingularCase[] = ['nominative', 'accusative', 'genitive', 'dative', 'locative', 'instrumental'];

const PALATAL_END = /(š|ž|č|ć|đ|j|c)$/;

/** Dişil tekilden gövde: "dobra" → "dobr". */
export function adjectiveCaseStem(forms: AdjectiveForms): string {
  return forms.f.replace(/a$/, '');
}

export function declineAdjective(forms: AdjectiveForms, gender: Gender, singularCase: SingularCase, animate = false): string {
  const stem = adjectiveCaseStem(forms);
  const soft = PALATAL_END.test(stem);
  if (gender === 'f') {
    switch (singularCase) {
      case 'nominative':
        return forms.f;
      case 'accusative':
        return `${stem}u`;
      case 'genitive':
        return `${stem}e`;
      case 'dative':
      case 'locative':
        return `${stem}oj`;
      case 'instrumental':
        return `${stem}om`;
    }
  }
  const genitive = `${stem}${soft ? 'eg' : 'og'}`;
  switch (singularCase) {
    case 'nominative':
      return forms[gender];
    case 'accusative':
      return gender === 'm' && animate ? genitive : forms[gender];
    case 'genitive':
      return genitive;
    case 'dative':
    case 'locative':
      return `${stem}${soft ? 'em' : 'om'}`;
    case 'instrumental':
      return `${stem}im`;
  }
}
