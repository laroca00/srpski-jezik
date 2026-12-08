import type { VocabularyItem } from '@/types/vocabulary';
import { getAdjectiveForms } from '@data/adjectiveData';
import { COMPARABLE_IDS, COMPARATIVE_OVERRIDES, type ComparisonAgreement, type ComparisonItem } from '@data/comparisonData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import type { AdjectiveForms } from './adjective';

/**
 * Karşılaştırma ve üstünlük. Kural: dişil biçimin gövdesi + -iji (hladna → hladniji);
 * düzensizler veride. Üstünlük her zaman naj- + karşılaştırma, bitişik (najjeftiniji).
 */
export function comparativeOf(wordId: string, feminine: string): string {
  return COMPARATIVE_OVERRIDES[wordId] ?? `${feminine.slice(0, -1)}iji`;
}

export const superlativeOf = (comparative: string): string => `naj${comparative}`;

const ENDING: Record<ComparisonAgreement, string> = { m: 'i', f: 'a', n: 'e', mPl: 'i', fPl: 'e' };

/** Karşılaştırma biçiminin uyumu: nötr hep -e (šire, gore), sıfat kuralındaki -o değil. */
export function agreeComparative(form: string, agreement: ComparisonAgreement): string {
  return `${form.slice(0, -1)}${ENDING[agreement]}`;
}

export interface ComparableAdjective {
  word: VocabularyItem;
  forms: AdjectiveForms;
  comparative: string;
}

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

export function comparableAdjective(wordId: string): ComparableAdjective | undefined {
  const word = byId.get(wordId);
  const forms = word ? getAdjectiveForms(word.id, word.serbian) : undefined;
  if (!word || !forms || !COMPARABLE_IDS.includes(wordId)) return undefined;
  return { word, forms, comparative: comparativeOf(wordId, forms.f) };
}

/** Öğrencinin kuracağı yanlış karşılaştırma: düzensizde *dobriji, düzenlide *hladaniji ya da *novši. */
function wrongFormation({ word, forms, comparative }: ComparableAdjective): string {
  const stem = forms.f.slice(0, -1);
  if (word.id in COMPARATIVE_OVERRIDES) return `${stem}iji`;
  const overregular = `${forms.m.replace(/o$/, 'l')}iji`;
  return overregular === comparative ? `${stem}ši` : overregular;
}

export interface SolvedComparison {
  adjective: ComparableAdjective;
  answer: string;
  distractors: string[];
}

export function solveComparison(item: ComparisonItem): SolvedComparison | undefined {
  const adjective = comparableAdjective(item.adjectiveId);
  if (!adjective) return undefined;
  const { forms, comparative } = adjective;
  const stem = forms.f.slice(0, -1);
  const positive = item.agreement === 'mPl' ? `${stem}i` : item.agreement === 'fPl' ? `${stem}e` : forms[item.agreement];
  const right = agreeComparative(comparative, item.agreement);
  const wrong = agreeComparative(wrongFormation(adjective), item.agreement);
  const otherGender = agreeComparative(comparative, item.agreement === 'f' ? 'm' : 'f');
  const isSuperlative = item.degree === 'superlative';
  const answer = isSuperlative ? superlativeOf(right) : right;
  const distractors = isSuperlative
    ? [right, superlativeOf(wrong), superlativeOf(otherGender), `najviše ${positive}`]
    : [wrong, otherGender, positive, `više ${positive}`];
  return { adjective, answer, distractors: [...new Set(distractors)].filter((form) => form !== answer) };
}

let baseByComparative: Map<string, string> | null = null;

/** Karşılaştırma kelimesinin (Bolji, Najlepši) yalın sıfatının kimliği; değilse undefined. */
export function comparisonBaseId(word: VocabularyItem): string | undefined {
  if (!word.tags.includes('comparative')) return undefined;
  if (!baseByComparative) {
    baseByComparative = new Map();
    for (const id of COMPARABLE_IDS) {
      const adjective = comparableAdjective(id);
      if (adjective) baseByComparative.set(adjective.comparative, id);
    }
  }
  return baseByComparative.get(word.serbian.toLowerCase().replace(/^naj/, ''));
}
