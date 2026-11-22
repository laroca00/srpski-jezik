import type { Gender } from '@/types/grammar';
import type { VocabularyItem } from '@/types/vocabulary';
import { getAdjectiveForms, type AdjectivePluralItem } from '@data/adjectiveData';
import { getNounGender } from '@data/nounData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { agreeAdjectivePlural, type AdjectiveForms, type AdjectivePluralForms } from './adjective';
import { pluralFor } from './plural';

/** Çoğul sıfat çiftinin çözümü: cümle, doğru biçim ve şık üretmek için gereken her şey. */
export interface SolvedAdjectivePlural {
  adjective: VocabularyItem;
  gender: Gender;
  singular: AdjectiveForms;
  forms: AdjectivePluralForms;
  /** İsim, kalıbın hâlinde çoğul (telefoni, krevete, gradovima). */
  nounText: string;
  /** Yalın çoğul isim (akuzatif açıklaması için). */
  nounNominative: string;
  answer: string;
  /** Boşluğu doldurulmuş cümle: "Ovo su novi telefoni." */
  sentence: string;
  /** Boşluklu cümle: "Ovo su ___ telefoni." */
  template: string;
}

export function solveAdjectivePlural(item: AdjectivePluralItem): SolvedAdjectivePlural | undefined {
  const adjective = INITIAL_VOCABULARY.find((entry) => entry.id === item.adjectiveId);
  const nounWord = INITIAL_VOCABULARY.find((entry) => entry.id === item.nounId);
  const singular = adjective ? getAdjectiveForms(adjective.id, adjective.serbian) : undefined;
  const noun = nounWord ? getNounGender(nounWord.id, nounWord.serbian, nounWord.category) : undefined;
  const nounForms = pluralFor(item.nounId);
  if (!adjective || !singular || !noun || !nounForms) return undefined;
  const forms = agreeAdjectivePlural(singular);
  const nounText = item.case === 'oblique' ? nounForms.dativeLocative : nounForms[item.case];
  const answer = item.case === 'oblique' ? forms.oblique : forms[item.case][noun.gender];
  const template = item.template.replace('{n}', nounText);
  return {
    adjective,
    gender: noun.gender,
    singular,
    forms,
    nounText,
    nounNominative: nounForms.nominative,
    answer,
    template,
    sentence: template.replace('___', answer),
  };
}
