import type { Gender } from '@/types/grammar';

/**
 * Sırpça isim cinsiyetinin (rod) sondan tahmini.
 *
 * Sırpçada cinsiyet büyük ölçüde kelimenin son harfinden okunur — bu yüzden
 * 67 isme tek tek cinsiyet YAZMIYORUZ, kuraldan türetip yalnızca kuralın
 * yanıldığı avuç dolusu kelimeyi istisna olarak tutuyoruz (bkz. data/nounData.ts).
 * Aynı gerekçe transliterate.ts'te de geçerliydi; fiil çekiminde ise ölçek
 * tersine döndüğü için elle yazmak tercih edilmişti.
 */

/** Sırpça dilbilgisi terimleri — ekranda parantez içinde gösterilir. */
export const GENDER_LABEL_SR: Record<Gender, string> = {
  m: 'muški rod',
  f: 'ženski rod',
  n: 'srednji rod',
};

/** Her cinsiyetin "o/ona/ono" karşılığı — uyum konusunu hazırlar. */
export const GENDER_PRONOUN: Record<Gender, string> = {
  m: 'on',
  f: 'ona',
  n: 'ono',
};

export interface GenderRule {
  gender: Gender;
  exampleLatin: string;
  exampleTr: string;
  exampleEn: string;
}

/**
 * Ekranda kuralı öğretmek için — sıralama öğretim sırasıdır. Kuralın kendisini
 * anlatan etiket ("-a ile biter") arayüz metnidir, sözlükte (t.genderScreen.endings).
 */
export const GENDER_RULES: GenderRule[] = [
  { gender: 'm', exampleLatin: 'Hleb', exampleTr: 'Ekmek', exampleEn: 'Bread' },
  { gender: 'f', exampleLatin: 'Voda', exampleTr: 'Su', exampleEn: 'Water' },
  { gender: 'n', exampleLatin: 'Mleko', exampleTr: 'Süt', exampleEn: 'Milk' },
];

/**
 * Yalnızca son harfe bakan saf kural. Doğru cevabı DEĞİL, kuralın ne dediğini
 * döner — istisna kontrolü çağıran tarafın işi (bkz. getNounGender).
 */
export function predictGenderFromEnding(serbian: string): Gender {
  const last = serbian.trim().slice(-1).toLowerCase();
  if (last === 'a') return 'f';
  if (last === 'o' || last === 'e') return 'n';
  return 'm';
}
