import type { Messages } from '@/i18n';
import type { VocabularyItem } from '@/types/vocabulary';
import {
  getPronoun,
  type PronounCase,
  type PronounFrame,
  type PronounId,
  type PronounOrderSentence,
  PRONOUN_CASES,
  PRONOUNS,
} from '@data/pronounData';

/**
 * Şahıs zamirlerinin hâlleri. Biçimler `data/pronounData` tablosundan okunur
 * (kural yok, bkz. orası); bu dosya tabloyu soruya ve ekrana çevirir ve
 * klitik SIRASINI kurar — sıra gerçekten bir kural ve kelimeden bağımsız.
 */

export function pronounForm(id: PronounId, pronounCase: PronounCase, form: 'short' | 'long'): string {
  const forms = getPronoun(id).forms[pronounCase];
  if (form === 'long') return forms.long;
  if (!forms.short) throw new Error(`${id} ${pronounCase} kısa biçimi yok`);
  return forms.short;
}

const SLOT = /\{(\w+)\.(\w+)\.(short|long)\}/g;

function isPronounId(value: string): value is PronounId {
  return PRONOUNS.some((item) => item.id === value);
}

function isPronounCase(value: string): value is PronounCase {
  return (PRONOUN_CASES as string[]).includes(value);
}

/** "Volim {ti.accusative.short}." → "Volim te." (ekran örnekleri tablodan dolar). */
export function fillPronounTemplate(template: string): string {
  return template.replace(SLOT, (_match, id: string, pronounCase: string, form: 'short' | 'long') => {
    if (!isPronounId(id) || !isPronounCase(pronounCase)) throw new Error(`Geçersiz zamir yuvası: ${template}`);
    return pronounForm(id, pronounCase, form);
  });
}

// ---------------------------------------------------------------------------
// Klitik sırası
// ---------------------------------------------------------------------------

/**
 * Klitiğin cümledeki rolü. "je" iki rol taşıyabilir (dişil akuzatif "je" ve
 * biti'nin 3. tekili "je"); sıra yazıma değil role bakar, bu yüzden rol açık verilir.
 */
export type CliticRole = 'li' | 'auxiliary' | 'dative' | 'genitive' | 'accusative' | 'reflexive' | 'auxiliary_je';

export interface Clitic {
  form: string;
  role: CliticRole;
}

/**
 * Sırpçada klitikler cümlenin ikinci yerinde sabit bir sırayla dizilir:
 * li → yardımcı fiil (sam, si, smo, ste, su; ću, ćeš, će…) → datif (mi, ti,
 * mu, joj…) → akuzatif / genitif (me, te, ga, je…) → se → "je" (biti'nin
 * 3. tekili en sonda). Örnek: "Da li si mu ga dao?", "Dao mi ga je",
 * "Sviđa mi se".
 */
const CLITIC_SLOT: Record<CliticRole, number> = {
  li: 0,
  auxiliary: 1,
  dative: 2,
  genitive: 3,
  accusative: 3,
  reflexive: 4,
  auxiliary_je: 5,
};

export function orderClitics(clitics: Clitic[]): Clitic[] {
  return clitics
    .map((clitic, index) => ({ clitic, index }))
    .sort((a, b) => CLITIC_SLOT[a.clitic.role] - CLITIC_SLOT[b.clitic.role] || a.index - b.index)
    .map((entry) => entry.clitic);
}

export function joinClitics(clitics: Clitic[]): string {
  return orderClitics(clitics)
    .map((clitic) => clitic.form)
    .join(' ');
}

/** "Poklon? Dajem ___ sutra." → "ti ga": alıcının datif kısası + poklon'un "ga"sı, kurala göre sıralı. */
export function giveItCluster(recipient: PronounId): string {
  return joinClitics([
    { form: pronounForm('on', 'accusative', 'short'), role: 'accusative' },
    { form: pronounForm(recipient, 'dative', 'short'), role: 'dative' },
  ]);
}

/**
 * Sınavın cümle kurma kalıbı (Ö5): "Daješ li mi ga?", "Dajem ti ga sutra." Küme kuraldan:
 * li, datif ve "ga" orderClitics ile dizilir, fiil önde, zarf sonda.
 */
export function orderSentence(entry: PronounOrderSentence): string {
  const clitics: Clitic[] = [
    { form: pronounForm('on', 'accusative', 'short'), role: 'accusative' },
    { form: pronounForm(entry.recipient, 'dative', 'short'), role: 'dative' },
    ...(entry.question ? [{ form: 'li', role: 'li' as const }] : []),
  ];
  const words = [entry.verb, joinClitics(clitics), ...(entry.tail ? [entry.tail] : [])];
  return `${words.join(' ')}${entry.question ? '?' : '.'}`;
}

/**
 * Sıra sorusunun yanlış şıkları: ters sıra (*ga ti), kısa yerine uzun datif
 * (*tebi ga — "ga" ikinci yerden kayar), datif yerine akuzatif (*te ga).
 * Aynı kelimeyi iki kez içeren şık ("ga ga") atılır.
 */
export function giveItDistractors(recipient: PronounId): string[] {
  const it = pronounForm('on', 'accusative', 'short');
  const correct = giveItCluster(recipient);
  const candidates = [
    `${it} ${pronounForm(recipient, 'dative', 'short')}`,
    `${pronounForm(recipient, 'dative', 'long')} ${it}`,
    `${pronounForm(recipient, 'accusative', 'short')} ${it}`,
  ];
  return [...new Set(candidates)].filter((option) => option !== correct && new Set(option.split(' ')).size === 2);
}

// ---------------------------------------------------------------------------
// Tek zamir soruları
// ---------------------------------------------------------------------------

/**
 * Kalıbın yanlış şıkları, aynı zamirin öteki biçimlerinden:
 * - kısa kalıpta öteki hâllerin kısası, uzun biçimler ve yalın hâl —
 *   ama AYNI hâlin uzun biçimi asla: "Volim tebe" de doğru (vurgulu) bir cümle;
 * - uzun kalıpta (edattan sonra) aynı hâlin kısası (*kod te, *o ti) ve öteki
 *   hâllerin uzunu. Akuzatifte kısa biçim şık olmaz: "za me", "na nj" eski
 *   ama geçerli biçimler.
 */
export function pronounDistractors(id: PronounId, frame: Pick<PronounFrame, 'case' | 'form'>): string[] {
  const pronoun = getPronoun(id);
  const correct = pronounForm(id, frame.case, frame.form);
  const sameCase = pronoun.forms[frame.case];
  const banned = new Set([correct, ...(frame.form === 'short' ? [sameCase.long] : [])]);
  const others = PRONOUN_CASES.filter((item) => item !== frame.case).map((item) => pronoun.forms[item]);
  const candidates =
    frame.form === 'short'
      ? [...others.flatMap((forms) => (forms.short ? [forms.short] : [])), pronoun.nominative, ...others.map((forms) => forms.long)]
      : [
          ...(frame.case !== 'accusative' && sameCase.short ? [sameCase.short] : []),
          ...others.map((forms) => forms.long),
          pronoun.nominative,
        ];
  // Başka bir zamirin aynı yerdeki doğru biçimi şık olmaz: "mi" (biz) sorusunda yalın "mi"
  // şıkkı "Oni mi pomažu." kurar, o da doğru bir cümle ("bana yardım ediyorlar"; Ö5'te görüldü).
  const validHere = new Set(
    PRONOUNS.flatMap((item) => {
      const forms = item.forms[frame.case];
      return frame.form === 'short' ? [forms.short ?? '', forms.long] : [forms.long];
    }),
  );
  return [...new Set(candidates)].filter((option) => !banned.has(option) && !validHere.has(option));
}

/** Soru motoruna giden zamir kaydı (`letter_` gibi sahte kimlik: istatistik ve tekrar kaydına yazılmaz). */
export function pronounAsWord(id: PronounId): VocabularyItem {
  const pronoun = getPronoun(id);
  return {
    id: `pronoun_${id}`,
    serbian: pronoun.nominative,
    turkish: pronoun.turkish,
    english: pronoun.english,
    pronunciation: '',
    exampleSerbianFull: '',
    exampleTurkishFull: '',
    exampleEnglishFull: '',
    category: 'basics',
    level: 'A1',
    difficulty: 2,
    tags: ['pronoun'],
  };
}

/** Kalıptaki edat ("Idem kod ___." → kod); kısa kalıpta yok. */
export function framePreposition(sentence: string): string {
  const match = sentence.match(/(\S+) ___/);
  return match ? match[1] : '';
}

/** Cevaptan sonra gösterilen gerekçe. */
export function explainPronoun(t: Messages, id: PronounId, frame: Pick<PronounFrame, 'case' | 'form' | 'sentence'>): string {
  const copy = t.grammar.pronoun;
  const pronoun = getPronoun(id);
  const forms = pronoun.forms[frame.case];
  const caseName = copy.caseNames[frame.case];
  if (frame.form === 'short') return copy.short(pronoun.nominative, caseName, forms.short ?? forms.long, forms.long);
  // Akuzatifte edattan sonra kısa biçim de standarttır (za me, na te, uza nj): "kullanılmaz" denmez.
  const shortAfterPreposition = frame.case === 'accusative' ? undefined : forms.short;
  return copy.long(pronoun.nominative, caseName, framePreposition(frame.sentence), forms.long, shortAfterPreposition);
}

/** Cümle kurma açıklaması: sıra kuralı, sorudaysa li'nin yeri, kümenin fiilin hemen ardında oluşu. */
export function explainOrderSentence(t: Messages, entry: PronounOrderSentence): string {
  const copy = t.grammar.pronoun;
  const dative = pronounForm(entry.recipient, 'dative', 'short');
  const it = pronounForm('on', 'accusative', 'short');
  return [
    copy.order(dative, it, giveItCluster(entry.recipient)),
    ...(entry.question ? [copy.orderLi(`li ${giveItCluster(entry.recipient)}`)] : []),
    copy.secondPlace(entry.verb, entry.tail !== undefined),
  ].join(' ');
}

export function explainGiveIt(t: Messages, recipient: PronounId): string {
  return t.grammar.pronoun.order(pronounForm(recipient, 'dative', 'short'), pronounForm('on', 'accusative', 'short'), giveItCluster(recipient));
}
