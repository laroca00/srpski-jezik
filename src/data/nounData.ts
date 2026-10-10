import { predictGenderFromEnding } from '@utils/gender';
import type { Gender, NounGender } from '@/types/grammar';

/**
 * Hangi kelimelerin isim olduğu ve cinsiyetleri.
 *
 * Kelime verisinde sözcük türü alanı yok, bu yüzden isimler burada id ile
 * sayılır. Sayılar (jedan, dva...) ve zarflar (danas, sutra, ujutru...) isim
 * değildir ve listeye alınmaz — onlara cinsiyet sormak yanlış olurdu.
 *
 * Cinsiyetin KENDİSİ burada tutulmaz: `utils/gender.ts` içindeki kural sondan
 * türetir, yalnızca kuralın yanıldığı 12 kelime aşağıda istisna olarak yazılıdır.
 */

/** Bu kategorilerin tamamı isimdir. */
const NOUN_CATEGORIES = ['food', 'objects', 'family', 'body', 'calendar', 'places'] as const;

/** Sıfat kategorisindeki tek isim. */
const NOUN_IDS_IN_ADJECTIVES = new Set(['adjectives_019']); // Boja

/**
 * Durum kategorileri (restoran, doktor, alışveriş, yolculuk) karışık: kalıplar
 * ("Boli me glava", "Koliko košta?"), sıfatlar (skupo, bolestan) ve yön
 * zarfları (levo, desno) isim değildir. Yalnızca gerçek isimler alınır.
 */
const NOUN_IDS_IN_SITUATIONS = new Set([
  ...['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '011'].map((n) => `restaurant_${n}`),
  ...['001', '002', '003', '004', '007', '008', '010', '011', '012'].map((n) => `health_${n}`),
  ...['001', '002', '003', '007', '008', '009', '010', '011', '012'].map((n) => `shopping_${n}`),
  ...['001', '002', '003', '004', '005', '009', '010', '011'].map((n) => `travel_${n}`),
]);

/**
 * numbers kategorisi karışık: sayı, zarf ve isim bir arada. Yalnızca gerçek
 * isimler alınır (sat, dan, godina...); "jedan/dva" sayı, "danas/sutra" zarftır.
 */
const NOUN_IDS_IN_NUMBERS = new Set([
  'numbers_001', // Nula
  'numbers_014', // Hiljada
  'numbers_015', // Sat
  'numbers_016', // Minut
  'numbers_017', // Dan
  'numbers_018', // Nedelja
  'numbers_019', // Mesec
  'numbers_020', // Godina
  'numbers_027', // Podne
  'numbers_028', // Ponoć
  'numbers_029', // Vreme
  'numbers_030', // Trenutak
]);

interface GenderException {
  gender: Gender;
  pluralOnly?: boolean;
  noteTr: string;
  noteEn: string;
}

/**
 * Sondan okunan kuralın yanıldığı kelimeler.
 *
 * ANAHTAR wordId'dir, kelimenin kendisi DEĞİL: veride "Sto" iki kez geçiyor —
 * `objects_006` masa (eril), `numbers_013` yüz (sayı, isim bile değil). Metne
 * göre anahtarlansaydı sayı olan "Sto"ya masanın istisnası uygulanırdı.
 */
const GENDER_EXCEPTIONS: Record<string, GenderException> = {
  food_021: {
    gender: 'f',
    noteTr: '-o ile bitmesine rağmen DİŞİL. Tekil hâli aldatıcı: so, ali soli (tuzun).',
    noteEn: 'Ends in -o but is FEMININE. The singular is deceptive: so, but soli (of salt).',
  },
  objects_005: {
    gender: 'm',
    noteTr: 'Yabancı kökenli (auto), -o ile biter ama ERİL çekilir: auto, auta.',
    noteEn: 'A loanword (auto) ending in -o, but declined as MASCULINE: auto, auta.',
  },
  objects_006: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL: sto, stola. Sayı olan "sto" (yüz) ile karıştırma.',
    noteEn: 'Ends in -o but is MASCULINE: sto, stola. Don’t confuse it with the number "sto" (hundred).',
  },
  objects_008: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur.',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural.',
  },
  objects_030: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile bittiği için nötr sanılır ama DİŞİL çoğuldur.',
    noteEn: 'Plural-only: there is no singular. It ends in -e so it looks neuter, but it is FEMININE plural.',
  },
  numbers_028: {
    gender: 'f',
    noteTr:
      'Ünsüzle bitmesine rağmen DİŞİL. Sırpçada -ć/-st/-v ile biten bir grup isim böyledir (noć, ljubav, stvar) — ezberlenmesi gereken bir sınıf.',
    noteEn: 'Ends in a consonant but is FEMININE. A group of Serbian nouns ending in -ć/-st/-v behave like this (noć, ljubav, stvar) — a class to memorise.',
  },
  family_013: {
    gender: 'm',
    noteTr: '-a ile bitmesine rağmen ERİL: erkeği anlatır. Tata (baba) da böyledir. Çekimde -a isimler gibi davranır: deda → dedu.',
    noteEn: 'Ends in -a but is MASCULINE: it refers to a man. Tata (dad) works the same way. It declines like -a nouns: deda → dedu.',
  },
  body_006: {
    gender: 'n',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -a ile bittiği için dişil sanılır ama NÖTR çoğuldur (vrata gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -a so it looks feminine, but it is NEUTER plural (like vrata).',
  },
  body_012: {
    gender: 'f',
    pluralOnly: true,
    noteTr: 'Çoğul-only: tekili yok. -e ile bittiği için nötr sanılır ama DİŞİL çoğuldur (naočare gibi).',
    noteEn: 'Plural-only: there is no singular. It ends in -e so it looks neuter, but it is FEMININE plural (like naočare).',
  },
  body_014: {
    gender: 'f',
    noteTr: 'Çoğul biçim: tekili cipela (dişil). Dişil çoğullar -e ile biter, bu yüzden nötr sanılır.',
    noteEn: 'A plural form: the singular is cipela (feminine). Feminine plurals end in -e, so it looks neuter.',
  },
  calendar_010: {
    gender: 'f',
    noteTr: 'Ünsüzle bitmesine rağmen DİŞİL — ponoć ve ljubav ile aynı sınıf: ova jesen (bu sonbahar).',
    noteEn: 'Ends in a consonant but is FEMININE — the same class as ponoć and ljubav: ova jesen (this autumn).',
  },
  places_004: {
    gender: 'm',
    noteTr: '-o ile bitmesine rağmen ERİL. Sondaki -o aslında bir -l: posao, posla (işin). Pepeo, sto gibi.',
    noteEn: 'Ends in -o but is MASCULINE. The final -o is really an -l: posao, posla (of the work). Like pepeo and sto.',
  },
};

/** Canlı eril isimler: akuzatifte -a alırlar (brat → brata). Dişil ve nötr canlılar kurala göre çekilir. */
const ANIMATE_IDS = new Set([
  'family_003', // Otac
  'family_004', // Roditelji
  'family_005', // Brat
  'family_007', // Sin
  'family_009', // Muž
  'family_013', // Deda
  'family_014', // Prijatelj
  'restaurant_001', // Konobar
  'restaurant_011', // Vegetarijanac
  'health_001', // Lekar
]);

/**
 * Akuzatif kuralının çözemediği biçimler. Otac ve vegetarijanac'ta "kayan a" var (ot-a-c →
 * oc-a); roditelji çoğul (eril çoğul akuzatifi -e).
 */
const ACCUSATIVE_OVERRIDES: Record<string, string> = {
  family_003: 'oca',
  family_004: 'roditelje',
  restaurant_011: 'vegetarijanca', // kayan a: vegetarijan-a-c → vegetarijanc-a
};

function isNoun(wordId: string, category: string): boolean {
  return (
    (NOUN_CATEGORIES as readonly string[]).includes(category) ||
    NOUN_IDS_IN_NUMBERS.has(wordId) ||
    NOUN_IDS_IN_ADJECTIVES.has(wordId) ||
    NOUN_IDS_IN_SITUATIONS.has(wordId)
  );
}

/** Akuzatif için gereken ek bilgi; yalnızca dolu alanlar eklenir. */
function declension(wordId: string): Pick<NounGender, 'animate' | 'accusative'> {
  return {
    ...(ANIMATE_IDS.has(wordId) ? { animate: true } : {}),
    ...(ACCUSATIVE_OVERRIDES[wordId] ? { accusative: ACCUSATIVE_OVERRIDES[wordId] } : {}),
  };
}

/**
 * Bir kelimenin cinsiyeti. İsim değilse (fiil, sayı, zarf, kalıp) undefined döner —
 * çağıran taraf rozeti/soruyu bu durumda hiç göstermez.
 */
export function getNounGender(wordId: string, serbian: string, category: string): NounGender | undefined {
  if (!isNoun(wordId, category)) {
    return undefined;
  }

  const exception = GENDER_EXCEPTIONS[wordId];
  if (exception) {
    return {
      wordId,
      gender: exception.gender,
      pluralOnly: exception.pluralOnly,
      noteTr: exception.noteTr,
      noteEn: exception.noteEn,
      source: 'exception',
      ...declension(wordId),
    };
  }

  return { wordId, gender: predictGenderFromEnding(serbian), source: 'rule', ...declension(wordId) };
}

/** Kuralın yanıldığı kelimelerin id listesi — öğretim ekranındaki "tuzaklar" bölümü için. */
export const GENDER_EXCEPTION_IDS = Object.keys(GENDER_EXCEPTIONS);

export function getGenderException(wordId: string): GenderException | undefined {
  return GENDER_EXCEPTIONS[wordId];
}

/** Tekili olan ama çoğul biçimde duran kelimeler (cipele, roditelji). */
const PLURAL_FORM_IDS = new Set(['body_014', 'family_004']);

/** Çoğul isim mi: sıfat uyumu tekil kuralı onlara uygulanmaz ("nove cipele", -e). */
export function isPluralNoun(wordId: string): boolean {
  return GENDER_EXCEPTIONS[wordId]?.pluralOnly === true || PLURAL_FORM_IDS.has(wordId);
}
