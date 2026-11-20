import type { Gender } from '@/types/grammar';

/**
 * Vokativin (hitap hâli) kullanım bilgileri ve kuralla çözülemeyen biçimler.
 * Biçimin kendisi `utils/vocative.ts` kuralından gelir.
 *
 * Vokativ yalnızca seslenilen KİŞİLERDE anlamlıdır ("Zdravo, brate!",
 * "Dobar dan, profesore!"); "sto" ya da "grad" için hitap biçimi öğretmek
 * yanlış olurdu. Bu yüzden kişi listesi elle tutulur, kategoriden çıkmaz.
 */

/** Hitap edilebilen kişi isimleri (aile, meslek kişileri, öğrenci, komşu…). */
export const VOCATIVE_PERSON_IDS = new Set([
  'family_002', 'family_003', 'family_005', 'family_006', 'family_007', 'family_008', 'family_009',
  'family_010', 'family_011', 'family_012', 'family_013', 'family_014',
  'jobs_001', 'jobs_002', 'jobs_003', 'jobs_004', 'jobs_005', 'jobs_006', 'jobs_007', 'jobs_008',
  'jobs_009', 'jobs_010', 'jobs_011', 'jobs_012', 'jobs_013', 'jobs_014',
  'restaurant_001', // Konobar
  'health_001', // Lekar
  'home_019', // Komšija
  'countries_018', 'countries_019', 'countries_020', // Srbin, Turčin, Stranac
  'schoolwork_001', 'schoolwork_002', 'schoolwork_029', 'schoolwork_030', 'schoolwork_040', 'schoolwork_041',
  'schoolwork_042', 'schoolwork_043', 'schoolwork_044', 'schoolwork_045', 'schoolwork_046', 'schoolwork_047',
  'schoolwork_048', 'schoolwork_049', 'schoolwork_050',
  'wellbeing_011', // Pacijent
  'clothing_041', // Prodavačica
]);

/**
 * Kuralın çözemediği biçimler, wordId ile. İki kelimede kurtarır: otac → oče
 * (kayan a + c → č; kural *otče verirdi) ve pisac → pišče (s, č'den önce š
 * olur; kural *pisče verirdi).
 */
export const VOCATIVE_OVERRIDES: Record<string, string> = {
  family_003: 'oče',
  schoolwork_047: 'pišče',
};

/**
 * İki biçimin de yaygın olduğu kelimeler: -ar / -er meslek isimleri (konobaru /
 * konobare, frizeru / frizere) ve -a ile biten eriller (deda / dedo, komšija /
 * komšijo). Kural birini verir, ikisi de doğrudur; bu kelimeler quizde
 * SORULMAZ (tek doğru cevap yok), yalnızca ekranda ve kelime sayfasında görünür.
 */
export const VOCATIVE_DOUBLE_FORM_IDS = new Set([
  'restaurant_001', 'health_001', 'family_013', 'home_019',
  'jobs_005', 'jobs_006', 'jobs_007', 'jobs_008', 'jobs_009', 'jobs_010',
  'schoolwork_040', 'schoolwork_042', 'schoolwork_043', 'schoolwork_044',
]);

/** Aileye seslenme kalıpları (samimi). Boşluk ismin yerine gelir. */
export const FAMILY_FRAMES = ['Zdravo, ___!', 'Hvala, ___!', 'Laku noć, ___!'] as const;

/** Öteki kişilere seslenme kalıpları (selamlaşma derslerinden). */
export const PERSON_FRAMES = ['Dobar dan, ___!', 'Izvinite, ___!', 'Hvala, ___!'] as const;

/** Kuralın girdisi: cinsiyet `nounData`'dan, varsa elle yazılmış biçim buradan. */
export function vocativeInput<T extends { gender: Gender; pluralOnly?: boolean }>(wordId: string, noun: T): T & { vocative?: string } {
  const vocative = VOCATIVE_OVERRIDES[wordId];
  return vocative ? { ...noun, vocative } : noun;
}

/** Bu isim vokativ quizinde sorulabilir mi: seslenilen kişi ve tek doğru biçim. */
export function isAskableVocative(wordId: string): boolean {
  return VOCATIVE_PERSON_IDS.has(wordId) && !VOCATIVE_DOUBLE_FORM_IDS.has(wordId);
}
