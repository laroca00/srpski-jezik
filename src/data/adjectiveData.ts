import { agreeAdjective, type AdjectiveForms } from '@utils/adjective';

/**
 * Hangi kelimelerin sıfat olduğu, hangi isimlerle soruya girdikleri ve
 * kuralın yanıldığı biçimler.
 *
 * Biçimlerin KENDİSİ burada tutulmaz: `utils/adjective.ts` sözlük biçiminden
 * türetir, yalnızca kuralın yanıldığı 9 sıfat aşağıda yazılıdır (73'ün 64'ü
 * kuralla — cinsiyet ve akuzatifteki ölçütün aynısı). İstisnaların hepsi aynı
 * iki ses olayı: -ao/-eo → -l- (topao, beo, debeo, kiseo, svetao) ve kayan a
 * düşünce ünsüz benzeşmesi (težak → teška, nizak → niska, uzak → uska,
 * sladak → slatka).
 *
 * Durum kategorilerindeki sıfat ya da zarflar (bolestan, skupo, ukusno) bu
 * modüle alınmadı: konu, sıfat dersinden önce gelen 7. ünitede öğretilmiyor.
 */

/** Sıfatın soruda hangi isimlerle eşleşeceği: "srećna majka" doğal, "srećan sto" saçma. */
export type AdjectiveNounKind =
  | 'thing'
  | 'color'
  | 'person'
  | 'temperature'
  | 'weight'
  | 'speed'
  /** boyut: eşya + kıyafet ("debela knjiga", "kratka haljina") */
  | 'size'
  /** tat: meyve-sebze + içecek/yemek ("kiseo limun", "gorka kafa") */
  | 'taste'
  /** ses: taşıt + alet ("tih auto", "glasan telefon") */
  | 'sound';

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
  // ---- 3. madde, 2. parti: "Nitelikler" (qualities_001-050) ----
  qualities_001: { kind: 'size' }, // Visok
  qualities_002: {
    kind: 'size',
    irregular: {
      f: 'niska',
      n: 'nisko',
      noteTr: 'Kayan a düşünce z ile k yan yana gelir ve z sertleşip s olur: nizak → niska, nisko.',
      noteEn: 'When the a drops, z meets k and hardens to s: nizak → niska, nisko.',
    },
  },
  qualities_003: { kind: 'size' }, // Dug
  qualities_004: { kind: 'size' }, // Kratak
  qualities_005: { kind: 'size' }, // Širok
  qualities_006: {
    kind: 'size',
    irregular: {
      f: 'uska',
      n: 'usko',
      noteTr: 'Kayan a düşünce z ile k yan yana gelir ve z sertleşip s olur: uzak → uska, usko (nizak gibi).',
      noteEn: 'When the a drops, z meets k and hardens to s: uzak → uska, usko (like nizak).',
    },
  },
  qualities_007: {
    kind: 'size',
    irregular: {
      f: 'debela',
      n: 'debelo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: debeo → debela, debelo (beo gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: debeo → debela, debelo (like beo).',
    },
  },
  qualities_008: { kind: 'size' }, // Tanak
  qualities_009: { kind: 'person' }, // Mršav
  qualities_010: { kind: 'person' }, // Jak
  qualities_011: { kind: 'person' }, // Slab
  qualities_012: { kind: 'person' }, // Bogat
  qualities_013: { kind: 'person' }, // Siromašan
  qualities_014: { kind: 'thing' }, // Čist
  qualities_015: { kind: 'thing' }, // Prljav
  qualities_016: { kind: 'thing' }, // Pun
  qualities_017: { kind: 'thing' }, // Prazan
  qualities_018: { kind: 'thing' }, // Otvoren
  qualities_019: { kind: 'thing' }, // Zatvoren
  qualities_020: { kind: 'thing' }, // Važan
  qualities_021: { kind: 'thing' }, // Zanimljiv
  qualities_022: { kind: 'thing' }, // Dosadan
  qualities_023: { kind: 'person' }, // Tužan
  qualities_024: { kind: 'person' }, // Ljut
  qualities_025: { kind: 'person' }, // Miran
  qualities_026: { kind: 'person' }, // Zauzet
  qualities_027: { kind: 'thing' }, // Slobodan
  qualities_028: { kind: 'person' }, // Zdrav
  qualities_029: { kind: 'person' }, // Ljubazan
  qualities_030: { kind: 'person' }, // Pametan
  qualities_031: { kind: 'person' }, // Vredan
  qualities_032: { kind: 'person' }, // Hrabar
  qualities_033: { kind: 'sound' }, // Glasan
  qualities_034: { kind: 'sound' }, // Tih
  qualities_035: { kind: 'weight' }, // Mek
  qualities_036: { kind: 'weight' }, // Tvrd
  qualities_037: {
    kind: 'taste',
    irregular: {
      f: 'slatka',
      n: 'slatko',
      noteTr: 'Kayan a düşünce d ile k yan yana gelir ve d sertleşip t olur: sladak → slatka, slatko.',
      noteEn: 'When the a drops, d meets k and hardens to t: sladak → slatka, slatko.',
    },
  },
  qualities_038: {
    kind: 'taste',
    irregular: {
      f: 'kisela',
      n: 'kiselo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: kiseo → kisela, kiselo (kiselo mleko: yoğurt).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: kiseo → kisela, kiselo (kiselo mleko: yoghurt).',
    },
  },
  qualities_039: { kind: 'taste' }, // Gorak
  qualities_040: { kind: 'taste' }, // Slan
  qualities_041: { kind: 'taste' }, // Svež
  qualities_042: { kind: 'thing' }, // Isti
  qualities_043: { kind: 'thing' }, // Drugačiji
  qualities_044: { kind: 'thing' }, // Moderan
  qualities_045: { kind: 'thing' }, // Poznat
  qualities_046: { kind: 'color' }, // Žut
  qualities_047: { kind: 'color' }, // Siv
  qualities_048: { kind: 'color' }, // Taman
  qualities_049: {
    kind: 'color',
    irregular: {
      f: 'svetla',
      n: 'svetlo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: svetao → svetla, svetlo (topao gibi).',
      noteEn: 'The masculine -ao becomes -l- in the other forms: svetao → svetla, svetlo (like topao).',
    },
  },
  qualities_050: { kind: 'weight' }, // Mokar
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
