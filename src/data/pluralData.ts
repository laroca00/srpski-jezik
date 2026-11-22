import { COUNTABLE_IDS } from './countData';

/**
 * Çoğul yalın ve çoğul akuzatif (A2 kapısı, kullanıcıya "A2" denmez):
 * hangi isimler sorulur ve hangilerinin çoğulu kuraldan çıkmaz.
 * Biçimin kendisi `utils/plural.ts` kuralından gelir.
 *
 * Liste elle tutulur: sayılabilen 90 isim (`COUNTABLE_IDS`, doğruluk tablosu
 * onlar için yazıldı) + çoğulu ayrıca öğretilmesi gereken altı isim (otac,
 * muž, profesor, učenica, oko, uho). Sayılamayan isimler (hleb, voda) ve
 * çoğul-only isimler (vrata, naočare) yok: "hlebovi" A1'de anlamsız,
 * "vrata" zaten çoğul.
 */
export const PLURAL_IDS: string[] = [
  ...COUNTABLE_IDS,
  'family_003', // Otac
  'family_009', // Muž
  'jobs_002', // Profesor
  'schoolwork_002', // Učenica
  'body_004', // Oko (counting_040 "oko" = yaklaşık, isim değil)
  'body_005', // Uho
];

export interface PluralForms {
  nominative: string;
  accusative: string;
}

/**
 * Çoğulu kuraldan çıkmayan isimler, wordId ile. Kuralın vereceği yanlış
 * biçim yorumda.
 */
export const PLURAL_OVERRIDES: Readonly<Record<string, PluralForms>> = {
  numbers_015: { nominative: 'sati', accusative: 'sate' }, // Sat: saat (süre); *satovi = kol saatleri
  numbers_017: { nominative: 'dani', accusative: 'dane' }, // Dan (*danovi)
  health_011: { nominative: 'zubi', accusative: 'zube' }, // Zub (*zubovi)
  wellbeing_023: { nominative: 'prsti', accusative: 'prste' }, // Prst (*prstovi)
  animals_001: { nominative: 'psi', accusative: 'pse' }, // Pas: kayan a (*psovi)
  family_003: { nominative: 'očevi', accusative: 'očeve' }, // Otac: c → č + -evi (*oci)
  family_005: { nominative: 'braća', accusative: 'braću' }, // Brat: toplu çoğul, dişil tekil gibi çekilir
  family_011: { nominative: 'deca', accusative: 'decu' }, // Dete: toplu çoğul, dişil tekil gibi çekilir
  body_004: { nominative: 'oči', accusative: 'oči' }, // Oko: eski ikil, dişil (*oka)
  body_005: { nominative: 'uši', accusative: 'uši' }, // Uho: eski ikil, dişil (*uha)
};
