import type { Gender, Person } from '@/types/grammar';

/**
 * Fiil konu sınavlarının (backlog Ö3) cümle malzemesi. Sorular uydurma kalıptan
 * değil, kelimenin elle yazılmış örnek cümlesinden kurulur ("Ona pije vodu."):
 * doğal dil ilkesi (backlog, kalite ilkeleri 2). Bu dosya saf: cümleden boşluklu
 * çerçeveyi, geçmiş zaman ve gelecek zaman dönüşümünü ve özne değişimini çıkarır;
 * soru nesnesini quizService kurar.
 *
 * Tek doğru cevap (ilke 3) için özne cümlede açık olmalı: şıklar aynı fiilin öteki
 * kişileri olduğundan öznesiz "Ustajem u sedam sati." cümlesinde her kişi doğru
 * olurdu. ja / ti / mi / vi öznesiz cümlede zamir başa eklenir ("Ja ustajem…");
 * 3. kişide özne bir isim olmalı ("Mama pravi ručak."), yoksa cümle kullanılmaz.
 */

export type VerbForms = Readonly<Record<Person, string>>;

const PERSON_ORDER: readonly Person[] = ['ja', 'ti', 'on', 'mi', 'vi', 'oni'];

/**
 * Özne zamirleri. "ona" hem dişil tekil hem nötr çoğul olabilir; örnek cümlelerde
 * yalnız dişil tekil ("Ona pije vodu"), nötr çoğul okunuşu kullanılmaz.
 */
const SUBJECTS: Readonly<Record<string, { person: Person; gender?: Gender }>> = {
  ja: { person: 'ja' },
  ti: { person: 'ti' },
  on: { person: 'on', gender: 'm' },
  ona: { person: 'on', gender: 'f' },
  ono: { person: 'on', gender: 'n' },
  mi: { person: 'mi' },
  vi: { person: 'vi' },
  oni: { person: 'oni', gender: 'm' },
  one: { person: 'oni', gender: 'f' },
};

/** Zamir eklenirken her kişi için kullanılan biçim (3. kişi eklenmez). */
const INSERTED: Partial<Record<Person, string>> = { ja: 'ja', ti: 'ti', mi: 'mi', vi: 'vi' };

/** Özne değişimi: tekil ↔ çoğul aynı kişide. "ono"nun çoğulu "ona" iki anlamlı olduğu için yok. */
const COUNTERPART: Readonly<Record<string, string>> = { ja: 'mi', mi: 'ja', ti: 'vi', vi: 'ti', on: 'oni', oni: 'on', ona: 'one', one: 'ona' };

/** Kısa (klitik) sözcükler: ikinci sıraya gider, fiilden önce gelir ("Ti mi nedostaješ", *"Ti nedostaješ mi"). */
const CLITICS = new Set(['se', 'me', 'te', 'ga', 'ih', 'mu', 'joj', 'nam', 'vam', 'im', 'mi', 'ti', 'je', 'sam', 'si']);
/** Fiille isim özne arasına girebilen sözcükler: "Mama ne pije", "Prijateljica me teši". */
const BETWEEN = new Set(['ne', ...CLITICS]);
/**
 * Yan cümle ya da ikinci yüklem başlatan sözcükler. Fiilden önce gelirse fiil ana
 * cümlede değildir ("Izvini, kasnim", "Bojim se da pogrešim"): zamir başa eklenemez.
 * Cümlenin herhangi bir yerinde varsa dönüşüm yapılmaz: "Ja mrzim da čekam" →
 * *"Mi mrzimo da čekam" (ikinci fiil eski öznede kalırdı).
 */
const BREAKS = new Set(['da', 'ako', 'kad', 'kada', 'jer', 'dok', 'čim', 'što', 'šta', 'i', 'a', 'ali', 'hajde', 'daj']);
const hasBreak = (tokens: readonly string[]) => tokens.some((token) => BREAKS.has(bare(token)) || /,$/.test(token));

const bare = (token: string) => token.replace(/[.,!?;:]+$/, '').toLowerCase();
const tail = (token: string) => token.slice(token.replace(/[.,!?;:]+$/, '').length);
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export interface PresentFrame {
  person: Person;
  /** Boşluklu cümle: "Ja ___ autobus na stanici." */
  frame: string;
  /** Aynı cümle doğru biçimle: "Ja čekam autobus na stanici." */
  sentence: string;
  /** Cümle bir özne zamiriyle başlıyorsa küçük harfle o zamir (dönüşümler buna bakar). */
  lead?: string;
  /** Fiilin cümledeki sırası (zamir eklendiyse eklenmiş hâliyle). */
  verbIndex: number;
  /**
   * Tek yüklemli düz cümle: yan cümle, virgül yok ve fiilin ardında klitik yok.
   * Dönüşümler (özne, geçmiş, gelecek) yalnız bunda: öbür cümlelerde ikinci fiil
   * ya da klitik sırası da değişmek zorunda kalırdı ("Ja ti verujem" → "Ja ću ti verovati").
   */
  simple: boolean;
  /** Özne isimse (3. kişi) ismin sırası ve cinsi: geçmiş zamanda ortaç buna uyar. */
  noun?: { index: number; gender: Gender };
}

/** Özne olabilecek ismin cinsi; isim değilse ya da çoğul isimse null. */
export type NounGenderLookup = (token: string) => Gender | null;

/**
 * Örnek cümleden şimdiki zaman çerçevesi. Kurulmaz (null): soru cümlesi
 * ("Možeš li…?"), fiilin biçimi cümlede birden çok kez ya da iki kişide aynı
 * ("mogu": ja ve oni), dönüşlü fiil (biçim iki kelime), açık zamir başka kişide,
 * 3. kişide isim özne yok.
 */
export function presentFrame(example: string, forms: VerbForms, nounGender: NounGenderLookup): PresentFrame | null {
  const text = example.trim();
  if (!text || text.endsWith('?')) return null;
  if (PERSON_ORDER.some((person) => forms[person].includes(' '))) return null;
  const tokens = text.split(/\s+/);
  if (tokens.some((token) => bare(token) === 'li')) return null;

  const matches = tokens.map((token, index) => ({ token: bare(token), index })).filter(({ token }) => PERSON_ORDER.some((person) => forms[person] === token));
  if (matches.length !== 1) return null;
  const { index } = matches[0];
  const persons = PERSON_ORDER.filter((person) => forms[person] === matches[0].token);
  if (persons.length !== 1) return null;
  const person = persons[0];

  const explicit = tokens.slice(0, index).map(bare).find((token) => token in SUBJECTS);
  if (explicit && SUBJECTS[explicit].person !== person) return null;
  // Öznesiz 2. çoğul örnek cümle emirdir: -iti fiillerinde emir şimdiki zamanla aynı yazılır
  // ("Obavestite nas do petka.", "Pratite znakove za centar."). "Vi" eklemek emri bildirime
  // çevirir; tamamlanmış fiilde ("*Vi ne obavestite nas") cümle de bozulur.
  if (!explicit && person === 'vi') return null;

  const out = [...tokens];
  out[index] = `___${tail(tokens[index])}`;
  const cliticAfter = index + 1 < tokens.length && CLITICS.has(bare(tokens[index + 1]));
  let verbIndex = index;
  let noun: PresentFrame['noun'];
  if (!explicit) {
    const inserted = INSERTED[person];
    if (inserted) {
      // Zamir yalnız ana cümlenin fiiline ve klitik sırası bozulmuyorsa eklenir.
      if (hasBreak(tokens.slice(0, index)) || cliticAfter) return null;
      if (index !== 0) out[0] = lowerFirst(out[0]);
      out.unshift(capitalize(inserted));
      verbIndex += 1;
    } else {
      let subject = index - 1;
      while (subject >= 0 && BETWEEN.has(bare(tokens[subject]))) subject--;
      const gender = subject >= 0 ? nounGender(bare(tokens[subject])) : null;
      if (gender === null) return null;
      noun = { index: subject, gender };
    }
  }
  const first = bare(out[0]);
  const frame = out.join(' ');
  return {
    person,
    frame,
    sentence: frame.replace('___', forms[person]),
    lead: first in SUBJECTS ? first : undefined,
    verbIndex,
    simple: !hasBreak(tokens) && !cliticAfter,
    noun,
  };
}

export interface PastFrame {
  frame: string;
  /** Özne zamiri, küçük harfle ("ona"). */
  subject: string;
  gender: Gender;
  plural: boolean;
  /** "biti"nin kısa biçimi: je ya da su. */
  auxiliary: 'je' | 'su';
}

/**
 * Şimdiki zaman cümlesinden geçmiş zaman çerçevesi: "Ona pije vodu." →
 * "Ona je ___ vodu." Yalnız cinsiyeti zamirden okunan özne (on, ona, ono, oni,
 * one) ve fiil zamirin hemen ardındaysa: "ja" ve "mi"de radio da radila da
 * doğrudur; "Ja ne znam" olumsuzda yardımcı fiil değişir (nisam znao), o Ö3'ün
 * olumsuzluk adımı.
 */
export function pastFrame(present: PresentFrame): PastFrame | null {
  if (!present.simple) return null;
  const tokens = present.frame.split(' ');
  // İsim özne fiilin hemen önündeyse yardımcı fiil isimden sonra: "Moja majka je ___ ručak."
  if (present.noun) {
    if (present.noun.index !== present.verbIndex - 1 || present.person !== 'on') return null;
    const at = present.verbIndex;
    const subject = tokens.slice(0, at).join(' ').toLowerCase();
    return { frame: [...tokens.slice(0, at), 'je', ...tokens.slice(at)].join(' '), subject, gender: present.noun.gender, plural: false, auxiliary: 'je' };
  }
  const subject = present.lead;
  if (!subject || present.verbIndex !== 1) return null;
  const info = SUBJECTS[subject];
  if (!info.gender || (info.person !== 'on' && info.person !== 'oni')) return null;
  const plural = info.person === 'oni';
  const auxiliary = plural ? 'su' : 'je';
  return { frame: [tokens[0], auxiliary, ...tokens.slice(1)].join(' '), subject, gender: info.gender, plural, auxiliary };
}

/**
 * Özne değişimi: "Ja čekam autobus." → "Mi ___ autobus." (tekil ↔ çoğul, aynı kişi).
 * Fiil olumsuz da olabilir ("Ja ne znam" → "Mi ne ___").
 */
export function personSwapFrame(present: PresentFrame): { frame: string; person: Person; subject: string } | null {
  const subject = present.lead ? COUNTERPART[present.lead] : undefined;
  if (!subject || !present.simple) return null;
  const tokens = present.frame.split(' ');
  tokens[0] = capitalize(subject);
  return { frame: tokens.join(' '), person: SUBJECTS[subject].person, subject };
}

/**
 * Gelecek zaman çerçevesi: "Mi jedemo večeru." → "Mi ___ večeru." (cevap "ćemo
 * jesti"). Özne zamirle başlayan cümlede yardımcı fiil + mastar doğal sıradır;
 * kaynaşık biçim (ješćemo) fiil başta olunca. Olumsuz cümle (neću) bu adımda yok.
 */
export function futureFrame(present: PresentFrame): { frame: string } | null {
  if (!present.lead || present.verbIndex !== 1 || !present.simple) return null;
  return { frame: present.frame };
}

/**
 * Olumsuza çevirirken cümlenin başka yeri de değişmek zorunda kalan sözcükler:
 * Sırpçada olumsuzluk uyumu var ("Ja nešto čujem" → "Ja ništa ne čujem", "I ja
 * volim" → "Ni ja ne volim", "već" → "još"), "samo" da anlamı kaydırır. Sıklık
 * zarfı fiilin önündeyken "ne" araya giremez: *"Ja uvek ne plaćam karticom",
 * *"Ja svaki dan ne hodam" (doğal olanı "Ja ne plaćam uvek…", anlam da değişir).
 * Böyle cümle olumsuzluk dönüşümüne girmez.
 */
const NEGATION_BLOCKERS = new Set([
  'nešto', 'nečega', 'nečemu', 'neko', 'nekoga', 'nekome', 'negde', 'nekad', 'nekada', 'nekako',
  'takođe', 'već', 'samo',
  'uvek', 'često', 'obično', 'ponekad', 'retko', 'svaki', 'svako', 'svaka', 'svakog', 'svakoga', 'svakim',
]);

/**
 * Tarz / miktar zarfı fiilin önündeyse "ne" araya giremez: *"On dobro ne zarađuje",
 * *"Ja malo ne govorim" (doğal olanı "On ne zarađuje dobro"). Yalnız fiilden önce
 * engeller: "Ja ne radim puno radno vreme" doğru.
 */
const PRE_VERB_NEGATION_BLOCKERS = new Set(['dobro', 'loše', 'brzo', 'sporo', 'mnogo', 'puno', 'malo', 'lepo']);

/** Zaten olumsuz cümle: "Ja ne znam", "Niko ne zna", "Nikad ne pijem". */
const NEGATIVE_TOKENS = new Set(['ne', 'ništa', 'ničega', 'niko', 'nikoga', 'nikome', 'nikad', 'nikada', 'nigde', 'nijedan', 'nijedna', 'nijedno']);

/**
 * Olumsuzluk dönüşümü (Ö3, olumsuzluk sınavı): "Ja čekam autobus." → "Ja ___
 * autobus." (cevap "ne čekam"; biti / hteti'de nisam / neću). "ne" fiilin hemen
 * önüne gelir, öbür sözcükler yerinde kalır; bu yüzden yalnız tek yüklemli düz
 * cümlede, zaten olumsuz olmayan ve olumsuzluk uyumu gerektirmeyen cümlede.
 */
export function negativeFrame(present: PresentFrame): { frame: string } | null {
  if (!present.simple) return null;
  const tokens = present.frame.split(' ').map(bare);
  if (tokens.some((token) => NEGATION_BLOCKERS.has(token) || NEGATIVE_TOKENS.has(token))) return null;
  if (tokens.slice(0, present.verbIndex).some((token) => PRE_VERB_NEGATION_BLOCKERS.has(token))) return null;
  return { frame: present.frame };
}
