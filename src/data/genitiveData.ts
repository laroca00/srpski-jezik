import { locativePreposition } from './locativeData';

/**
 * Genitivin kuralla çözülemeyen kullanım bilgileri: hangi yerden "iz" mi
 * "sa" mı ile gelinir ve hangi içecek hangi kapla ölçülür. İkisi de kelime
 * kelime bilinir; biçimin kendisi `utils/genitive.ts` kuralından gelir.
 */

export type OriginPreposition = 'iz' | 'sa';

/**
 * "u" alan yerden "iz", "na" alan yerden "sa" ile gelinir (u školi → iz
 * škole, na poslu → sa posla). Ayrı bir liste tutulmaz: lokativin "na"
 * listesi tek doğruluk kaynağı, ikisi birbirinden kaymasın.
 */
export function originPreposition(wordId: string): OriginPreposition {
  return locativePreposition(wordId) === 'na' ? 'sa' : 'iz';
}

/** İçecek → kabı ("čaša vode", "šolja kafe"). Anahtar kelime kimliğidir. */
export const DRINK_MEASURES: Record<string, 'Čaša' | 'Šolja'> = {
  food_002: 'Čaša', // Voda
  food_003: 'Šolja', // Kafa
  food_004: 'Šolja', // Čaj
  food_005: 'Čaša', // Mleko
  food_006: 'Čaša', // Sok
  food_025: 'Čaša', // Vino
};

/** "od ponedeljka do petka": haftanın günleri (calendar_001-007). */
export const WEEKDAY_IDS = new Set(['calendar_001', 'calendar_002', 'calendar_003', 'calendar_004', 'calendar_005', 'calendar_006', 'calendar_007']);

/**
 * Genitiv kalıp bankası (25 Kasım), türe göre tam cümleler. Eşya: yokluk
 * (nema / nemam); yer: köken, `{p}` = iz / sa (originPreposition); kişi: kod
 * ve od; gün: do, pre, posle.
 */
export const GENITIVE_FRAMES_BY_KIND = {
  thing: [
    'Nema ___.',
    'Nema više ___.',
    'Danas nema ___.',
    'U prodavnici nema ___.',
    'Kod kuće nema ___.',
    'Opet nema ___.',
    'Ovde nema ___.',
    'Sada nema ___.',
    'Nemam ___.',
    'Nemamo ___.',
  ],
  place: [
    'Dolazim {p} ___.',
    'Vraćam se {p} ___.',
    'Upravo dolazim {p} ___.',
    'Ana dolazi {p} ___.',
    'Deca se vraćaju {p} ___.',
    'Izlazim {p} ___.',
    'Pišem ti {p} ___.',
    'Zovem te {p} ___.',
    'Mama se vraća {p} ___.',
    'Kasno dolazimo {p} ___.',
  ],
  person: [
    'Idem kod ___.',
    'Ja sam kod ___.',
    'Ana je kod ___.',
    'Danas smo kod ___.',
    'Deca su kod ___.',
    'Ključ je kod ___.',
    'Novac je kod ___.',
    'Pismo je od ___.',
    'Poklon je od ___.',
    'Dobijam poruku od ___.',
  ],
  day: [
    'Radim do ___.',
    'Čekam do ___.',
    'Ostajem do ___.',
    'Odmor traje do ___.',
    'Prodavnica radi do ___.',
    'Kurs traje do ___.',
    'Brat je ovde do ___.',
    'Čekamo te do ___.',
    'Ispit je pre ___.',
    'Posle ___ imam vremena.',
  ],
} as const;
