import { agreeAdjective, type AdjectiveForms } from '@utils/adjective';

/**
 * Hangi kelimelerin sıfat olduğu, hangi isimlerle soruya girdikleri ve
 * kuralın yanıldığı biçimler.
 *
 * Biçimlerin KENDİSİ burada tutulmaz: `utils/adjective.ts` sözlük biçiminden
 * türetir, yalnızca kuralın yanıldığı 16 sıfat aşağıda yazılıdır (123'ün 107'si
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
  // 23 Kasım: descriptions kategorisi
  descriptions_001: { kind: 'person' }, // Uspešan
  descriptions_002: { kind: 'person' }, // Zavisan
  descriptions_003: { kind: 'thing' }, // Udoban
  descriptions_004: {
    kind: 'thing',
    irregular: {
      f: 'prostrana',
      n: 'prostrano',
      noteTr: 'Her -an kayan a değildir: prostran → prostrana, prostrano (*prostrna olmaz). Sözlükten öğrenilir.',
      noteEn: 'Not every -an has a fleeting a: prostran → prostrana, prostrano (not *prostrna). Learn it from the dictionary.',
    },
  },
  descriptions_005: { kind: 'thing' }, // Mračan
  descriptions_006: { kind: 'person' }, // Uredan
  descriptions_007: { kind: 'person' }, // Neuredan
  descriptions_008: { kind: 'thing' }, // Drven
  descriptions_009: { kind: 'thing' }, // Staklen
  descriptions_010: { kind: 'person' }, // Siguran
  descriptions_011: { kind: 'person' }, // Spreman
  descriptions_012: { kind: 'person' }, // Zadovoljan
  descriptions_013: { kind: 'person' }, // Nervozan
  descriptions_014: { kind: 'person' }, // Ponosan
  descriptions_015: { kind: 'person' }, // Zaljubljen
  descriptions_016: { kind: 'person' }, // Usamljen
  descriptions_017: { kind: 'person' }, // Zaposlen
  descriptions_018: { kind: 'thing' }, // Poseban
  descriptions_019: { kind: 'thing' }, // Običan
  descriptions_020: { kind: 'thing' }, // Jednostavan
  descriptions_021: { kind: 'color' }, // Šaren
  descriptions_022: { kind: 'thing' }, // Tačan
  descriptions_023: { kind: 'thing' }, // Pogrešan
  descriptions_024: { kind: 'thing' }, // Prijatan
  descriptions_025: { kind: 'thing' }, // Opasan
  descriptions_026: { kind: 'thing' }, // Bezbedan
  descriptions_027: { kind: 'thing' }, // Jeftin
  descriptions_028: { kind: 'thing' }, // Skup
  descriptions_029: { kind: 'thing' }, // Svilen
  descriptions_030: { kind: 'thing' }, // Vunen
  descriptions_031: { kind: 'thing' }, // Poslednji
  descriptions_032: { kind: 'thing' }, // Sledeći
  descriptions_033: { kind: 'thing' }, // Prošli
  descriptions_034: { kind: 'thing' }, // Praznični
  descriptions_035: { kind: 'thing' }, // Dečji
  descriptions_036: { kind: 'thing' }, // Kućni
  descriptions_037: {
    kind: 'person',
    irregular: {
      f: 'odrasla',
      n: 'odraslo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: odrastao → odrasla, odraslo (topao gibi).',
      noteEn: 'The masculine -ao becomes -l- in the other forms: odrastao → odrasla, odraslo (like topao).',
    },
  },
  descriptions_038: {
    kind: 'person',
    irregular: {
      f: 'vesela',
      n: 'veselo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: veseo → vesela, veselo (debeo gibi).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: veseo → vesela, veselo (like debeo).',
    },
  },
  descriptions_039: { kind: 'thing' }, // Divan
  descriptions_040: { kind: 'thing' }, // Strašan
  descriptions_041: { kind: 'thing' }, // Čudan
  descriptions_042: { kind: 'person' }, // Slavan
  descriptions_043: {
    kind: 'person',
    irregular: {
      f: 'radosna',
      n: 'radosno',
      noteTr: 'Kayan a düşünce üç ünsüz yan yana gelir ve t düşer: radostan → radosna, radosno.',
      noteEn: 'When the a drops, three consonants meet and the t drops: radostan → radosna, radosno.',
    },
  },
  descriptions_044: { kind: 'thing' }, // Suv
  descriptions_045: { kind: 'thing' }, // Oštar
  descriptions_046: {
    kind: 'size',
    irregular: {
      f: 'okrugla',
      n: 'okruglo',
      noteTr: 'Eril biçimdeki -ao, öteki biçimlerde -l- olur: okrugao → okrugla, okruglo.',
      noteEn: 'The masculine -ao becomes -l- in the other forms: okrugao → okrugla, okruglo.',
    },
  },
  descriptions_047: {
    kind: 'thing',
    irregular: {
      f: 'cela',
      n: 'celo',
      noteTr: 'Eril biçimdeki -eo, öteki biçimlerde -el- olur: ceo → cela, celo (ceo dan, cela noć, celo selo).',
      noteEn: 'The masculine -eo becomes -el- in the other forms: ceo → cela, celo (ceo dan, cela noć, celo selo).',
    },
  },
  descriptions_048: { kind: 'taste' }, // Ukusan
  descriptions_049: {
    kind: 'thing',
    irregular: {
      f: 'korisna',
      n: 'korisno',
      noteTr: 'Kayan a düşünce t düşer: koristan → korisna, korisno (radostan gibi).',
      noteEn: 'When the a drops, the t drops too: koristan → korisna, korisno (like radostan).',
    },
  },
  descriptions_050: { kind: 'person' }, // Lenj
  // 25 Kasım: errands. Hitan, besplatan kuralla (kayan a: hitna, besplatna); lični, važeći -i'li biçim (prošli, sledeći gibi).
  errands_046: { kind: 'thing' }, // Hitan
  errands_047: { kind: 'thing' }, // Lični
  errands_048: { kind: 'thing' }, // Važeći
  errands_049: { kind: 'thing' }, // Besplatan
  // 26 Kasım: feelings sıfatları (hepsi insan niteler).
  feelings_021: { kind: 'person' }, // Zabrinut
  feelings_022: { kind: 'person' }, // Iznenađen
  feelings_023: { kind: 'person' }, // Uplašen
  feelings_024: {
    kind: 'person',
    irregular: {
      f: 'razočarana',
      n: 'razočarano',
      noteTr: 'Sıfat-fiil (razočarati → razočaran): a düşmez, razočarana, razočarano. -an ile biten sıfatların çoğundan farklı (srdačan → srdačna).',
      noteEn: 'A participle (razočarati → razočaran): the a stays, razočarana, razočarano. Unlike most adjectives in -an (srdačan → srdačna).',
    },
  }, // Razočaran
  feelings_025: { kind: 'person' }, // Zbunjen
  feelings_026: { kind: 'person' }, // Opušten
  feelings_027: { kind: 'person' }, // Uzbuđen
  feelings_028: { kind: 'person' }, // Ljubomoran
  feelings_029: { kind: 'person' }, // Stidljiv
  feelings_030: { kind: 'person' }, // Nestrpljiv
  feelings_031: { kind: 'person' }, // Smiren
  feelings_032: {
    kind: 'person',
    irregular: {
      f: 'pospana',
      n: 'pospano',
      noteTr: 'a düşmez: pospan, pospana, pospano (prostran gibi). Ozbiljan → ozbiljna ile karıştırma.',
      noteEn: 'The a stays: pospan, pospana, pospano (like prostran). Do not mix it up with ozbiljan → ozbiljna.',
    },
  }, // Pospan
  feelings_033: { kind: 'person' }, // Srdačan
  feelings_034: { kind: 'person' }, // Iskren
  feelings_035: { kind: 'person' }, // Ozbiljan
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

// ---------------------------------------------------------------------------
// Çoğul uyum (36. ünite): elle yazılmış sıfat + isim çiftleri
// ---------------------------------------------------------------------------

/** Çoğul sıfat sorusunun hâli: yalın, akuzatif, datif-lokativ-instrumental (-im). */
export type AdjectivePluralCase = 'nominative' | 'accusative' | 'oblique';

/**
 * "___" sıfatın çoğulu, "{n}" ismin aynı hâldeki çoğulu (utils/plural'dan).
 * Çiftler elle seçildi: anlamca doğal ("zanimljive knjige", "prljave
 * tanjire") ve kalıplar yalnızca öğretilmiş fiil + edatlarla. Toplu ve ikil
 * çoğullar (deca, braća, oči, uši) YOK: deca / braća dişil tekil gibi uyum
 * alır (mala deca, Vidim malu decu), oči / uši dişil çoğul — ekranda ayrıca
 * gösterilir, soru kuralı karıştırmasın.
 */
export interface AdjectivePluralItem {
  template: string;
  adjectiveId: string;
  nounId: string;
  case: AdjectivePluralCase;
}

export const ADJECTIVE_PLURAL_ITEMS: AdjectivePluralItem[] = [
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'objects_004', case: 'nominative' }, // novi telefoni
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_021', nounId: 'objects_003', case: 'nominative' }, // zanimljive knjige
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_041', nounId: 'food_016', case: 'nominative' }, // sveža jaja
  { template: 'Gde su ___ {n}?', adjectiveId: 'adjectives_020', nounId: 'objects_015', case: 'nominative' }, // crvene olovke
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_007', nounId: 'places_002', case: 'nominative' }, // lepa sela
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_022', nounId: 'food_019', case: 'nominative' }, // zelene jabuke
  { template: 'Ovo su ___ {n}.', adjectiveId: 'qualities_037', nounId: 'kitchen_024', case: 'nominative' }, // slatki kolači
  { template: 'Ovde su ___ {n}.', adjectiveId: 'adjectives_003', nounId: 'travel_011', case: 'nominative' }, // dobri hoteli
  { template: 'Gde su ___ {n}?', adjectiveId: 'qualities_014', nounId: 'restaurant_006', case: 'nominative' }, // čiste čaše
  { template: 'Ovo su ___ {n}.', adjectiveId: 'adjectives_004', nounId: 'objects_007', case: 'nominative' }, // loše stolice
  { template: 'Kupujem ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'objects_010', case: 'accusative' }, // nove krevete
  { template: 'Volim ___ {n}.', adjectiveId: 'adjectives_006', nounId: 'freetime_004', case: 'accusative' }, // stare filmove
  { template: 'Kupujem ___ {n}.', adjectiveId: 'qualities_046', nounId: 'food_020', case: 'accusative' }, // žute banane
  { template: 'Perem ___ {n}.', adjectiveId: 'qualities_015', nounId: 'objects_022', case: 'accusative' }, // prljave tanjire
  { template: 'Radim ___ {n}.', adjectiveId: 'adjectives_012', nounId: 'schoolwork_007', case: 'accusative' }, // teške zadatke
  { template: 'Volim ___ {n}.', adjectiveId: 'adjectives_007', nounId: 'freetime_005', case: 'accusative' }, // lepe pesme
  { template: 'Kupujem ___ {n}.', adjectiveId: 'qualities_041', nounId: 'food_016', case: 'accusative' }, // sveža jaja
  { template: 'Vidim ___ {n}.', adjectiveId: 'adjectives_001', nounId: 'city_006', case: 'accusative' }, // velike mostove
  { template: 'Živimo u ___ {n}.', adjectiveId: 'adjectives_001', nounId: 'places_001', case: 'oblique' }, // velikim gradovima
  { template: 'Pričamo o ___ {n}.', adjectiveId: 'adjectives_005', nounId: 'freetime_004', case: 'oblique' }, // novim filmovima
  { template: 'Idem u park sa ___ {n}.', adjectiveId: 'adjectives_003', nounId: 'family_014', case: 'oblique' }, // dobrim prijateljima
  { template: 'Pomažem ___ {n}.', adjectiveId: 'qualities_031', nounId: 'schoolwork_001', case: 'oblique' }, // vrednim učenicima
  { template: 'Pričam sa ___ {n}.', adjectiveId: 'qualities_030', nounId: 'jobs_003', case: 'oblique' }, // pametnim studentima
  { template: 'Živimo u ___ {n}.', adjectiveId: 'adjectives_002', nounId: 'objects_001', case: 'oblique' }, // malim kućama
  { template: 'Pričamo o ___ {n}.', adjectiveId: 'qualities_021', nounId: 'objects_003', case: 'oblique' }, // zanimljivim knjigama
];

/**
 * Toplu ve ikil çoğulların sıfatı (ekran için, elle): deca / braća dişil
 * tekil gibi uyum alır (mala, malu), oči dişil çoğul (plave). Küçük ve
 * düzensiz: kuraldan kurulmaz, sorulmaz.
 */
export const COLLECTIVE_ADJECTIVE_SENTENCES: { serbian: string; turkish: string; english: string }[] = [
  { serbian: 'Mala deca su u parku.', turkish: 'Küçük çocuklar parkta.', english: 'The little children are in the park.' },
  { serbian: 'Vidim malu decu.', turkish: 'Küçük çocukları görüyorum.', english: 'I see the little children.' },
  { serbian: 'Imam dobru braću.', turkish: 'İyi erkek kardeşlerim var.', english: 'I have good brothers.' },
  { serbian: 'Ona ima plave oči.', turkish: 'Onun mavi gözleri var.', english: 'She has blue eyes.' },
];
