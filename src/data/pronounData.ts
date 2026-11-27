/**
 * Şahıs zamirlerinin hâlleri: elle yazılmış tablo. Kural YOK, bilinçli:
 * ja → mene / me, ti → tebe / te, on → njega / ga… biçimler gövdeden
 * türetilemeyecek kadar düzensiz ve sayıları küçük (10 zamir × 5 hâl).
 *
 * Her hâlin uzun (vurgulu) ve — varsa — kısa (klitik) biçimi tutulur:
 * - uzun biçim edattan sonra (sa tobom, o njemu, kod nje) ve vurguda gelir;
 * - kısa biçim cümlenin ikinci yerine (Volim te, Vidim ga, Mama mi piše).
 * Instrumental ve lokativin kısa biçimi yoktur.
 *
 * on / ono ve oni / one hâllerde aynı biçimleri alır; ikisi de ayrı satır
 * olarak tutulur (kullanıcı "ono"yu da görmeli), sorularda biri seçilir.
 * Nötr çoğul "ona" (= onlar) tutulmaz: dişil tekil "ona" ile karışır ve
 * biçimleri oni ile aynıdır.
 */

export type PronounId = 'ja' | 'ti' | 'on' | 'ona' | 'ono' | 'mi' | 'vi' | 'oni' | 'one' | 'sebe';

export type PronounCase = 'genitive' | 'dative' | 'accusative' | 'instrumental' | 'locative';

export interface PronounForms {
  long: string;
  /** Klitik biçim. Instrumental ve lokativde yok. */
  short?: string;
}

export interface Pronoun {
  id: PronounId;
  /** Yalın hâl. Dönüşlü "sebe"nin yalını yok; burada sözlük biçimi yazılır. */
  nominative: string;
  turkish: string;
  english: string;
  forms: Record<PronounCase, PronounForms>;
}

export const PRONOUN_CASES: PronounCase[] = ['accusative', 'genitive', 'dative', 'instrumental', 'locative'];

const third = (gen: string, dat: string, acc: string, ins: string, short: { gen: string; dat: string; acc: string }) => ({
  genitive: { long: gen, short: short.gen },
  dative: { long: dat, short: short.dat },
  accusative: { long: acc, short: short.acc },
  instrumental: { long: ins },
  locative: { long: dat },
});

export const PRONOUNS: Pronoun[] = [
  {
    id: 'ja',
    nominative: 'ja',
    turkish: 'ben',
    english: 'I',
    forms: {
      genitive: { long: 'mene', short: 'me' },
      dative: { long: 'meni', short: 'mi' },
      accusative: { long: 'mene', short: 'me' },
      instrumental: { long: 'mnom' },
      locative: { long: 'meni' },
    },
  },
  {
    id: 'ti',
    nominative: 'ti',
    turkish: 'sen',
    english: 'you',
    forms: {
      genitive: { long: 'tebe', short: 'te' },
      dative: { long: 'tebi', short: 'ti' },
      accusative: { long: 'tebe', short: 'te' },
      instrumental: { long: 'tobom' },
      locative: { long: 'tebi' },
    },
  },
  {
    id: 'on',
    nominative: 'on',
    turkish: 'o (erkek)',
    english: 'he',
    forms: third('njega', 'njemu', 'njega', 'njim', { gen: 'ga', dat: 'mu', acc: 'ga' }),
  },
  {
    id: 'ona',
    nominative: 'ona',
    turkish: 'o (kadın)',
    english: 'she',
    // Akuzatifte uzun biçim "nju", genitifte "nje": tabloda ikisinin ayrıldığı tek yer.
    forms: third('nje', 'njoj', 'nju', 'njom', { gen: 'je', dat: 'joj', acc: 'je' }),
  },
  {
    id: 'ono',
    nominative: 'ono',
    turkish: 'o (nötr)',
    english: 'it',
    forms: third('njega', 'njemu', 'njega', 'njim', { gen: 'ga', dat: 'mu', acc: 'ga' }),
  },
  {
    id: 'mi',
    nominative: 'mi',
    turkish: 'biz',
    english: 'we',
    forms: {
      genitive: { long: 'nas', short: 'nas' },
      dative: { long: 'nama', short: 'nam' },
      accusative: { long: 'nas', short: 'nas' },
      instrumental: { long: 'nama' },
      locative: { long: 'nama' },
    },
  },
  {
    id: 'vi',
    nominative: 'vi',
    turkish: 'siz',
    english: 'you (pl.)',
    forms: {
      genitive: { long: 'vas', short: 'vas' },
      dative: { long: 'vama', short: 'vam' },
      accusative: { long: 'vas', short: 'vas' },
      instrumental: { long: 'vama' },
      locative: { long: 'vama' },
    },
  },
  {
    id: 'oni',
    nominative: 'oni',
    turkish: 'onlar (erkek / karışık)',
    english: 'they (m.)',
    forms: third('njih', 'njima', 'njih', 'njima', { gen: 'ih', dat: 'im', acc: 'ih' }),
  },
  {
    id: 'one',
    nominative: 'one',
    turkish: 'onlar (kadın)',
    english: 'they (f.)',
    forms: third('njih', 'njima', 'njih', 'njima', { gen: 'ih', dat: 'im', acc: 'ih' }),
  },
  {
    id: 'sebe',
    nominative: 'sebe',
    turkish: 'kendi',
    english: 'oneself',
    forms: {
      genitive: { long: 'sebe', short: 'se' },
      dative: { long: 'sebi', short: 'si' },
      accusative: { long: 'sebe', short: 'se' },
      instrumental: { long: 'sobom' },
      locative: { long: 'sebi' },
    },
  },
];

export function getPronoun(id: PronounId): Pronoun {
  const pronoun = PRONOUNS.find((item) => item.id === id);
  if (!pronoun) throw new Error(`Zamir bulunamadı: ${id}`);
  return pronoun;
}

// ---------------------------------------------------------------------------
// Soru kalıpları
// ---------------------------------------------------------------------------

/**
 * Zamirin geçtiği kalıp. `___` boşluğa zamir gelir. `exclude`: bu kalıpta
 * sorulmayan zamirler — öznenin kendisi ("Volim ___" → *Volim me, doğrusu
 * "Volim sebe") ve anlamca ona dâhil olanlar ("Volim nas"). Dönüşlü "sebe"
 * hiçbir kalıpta sorulmaz: A1'de yalnızca ekranda ve "se" sırasında görünür.
 */
export interface PronounFrame {
  sentence: string;
  case: PronounCase;
  /** short: klitik ikinci yerde. long: edattan sonra. */
  form: 'short' | 'long';
  exclude: PronounId[];
}

const FIRST: PronounId[] = ['ja', 'mi'];

/** Kısa biçim: fiilin nesnesi (akuzatif) ya da "kime?" (datif), cümlenin ikinci yerinde. */
export const SHORT_FRAMES: PronounFrame[] = [
  { sentence: 'Volim ___.', case: 'accusative', form: 'short', exclude: FIRST },
  { sentence: 'Vidim ___ sutra.', case: 'accusative', form: 'short', exclude: FIRST },
  { sentence: 'Čekamo ___ ispred kuće.', case: 'accusative', form: 'short', exclude: FIRST },
  { sentence: 'Mama ___ zove.', case: 'accusative', form: 'short', exclude: [] },
  { sentence: 'On ___ razume.', case: 'accusative', form: 'short', exclude: ['on'] },
  { sentence: 'Dajem ___ poklon.', case: 'dative', form: 'short', exclude: FIRST },
  { sentence: 'Pomažem ___.', case: 'dative', form: 'short', exclude: FIRST },
  { sentence: 'Baka ___ piše pismo.', case: 'dative', form: 'short', exclude: [] },
  { sentence: 'Oni ___ pomažu.', case: 'dative', form: 'short', exclude: ['oni', 'one'] },
];

/**
 * Uzun biçim: edattan sonra. Akuzatifin uzun biçimi "na / za" ile sorulur
 * (Mislim na tebe, Ovo je za nju); vurgu kalıbı bilinçli olarak yok —
 * "Volim tebe" de doğru bir cümle, kısa biçimi yanlış saydırmak yanıltırdı.
 */
export const LONG_FRAMES: PronounFrame[] = [
  { sentence: 'Idem kod ___.', case: 'genitive', form: 'long', exclude: FIRST },
  { sentence: 'Ne mogu bez ___.', case: 'genitive', form: 'long', exclude: FIRST },
  { sentence: 'Idem prema ___.', case: 'dative', form: 'long', exclude: FIRST },
  { sentence: 'Mislim na ___.', case: 'accusative', form: 'long', exclude: FIRST },
  { sentence: 'Ovaj poklon je za ___.', case: 'accusative', form: 'long', exclude: [] },
  { sentence: 'Idem u bioskop sa ___.', case: 'instrumental', form: 'long', exclude: FIRST },
  { sentence: 'Ona priča sa ___.', case: 'instrumental', form: 'long', exclude: ['ona'] },
  { sentence: 'Pričamo o ___.', case: 'locative', form: 'long', exclude: ['mi'] },
  { sentence: 'Često mislim o ___.', case: 'locative', form: 'long', exclude: FIRST },
];

/**
 * İki klitik yan yana: datif (kime) + akuzatif "ga" (poklon). Sıra
 * `utils/pronouns.orderClitics` kuralından gelir; burada yazılmaz.
 */
export interface PronounOrderFrame {
  /** `___` iki kısa zamirle dolar: "Poklon? Dajem ___ sutra." → ti ga. */
  sentence: string;
  exclude: PronounId[];
}

export const ORDER_FRAMES: PronounOrderFrame[] = [
  { sentence: 'Poklon? Dajem ___ sutra.', exclude: FIRST },
  { sentence: 'Poklon? Mama ___ daje sutra.', exclude: [] },
  { sentence: 'Poklon? Kupujem ___ danas.', exclude: FIRST },
];

/**
 * Konu sınavında klitik sırası için cümle kurma (`sentence_order`, Ö5). Kalıplar
 * ÖZNESİZ ve tek sıralı: ilk kelime fiil (kutucukta büyük harfle başlangıcı verir),
 * klitikler ikinci yerde sabit sırayla (li → datif → akuzatif), varsa zarf en sonda.
 * "Mama mu ga daje sutra." bilerek yok: "Mama mu ga sutra daje" de doğru olurdu.
 * Kümeyi `utils/pronouns.orderSentence` kuraldan kurar; burada yalnız fiil, alıcı,
 * li ve zarf yazılır. Bağlam "poklon" (eril, akuzatif kısası ga); çeviri parantezle söyler.
 */
export interface PronounOrderSentence {
  /** Cümlenin ilk kelimesi, şimdiki zaman: Dajem, Daješ, Kupujemo… */
  verb: string;
  /** Soru mu: "li" fiilin hemen ardından, kümenin başında. */
  question: boolean;
  /** Alıcı (datif kısası). */
  recipient: PronounId;
  /** Cümle sonundaki zarf (sutra, danas) ya da yok. */
  tail?: string;
  turkish: string;
  english: string;
}

export const ORDER_SENTENCES: PronounOrderSentence[] = [
  { verb: 'Daješ', question: true, recipient: 'ja', turkish: '(Hediye) Onu bana veriyor musun?', english: '(The present) Are you giving it to me?' },
  { verb: 'Dajem', question: false, recipient: 'ti', tail: 'sutra', turkish: '(Hediye) Onu sana yarın veriyorum.', english: '(The present) I am giving it to you tomorrow.' },
  { verb: 'Kupujem', question: false, recipient: 'on', tail: 'danas', turkish: '(Hediye) Onu ona bugün alıyorum.', english: '(The present) I am buying it for him today.' },
  { verb: 'Dajem', question: false, recipient: 'ona', tail: 'danas', turkish: '(Hediye) Onu ona bugün veriyorum.', english: '(The present) I am giving it to her today.' },
  { verb: 'Kupuješ', question: true, recipient: 'mi', turkish: '(Hediye) Onu bize alıyor musun?', english: '(The present) Are you buying it for us?' },
  { verb: 'Dajemo', question: false, recipient: 'vi', tail: 'sutra', turkish: '(Hediye) Onu size yarın veriyoruz.', english: '(The present) We are giving it to you tomorrow.' },
  { verb: 'Kupujemo', question: false, recipient: 'oni', tail: 'danas', turkish: '(Hediye) Onu onlara bugün alıyoruz.', english: '(The present) We are buying it for them today.' },
  { verb: 'Daješ', question: true, recipient: 'on', tail: 'sutra', turkish: '(Hediye) Onu ona yarın mı veriyorsun?', english: '(The present) Are you giving it to him tomorrow?' },
];

/** Sorularda kullanılan zamirler: ono ve one, on ve oni ile aynı biçimleri tekrar sorar. */
export const ASKED_PRONOUN_IDS: PronounId[] = ['ja', 'ti', 'on', 'ona', 'mi', 'vi', 'oni'];

/** Kalıpta sorulabilir mi: dönüşlü değil ve kalıbın öznesiyle çakışmıyor. */
export function canAskInFrame(id: PronounId, frame: { exclude: PronounId[] }): boolean {
  return ASKED_PRONOUN_IDS.includes(id) && !frame.exclude.includes(id);
}

// ---------------------------------------------------------------------------
// Ekran örnekleri
// ---------------------------------------------------------------------------

/**
 * Ekrandaki örnek cümleler. Zamir yuvaları `{id.case.short|long}` biçiminde
 * yazılır ve tablodan doldurulur (`utils/pronouns.fillPronounTemplate`):
 * biçim ekranda elle yazılmaz.
 */
export interface PronounExample {
  template: string;
  turkish: string;
  english: string;
}

export const SHORT_EXAMPLES: PronounExample[] = [
  { template: 'Volim {ti.accusative.short}.', turkish: 'Seni seviyorum.', english: 'I love you.' },
  { template: 'Vidim {on.accusative.short}.', turkish: 'Onu görüyorum.', english: 'I see him.' },
  { template: 'On {ja.accusative.short} čeka.', turkish: 'O beni bekliyor.', english: 'He is waiting for me.' },
  { template: 'Dajem {ona.dative.short} knjigu.', turkish: 'Ona kitap veriyorum.', english: 'I am giving her a book.' },
  { template: 'Mama {ja.dative.short} piše pismo.', turkish: 'Annem bana mektup yazıyor.', english: 'Mum is writing me a letter.' },
];

export const LONG_EXAMPLES: PronounExample[] = [
  { template: 'Idem sa {ti.instrumental.long}.', turkish: 'Seninle gidiyorum.', english: 'I am going with you.' },
  { template: 'Pričamo o {on.locative.long}.', turkish: 'Onun hakkında konuşuyoruz.', english: 'We are talking about him.' },
  { template: 'Idem kod {ona.genitive.long}.', turkish: 'Ona (onun yanına) gidiyorum.', english: 'I am going to her place.' },
  { template: 'Mislim na {ti.accusative.long}.', turkish: 'Seni düşünüyorum.', english: 'I am thinking of you.' },
  { template: 'Volim {ti.accusative.long}, ne {on.accusative.long}.', turkish: 'Seni seviyorum, onu değil.', english: 'I love you, not him.' },
];

/** "mi" iki şeydir: yalın "biz" ve datifin kısası "bana". */
export const MI_EXAMPLES: PronounExample[] = [
  { template: 'Mi smo ovde.', turkish: 'Biz buradayız.', english: 'We are here.' },
  { template: 'On {ja.dative.short} piše.', turkish: 'O bana yazıyor.', english: 'He is writing to me.' },
];
