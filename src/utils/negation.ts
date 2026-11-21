import type { Person } from '@/types/grammar';
import type { Messages } from '@/i18n';
import { getConjugation } from '@data/conjugationData';
import { BITI_ID, BITI_LONG, BITI_QUESTION, FUSED_NEGATIVES, type NegationFrame } from '@data/negationData';

/**
 * Olumsuzluk ve evet/hayır sorusu. Kural:
 * - biti, imati, hteti olumsuzlukla kaynaşır: nisam, nemam, neću (tablodan);
 * - öteki fiiller ayrı "ne" alır: ne govorim, ne igram se;
 * - soru: "Da li + fiil" ya da "fiil + li" (Da li govoriš? / Govoriš li?);
 *   biti'de "Jesi li", 3. tekilde "Je li";
 * - kısa cevap fiille: Da, govorim. / Ne, ne govorim. Biti'de uzun biçim:
 *   Da, jesam. / Ne, nisam.
 */

function presentForm(wordId: string, person: Person): string {
  const form = getConjugation(wordId)?.forms[person];
  if (!form) throw new Error(`Çekimi olmayan fiil: ${wordId}`);
  return form;
}

/** Olumsuzlukla kaynaşan fiil mi (biti, imati, hteti)? */
export function hasFusedNegative(wordId: string): boolean {
  return wordId in FUSED_NEGATIVES;
}

/** Olumsuz şimdiki zaman: nisam, nemaš, neće; ne govorim, ne igram se. */
export function negativePresent(wordId: string, person: Person): string {
  const fused = FUSED_NEGATIVES[wordId]?.[person];
  return fused ?? `ne ${presentForm(wordId, person)}`;
}

/**
 * "li" sorusunun başı: Govoriš li, Igraš li se, Jesi li, Je li.
 * Dönüşlü "se" klitik dizisinde li'den sonra gelir (Igraš li se?).
 */
export function liQuestion(wordId: string, person: Person): string {
  if (wordId === BITI_ID) return BITI_QUESTION[person];
  const [verb, ...rest] = presentForm(wordId, person).split(' ');
  return [verb, 'li', ...rest].join(' ');
}

/**
 * "Da li" sorusunun başı: Da li govoriš, Da li si (biti kısa biçimle).
 * Dönüşlü "se" li'nin hemen arkasına, fiilin önüne geçer: Da li se igrate?
 * (*Da li igrate se).
 */
export function daLiQuestion(wordId: string, person: Person): string {
  const [verb, ...clitics] = presentForm(wordId, person).split(' ');
  return ['da li', ...clitics, verb].join(' ');
}

/** Kısa cevap: Da, jesam / Ne, nisam; Da, imam / Ne, nemam; Da, znam / Ne, ne znam. */
export function shortAnswer(wordId: string, person: Person, positive: boolean): string {
  if (!positive) return `Ne, ${negativePresent(wordId, person)}.`;
  const form = wordId === BITI_ID ? BITI_LONG[person] : presentForm(wordId, person);
  return `Da, ${form}.`;
}

/**
 * Soru kelimesinden sonra fiil: Gde si? Šta radiš? Kada se budiš?
 * "li" ya da "da li" gelmez; biti kısa biçimde kalır; dönüşlü "se" soru
 * kelimesinin hemen arkasına, fiilin önüne geçer (*Kada budiš se).
 */
export function whVerb(wordId: string, person: Person): string {
  const [verb, ...clitics] = presentForm(wordId, person).split(' ');
  return [...clitics, verb].join(' ');
}

/**
 * Kişi şıkkı için sabit "yanlış kişi": öznesi yazılı kalıpta açıkça yanlış
 * olan kişi. ti → vi (ti → on değil: "Je li ti umoran?" datif okunabilir).
 */
export const WRONG_PERSON: Readonly<Record<Person, Person>> = {
  ja: 'ti', ti: 'vi', on: 'oni', mi: 'vi', vi: 'oni', oni: 'on',
};

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Kalıbın doğru cevabı (boşluk cümle başındaysa büyük harfle). */
export function negationAnswer(frame: NegationFrame): string {
  const { verbId, person } = frame;
  const answer =
    frame.kind === 'negative'
      ? negativePresent(verbId, person)
      : frame.kind === 'li'
        ? liQuestion(verbId, person)
        : frame.kind === 'da_li'
          ? daLiQuestion(verbId, person)
          : whVerb(verbId, person);
  return frame.sentence.startsWith('___') ? capitalizeFirst(answer) : answer;
}

/** Boşluğu doğru cevapla doldurulmuş tam cümle. */
export function fillNegationFrame(frame: NegationFrame): string {
  return frame.sentence.replace('___', negationAnswer(frame));
}

/**
 * Yanlış şıklar. Hiçbiri o yerde doğru bir Sırpça biçim olamaz:
 * - negative: kaynaşan fiilde "ne sam / ne imam / ne hoću", ötekilerde
 *   bitişik yazım (*neznam) ve "nisam + fiil"; ikisinde de yanlış kişi;
 * - li: li başta (*Li govorite), yanlış kişi, dönüşlüde se li'den önce
 *   (*Igraš se li), ötekilerde *Da govorite li; biti'de kısa biçimle (*Si li);
 * - da_li: se fiilden sonra (*Da li igraju se), *Da se li, *Li se;
 * - wh: "da li" ve "li" eklemek (*Gde da li si, *Gde si li), biti'de uzun
 *   biçim (*Gde jesi), dönüşlüde se fiilden sonra (*Kada budiš se).
 * "Da li" ile "li" sorusu birbirinin yerine doğru olduğu için hiçbir şıkta
 * öteki soru biçimi yer almaz.
 */
export function negationDistractors(frame: NegationFrame): string[] {
  const { verbId, person } = frame;
  const form = presentForm(verbId, person);
  const [verb, ...clitics] = form.split(' ');
  const wrong = WRONG_PERSON[person];
  let options: string[];
  switch (frame.kind) {
    case 'negative':
      options = hasFusedNegative(verbId)
        ? [`ne ${form}`, negativePresent(verbId, wrong), verbId === BITI_ID ? `ne ${BITI_LONG[person]}` : negativePresent(BITI_ID, person)]
        : [`ne${verb}${clitics.length ? ` ${clitics.join(' ')}` : ''}`, `${negativePresent(BITI_ID, person)} ${form}`, negativePresent(verbId, wrong)];
      break;
    case 'li':
      options =
        verbId === BITI_ID
          ? [`${form} li`, `li ${form}`, BITI_QUESTION[wrong]]
          : [`li ${form}`, liQuestion(verbId, wrong), clitics.length ? `${verb} ${clitics.join(' ')} li` : `da ${verb} li`];
      break;
    case 'da_li':
      options = [`da li ${form}`, ['da', ...clitics, 'li', verb].join(' '), ['li', ...clitics, verb].join(' ')];
      break;
    case 'wh':
      options =
        verbId === BITI_ID
          ? [BITI_LONG[person], `da li ${form}`, `${form} li`]
          : [daLiQuestion(verbId, person), liQuestion(verbId, person), ...(clitics.length ? [form] : [])];
      break;
  }
  const correct = negationAnswer(frame);
  const shaped = options.map((option) => (frame.sentence.startsWith('___') ? capitalizeFirst(option) : option));
  return [...new Set(shaped)].filter((option) => option !== correct);
}

/** Cevaptan sonra gösterilen kural cümlesi. */
export function explainNegation(t: Messages, frame: NegationFrame): string {
  const copy = t.grammar.negation;
  const answer = negationAnswer(frame);
  const { verbId, person } = frame;
  switch (frame.kind) {
    case 'negative': {
      const form = presentForm(verbId, person);
      if (hasFusedNegative(verbId)) return copy.fused(form, answer);
      const [verb, ...rest] = form.split(' ');
      return copy.separate(answer, [`ne${verb}`, ...rest].join(' '));
    }
    case 'li':
      if (verbId === BITI_ID) return copy.liBiti(answer);
      return presentForm(verbId, person).includes(' ') ? copy.liReflexive(answer) : copy.li(answer);
    case 'da_li':
      return copy.daLi(answer);
    case 'wh': {
      const questionWord = frame.sentence.split(' ')[0];
      if (verbId === BITI_ID) return copy.whBiti(questionWord, answer, BITI_LONG[person]);
      return answer.startsWith('se ') ? copy.whReflexive(questionWord, answer) : copy.wh(questionWord, answer);
    }
  }
}
