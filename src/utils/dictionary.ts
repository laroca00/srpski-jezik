import type { VocabularyItem } from '@/types/vocabulary';
import type { AppLanguage } from '@/types/profile';
import { CYRILLIC_ALPHABET_ORDER, SCRIPT_PAIRS, toCyrillic, toLatin } from './transliterate';
import { meaningOf, otherLanguage } from './localize';
import { getParticiple } from './pastTense';
import { toAccusative } from './accusative';
import { toLocative } from './locative';
import { toGenitive } from './genitive';
import { toInstrumental } from './instrumental';
import { toDative } from './dative';
import { toVocative } from './vocative';
import { getConjugation, PERSONS } from '@data/conjugationData';
import { getNounGender } from '@data/nounData';
import { getAdjectiveForms } from '@data/adjectiveData';
import { VOCATIVE_PERSON_IDS, vocativeInput } from '@data/vocativeData';
import type { Gender } from '@/types/grammar';

/**
 * Sözlük ekranının saf mantığı: arama, sıralama, harfe göre gruplama.
 *
 * Arama işaretlere ve alfabeye duyarsızdır: çoğu klavyede š/č/ć/ž/đ yok, yani
 * "cao" yazan "Ćao"yu, "hvala" ya da "хвала" yazan "Hvala"yı bulmalı. Türkçe
 * karşılıkta da aynı: "cay" → "Çay".
 */

/**
 * İşaretli harflerin tabanı — Sırpça ve Türkçe. `String.normalize('NFD')`
 * yerine açık tablo: Hermes'te Unicode desteğine güvenilmiyor (bkz.
 * quizService'teki \p{Lu} notu, answerMatch'teki aynı tercih).
 * đ klavyede "dj" ya da "d" yazılır; ikisi de "d"ye iner (aşağıdaki dj → d).
 */
const FOLD: Record<string, string> = {
  š: 's',
  č: 'c',
  ć: 'c',
  ž: 'z',
  đ: 'd',
  ç: 'c',
  ş: 's',
  ğ: 'g',
  ö: 'o',
  ü: 'u',
  ı: 'i',
  â: 'a',
  î: 'i',
  û: 'u',
};

/** Karşılaştırma biçimi: Latin, küçük harf, işaretsiz, noktalamasız. */
export function normalizeForSearch(text: string): string {
  return toLatin(text)
    .toLowerCase()
    // "İ".toLowerCase() noktalı i'yi ayrı bir birleşik nokta (U+0307) ile üretir.
    .replace(/̇/g, '')
    .replace(/[ščćžđçşğöüıâîû]/g, (char) => FOLD[char] ?? char)
    .replace(/dj/g, 'd')
    .replace(/[.,!?;:…"'’“”„()/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(normalized: string): string[] {
  return normalized.split(' ').filter(Boolean);
}

/**
 * Eşleşme sırası (küçük olan önce):
 * 0 tam eşleşme · 1 baştan eşleşme · 2 bir kelimenin başı · 3 içinde geçiyor ·
 * 4 yalnızca ikinci dildeki karşılıkta geçiyor. Sırpça ve AKTİF dildeki
 * karşılık aynı ağırlıktadır: öğrenci iki yönde de arar.
 */
function matchRank(query: string, fields: string[]): number | null {
  let best: number | null = null;
  for (const field of fields) {
    let rank: number | null = null;
    if (field === query) rank = 0;
    else if (field.startsWith(query)) rank = 1;
    else if (tokensOf(field).some((token) => token.startsWith(query))) rank = 2;
    else if (field.includes(query)) rank = 3;
    if (rank !== null && (best === null || rank < best)) best = rank;
  }
  return best;
}

// ---------------------------------------------------------------------------
// Çekimli biçimler: öğrenci metinde gördüğünü arar ("idem", "kafu"), mastarı değil
// ---------------------------------------------------------------------------

export type InflectedKind = 'present' | 'past' | 'accusative' | 'locative' | 'genitive' | 'instrumental' | 'dative' | 'vocative' | 'adjective';

export interface InflectedForm {
  form: string;
  kind: InflectedKind;
  /** Şimdiki zamanda biçimi kullanan zamirler ("ja", "on/ona/ono"); Moći'de mogu iki kişide. */
  persons?: string[];
  /** Sıfatta biçimin cinsi (nova → dişil). */
  gender?: Gender;
}

/** Bir çekimli biçim eşleşmesinin sırası: tam biçim, sözlük biçiminin baştan eşleşmesinden önce gelir. */
const INFLECTED_EXACT_RANK = 1;
const INFLECTED_PREFIX_RANK = 3;
/** Kısa önek ("pi", "ka") yüzlerce biçimle eşleşir; biçimlerde önek araması bundan kısa sorguda yapılmaz. */
const INFLECTED_PREFIX_MIN = 3;

const formCache = new Map<string, InflectedForm[]>();

/**
 * Kelimenin çekimli biçimleri — dilbilgisi modüllerinden türetilir, burada
 * yazılmaz: şimdiki zaman `conjugationData`, ortaç `pastTense`, akuzatif
 * `nounData` + `accusative`, lokativ `nounData` + `locative`, genitiv `nounData` + `genitive`, instrumental `nounData` + `instrumental`, datif `dative` (lokativle aynıysa ayrı satır yok), vokativ `vocative` (yalnızca seslenilen kişilerde: brate → Brat), sıfatın dişil/nötr biçimi `adjectiveData`. Sözlük biçimiyle aynı olan biçim listelenmez.
 */
export function inflectedForms(word: VocabularyItem): InflectedForm[] {
  const cached = formCache.get(word.id);
  if (cached) return cached;

  const headword = word.serbian.toLowerCase();
  const forms: InflectedForm[] = [];
  const add = (raw: string, kind: InflectedKind, person?: string) => {
    const form = raw.replace(/ se$/, '').toLowerCase();
    if (form === headword.replace(/ se$/, '')) return;
    const existing = forms.find((entry) => entry.form === form && entry.kind === kind);
    if (existing) {
      if (person) existing.persons = [...(existing.persons ?? []), person];
      return;
    }
    forms.push(person ? { form, kind, persons: [person] } : { form, kind });
  };

  const conjugation = getConjugation(word.id);
  if (conjugation) {
    for (const { person, pronoun } of PERSONS) add(conjugation.forms[person], 'present', pronoun);
    const participle = getParticiple(word.id, word.serbian);
    if (participle) Object.values(participle).forEach((form) => add(form, 'past'));
  }
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (noun) {
    add(toAccusative(word.serbian, noun), 'accusative');
    add(toLocative(word.serbian, noun), 'locative');
    add(toGenitive(word.serbian, noun), 'genitive');
    add(toInstrumental(word.serbian, noun), 'instrumental');
    // Tekilde datif lokativle aynı biçimdir (bratu / o bratu); aynıysa satır
    // ikinci kez eklenmez, lokativ satırı ikisini birden anlatır (formLocative).
    const dative = toDative(word.serbian, noun);
    if (dative !== toLocative(word.serbian, noun)) add(dative, 'dative');
    if (VOCATIVE_PERSON_IDS.has(word.id)) add(toVocative(word.serbian, vocativeInput(word.id, noun)), 'vocative');
  }
  const adjective = getAdjectiveForms(word.id, word.serbian);
  if (adjective) {
    for (const gender of ['f', 'n'] as const) {
      if (adjective[gender] !== headword) forms.push({ form: adjective[gender], kind: 'adjective', gender });
    }
  }

  formCache.set(word.id, forms);
  return forms;
}

/** Sorgunun eşleştiği çekimli biçim; sözlük biçimi ya da anlam zaten eşleşiyorsa çağıran göstermez. */
export function findInflectedMatch(word: VocabularyItem, query: string): InflectedForm | null {
  const needle = normalizeForSearch(query);
  if (!needle) return null;
  const forms = inflectedForms(word);
  return (
    forms.find((entry) => normalizeForSearch(entry.form) === needle) ??
    (needle.length >= INFLECTED_PREFIX_MIN ? forms.find((entry) => normalizeForSearch(entry.form).startsWith(needle)) : undefined) ??
    null
  );
}

function inflectedRank(word: VocabularyItem, needle: string): number | null {
  const match = findInflectedMatch(word, needle);
  if (!match) return null;
  return normalizeForSearch(match.form) === needle ? INFLECTED_EXACT_RANK : INFLECTED_PREFIX_RANK;
}

/** Sonuç satırında çekimli biçim notu gösterilmeli mi: sözlük biçimi ya da anlam eşleşiyorsa gerek yok. */
export function matchesHeadword(word: VocabularyItem, query: string, language: AppLanguage): boolean {
  const needle = normalizeForSearch(query);
  return (
    matchRank(needle, [
      normalizeForSearch(word.serbian),
      normalizeForSearch(meaningOf(word, language)),
      normalizeForSearch(meaningOf(word, otherLanguage(language))),
    ]) !== null
  );
}

export function searchDictionary(words: VocabularyItem[], query: string, language: AppLanguage): VocabularyItem[] {
  const needle = normalizeForSearch(query);
  if (!needle) return [];
  const second = otherLanguage(language);

  const ranked: { word: VocabularyItem; rank: number }[] = [];
  for (const word of words) {
    const primary = matchRank(needle, [normalizeForSearch(word.serbian), normalizeForSearch(meaningOf(word, language))]);
    const inflected = inflectedRank(word, needle);
    const best = primary === null ? inflected : inflected === null ? primary : Math.min(primary, inflected);
    const rank = best ?? (matchRank(needle, [normalizeForSearch(meaningOf(word, second))]) === null ? null : 4);
    if (rank !== null) ranked.push({ word, rank });
  }
  return ranked
    .sort((a, b) => a.rank - b.rank || compareSerbian(a.word.serbian, b.word.serbian, 'latin'))
    .map((entry) => entry.word);
}

// ---------------------------------------------------------------------------
// Sıralama
// ---------------------------------------------------------------------------

export type SortScript = 'latin' | 'cyrillic';

/** Kiril harf → iki alfabedeki sırası. Kelime önce Kiril'e çevrilir: digraflar (lj, nj, dž) böylece tek harf olur. */
const LATIN_INDEX = new Map(SCRIPT_PAIRS.map((pair, index) => [pair.cyrillic, index]));
const CYRILLIC_INDEX = new Map(CYRILLIC_ALPHABET_ORDER.map((letter, index) => [letter as string, index]));

/**
 * Sıralama anahtarı: harflerin alfabe sırası. Abeceda ve azbuka sıraları
 * FARKLIDIR (Latin'de C, Č, Ć, D; Kiril'de В, Г, Д — B'den sonra V gelir),
 * bu yüzden kullanıcının gördüğü alfabeye göre sıralanır. Harf olmayanlar
 * (boşluk, "?", "...") atlanır.
 */
export function serbianSortKey(text: string, script: SortScript): number[] {
  const index = script === 'latin' ? LATIN_INDEX : CYRILLIC_INDEX;
  const key: number[] = [];
  for (const char of toCyrillic(text).toUpperCase()) {
    const position = index.get(char);
    if (position !== undefined) key.push(position);
  }
  return key;
}

export function compareSerbian(a: string, b: string, script: SortScript): number {
  const keyA = serbianSortKey(a, script);
  const keyB = serbianSortKey(b, script);
  for (let i = 0; i < Math.min(keyA.length, keyB.length); i++) {
    if (keyA[i] !== keyB[i]) return keyA[i] - keyB[i];
  }
  return keyA.length - keyB.length;
}

/** Kelimenin sözlükteki baş harfi, gösterilen alfabede ("Dž", "Љ"). */
export function initialOf(text: string, script: SortScript): string {
  const first = serbianSortKey(text, script)[0];
  if (first === undefined) return '#';
  return script === 'latin' ? SCRIPT_PAIRS[first].latin : CYRILLIC_ALPHABET_ORDER[first];
}

export interface DictionarySection {
  letter: string;
  data: VocabularyItem[];
}

export function groupByInitial(words: VocabularyItem[], script: SortScript): DictionarySection[] {
  const sorted = [...words].sort((a, b) => compareSerbian(a.serbian, b.serbian, script));
  const sections: DictionarySection[] = [];
  for (const word of sorted) {
    const letter = initialOf(word.serbian, script);
    const last = sections[sections.length - 1];
    if (last?.letter === letter) last.data.push(word);
    else sections.push({ letter, data: [word] });
  }
  return sections;
}
