import type { Gender, NounGender } from '@/types/grammar';
import { PLURAL_IDS, PLURAL_OVERRIDES, type PluralCase, type PluralForms } from '@data/pluralData';
import { GENITIVE_PLURAL_OVERRIDES } from '@data/countData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { Messages } from '@/i18n';
import { toAccusative } from './accusative';
import { toDative } from './dative';
import { toGenitive } from './genitive';
import { toInstrumental } from './instrumental';
import { toGenitivePlural } from './numbers';

/**
 * Çoğul yalın (Ovo su ___) ve çoğul akuzatif (Vidim ___).
 *
 * Kural:
 * - -a ile biten dişil (ve -a'lı eril: deda): -a → -e, akuzatif aynı
 *   (žena → žene / žene, knjiga → knjige)
 * - ünsüzle biten dişil: +i, akuzatif aynı (reč → reči)
 * - nötr -o / -e: → -a, akuzatif aynı (selo → sela, more → mora)
 * - eril: gövde tekil genitiften okunur (sto → stola → stol-, zadatak →
 *   zadatka → zadatk-, novac → novca → novc-);
 *   tek heceli → +ovi, yumuşak ünsüzden sonra +evi (grad → gradovi,
 *   čaj → čajevi, ključ → ključevi); çok heceli → +i (telefon → telefoni).
 *   Yalında -i'den önce k / g / h → c / z / s (učenik → učenici); "tc" → "c"
 *   (zadatak → zadaci). Akuzatif -e alır ve ses değişimi YOKTUR
 *   (gradove, telefone, učenike, zadatke).
 *
 *
 * Datif / lokativ / instrumental çoğul tek biçim (-ima / -ama):
 * -a'lı dişil ve eril → -ama (žena → ženama, ruka → rukama: ses değişimi
 * YOK, tekil datif ruci'den farklı); ünsüzlü dişil → +ima (reč → rečima);
 * nötr → -ima (selo → selima); eril → yalın çoğulun -i'si yerine -ima,
 * yalındaki -ov- / -ev- ve ses değişimi korunur (gradovima, učenicima,
 * zadacima). Akuzatifin gövdesinden değil, YALININ gövdesinden.
 *
 * Hece sayısı yalın tekilden sayılır (zadatak iki hece, gövdesi zadatk-
 * değil). Kuralın çözemediği biçimler `PLURAL_OVERRIDES`'tan gelir.
 */
export interface PluralInput {
  gender: Gender;
  /** Genitif istisnası (nounData): eril gövde ondan okunur (sto → stola). */
  genitive?: string;
  /** Kuraldan çıkmayan biçimler (pluralData). */
  override?: PluralForms;
}

const VOWELS = /[aeiou]/g;
const SOFT_END = /(lj|nj|dž|[jčćšžđ])$/;
const SIBILARIZATION: Readonly<Record<string, string>> = { k: 'c', g: 'z', h: 's' };

/** Eril gövde: tekil genitifin -a'sı düşer (stola → stol, psa → ps). */
function masculineStem(noun: string, genitive?: string): string {
  return toGenitive(noun, { gender: 'm', genitive }).toLowerCase().slice(0, -1);
}

/** k / g / h → c / z / s, "tc" → "c" (zadatk- → zadac-). */
function sibilarize(stem: string): string {
  const last = stem.slice(-1);
  const soft = SIBILARIZATION[last];
  if (!soft) return stem;
  return `${stem.slice(0, -1)}${soft}`.replace(/tc$/, 'c');
}

export function toPlural(noun: string, { gender, genitive, override }: PluralInput): PluralForms {
  if (override) return override;
  const lower = noun.toLowerCase();
  if (gender !== 'n' && /a$/.test(lower)) {
    const stem = lower.slice(0, -1);
    return same(`${stem}e`, `${stem}ama`);
  }
  if (gender === 'f') return same(`${lower}i`, `${lower}ima`);
  if (gender === 'n') {
    const stem = lower.slice(0, -1);
    return same(`${stem}a`, `${stem}ima`);
  }
  const stem = masculineStem(lower, genitive);
  const syllables = lower.match(VOWELS)?.length ?? 0;
  const short = `${stem}${SOFT_END.test(stem) ? 'ev' : 'ov'}`;
  const nominativeStem = syllables <= 1 ? short : sibilarize(stem);
  const accusativeStem = syllables <= 1 ? short : stem;
  return {
    nominative: `${nominativeStem}i`,
    accusative: `${accusativeStem}e`,
    dativeLocative: `${nominativeStem}ima`,
    instrumental: `${nominativeStem}ima`,
  };
}

/** Yalın = akuzatif, datif = lokativ = instrumental (dişil ve nötr). */
function same(direct: string, oblique: string): PluralForms {
  return { nominative: direct, accusative: direct, dativeLocative: oblique, instrumental: oblique };
}

/** Kelime listesindeki isim: sözlük biçimi, nounData bilgisi ve çoğul girdisi. */
export interface PluralNoun {
  noun: string;
  info: NounGender;
  plural: PluralInput;
}

export function pluralNounFor(wordId: string): PluralNoun | undefined {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const info = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  if (!word || !info || info.pluralOnly) return undefined;
  return {
    noun: word.serbian,
    info,
    plural: { gender: info.gender, genitive: info.genitive, override: PLURAL_OVERRIDES[wordId] },
  };
}

/** Kelime listesindeki ismin çoğul biçimleri; isim değilse ya da çoğul-only ise undefined. */
export function pluralFor(wordId: string): PluralForms | undefined {
  const item = pluralNounFor(wordId);
  return item ? toPlural(item.noun, item.plural) : undefined;
}

/** Listedeki bütün çoğul biçimler: başka bir ismin gerçek çoğulu şık olarak sunulmasın (učenice). */
let knownPlurals: Set<string> | undefined;
function isKnownPlural(form: string): boolean {
  knownPlurals ??= new Set(
    PLURAL_IDS.flatMap((id) => {
      const forms = pluralFor(id);
      return forms ? Object.values(forms) : [];
    }),
  );
  return knownPlurals.has(form);
}

/**
 * Yanlış şıklar: öteki hâlin çoğulu (gradovi ↔ gradove), tekil yalın ve
 * akuzatif (grad, sestru), çoğul genitif (sestara: sayıdan sonra gelir),
 * tekil instrumental (selom: hiçbir kalıpta doğru olamaz; nötr ve ünsüzlü
 * dişilde yalın = akuzatif = çoğul genitif olduğu için gerekli) ve
 * erilde iki tipik hata — öteki ek (*gradi, *telefonovi) ve akuzatife ses
 * değişimini taşımak (*zadace). Başka bir ismin gerçek çoğulu olan biçim
 * şık olmaz (učenice = kız öğrenciler), doğru cevapla aynı olan düşer.
 * Datif-lokativ ve instrumental için ayrı liste: `obliqueDistractors`.
 */
export function pluralDistractors(item: PluralNoun, pluralCase: PluralCase): string[] {
  const forms = toPlural(item.noun, item.plural);
  const correct = forms[pluralCase];
  if (pluralCase === 'dativeLocative' || pluralCase === 'instrumental') {
    return obliqueDistractors(item, pluralCase).filter((form) => form !== correct && form.length > 2);
  }
  const lower = item.noun.toLowerCase();
  const candidates = [
    pluralCase === 'nominative' ? forms.accusative : forms.nominative,
    lower,
    toAccusative(lower, item.info).toLowerCase(),
    toGenitivePlural(lower, { gender: item.info.gender, genitivePlural: GENITIVE_PLURAL_OVERRIDES[item.info.wordId] }),
    toInstrumental(lower, item.info).toLowerCase(),
  ];
  if (item.plural.gender === 'm' && !item.plural.override && !/a$/.test(lower)) {
    const stem = masculineStem(lower, item.plural.genitive);
    const short = (lower.match(VOWELS)?.length ?? 0) <= 1;
    const ending = pluralCase === 'nominative' ? 'i' : 'e';
    candidates.push(short ? `${sibilarize(stem)}${ending}` : `${stem}${SOFT_END.test(stem) ? 'ev' : 'ov'}${ending}`);
    if (pluralCase === 'accusative' && sibilarize(stem) !== stem) {
      const wrong = `${sibilarize(stem)}e`;
      if (!isKnownPlural(wrong)) candidates.push(wrong);
    }
  }
  return [...new Set(candidates)].filter((form) => form !== correct && form.length > 2);
}

/**
 * Datif-lokativ / instrumental şıkları: yalın ve akuzatif çoğul (gradovi,
 * gradove), aynı kalıbın tekili (gradu / gradom: "Pričamo o gradu" doğru
 * Sırpça ama soru çoğulu soruyor, yönerge "çoğul" der) ve tipik hatalar:
 * dişilde -ima (*ženima), erilde öteki ek (*gradima, *telefonovima) ve ses
 * değişimini unutmak (*učenikima, *zadatkima); toplu çoğulda öteki hâl
 * (deci ↔ decom) ve *decima / *braćima. Tekil biçimler yalnızca kalıbın
 * kendi hâlinden: "sa gradu" gibi edat-hâl uyuşmazlığı öğretmez.
 */
function obliqueDistractors(item: PluralNoun, pluralCase: 'dativeLocative' | 'instrumental'): string[] {
  const forms = toPlural(item.noun, item.plural);
  const lower = item.noun.toLowerCase();
  // Tekilde datif = lokativ (toDative, toLocative'i çağırır).
  const singular = pluralCase === 'instrumental' ? toInstrumental(lower, item.info) : toDative(lower, item.info);
  const candidates = [forms.nominative, forms.accusative, singular.toLowerCase()];
  const other = pluralCase === 'instrumental' ? forms.dativeLocative : forms.instrumental;
  if (other !== forms[pluralCase]) candidates.push(other, `${forms.nominative.slice(0, -1)}ima`);
  else if (item.plural.gender !== 'n' && /a$/.test(lower)) candidates.push(`${lower.slice(0, -1)}ima`);
  else if (item.plural.gender === 'm' && !item.plural.override) {
    const stem = masculineStem(lower, item.plural.genitive);
    const short = (lower.match(VOWELS)?.length ?? 0) <= 1;
    candidates.push(short ? `${stem}ima` : `${stem}${SOFT_END.test(stem) ? 'ev' : 'ov'}ima`);
    if (sibilarize(stem) !== stem && !short) candidates.push(`${stem}ima`);
  } else candidates.push(`${forms.nominative.slice(0, -1)}ama`);
  // Kendi biçimleri (tekil učenici dâhil) süzülmez; başka ismin gerçek çoğulu süzülür (učenica için *učenicima).
  const own = new Set([...Object.values(forms), singular.toLowerCase()]);
  return [...new Set(candidates)].filter((form) => own.has(form) || !isKnownPlural(form));
}

/** Geri bildirim: hangi kural, akuzatifte ne değişir, düzensizse ezber notu. */
/**
 * Konu sınavının (Ö4) şıkları: kalıba konunca yine doğru bir Sırpça cümle veren
 * biçim çıkar. Konu testinde yönerge "çoğul" der, tekil şık tuzaktır; sınavın
 * bağlam, önerme ve hata bulma sorularında yönerge yok, "Vidim sto." ya da
 * "Živimo u gradu." doğru cümle olurdu (tek doğru cevap ilkesi).
 * - akuzatif kalıbı (Vidim, Kupujem, Volim…): tekil yalın ve akuzatif, çoğul
 *   genitif ("Kupujem jabuka" kısmî genitif okunabilir);
 * - datif-lokativ / instrumental: aynı hâlin tekili (prijatelju, sa prijateljem);
 * - yalın kalıbı (Ovo su, Gde su): çoğul fiil tekil ismi kabul etmez, hepsi kalır.
 */
export function examPluralDistractors(item: PluralNoun, pluralCase: PluralCase): string[] {
  const lower = item.noun.toLowerCase();
  const grammatical = new Set<string>();
  if (pluralCase === 'accusative') {
    grammatical.add(lower);
    grammatical.add(toAccusative(lower, item.info).toLowerCase());
    grammatical.add(toGenitivePlural(lower, { gender: item.info.gender, genitivePlural: GENITIVE_PLURAL_OVERRIDES[item.info.wordId] }));
  } else if (pluralCase === 'dativeLocative') grammatical.add(toDative(lower, item.info).toLowerCase());
  else if (pluralCase === 'instrumental') grammatical.add(toInstrumental(lower, item.info).toLowerCase());
  return pluralDistractors(item, pluralCase).filter((form) => !grammatical.has(form));
}

export function explainPlural(t: Messages, item: PluralNoun, pluralCase: PluralCase): string {
  const copy = t.grammar.plural;
  const forms = toPlural(item.noun, item.plural);
  const nom = item.noun.toLowerCase();
  const form = forms[pluralCase];
  if (pluralCase === 'dativeLocative' || pluralCase === 'instrumental') return explainOblique(t, item, forms);
  if (item.plural.override) return copy.irregular(nom, forms.nominative, forms.accusative);
  if (item.plural.gender !== 'n' && /a$/.test(nom)) return copy.feminineA(nom, form);
  if (item.plural.gender === 'f') return copy.feminineOther(nom, form);
  if (item.plural.gender === 'n') return copy.neuter(nom, form);
  const short = (nom.match(VOWELS)?.length ?? 0) <= 1;
  const rule = short ? copy.masculineShort(nom, forms.nominative) : copy.masculineLong(nom, forms.nominative);
  const stem = masculineStem(nom, item.plural.genitive);
  const softened = !short && sibilarize(stem) !== stem ? ` ${copy.sibilarization(forms.nominative, forms.accusative)}` : '';
  return pluralCase === 'accusative' ? `${rule} ${copy.accusative(forms.nominative, forms.accusative)}${softened}` : `${rule}${softened}`;
}

function explainOblique(t: Messages, item: PluralNoun, forms: PluralForms): string {
  const copy = t.grammar.plural;
  const nom = item.noun.toLowerCase();
  if (forms.dativeLocative !== forms.instrumental) {
    return copy.obliqueCollective(nom, forms.nominative, forms.dativeLocative, forms.instrumental);
  }
  const form = forms.dativeLocative;
  const rule =
    item.plural.override || (item.plural.gender === 'm' && !/a$/.test(nom))
      ? copy.obliqueMasculine(forms.nominative, form)
      : item.plural.gender !== 'n' && /a$/.test(nom)
        ? copy.obliqueFeminineA(nom, form)
        : copy.obliqueOther(nom, form);
  return `${rule} ${copy.obliqueSame}`;
}

/** Kalıp cümlesine biçimi koyar ("Vidim ___." → "Vidim stolove."). */
export function fillPluralSentence(template: string, form: string): string {
  return template.replace('___', form);
}
