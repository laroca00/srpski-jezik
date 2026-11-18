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
