import { agreeAdjective, type AdjectiveForms } from '@utils/adjective';

/**
 * Hangi kelimelerin sıfat olduğu, hangi isimlerle soruya girdikleri ve
 * kuralın yanıldığı biçimler.
 *
 * Biçimlerin KENDİSİ burada tutulmaz: `utils/adjective.ts` sözlük biçiminden
 * türetir, yalnızca kuralın yanıldığı 3 sıfat aşağıda yazılıdır (23'ün 20'si
 * kuralla — cinsiyet ve akuzatifteki ölçütün aynısı).
 *
 * Durum kategorilerindeki sıfat ya da zarflar (bolestan, skupo, ukusno) bu
 * modüle alınmadı: konu, sıfat dersinden önce gelen 7. ünitede öğretilmiyor.
 */

/** Sıfatın soruda hangi isimlerle eşleşeceği: "srećna majka" doğal, "srećan sto" saçma. */
export type AdjectiveNounKind = 'thing' | 'color' | 'person' | 'temperature' | 'weight' | 'speed';

interface AdjectiveSpec {
  kind: AdjectiveNounKind;
  irregular?: { f: string; n: string; noteTr: string; noteEn: string };
}

const ADJECTIVES: Record<string, AdjectiveSpec> = {
  adjectives_001: { kind: 'thing' }, // Veliki
  adjectives_002: { kind: 'thing' }, // Mali
  adjectives_003: { kind: 'thing' }, // Dobar
  adjectives_004: { kind: 'thing' }, // Loš
  adjectives_005: { kind: 'thing' }, // Nov
  adjectives_006: { kind: 'thing' }, // Star
  adjectives_007: { kind: 'thing' }, // Lep
  adjectives_008: { kind: 'person' }, // Mlad
  adjectives_009: {
    kind: 'temperature',
    irregular: {
      f: 'topla',
      n: 'toplo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: topao → topla, toplo. (Kelime sonundaki l eril tekilde o\'ya dönmüş.)',
      noteEn: 'The masculine -ao becomes -l- in the other forms: topao → topla, toplo. (The final l turned into o in the masculine.)',
    },
  },
  adjectives_010: { kind: 'temperature' }, // Hladan
  adjectives_011: { kind: 'weight' }, // Lak
  adjectives_012: {
    kind: 'weight',
    irregular: {
      f: 'teška',
      n: 'teško',
      noteTr: 'Kayan a düşünce ž ile k yan yana gelir ve ž sertleşip š olur: težak → teška, teško.',
      noteEn: 'When the a drops, ž meets k and hardens to š: težak → teška, teško.',
    },
  },
  adjectives_013: { kind: 'speed' }, // Brz
  adjectives_014: { kind: 'speed' }, // Spor
  adjectives_015: { kind: 'person' }, // Srećan
  adjectives_016: { kind: 'person' }, // Umoran
  adjectives_017: { kind: 'person' }, // Gladan
  adjectives_018: { kind: 'person' }, // Žedan
  adjectives_020: { kind: 'color' }, // Crven
  adjectives_021: { kind: 'color' }, // Plav
  adjectives_022: { kind: 'color' }, // Zelen
  adjectives_023: {
    kind: 'color',
    irregular: {
      f: 'bela',
      n: 'belo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: beo → bela, belo (topao gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: beo → bela, belo (like topao).',
    },
  },
  adjectives_024: { kind: 'color' }, // Crn
};

export function isAdjective(wordId: string): boolean {
  return wordId in ADJECTIVES;
}

export function adjectiveKind(wordId: string): AdjectiveNounKind | undefined {
  return ADJECTIVES[wordId]?.kind;
}

/** Sıfatın üç biçimi; sıfat değilse undefined. */
export function getAdjectiveForms(wordId: string, serbian: string): AdjectiveForms | undefined {
  const spec = ADJECTIVES[wordId];
  if (!spec) return undefined;
  return agreeAdjective(serbian, spec.irregular);
}

export interface AdjectiveException {
  noteTr: string;
  noteEn: string;
}

export function getAdjectiveException(wordId: string): AdjectiveException | undefined {
  return ADJECTIVES[wordId]?.irregular;
}

export const ADJECTIVE_IDS = Object.keys(ADJECTIVES);
export const ADJECTIVE_EXCEPTION_IDS = ADJECTIVE_IDS.filter((id) => ADJECTIVES[id].irregular);
