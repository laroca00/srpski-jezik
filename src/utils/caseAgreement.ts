import type { Gender, NounGender } from '@/types/grammar';
import type { VocabularyItem } from '@/types/vocabulary';
import { getAdjectiveForms } from '@data/adjectiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { determinerForm, type AgreementItem, type Modifier } from '@data/caseAgreementData';
import { declineAdjective, SINGULAR_CASES, type SingularCase } from './adjectiveCase';
import { toAccusative } from './accusative';
import { toGenitive } from './genitive';
import { toDative } from './dative';
import { toLocative } from './locative';
import { toInstrumental } from './instrumental';

const byId = new Map(INITIAL_VOCABULARY.map((word) => [word.id, word]));

/** İsmin tekil hâli, öteki modüllerin kuralı + verisiyle (küçük harf). */
export function nounInCase(word: VocabularyItem, noun: NounGender, singularCase: SingularCase): string {
  const forms: Record<SingularCase, () => string> = {
    nominative: () => word.serbian,
    accusative: () => toAccusative(word.serbian, noun),
    genitive: () => toGenitive(word.serbian, noun),
    dative: () => toDative(word.serbian, noun),
    locative: () => toLocative(word.serbian, noun),
    instrumental: () => toInstrumental(word.serbian, noun),
  };
  return forms[singularCase]().toLowerCase();
}

/** Niteleyenin (sıfat ya da zamir) bu cins ve hâldeki biçimi. */
export function modifierForm(modifier: Modifier, gender: Gender, singularCase: SingularCase, animate = false): string | undefined {
  if ('determiner' in modifier) return determinerForm(modifier.determiner, gender, singularCase, animate);
  const word = byId.get(modifier.adjectiveId);
  const forms = word ? getAdjectiveForms(word.id, word.serbian) : undefined;
  return forms ? declineAdjective(forms, gender, singularCase, animate) : undefined;
}

export interface SolvedAgreement {
  noun: VocabularyItem;
  gender: Gender;
  animate: boolean;
  /** Yalın öbek: "nov stan" (soruda ipucu). */
  nominative: string;
  /** Doğru öbek: "novom stanu". */
  answer: string;
  /** Niteleyenin doğru biçimi tek başına: "novom". */
  modifierAnswer: string;
  nounText: string;
  template: string;
  sentence: string;
  /** Aynı isimle yanlış niteleyen ekleri: "novog stanu", "novoj stanu"… */
  distractors: string[];
}

export function solveAgreement(item: AgreementItem): SolvedAgreement | undefined {
  const word = byId.get(item.nounId);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  if (!word || !noun || noun.pluralOnly) return undefined;
  const animate = noun.animate === true;
  const modifierAnswer = modifierForm(item.modifier, noun.gender, item.case, animate);
  const modifierNominative = modifierForm(item.modifier, noun.gender, 'nominative');
  if (!modifierAnswer || !modifierNominative) return undefined;
  const nounText = nounInCase(word, noun, item.case);
  const answer = `${modifierAnswer} ${nounText}`;
  // Şıklar: aynı cinste öteki hâllerin ekleri + aynı hâlde öteki cinslerin ekleri, isim hep doğru.
  const wrongModifiers = new Set<string>();
  for (const other of SINGULAR_CASES) {
    const form = modifierForm(item.modifier, noun.gender, other, animate);
    if (form) wrongModifiers.add(form);
  }
  for (const gender of ['m', 'f', 'n'] as Gender[]) {
    const form = modifierForm(item.modifier, gender, item.case, animate);
    if (form) wrongModifiers.add(form);
  }
  wrongModifiers.delete(modifierAnswer);
  return {
    noun: word,
    gender: noun.gender,
    animate,
    nominative: `${modifierNominative} ${word.serbian.toLowerCase()}`,
    answer,
    modifierAnswer,
    nounText,
    template: item.template,
    sentence: item.template.replace('___', answer),
    distractors: [...wrongModifiers].map((form) => `${form} ${nounText}`),
  };
}


export interface DeclensionExample {
  nominative: string;
  gender: Gender;
  animate: boolean;
  /** Her hâlde sıfat + isim öbeği. */
  forms: Record<SingularCase, string>;
}

/** Ekrandaki çekim tablosu için bir sıfat + isim öbeğinin altı hâli. */
export function declensionExample({ adjectiveId, nounId }: { adjectiveId: string; nounId: string }): DeclensionExample | undefined {
  const word = byId.get(nounId);
  const noun = word ? getNounGender(word.id, word.serbian, word.category) : undefined;
  if (!word || !noun) return undefined;
  const animate = noun.animate === true;
  const forms = {} as Record<SingularCase, string>;
  for (const singularCase of SINGULAR_CASES) {
    const modifier = modifierForm({ adjectiveId }, noun.gender, singularCase, animate);
    if (!modifier) return undefined;
    forms[singularCase] = `${modifier} ${nounInCase(word, noun, singularCase)}`;
  }
  return { nominative: forms.nominative, gender: noun.gender, animate, forms };
}
