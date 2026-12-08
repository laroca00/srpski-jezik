import { soundsLikeMeaning } from '@utils/soundAlike';
import type { VocabularyItem } from '@/types/vocabulary';
import type {
  AnswerOutcome,
  LessonStage,
  QuizAnswerRecord,
  QuizHistoryEntry,
  QuizQuestion,
  QuizQuestionGroup,
  QuizQuestionType,
  QuizResultSummary,
  TransformKind,
} from '@/types/quiz';
import { CONJUGATIONS, PERSONS, hasConjugation } from '@data/conjugationData';
import { GENDER_EXCEPTION_IDS, getNounGender, isPluralNoun } from '@data/nounData';
import {
  ADJECTIVE_EXCEPTION_IDS,
  ADJECTIVE_PLURAL_ITEMS,
  adjectiveKind,
  adjectiveNounIds,
  getAdjectiveForms,
  isAdjective,
  type AdjectiveNounKind,
  type AdjectivePluralCase,
  type AdjectivePluralItem,
} from '@data/adjectiveData';
import { adjectivePhrase } from '@utils/adjective';
import { GENDER_PRONOUN } from '@utils/gender';
import { solveAdjectivePlural } from '@utils/adjectivePlural';
import { comparisonBaseId, solveComparison } from '@utils/comparison';
import {
  COMPARISON_ITEMS,
  COMPARISON_LINK_ITEMS,
  COMPARISON_LINK_OPTIONS,
  type ComparisonItem,
  type ComparisonLinkItem,
} from '@data/comparisonData';
import { solveAgreement } from '@utils/caseAgreement';
import { AGREEMENT_ITEMS, type AgreementCase, type AgreementItem } from '@data/caseAgreementData';
import { INITIAL_VOCABULARY } from '@data/initialData';
import { ALPHABET_GROUPS, ALPHABET_LETTERS } from '@data/alphabetData';
import { buildLetterQuestionSpec, letterAsWord, type LetterQuestionSpec } from '@utils/alphabetQuiz';
import { toCyrillic as cyrillicOf, toLatin as latinOf } from '@utils/transliterate';
import { firstDifference, isScriptExamWord, readingDistractors, writingDistractors } from '@utils/cyrillicExam';
import type { GrammarRoute } from '@/types/lesson';
import type { Dialogue, Story } from '@/types/reading';
import { getDialogueById } from '@data/dialogueData';
import { getStoryById } from '@data/storyData';
import { getListeningStory } from '@data/listeningData';
import { dialogueLineId, readingLineAsWord, storySentenceId } from '@utils/reading';
import { buildPastTenseTable, getParticiple, type Participle } from '@utils/pastTense';
import { accusativeDistractors, explainAccusative, toAccusative } from '@utils/accusative';
import { explainLocative, locativeDistractors, toLocative } from '@utils/locative';
import { explainGenitive, genitiveDistractors, toGenitive } from '@utils/genitive';
import { DRINK_MEASURES, GENITIVE_FRAMES_BY_KIND, WEEKDAY_IDS, originPreposition } from '@data/genitiveData';
import { explainInstrumental, instrumentalDistractors, toInstrumental } from '@utils/instrumental';
import { INSTRUMENTAL_FRAMES_BY_KIND, PAIRING_FRAMES, POSITION_FRAMES, TOOL_FRAMES, TRANSPORT_IDS } from '@data/instrumentalData';
import { dativeDistractors, explainDative, toDative } from '@utils/dative';
import { EXTRA_PERSON_IDS, PERSON_FRAMES, TOWARD_FRAMES, TOWARD_PLACE_IDS } from '@data/dativeData';
import { ACCUSATIVE_FRAMES_BY_KIND, NEW_PERSON_IDS, NEW_THING_IDS, NEW_TOPIC_IDS, type AccusativeKind } from '@data/caseRolesData';
import { explainVocative, toVocative, vocativeDistractors } from '@utils/vocative';
import { explainFuture, futureAuxiliary, fusedFuture } from '@utils/future';
import { countDistractors, countNounFor, countForm, countedNoun, explainCount, fillCountFrame, type CountForm } from '@utils/numbers';
import { COUNT_FRAMES, type CountFrame } from '@data/countData';
import { IMATI_ID, NEGATION_FRAMES, type NegationKind, type NegationSlot } from '@data/negationData';
import {
  PLURAL_FRAMES,
  PLURAL_OBLIQUE_FRAMES,
  type DirectPluralCase,
  type ObliquePluralCase,
  type PluralCase,
  type PluralFrame,
} from '@data/pluralData';
import { examPluralDistractors, explainPlural, pluralDistractors, pluralNounFor, toPlural } from '@utils/plural';
import { explainNegation, negationAnswer, negationDistractors } from '@utils/negation';
import {
  explainGiveIt,
  explainOrderSentence,
  explainPronoun,
  giveItCluster,
  giveItDistractors,
  orderSentence,
  pronounAsWord,
  pronounDistractors,
  pronounForm,
} from '@utils/pronouns';
import {
  ASKED_PRONOUN_IDS,
  LONG_FRAMES as PRONOUN_LONG_FRAMES,
  ORDER_FRAMES as PRONOUN_ORDER_FRAMES,
  ORDER_SENTENCES as PRONOUN_ORDER_SENTENCES,
  SHORT_FRAMES as PRONOUN_SHORT_FRAMES,
  canAskInFrame,
  type PronounFrame,
  type PronounId,
  type PronounOrderFrame,
  type PronounOrderSentence,
} from '@data/pronounData';
import {
  FAMILY_FRAMES as VOCATIVE_FAMILY_FRAMES,
  PERSON_FRAMES as VOCATIVE_PERSON_FRAMES,
  isAskableVocative,
  vocativeInput,
} from '@data/vocativeData';
import { LOCATIVE_PLACE_FRAMES, LOCATIVE_TOPIC_FRAMES, SITUATION_PLACE_IDS, locativePreposition, workersAt } from '@data/locativeData';
import { gradeConjugatedForm, gradeTypedAnswer, isAcceptedGrade } from '@utils/answerMatch';
import { isOrderableSentence, joinTokens, tokenizeSentence } from '@utils/sentenceOrder';
import type { ScriptPreference } from '@/types/alphabet';
import type { AppLanguage } from '@/types/profile';
import type { Gender, Person, VerbConjugation } from '@/types/grammar';
import { getMessages, type Messages } from '@/i18n';
import { exampleTranslationOf, localized, meaningOf, pick } from '@utils/localize';
import { DEFAULT_QUIZ_LEVEL, levelProfile } from '@utils/difficulty';
import { fromSqlBool, getDatabase, runInTransaction, toDate, toMillis, toSqlBool } from './databaseService';
import { shuffle } from '@utils/randomizers';
import { taughtRoutesForWords } from '@utils/unitExam';
import { isVerbExamRoute, type TopicExamRoute, type VerbExamRoute } from '@utils/topicExam';
import { futureFrame, negativeFrame, pastFrame, personSwapFrame, presentFrame, type PresentFrame } from '@utils/verbExam';
import { caseDistractors } from '@utils/caseDistractors';
import { aspectPairKey } from '@utils/aspect';
import { PERFECT_QUIZ_BONUS_XP } from '@utils/xpCalculator';
import { QUESTIONS_PER_QUIZ, WORD_MATCH_BLOCK_SIZE, QUIZ_HISTORY_MAX_AGE_DAYS } from '@utils/constants';

const QUIZ_TYPE = 'mixed_a1';

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------

/**
 * Aynı anlama gelen iki kelime aynı soruda şık olamaz — ikisi de "doğru" olurdu. Anlam aktif dilde karşılaştırılır.
 * Yazılışı aynı iki kelime de olamaz ("Sto" masa/yüz, "Nedelja" hafta/pazar): Sırpça şıklı soruda aynı şık iki kez görünürdü.
 * Bir görünüş çiftinin iki üyesi de (pisati / napisati) aynı soruda yer almaz: karşılıkları yalnızca "(bitmiş)" notuyla ayrılır.
 */
function pickDistractors(pool: VocabularyItem[], exclude: VocabularyItem, count: number, language: AppLanguage): VocabularyItem[] {
  const usedMeanings = new Set([meaningOf(exclude, language)]);
  const usedSpellings = new Set([exclude.serbian]);
  const excludePair = aspectPairKey(exclude);
  const usedPairs = new Set(excludePair ? [excludePair] : []);
  const picked: VocabularyItem[] = [];
  for (const item of shuffle(pool)) {
    if (picked.length >= count) break;
    const meaning = meaningOf(item, language);
    const pair = aspectPairKey(item);
    if (item.id === exclude.id || usedMeanings.has(meaning) || usedSpellings.has(item.serbian) || (pair !== null && usedPairs.has(pair))) continue;
    usedMeanings.add(meaning);
    usedSpellings.add(item.serbian);
    if (pair !== null) usedPairs.add(pair);
    picked.push(item);
  }
  return picked;
}

/**
 * "Moje ime je ___" tipi cloze cümlesi üretir. Sadece tek kelimelik ve
 * exampleSerbianFull içinde AYNEN (çekimsiz) geçen kelimeler için mümkündür —
 * ör. fiiller genelde çekimli biçimde göründüğü için (imam, idem, učim...)
 * uygun değildir; bu durumda null döner ve çağıran taraf multiple_choice'a
 * geri düşer.
 */
export function buildClozeSentence(word: VocabularyItem): string | null {
  if (word.serbian.includes(' ')) return null;

  const tokens = word.exampleSerbianFull.split(/(\s+)/);
  const target = word.serbian.toLowerCase();
  const index = tokens.findIndex((token) => token.replace(/[.,!?;:]+$/, '').toLowerCase() === target);
  if (index === -1) return null;

  const trailingPunct = tokens[index].match(/[.,!?;:]+$/)?.[0] ?? '';
  tokens[index] = `___${trailingPunct}`;
  return tokens.join('');
}

let questionCounter = 0;
function nextQuestionId(prefix: string): string {
  questionCounter += 1;
  return `${prefix}_${Date.now()}_${questionCounter}`;
}

// ---------------------------------------------------------------------------
// Soru üretimi
// ---------------------------------------------------------------------------

function buildMultipleChoiceQuestion(word: VocabularyItem, pool: VocabularyItem[], optionCount: number, language: AppLanguage): QuizQuestion {
  const distractors = pickDistractors(pool, word, optionCount - 1, language);
  const options = shuffle([meaningOf(word, language), ...distractors.map((d) => meaningOf(d, language))]);
  return {
    id: nextQuestionId('mc'),
    type: 'multiple_choice',
    word,
    options,
    correctAnswer: meaningOf(word, language),
  };
}

/** Karşılık verilir, Sırpçası seçilir: tanımanın ters yönü, yazmadan önceki basamak. */
function buildTranslateChoiceQuestion(word: VocabularyItem, pool: VocabularyItem[], language: AppLanguage): QuizQuestion {
  const distractors = pickDistractors(pool, word, 3, language);
  return {
    id: nextQuestionId('tc'),
    type: 'translate_choice',
    word,
    options: shuffle([word.serbian, ...distractors.map((d) => d.serbian)]),
    correctAnswer: word.serbian,
  };
}

/**
 * Şıklı bir soruyu Doğru/Yanlış önermesine çevirir: yarı olasılıkla doğru
 * cevap, yarı olasılıkla şıklardan bir yanlış gösterilir. Şıklar zaten
 * "makul ama yanlış" seçildiği için (aynı fiilin başka kişisi, ismin başka
 * eki) yanlış önerme de tuzak taşır — rastgele bir kelime değil.
 *
 * Boşluklu soruda önerme cümlenin kendisidir ("mi govorim"); boşluksuz soruda
 * kelimeye iliştirilen iddiadır ("Kafa = kahve", "Kafa → eril").
 */
export function toTrueFalse(source: QuizQuestion, t: Messages): QuizQuestion | null {
  const wrong = source.options.filter((option) => option !== source.correctAnswer);
  if (wrong.length === 0) return null;
  const isTrue = Math.random() < 0.5;
  const shown = isTrue ? source.correctAnswer : wrong[Math.floor(Math.random() * wrong.length)];
  const sentence = source.contextSentence?.includes('___') ? source.contextSentence : undefined;
  const statement = (value: string) => (sentence ? sentence.replace('___', value) : `${source.word.serbian} = ${value}`);
  // Öbek önermesi ("zbunjena žena") noktasız; açıklama ardından gelince "zbunjena žena žena (…)" okunuyordu.
  const fixed = statement(source.correctAnswer);
  const fix = isTrue ? undefined : t.exercise.trueFalseFix(/[.!?]$/.test(fixed) ? fixed : `${fixed}.`);
  return {
    id: nextQuestionId('tf'),
    type: 'true_false',
    word: source.word,
    options: [t.exercise.trueLabel, t.exercise.falseLabel],
    correctAnswer: isTrue ? t.exercise.trueLabel : t.exercise.falseLabel,
    contextSentence: sentence?.replace('___', shown),
    claim: sentence ? undefined : shown,
    explanation: [fix, source.explanation].filter(Boolean).join(' ') || undefined,
  };
}

function buildTrueFalseQuestion(word: VocabularyItem, pool: VocabularyItem[], t: Messages): QuizQuestion | null {
  return toTrueFalse(buildMultipleChoiceQuestion(word, pool, 4, t.language), t);
}

function buildPronunciationQuestion(word: VocabularyItem, pool: VocabularyItem[], language: AppLanguage): QuizQuestion | null {
  // Kelime anlamıyla aynı okunuyorsa (taksi → Taksi) soru anlamı ölçmez; çağıran çoktan seçmeliye düşer.
  if (soundsLikeMeaning(word.serbian, meaningOf(word, language))) return null;
  const distractors = pickDistractors(pool, word, 2, language);
  const options = shuffle([meaningOf(word, language), ...distractors.map((d) => meaningOf(d, language))]);
  return {
    id: nextQuestionId('pron'),
    type: 'pronunciation',
    word,
    options,
    correctAnswer: meaningOf(word, language),
  };
}

/**
 * Kiril okuma sorusu. Şıklar Latin yazımındadır ve `correctAnswer` de Latin —
 * karşılaştırma her zaman tek kaynak (Latin) üzerinden yapılır, Kiril yalnızca
 * soru kökünde gösterim olarak üretilir.
 */
function buildScriptMatchQuestion(word: VocabularyItem, pool: VocabularyItem[], language: AppLanguage): QuizQuestion {
  const distractors = pickDistractors(pool, word, 3, language);
  const options = shuffle([word.serbian, ...distractors.map((d) => d.serbian)]);
  return {
    id: nextQuestionId('script'),
    type: 'script_match',
    word,
    options,
    correctAnswer: word.serbian,
  };
}

/**
 * Fiil çekimi sorusu: bir zamir + mastar verilir, doğru çekimli biçim istenir.
 *
 * Dikkat dağıtıcılar AYNI fiilin başka kişileridir, başka fiillerden değil —
 * öğrencinin gerçek zorlandığı yer kişi ekleri (-m/-š/-mo/-te), hangi fiil
 * olduğu değil. Başka fiilden şık koymak soruyu kolaylaştırır ve hiçbir şey
 * öğretmez.
 */
/**
 * Çekim sorusunun "neden"i: düzenli fiilde sınıfın kişi ekleri, gövde değiştiren
 * ya da düzensiz fiilde verideki not; notu olmayan düzensizde altı biçimin tamamı.
 */
const THIRD_PLURAL_ENDING: Partial<Record<VerbConjugation['verbClass'], string>> = { a: 'ju', e: 'u', i: 'e' };

function explainConjugation(entry: VerbConjugation, pronoun: string, form: string, t: Messages): string {
  const answer = `${pronoun} ${form}`;
  const plural3 = THIRD_PLURAL_ENDING[entry.verbClass];
  if (entry.regularity === 'regular' && plural3) {
    return t.grammar.conjugation.regular(entry.infinitive, entry.verbClass, plural3, answer);
  }
  const note = t.language === 'en' ? entry.noteEn : entry.noteTr;
  if (note) return t.grammar.conjugation.irregular(entry.infinitive, note, answer);
  return t.grammar.conjugation.table(entry.infinitive, PERSONS.map((p) => `${p.person} ${entry.forms[p.person]}`).join(', '));
}

function buildConjugationQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id);
  if (!entry) {
    return null;
  }

  const personLabel = PERSONS[Math.floor(Math.random() * PERSONS.length)];
  const correctAnswer = entry.forms[personLabel.person];

  // Moći gibi bazı fiillerde iki kişi aynı biçimi paylaşır ("mogu"); aynı
  // metni iki şık olarak göstermemek için tekilleştiriyoruz.
  const distinctForms = Array.from(new Set(PERSONS.map((p) => entry.forms[p.person])));
  const distractors = shuffle(distinctForms.filter((form) => form !== correctAnswer)).slice(0, 3);
  if (distractors.length < 2) {
    return null;
  }

  return {
    id: nextQuestionId('conj'),
    type: 'conjugation',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: `${personLabel.pronoun} ___`,
    explanation: explainConjugation(entry, personLabel.pronoun, correctAnswer, t),
  };
}

/** Çekim sorusunun üretim hâli: şık yok, biçim yazılır (puanlama gradeConjugatedForm). */
function buildConjugationTypingQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id);
  if (!entry) return null;
  const personLabel = PERSONS[Math.floor(Math.random() * PERSONS.length)];
  return {
    id: nextQuestionId('conjtype'),
    type: 'conjugation_typing',
    word,
    options: [],
    correctAnswer: entry.forms[personLabel.person],
    contextSentence: `${personLabel.pronoun} ___`,
    explanation: explainConjugation(entry, personLabel.pronoun, entry.forms[personLabel.person], t),
  };
}

/**
 * İsim cinsiyeti sorusu: kelime gösterilir, üç rod'dan doğrusu istenir.
 *
 * Şıklar her zaman üçünün TAMAMI (eril/dişil/nötr) — dikkat dağıtıcı seçmeye
 * gerek yok, alan zaten üç elemanlı. Doğru cevap kuraldan ya da istisna
 * listesinden gelir; ikisi de `getNounGender` içinde çözülür.
 */
export function buildGenderQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) {
    return null;
  }

  return {
    id: nextQuestionId('gender'),
    type: 'gender',
    word,
    options: shuffle([t.grammar.genderLabel.m, t.grammar.genderLabel.f, t.grammar.genderLabel.n]),
    correctAnswer: t.grammar.genderLabel[noun.gender],
    // İstisnada NEDEN'i, kuralda kuralın kendisini söyle — açıklamasız doğru
    // cevap istisna kelimede hiçbir şey öğretmez.
    explanation:
      noun.source === 'exception'
        ? t.language === 'en'
          ? noun.noteEn
          : noun.noteTr
        : t.grammar.genderRuleExplain(word.serbian, t.grammar.genderLabel[noun.gender]),
  };
}

/**
 * Cinsiyet sınavı (Ö4): cinsiyet cümlede zamirle görünür ("Gde je hleb? On je ovde.").
 * Cinsiyet ekranı on / ona / ono'yu öğretiyor; sıfat ve iyelik 4. üniteden sonra gelir,
 * o yüzden kalıp yalnız zamirle kurulur. "Gde je ___?" sorusu somut bir şey ister:
 * kategoriler elle seçildi, soyut ya da yer soran isimler kimlikle dışarıda.
 */
const GENDER_EXAM_CATEGORIES = new Set(['food', 'produce', 'objects', 'family', 'animals', 'places', 'city', 'home']);

/** "Gde je posao / saobraćaj / gužva / put / adresa / životinja?" doğal bir soru değil. */
const GENDER_EXAM_EXCLUDED_IDS = new Set(['places_004', 'city_014', 'city_018', 'city_019', 'home_020', 'animals_020']);

const GENDER_EXAM_PLACES = ['ovde', 'tamo'] as const;

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Cinsiyet sınavının cümleli sorusu; kalıba uymayan isimde null. */
export function buildGenderPronounQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  if (!GENDER_EXAM_CATEGORIES.has(word.category) || GENDER_EXAM_EXCLUDED_IDS.has(word.id)) return null;
  // Çoğul-only (vrata) ve iki kelimelik isimde "Gde je ___?" kurulmaz.
  if (word.serbian.includes(' ') || isPluralNoun(word.id)) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;
  const nounText = word.serbian.toLowerCase();
  const pronoun = GENDER_PRONOUN[noun.gender];
  const label = t.grammar.genderLabel[noun.gender];
  const place = GENDER_EXAM_PLACES[Math.floor(Math.random() * GENDER_EXAM_PLACES.length)];
  return {
    id: nextQuestionId('genderpro'),
    type: 'gender',
    word,
    options: shuffle((['m', 'f', 'n'] as const).map((gender) => capitalized(GENDER_PRONOUN[gender]))),
    correctAnswer: capitalized(pronoun),
    contextSentence: `Gde je ${nounText}? ___ je ${place}.`,
    explanation: [
      t.grammar.genderPronounExplain(nounText, label, pronoun),
      noun.source === 'exception' ? (t.language === 'en' ? noun.noteEn : noun.noteTr) : t.grammar.genderRuleExplain(nounText, label),
    ].join(' '),
  };
}

/**
 * Sıfatın eşleşebileceği isimler: tekil, tek kelimelik ve anlamca uyan
 * (bkz. adjectiveData.AdjectiveNounKind). Çoğul isimler (cipele, vrata)
 * dışarıda: tekil uyum kuralı onlara uymaz.
 */
function adjectiveNounPool(kind: AdjectiveNounKind, nounIds?: readonly string[]): VocabularyItem[] {
  const isClothes = (word: VocabularyItem) => word.category === 'body' && word.tags.includes('clothes');
  const matches = (word: VocabularyItem): boolean => {
    switch (kind) {
      case 'thing':
        return word.category === 'objects' || word.category === 'places' || isClothes(word);
      case 'color':
      case 'weight':
      case 'size':
        return word.category === 'objects' || isClothes(word);
      case 'person':
        return word.category === 'family';
      case 'temperature':
        return word.category === 'food' && (word.tags.includes('drink') || word.tags.includes('dish'));
      case 'speed':
      case 'sound':
        return word.tags.includes('transport') || word.tags.includes('technology');
      case 'taste':
        return (
          word.category === 'produce' ||
          (word.category === 'food' && (word.tags.includes('drink') || word.tags.includes('dish')))
        );
    }
  };
  return INITIAL_VOCABULARY.filter(
    (word) =>
      (nounIds ? nounIds.includes(word.id) : matches(word)) &&
      !word.serbian.includes(' ') &&
      !isPluralNoun(word.id) &&
      getNounGender(word.id, word.serbian, word.category) !== undefined,
  );
}

/**
 * Sıfat uyumu sorusu: sıfat verilir, isim boşluğun yanında ("___ jakna"),
 * üç cins biçimden doğrusu istenir. Şıklar her zaman üç biçimin tamamı
 * (cinsiyet sorusundaki gibi). Açıklama ismin cinsiyetini ve neden o eki
 * aldığını söyler; istisna isimde (auto, deda) bunu ayrıca belirtir.
 */
function buildAdjectiveQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const forms = getAdjectiveForms(word.id, word.serbian);
  const kind = adjectiveKind(word.id);
  if (!forms || !kind) return null;
  const pool = adjectiveNounPool(kind, adjectiveNounIds(word.id));
  if (pool.length === 0) return null;
  const nounWord = pool[Math.floor(Math.random() * pool.length)];
  const noun = getNounGender(nounWord.id, nounWord.serbian, nounWord.category)!;
  const nounText = nounWord.serbian.toLowerCase();

  return {
    id: nextQuestionId('adj'),
    type: 'adjective',
    word,
    options: shuffle([forms.m, forms.f, forms.n]),
    correctAnswer: forms[noun.gender],
    contextSentence: `___ ${nounText}`,
    explanation: t.grammar.adjective.explain(
      nounText,
      meaningOf(nounWord, t.language),
      t.grammar.genderLabel[noun.gender],
      adjectivePhrase(forms, noun.gender, nounText),
      noun.source === 'exception',
    ),
  };
}

/**
 * Geçmiş zaman sorusu: özne + yardımcı fiil verilir, doğru ORTAÇ istenir.
 *
 * Yardımcı fiil soru kökünde hazır verilir ("Ona je ___") çünkü öğretilmek
 * istenen şey o değil — ortacın özneye uymasıdır. Dikkat dağıtıcılar aynı
 * fiilin başka cinsiyet/sayı biçimleridir: zorluk tam olarak orada.
 */
function buildPastTenseQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id);
  if (!entry) {
    return null;
  }

  // Dönüşlü fiillerde "se" ortaca yapışık tutuluyor ("video se"); soru köküne
  // eklenince "ona je videla se" gibi bozuk bir cümle çıkar (doğrusu "ona se
  // videla"). Klitik sırası A1'in konusu değil — bu fiiller sorulmaz.
  if (entry.infinitive.includes(' ')) {
    return null;
  }

  const participle = getParticiple(entry.wordId, entry.infinitive);
  if (!participle) {
    return null;
  }

  // Yalnızca cinsiyeti zamirden okunan satırlar (on/ona/ono, oni/one/ona).
  // "ja sam ___" sorusunda radio da radila da doğrudur — konuşanın cinsiyeti
  // bilinmeden tek doğru cevap yoktur. 3. kişi satırları altı biçimin
  // tamamını zaten kapsıyor.
  const table = buildPastTenseTable(participle).filter((item) => item.participles.length === 3);
  const row = table[Math.floor(Math.random() * table.length)];
  const choice = row.participles[Math.floor(Math.random() * row.participles.length)];

  // "radila" ve nötr çoğul "radila" gibi çakışan biçimler tek şık olmalı.
  const distinctForms = Array.from(
    new Set([participle.mSg, participle.fSg, participle.nSg, participle.mPl, participle.fPl, participle.nPl]),
  );
  const distractors = shuffle(distinctForms.filter((form) => form !== choice.form)).slice(0, 3);
  if (distractors.length < 2) {
    return null;
  }

  const subject = row.pronoun.split('/')[choice.gender === 'f' ? 1 : choice.gender === 'n' ? 2 : 0] ?? row.pronoun;
  const plural = row.auxiliary === 'su';
  const label = t.grammar.pastTense.label[plural ? (`${choice.gender}Pl` as const) : choice.gender];
  return {
    id: nextQuestionId('past'),
    type: 'past_tense',
    word,
    options: shuffle([choice.form, ...distractors]),
    correctAnswer: choice.form,
    contextSentence: `${subject} ${row.auxiliary} ___`,
    explanation: t.grammar.pastTense.explain(subject, label, `${subject} ${row.auxiliary} ${choice.form}`),
  };
}

/**
 * Zarf boşluğuna başka bir zarf çoğunlukla da oturur: "Danas je ___ hladno."
 * cümlesinde prilično da izuzetno da strašno da doğru (29 Kasım, `degree` partisi;
 * sutra / danas gibi zaman zarflarında da aynı). Cevap zarfsa çeldirici zarf olmaz;
 * havuzda zarf dışı kelime yoksa soru kurulmaz ve çoktan seçmeliye düşülür.
 */
const isAdverb = (item: VocabularyItem) => item.tags.includes('adverb');

export function fillBlankDistractorPool(word: VocabularyItem, pool: VocabularyItem[]): VocabularyItem[] {
  return pool.filter((item) => !item.serbian.includes(' ') && !(isAdverb(word) && isAdverb(item)));
}

function buildFillBlankQuestion(word: VocabularyItem, pool: VocabularyItem[], language: AppLanguage): QuizQuestion | null {
  const sentence = buildClozeSentence(word);
  if (!sentence) return null;

  const distractors = pickDistractors(
    fillBlankDistractorPool(word, pool),
    word,
    2,
    language,
  );
  if (distractors.length < 2) return null;

  const options = shuffle([word.serbian, ...distractors.map((d) => d.serbian)]);
  return {
    id: nextQuestionId('fb'),
    type: 'fill_blank',
    word,
    options,
    correctAnswer: word.serbian,
    contextSentence: sentence,
  };
}

/**
 * Akuzatif sorusu: "Imam ___" + isim (yalın hâliyle ipucu olarak) → doğru hâl eki.
 *
 * Yalnızca yiyecek ve eşyalar sorulur: zaman isimleri (ponoć, godina...) de
 * isim ama "Imam ponoć" anlamsız bir cümle. Dikkat dağıtıcılar aynı ismin
 * başka ekleri (bkz. accusativeDistractors).
 */
/**
 * Akuzatif sorusunun fiili ismin türüne göre seçilir: "Kupujem majicu" doğal,
 * "Kupujem brata" saçma. Vücut bölümleri, zaman isimleri (ponoć, jesen) ve
 * soyut kelimeler hiç sorulmaz — "Imam ponoć" gibi anlamsız cümle kurarlar.
 */
/** Kalıptaki `{p}` yerine yerin edatı gelir (u / na, iz / sa). Edatsız kalıpta etkisiz. */
function withPreposition(frame: string, preposition: string): string {
  return frame.replace('{p}', preposition);
}

/** Sorunun bütün olası cümleleri (tek `___`); seçim rastgele olduğu için test buradan doğrular. */
export function accusativeFrames(word: VocabularyItem, kind: AccusativeKind): string[] {
  return ACCUSATIVE_FRAMES_BY_KIND[kind].map((frame) => withPreposition(frame, locativePreposition(word.id)));
}

export function accusativeKind(word: VocabularyItem): AccusativeKind | null {
  if (NEW_THING_IDS.has(word.id)) return 'thing';
  if (NEW_PERSON_IDS.has(word.id)) return 'person';
  if (word.category === 'food' || word.category === 'objects' || word.category === 'produce') return 'thing';
  if (word.category === 'jobs') return word.tags.includes('person') ? 'person' : 'place';
  if (word.category === 'body' && word.tags.includes('clothes')) return 'thing';
  if (word.category === 'family') return 'person';
  if (word.category === 'places') return 'place';
  return null;
}

type NounInfo = NonNullable<ReturnType<typeof getNounGender>>;

/** Aynı ismin beş hâldeki doğru biçimleri: hâl sorusunun en güçlü çeldiricileri. */
export function otherCaseForms(word: VocabularyItem, noun: NounInfo): string[] {
  const n = word.serbian;
  return [toAccusative(n, noun), toLocative(n, noun), toGenitive(n, noun), toInstrumental(n, noun), toDative(n, noun)].map((form) =>
    form.toLowerCase(),
  );
}

function buildAccusativeQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const kind = accusativeKind(word);
  if (!kind) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;

  const correctAnswer = toAccusative(word.serbian, noun).toLowerCase();
  const naive = accusativeDistractors(word.serbian, correctAnswer);
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive,
    // "-u her şeye" yanılgısı bilinçli tuzak olarak kalır (çoğul-only "vrata" → "vratu").
    traps: naive.slice(0, 1),
  });
  if (distractors.length < 2) return null;

  const frames = accusativeFrames(word, kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('acc'),
    type: 'accusative',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainAccusative(t, word.serbian, noun),
  };
}

/**
 * Lokativ sorusu iki kalıpla sorulur: yer isimleri "Gde?" sorusunun cevabı
 * olarak edatıyla ("Ja sam u ___", "Pekar radi u ___"), öteki isimler konu
 * olarak ("Pričamo o ___"). Zaman, vücut ve hava isimleri sorulmaz.
 */
export function locativeKind(word: VocabularyItem): 'place' | 'topic' | null {
  if (word.category === 'places' || SITUATION_PLACE_IDS.has(word.id)) return 'place';
  if (word.category === 'jobs') return word.tags.includes('place') ? 'place' : 'topic';
  if (word.category === 'food' || word.category === 'objects' || word.category === 'produce' || word.category === 'family') {
    return 'topic';
  }
  if (word.category === 'body' && word.tags.includes('clothes')) return 'topic';
  if (NEW_THING_IDS.has(word.id) || NEW_TOPIC_IDS.has(word.id) || NEW_PERSON_IDS.has(word.id)) return 'topic';
  return null;
}

/**
 * Lokativ sorusunun bütün olası cümleleri: yer için kalıp bankası + orada
 * çalışan meslekler ("Pekar radi u ___."), konu için "o ___" kalıpları. Ayrı ve
 * dışa açık, çünkü seçim rastgele; test buradan doğrular.
 */
export function locativeFrames(word: VocabularyItem, kind: 'place' | 'topic'): string[] {
  if (kind === 'topic') return [...LOCATIVE_TOPIC_FRAMES];
  const preposition = locativePreposition(word.id);
  const workers = INITIAL_VOCABULARY.filter((item) => workersAt(word.id).includes(item.id)).map((worker) => `${worker.serbian} radi {p} ___.`);
  return [...LOCATIVE_PLACE_FRAMES, ...workers].map((frame) => withPreposition(frame, preposition));
}

function buildLocativeQuestion(word: VocabularyItem, t: Messages, { topics = true }: { topics?: boolean } = {}): QuizQuestion | null {
  const kind = locativeKind(word);
  if (!kind || (kind === 'topic' && !topics)) return null;
  // İki kelimelik isimde ("Glavno jelo") sıfat da çekilir; şıklar yalnızca ismin ekini değiştirebilir.
  if (word.serbian.includes(' ')) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;

  const correctAnswer = toLocative(word.serbian, noun).toLowerCase();
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive: locativeDistractors(word.serbian, correctAnswer),
  });
  if (distractors.length < 2) return null;

  const frames = locativeFrames(word, kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('loc'),
    type: 'locative',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainLocative(t, word.serbian, noun),
  };
}

/**
 * Genitiv sorusu, ismin türüne göre dört kalıpla sorulur: yokluk ("Nema ___",
 * içecekte "Čaša ___"), köken ("Dolazim iz / sa ___"), birinin yanı ("Idem kod
 * ___") ve süre sınırı ("Radim do ___"). Vücut, hava ve zaman isimleri sorulmaz:
 * "Nema glave" dilbilgisel ama A1'de öğretilecek bir cümle değil.
 */
export type GenitiveKind = 'thing' | 'place' | 'person' | 'day';

export function genitiveKind(word: VocabularyItem): GenitiveKind | null {
  if (WEEKDAY_IDS.has(word.id)) return 'day';
  if (word.category === 'places' || SITUATION_PLACE_IDS.has(word.id)) return 'place';
  if (word.category === 'jobs') return word.tags.includes('place') ? 'place' : 'person';
  if (word.category === 'family' || word.id === 'restaurant_001' || word.id === 'health_001') return 'person';
  if (NEW_PERSON_IDS.has(word.id)) return 'person';
  if (NEW_THING_IDS.has(word.id)) return 'thing';
  if (word.category === 'food' || word.category === 'objects' || word.category === 'produce') return 'thing';
  if (word.category === 'restaurant' && word.id !== 'restaurant_011') return 'thing';
  if (word.category === 'body' && word.tags.includes('clothes')) return 'thing';
  return null;
}

/**
 * Sorunun kalıbı: boşluktan önceki kısım. Ayrı ve dışa açık, çünkü seçim
 * rastgele; test her kalıbı üretimden örneklemeden buradan doğrular.
 */
export function genitiveFrames(word: VocabularyItem, kind: GenitiveKind): string[] {
  if (kind === 'thing') {
    // İçecekte ölçü kalıbı ("Čaša ___.") bankanın yanında, yarı yarıya gelsin diye bankayla eşit ağırlıkta.
    const measure = DRINK_MEASURES[word.id];
    const bank = [...GENITIVE_FRAMES_BY_KIND.thing];
    return measure ? [...bank, ...bank.map(() => `${measure} ___.`)] : bank;
  }
  const preposition = kind === 'place' ? originPreposition(word.id) : '';
  return GENITIVE_FRAMES_BY_KIND[kind].map((frame) => withPreposition(frame, preposition));
}

/** Karışık quizde sorulan genitiv kalıpları: köken, kişi, gün. Yokluk yalnızca konu testinde. */
function isMixedGenitiveKind(kind: GenitiveKind | null): boolean {
  return kind !== null && kind !== 'thing';
}

function buildGenitiveQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const kind = genitiveKind(word);
  if (!kind) return null;
  // İki kelimelik isimde ("Glavno jelo") sıfat da çekilir; şıklar yalnızca ismin ekini değiştirebilir.
  if (word.serbian.includes(' ')) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;

  const correctAnswer = toGenitive(word.serbian, noun).toLowerCase();
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive: genitiveDistractors(word.serbian, correctAnswer),
  });
  if (distractors.length < 2) return null;

  const frames = genitiveFrames(word, kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('gen'),
    type: 'genitive',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainGenitive(t, word.serbian, noun),
  };
}

/**
 * İnstrumental sorusu beş kalıpla sorulur: kişi ("Idem sa ___"), ulaşım ("Idem
 * ___"), araç ("Pišem ___"), eşlik eden yiyecek ("Kafa sa ___") ve konum
 * ("Sedimo za ___"). Kişi dışındakiler kelime kelime seçildi (instrumentalData):
 * "Pišem kašikom" gibi saçma cümle kurulmasın.
 */
export type InstrumentalKind = 'person' | 'transport' | 'tool' | 'pairing' | 'position';

export function instrumentalKind(word: VocabularyItem): InstrumentalKind | null {
  if (TRANSPORT_IDS.has(word.id)) return 'transport';
  if (TOOL_FRAMES[word.id]) return 'tool';
  if (PAIRING_FRAMES[word.id]) return 'pairing';
  if (POSITION_FRAMES[word.id]) return 'position';
  if (word.category === 'family' || word.id === 'restaurant_001' || word.id === 'health_001') return 'person';
  if (word.category === 'jobs' && word.tags.includes('person')) return 'person';
  if (NEW_PERSON_IDS.has(word.id)) return 'person';
  return null;
}

/** Sorunun kalıbı: boşluktan önceki kısım (genitiveFrames ile aynı nedenle dışa açık). */
export function instrumentalFrames(word: VocabularyItem, kind: InstrumentalKind): string[] {
  switch (kind) {
    case 'person':
    case 'transport':
      return [...INSTRUMENTAL_FRAMES_BY_KIND[kind]];
    case 'tool':
      return [`${TOOL_FRAMES[word.id]} ___.`];
    case 'pairing':
      return [`${PAIRING_FRAMES[word.id]} ___.`];
    case 'position':
      return [`${POSITION_FRAMES[word.id]} ___.`];
  }
}

/** Karışık quizde sorulan instrumental kalıpları: kişi ve ulaşım. Öteki üçü yiyecek/eşya quizinde akuzatif ve cinsiyetin yerini kaplardı. */
function isMixedInstrumentalKind(kind: InstrumentalKind | null): boolean {
  return kind === 'person' || kind === 'transport';
}

function buildInstrumentalQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const kind = instrumentalKind(word);
  if (!kind) return null;
  if (word.serbian.includes(' ')) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;

  const correctAnswer = toInstrumental(word.serbian, noun).toLowerCase();
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive: instrumentalDistractors(word.serbian, correctAnswer),
  });
  if (distractors.length < 2) return null;

  const frames = instrumentalFrames(word, kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('ins'),
    type: 'instrumental',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainInstrumental(t, word.serbian, noun),
  };
}

/**
 * Datif sorusu iki kalıpla sorulur: kişi ("Dajem poklon ___", "Pomažem ___",
 * "Pišem pismo ___") ve yön ("Idem prema ___"). Yerler dativeData'da kelime
 * kelime seçili.
 */
export type DativeKind = 'person' | 'toward';

export function dativeKind(word: VocabularyItem): DativeKind | null {
  if (TOWARD_PLACE_IDS.has(word.id)) return 'toward';
  if (EXTRA_PERSON_IDS.has(word.id) || NEW_PERSON_IDS.has(word.id)) return 'person';
  if (word.category === 'family' && word.id !== 'family_001') return 'person';
  if (word.category === 'jobs' && word.tags.includes('person')) return 'person';
  return null;
}

/** Sorunun kalıbı: boşluktan önceki kısım. */
export function dativeFrames(kind: DativeKind): string[] {
  return kind === 'person' ? [...PERSON_FRAMES] : [...TOWARD_FRAMES];
}

function buildDativeQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const kind = dativeKind(word);
  if (!kind) return null;
  if (word.serbian.includes(' ')) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;

  const correctAnswer = toDative(word.serbian, noun).toLowerCase();
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive: dativeDistractors(word.serbian, correctAnswer),
  });
  if (distractors.length < 2) return null;

  const frames = dativeFrames(kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('dat'),
    type: 'dative',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainDative(t, word.serbian, noun),
  };
}

/** Karşılığı verilir, Sırpçası klavyeyle yazılır — tanımak değil hatırlamak. */
const TYPING_MAX_LENGTH = 20;

function buildTypingQuestion(word: VocabularyItem): QuizQuestion | null {
  if (word.serbian.length > TYPING_MAX_LENGTH) return null;
  return {
    id: nextQuestionId('type'),
    type: 'typing',
    word,
    options: [],
    correctAnswer: word.serbian,
  };
}

/** Dinlediğin kelimeyi yaz — yazma sorusunun kulak versiyonu, aynı puanlama. */
function buildDictationQuestion(word: VocabularyItem): QuizQuestion | null {
  if (word.serbian.length > TYPING_MAX_LENGTH) return null;
  return { id: nextQuestionId('dict'), type: 'dictation', word, options: [], correctAnswer: word.serbian };
}

type TileType = 'sentence_order' | 'translate_bank' | 'reverse_bank' | 'listen_order';

/**
 * Kelime bankası soruları — hepsi aynı mekanik (kutucukları sıraya diz),
 * farkı ne gösterildiği ve kutucukların dili:
 *
 * - sentence_order: çeviri cümlesi görünür, Sırpça kutucuklar, dikkat dağıtıcı yok
 * - translate_bank: çeviri cümlesi görünür, Sırpça kutucuklar + 3 fazla kelime
 * - reverse_bank:   Sırpça cümle görünür, arayüz dilinde kutucuklar + 3 fazla kelime
 * - listen_order:   yalnızca ses, Sırpça kutucuklar
 *
 * Fazla kelimeler başka örnek cümlelerden gelir ve büyük harfle başlayan hiçbir
 * kelime seçilmez: cümle başı ya da özel isim (Beogradu, Pazar, Türkiye'den)
 * olsun, büyük harf onu "başka cümleden geldim" diye ele verirdi.
 */
const TILE_DISTRACTOR_COUNT = 3;

/** Unicode harf özellik regex'i (\p{Lu}) Babel/Hermes'te sorunlu; küçük harfe çevirince değişen harf büyüktür. */
function startsUppercase(token: string): boolean {
  const first = token.charAt(0);
  return first !== first.toLowerCase();
}

function tileDistractors(correct: string[], sentences: string[], count: number): string[] {
  const taken = new Set(correct.map((token) => token.toLowerCase()));
  const candidates: string[] = [];
  for (const sentence of shuffle(sentences)) {
    for (const token of tokenizeSentence(sentence)) {
      const key = token.toLowerCase();
      if (taken.has(key) || startsUppercase(token)) continue;
      taken.add(key);
      candidates.push(token);
    }
    if (candidates.length >= count * 3) break;
  }
  return shuffle(candidates).slice(0, count);
}

function buildTileQuestion(word: VocabularyItem, type: TileType, pool: VocabularyItem[], language: AppLanguage): QuizQuestion | null {
  const sentenceOf = (item: VocabularyItem) =>
    type === 'reverse_bank' ? exampleTranslationOf(item, language) : item.exampleSerbianFull;
  const source = sentenceOf(word);
  if (!isOrderableSentence(source)) return null;
  const tokens = tokenizeSentence(source);
  const correctAnswer = joinTokens(tokens);

  const withDistractors = type === 'translate_bank' || type === 'reverse_bank';
  const otherSentences = pool
    .filter((item) => item.id !== word.id)
    .map(sentenceOf);
  const extras = withDistractors ? tileDistractors(tokens, otherSentences, TILE_DISTRACTOR_COUNT) : [];

  // Fazla kelime yoksa karıştırma tesadüfen doğru sırayı verebilir; o zaman
  // soru sorulmamış olur.
  let options = shuffle([...tokens, ...extras]);
  for (let attempt = 0; attempt < 5 && joinTokens(options) === correctAnswer; attempt++) {
    options = shuffle([...tokens, ...extras]);
  }
  if (joinTokens(options) === correctAnswer) return null;

  return { id: nextQuestionId(type), type, word, options, correctAnswer };
}

/**
 * Dinle ve tekrarla: örnek cümle dinletilir, kullanıcı sesli tekrar eder ve
 * söylediğini onaylar. PUANLANMAZ — gerçek telaffuz tanıma native modül ister
 * ve Expo Go'yu kapatırdı. Cevap cümlenin kendisidir; onay onu doldurur.
 */
function buildSpeakQuestion(word: VocabularyItem): QuizQuestion | null {
  if (!isOrderableSentence(word.exampleSerbianFull)) return null;
  return {
    id: nextQuestionId('speak'),
    type: 'speak',
    word,
    options: [],
    correctAnswer: word.exampleSerbianFull,
  };
}

/**
 * Eşleştirme bloğu için sıralama: ilk WORD_MATCH_BLOCK_SIZE kelimenin anlamı (arayüz
 * dilinde) birbirinden farklı olsun. Sözlükte aynı anlamlı çiftler var (Yüz: Sto / Lice,
 * Tatlı: Dezert / Sladak); ikisi aynı bloğa düşünce sağ sütunda iki "Yüz" çıkıyor ve hangisinin
 * hangisi olduğu bilinemiyordu. Aynı anlamlı ikinci kelime atılmaz, sıranın gerisine kayar. Görünüş çiftinin
 * ikinci üyesi de (pisati / napisati, karşılıkları yalnızca "(bitmiş)" notuyla ayrılır) aynı yolla geriye kayar.
 */
export function orderForWordMatch(words: VocabularyItem[], language: AppLanguage): VocabularyItem[] {
  const block: VocabularyItem[] = [];
  const rest: VocabularyItem[] = [];
  const meanings = new Set<string>();
  const pairs = new Set<string>();
  for (const word of words) {
    const meaning = meaningOf(word, language);
    const pair = aspectPairKey(word);
    if (block.length < WORD_MATCH_BLOCK_SIZE && !meanings.has(meaning) && (pair === null || !pairs.has(pair))) {
      block.push(word);
      meanings.add(meaning);
      if (pair !== null) pairs.add(pair);
    } else {
      rest.push(word);
    }
  }
  return [...block, ...rest];
}

function buildWordMatchGroup(blockWords: VocabularyItem[], language: AppLanguage): QuizQuestionGroup {
  const translations = blockWords.map((w) => meaningOf(w, language));
  const questions: QuizQuestion[] = blockWords.map((word) => ({
    id: nextQuestionId('match'),
    type: 'word_match',
    word,
    options: translations,
    correctAnswer: meaningOf(word, language),
  }));
  return { type: 'word_match', questions };
}

/**
 * 12 soruluk bir quiz oturumu üretir: 1 word_match bloğu (4 kelime, 4 soru
 * olarak tek grupta işlenir — sürükle-bırak hepsini aynı anda gösterir) +
 * 8 tekli soru (multiple_choice / pronunciation / fill_blank karışık).
 * Kategori en az 12 farklı kelime içermelidir (mevcut 5 kategorinin hepsi
 * 20-30 kelime ile bu şartı fazlasıyla karşılıyor).
 */
/**
 * Vokativ sorusu seslenme kalıbıyla sorulur: aile samimi kalıplarla
 * ("Zdravo, ___!", "Laku noć, ___!"), öteki kişiler selamlaşma derslerinin
 * kalıplarıyla ("Dobar dan, ___!", "Izvinite, ___!"). Yalnızca tek doğru
 * biçimi olan kişi isimleri sorulur (vocativeData).
 */
export type VocativeKind = 'family' | 'person';

export function vocativeKind(word: VocabularyItem): VocativeKind | null {
  if (!isAskableVocative(word.id)) return null;
  return word.category === 'family' ? 'family' : 'person';
}

export function vocativeFrames(kind: VocativeKind): string[] {
  return kind === 'family' ? [...VOCATIVE_FAMILY_FRAMES] : [...VOCATIVE_PERSON_FRAMES];
}

function buildVocativeQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const kind = vocativeKind(word);
  if (!kind) return null;
  const noun = getNounGender(word.id, word.serbian, word.category);
  if (!noun) return null;
  const input = vocativeInput(word.id, noun);

  const correctAnswer = toVocative(word.serbian, input).toLowerCase();
  const distractors = caseDistractors({
    correct: correctAnswer,
    nominative: word.serbian,
    otherForms: otherCaseForms(word, noun),
    naive: vocativeDistractors(word.serbian, correctAnswer),
  });
  if (distractors.length < 2) return null;

  const frames = vocativeFrames(kind);
  const frame = frames[Math.floor(Math.random() * frames.length)];
  return {
    id: nextQuestionId('voc'),
    type: 'vocative',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame,
    explanation: explainVocative(t, word.serbian, input),
  };
}

/**
 * Zamir sorusu: kalıptaki boşluğa zamirin doğru biçimi. Üç tür:
 * - `short`: fiilin nesnesi / "kime?", kısa biçim ikinci yerde (Volim te, Dajem ti poklon);
 * - `long`: edattan sonra uzun biçim (Idem kod nje, sa tobom, o njemu);
 * - `order`: iki kısa zamir yan yana, datif önce (Dajem ti ga).
 * Zamir kelime listesinde olmadığı için soru `pronounAsWord` sahte kaydını taşır.
 */
export type PronounKind = 'short' | 'long' | 'order';

export function buildPronounQuestion(id: PronounId, frame: PronounFrame, t: Messages): QuizQuestion | null {
  if (!canAskInFrame(id, frame)) return null;
  const correctAnswer = pronounForm(id, frame.case, frame.form);
  const distractors = shuffle(pronounDistractors(id, frame)).slice(0, 3);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('pronoun'),
    type: 'pronoun',
    word: pronounAsWord(id),
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame.sentence,
    explanation: explainPronoun(t, id, frame),
  };
}

export function buildPronounOrderQuestion(id: PronounId, frame: PronounOrderFrame, t: Messages): QuizQuestion | null {
  if (!canAskInFrame(id, frame)) return null;
  const correctAnswer = giveItCluster(id);
  const distractors = giveItDistractors(id);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('pronoun'),
    type: 'pronoun',
    word: pronounAsWord(id),
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame.sentence,
    explanation: explainGiveIt(t, id),
  };
}

/**
 * (zamir, kalıp) çiftlerinden `count` soru: önce her zamir ve her kalıp en
 * fazla bir kez, yetmezse tekrar serbest. Aynı zamiri art arda sormak
 * tabloyu değil tek satırı öğretirdi.
 */
function pronounQuestions<F extends { sentence: string; exclude: PronounId[] }>(
  frames: F[],
  count: number,
  build: (id: PronounId, frame: F) => QuizQuestion | null,
): QuizQuestion[] {
  const pairs = shuffle(frames.flatMap((frame) => ASKED_PRONOUN_IDS.map((id) => ({ id, frame }))));
  const questions: QuizQuestion[] = [];
  const usedIds = new Set<PronounId>();
  const usedFrames = new Set<string>();
  for (const strict of [true, false]) {
    for (const { id, frame } of pairs) {
      if (questions.length >= count) return questions;
      if (strict && (usedIds.has(id) || usedFrames.has(frame.sentence))) continue;
      if (questions.some((question) => question.word.id === `pronoun_${id}` && question.contextSentence === frame.sentence)) continue;
      const question = build(id, frame);
      if (!question) continue;
      usedIds.add(id);
      usedFrames.add(frame.sentence);
      questions.push(question);
    }
  }
  return questions;
}

/**
 * Sayı + isim sorusu: "Imam pet ___." → stolova. Kalıp, isim ve sayı
 * countData'dan; kalıp yalnızca kendi isimleri ve sayılarıyla kurulur.
 */
export function buildCountQuestion(frame: CountFrame, wordId: string, n: number, t: Messages): QuizQuestion | null {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const item = countNounFor(wordId);
  if (!word || !item || !frame.ids.includes(wordId) || !frame.numbers.includes(n)) return null;
  const correctAnswer = countedNoun(n, item);
  const distractors = shuffle(countDistractors(n, item)).slice(0, 3);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('count'),
    type: 'count',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: fillCountFrame(frame.template, n, item.genitive.gender),
    explanation: explainCount(t, n, item),
  };
}

/**
 * Sayı konu testinde her biçimden kaç soru (toplam GRAMMAR_QUIZ_LENGTH).
 * Çoğul genitif en çok: yeni kural o; içinden en az biri 11-14 tuzağı.
 */
export const COUNT_QUIZ_MIX: Record<CountForm, number> = { nominative: 2, paucal: 4, genitive_plural: 6 };

/** Her biçimden COUNT_QUIZ_MIX kadar soru; her isim bir kez, 11-14 en az bir kez. */
function countQuestions(t: Messages): QuizQuestion[] {
  const triples = shuffle(
    COUNT_FRAMES.flatMap((frame) => frame.ids.flatMap((id) => frame.numbers.map((n) => ({ frame, id, n })))),
  );
  const isTeen = (n: number) => n % 100 >= 11 && n % 100 <= 14;
  // Tuzak önce sırada: 11-14'lü bir üçlü başa alınır, ötekiler karışık kalır.
  const teenIndex = triples.findIndex(({ n }) => isTeen(n));
  if (teenIndex > 0) triples.unshift(...triples.splice(teenIndex, 1));
  const left: Record<CountForm, number> = { ...COUNT_QUIZ_MIX };
  const usedIds = new Set<string>();
  const questions: QuizQuestion[] = [];
  for (const { frame, id, n } of triples) {
    const form = countForm(n);
    if (left[form] <= 0 || usedIds.has(id)) continue;
    const question = buildCountQuestion(frame, id, n, t);
    if (!question) continue;
    left[form] -= 1;
    usedIds.add(id);
    questions.push(question);
  }
  return questions;
}

/**
 * Olumsuzluk / soru sorusu: "Ja ___ umoran." → nisam, "___ vi srpski?" →
 * Govorite li, "Gde ___?" → si. Kalıp, fiil ve kişi negationData'dan;
 * soru fiilin kelime kaydını taşır (pill'de fiil ve anlamı görünür).
 */
export function buildNegationQuestion(frame: NegationSlot, t: Messages): QuizQuestion | null {
  const word = INITIAL_VOCABULARY.find((item) => item.id === frame.verbId);
  if (!word) return null;
  const correctAnswer = negationAnswer(frame);
  const distractors = shuffle(negationDistractors(frame)).slice(0, 3);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('negation'),
    type: 'negation',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame.sentence,
    explanation: explainNegation(t, frame),
  };
}

/**
 * Olumsuzluk konu testinde her türden kaç soru (toplam GRAMMAR_QUIZ_LENGTH).
 * Olumsuz biçim en çok; "da li" yalnızca bir: asıl tuzak (se'nin yeri) tek
 * soruda görülür, kalıp havuzu da küçük.
 */
export const NEGATION_QUIZ_MIX: Record<NegationKind, number> = { negative: 5, li: 3, da_li: 1, wh: 3 };

/** Her türden NEGATION_QUIZ_MIX kadar soru; her kalıp en fazla bir kez. */
function negationQuestions(t: Messages): QuizQuestion[] {
  return (Object.keys(NEGATION_QUIZ_MIX) as NegationKind[]).flatMap((kind) => {
    const questions: QuizQuestion[] = [];
    for (const frame of shuffle(NEGATION_FRAMES.filter((item) => item.kind === kind))) {
      if (questions.length >= NEGATION_QUIZ_MIX[kind]) break;
      const question = buildNegationQuestion(frame, t);
      if (question) questions.push(question);
    }
    return questions;
  });
}

/**
 * Çoğul sorusu: "Ovo su ___." → stolovi, "Vidim ___." → stolove. Kalıp ve
 * isim pluralData'dan; kalıp yalnızca kendi isimleriyle kurulur.
 */
export function buildPluralQuestion(
  frame: PluralFrame,
  wordId: string,
  t: Messages,
  distractorsOf: typeof pluralDistractors = pluralDistractors,
): QuizQuestion | null {
  const word = INITIAL_VOCABULARY.find((item) => item.id === wordId);
  const item = pluralNounFor(wordId);
  if (!word || !item || !frame.ids.includes(wordId)) return null;
  const correctAnswer = toPlural(item.noun, item.plural)[frame.case];
  const distractors = shuffle(distractorsOf(item, frame.case)).slice(0, 3);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('plural'),
    type: 'plural',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame.template,
    explanation: explainPlural(t, item, frame.case),
  };
}

/**
 * Çoğul konu testinde her hâlden kaç soru (toplam GRAMMAR_QUIZ_LENGTH).
 * Akuzatif biraz daha çok: yeni olan (-e, ses değişimi yok) orada.
 */
export const PLURAL_QUIZ_MIX: Record<DirectPluralCase, number> = { nominative: 5, accusative: 7 };
/** En az bu kadar eril soru: dişil ve nötrde yalın = akuzatif, fark erilde. */
export const PLURAL_QUIZ_MIN_MASCULINE = 6;
/** Ses değişimi tuzağı (učenici / učenike, zadaci / zadatke): en az bir soru. */
export const PLURAL_SIBILARIZATION_IDS: readonly string[] = ['schoolwork_001', 'schoolwork_007'];

const isMasculinePlural = (id: string) => {
  const item = pluralNounFor(id);
  return item !== undefined && item.plural.gender === 'm' && !/a$/i.test(item.noun);
};

/**
 * Aşamalı seçim: her aşama kendi sınırı kadar (kalıp, isim) çifti alır,
 * her hâlden `mix` kadar, her isim bir kez.
 */
function stagedPluralQuestions(
  t: Messages,
  frames: PluralFrame[],
  mix: Partial<Record<PluralCase, number>>,
  stages: { matches: (id: string, frame: PluralFrame) => boolean; limit: number }[],
): QuizQuestion[] {
  const pairs = shuffle(frames.flatMap((frame) => frame.ids.map((id) => ({ frame, id }))));
  const left: Partial<Record<PluralCase, number>> = { ...mix };
  const usedIds = new Set<string>();
  const questions: QuizQuestion[] = [];
  for (const { matches, limit } of stages) {
    let taken = 0;
    for (const { frame, id } of pairs) {
      if (taken >= limit || questions.length >= GRAMMAR_QUIZ_LENGTH) break;
      if ((left[frame.case] ?? 0) <= 0 || usedIds.has(id) || !matches(id, frame)) continue;
      const question = buildPluralQuestion(frame, id, t);
      if (!question) continue;
      left[frame.case] = (left[frame.case] ?? 0) - 1;
      usedIds.add(id);
      questions.push(question);
      taken += 1;
    }
  }
  return shuffle(questions);
}

/**
 * Her hâlden PLURAL_QUIZ_MIX kadar soru, her isim bir kez. Önce bir ses
 * değişimi ve bir düzensiz çoğul, sonra eril isimler, sonra geri kalanı.
 */
function pluralQuestions(t: Messages): QuizQuestion[] {
  return stagedPluralQuestions(t, PLURAL_FRAMES, PLURAL_QUIZ_MIX, [
    { matches: (id) => PLURAL_SIBILARIZATION_IDS.includes(id), limit: 1 },
    { matches: (id) => pluralNounFor(id)?.plural.override !== undefined, limit: 1 },
    { matches: isMasculinePlural, limit: PLURAL_QUIZ_MIN_MASCULINE },
    { matches: () => true, limit: GRAMMAR_QUIZ_LENGTH },
  ]);
}

/**
 * Datif-lokativ / instrumental konu testinde her hâlden kaç soru. Datif ve
 * lokativ tek biçim ama dört kalıp (Pomažem, Dajem poklone, Pričamo o,
 * Živimo u), instrumental iki kalıp.
 */
export const PLURAL_OBLIQUE_QUIZ_MIX: Record<ObliquePluralCase, number> = { dativeLocative: 7, instrumental: 5 };
/** Toplu çoğul (braći / braćom, deci / decom): en az bir soru, tek ayrılan biçim. */
export const PLURAL_COLLECTIVE_IDS: readonly string[] = ['family_005', 'family_011'];
/** En az bu kadar -ama sorusu (-a'lı dişil): eril -ima ile karıştırılmasın. */
export const PLURAL_OBLIQUE_MIN_FEMININE_A = 3;

/**
 * Önce bir toplu çoğul instrumentalde (sa decom: *sa decima tuzağı), bir
 * ses değişimi (učenicima, zadacima), en az üç -ama, sonra instrumental
 * (kişi isimleri datifte tükenmesin), sonra geri kalanı.
 */
function pluralObliqueQuestions(t: Messages): QuizQuestion[] {
  const isFeminineA = (id: string) => {
    const item = pluralNounFor(id);
    return item !== undefined && !item.plural.override && item.plural.gender !== 'n' && /a$/i.test(item.noun);
  };
  return stagedPluralQuestions(t, PLURAL_OBLIQUE_FRAMES, PLURAL_OBLIQUE_QUIZ_MIX, [
    { matches: (id, frame) => PLURAL_COLLECTIVE_IDS.includes(id) && frame.case === 'instrumental', limit: 1 },
    { matches: (id) => PLURAL_SIBILARIZATION_IDS.includes(id), limit: 1 },
    { matches: isFeminineA, limit: PLURAL_OBLIQUE_MIN_FEMININE_A },
    // Instrumental kalıpları yalnızca kişi + psi alır; datif kişileri bitirmeden önce doldurulur
    // (yoksa ~%0,5 testte 12 yerine 11 soru çıkıyordu).
    { matches: (_id, frame) => frame.case === 'instrumental', limit: GRAMMAR_QUIZ_LENGTH },
    { matches: () => true, limit: GRAMMAR_QUIZ_LENGTH },
  ]);
}

/**
 * Çoğul sıfat sorusu: "Ovo su ___ telefoni." → novi. İsim çoğulu kuraldan,
 * sıfat biçimi `agreeAdjectivePlural`'dan; çift ve kalıp elle (adjectiveData).
 * Şıklar: yalında üç cins + tekil (nov); akuzatifte yalın biçimler (*novi
 * krevete); -im hâlinde yalın, akuzatif ve ismin ekini sıfata taşımak
 * (*novima filmovima).
 */
export function buildAdjectivePluralQuestion(item: AdjectivePluralItem, t: Messages): QuizQuestion | null {
  const solved = solveAdjectivePlural(item);
  if (!solved) return null;
  const { forms, singular, gender, answer: correctAnswer, nounText } = solved;
  const candidates =
    item.case === 'nominative'
      ? [forms.nominative.m, forms.nominative.f, forms.nominative.n, singular[gender]]
      : item.case === 'accusative'
        ? [forms.accusative[gender], forms.nominative.m, forms.nominative.f, forms.nominative.n]
        : [forms.oblique, `${forms.oblique}a`, forms.nominative[gender], forms.accusative[gender]];
  const wrong = [...new Set(candidates)].filter((form) => form !== correctAnswer);
  if (wrong.length < 2) return null;
  const copy = t.grammar.adjectivePlural;
  const phrase = `${correctAnswer} ${nounText}`;
  const explanation =
    item.case === 'oblique'
      ? copy.oblique(phrase)
      : item.case === 'accusative' && gender === 'm'
        ? copy.accusative(`${forms.nominative.m} ${solved.nounNominative}`, phrase)
        : copy.nominative(nounText, t.grammar.genderLabel[gender], phrase) +
          (gender === 'n' && singular.n.endsWith('e') ? ` ${copy.palatal(singular.n, forms.nominative.n)}` : '');
  return {
    id: nextQuestionId('adjpl'),
    type: 'adjective',
    word: solved.adjective,
    options: shuffle([correctAnswer, ...shuffle(wrong).slice(0, 3)]),
    correctAnswer,
    contextSentence: solved.template,
    explanation,
  };
}

/** Çoğul sıfat konu testinde her hâlden kaç soru (toplam GRAMMAR_QUIZ_LENGTH). */
export const ADJECTIVE_PLURAL_QUIZ_MIX: Record<AdjectivePluralCase, number> = { nominative: 5, accusative: 4, oblique: 3 };

/**
 * Her hâlden ADJECTIVE_PLURAL_QUIZ_MIX kadar; önce bir palatal sonrası nötr
 * (sveža jaja: *sveže). Eril akuzatif (stare filmove: *stari) veriden
 * garanti: dişil/nötr akuzatif çifti, akuzatif sorusu sayısından az (test).
 */
function adjectivePluralQuestions(t: Messages): QuizQuestion[] {
  const items = shuffle(ADJECTIVE_PLURAL_ITEMS);
  const isPalatalNeuter = (item: AdjectivePluralItem) => item.adjectiveId === 'qualities_041';
  const left: Record<AdjectivePluralCase, number> = { ...ADJECTIVE_PLURAL_QUIZ_MIX };
  const used = new Set<AdjectivePluralItem>();
  const questions: QuizQuestion[] = [];
  for (const [matches, limit] of [
    [isPalatalNeuter, 1],
    [() => true, GRAMMAR_QUIZ_LENGTH],
  ] as const) {
    let taken = 0;
    for (const item of items) {
      if (taken >= limit || questions.length >= GRAMMAR_QUIZ_LENGTH) break;
      if (left[item.case] <= 0 || used.has(item) || !matches(item)) continue;
      const question = buildAdjectivePluralQuestion(item, t);
      if (!question) continue;
      left[item.case] -= 1;
      used.add(item);
      questions.push(question);
      taken += 1;
    }
  }
  return shuffle(questions);
}

/**
 * Karşılaştırma sorusu: "Ova kafa je ___ od one." → bolja, "Ovo je ___ plaža na svetu." → najlepša.
 * Cümle elle (comparisonData), biçim kuraldan; pill'de yalın sıfat görünür.
 */
export function buildComparisonQuestion(item: ComparisonItem, t: Messages): QuizQuestion | null {
  const solved = solveComparison(item);
  if (!solved || solved.distractors.length < 2) return null;
  const copy = t.grammar.comparison;
  const base = solved.adjective.forms.m;
  const { comparative } = solved.adjective;
  const formation = comparative.endsWith('iji') ? copy.regular(base, comparative) : copy.irregular(base, comparative);
  return {
    id: nextQuestionId('cmp'),
    type: 'comparison',
    word: solved.adjective.word,
    options: shuffle([solved.answer, ...shuffle(solved.distractors).slice(0, 3)]),
    correctAnswer: solved.answer,
    contextSentence: item.sentence,
    explanation: `${formation} ${item.degree === 'superlative' ? copy.superlative(comparative, `naj${comparative}`) : copy.agreement}`,
  };
}

/** "Voz je brži ___ autobusa." → od; "Danas je toplije ___ juče." → nego. */
function buildComparisonLinkQuestion(item: ComparisonLinkItem, t: Messages): QuizQuestion | null {
  const word = INITIAL_VOCABULARY.find((entry) => entry.id === item.adjectiveId);
  if (!word) return null;
  return {
    id: nextQuestionId('cmplink'),
    type: 'comparison',
    word,
    options: shuffle([...COMPARISON_LINK_OPTIONS]),
    correctAnswer: item.answer,
    contextSentence: item.sentence,
    explanation: t.grammar.comparison[item.answer],
  };
}

export const isComparisonLinkQuestion = (question: QuizQuestion): boolean =>
  (COMPARISON_LINK_OPTIONS as readonly string[]).includes(question.correctAnswer);

function comparisonPool(t: Messages): QuizQuestion[] {
  return shuffle([
    ...COMPARISON_ITEMS.map((item) => buildComparisonQuestion(item, t)),
    ...COMPARISON_LINK_ITEMS.map((item) => buildComparisonLinkQuestion(item, t)),
  ]).filter((question): question is QuizQuestion => question !== null);
}

/** Konu testinde dağılım (toplam GRAMMAR_QUIZ_LENGTH): karşılaştırma, üstünlük, od / nego. */
export const COMPARISON_QUIZ_MIX = { comparative: 6, superlative: 4, link: 2 } as const;

function comparisonQuestions(t: Messages): QuizQuestion[] {
  const used = new Set<string>();
  const left: Record<keyof typeof COMPARISON_QUIZ_MIX, number> = { ...COMPARISON_QUIZ_MIX };
  return comparisonPool(t).filter((question) => {
    const kind = isComparisonLinkQuestion(question) ? 'link' : question.correctAnswer.startsWith('naj') ? 'superlative' : 'comparative';
    // Aynı sıfat bir testte iki kez sorulmaz; od / nego sorusu sıfatın biçimini sormadığı için sayılmaz.
    if (left[kind] <= 0 || (kind !== 'link' && used.has(question.word.id))) return false;
    left[kind] -= 1;
    if (kind !== 'link') used.add(question.word.id);
    return true;
  });
}

/**
 * Hâllerde sıfat + isim sorusu: "Živim u ___. (nov stan)" → novom stanu.
 * İsim öteki modüllerin kuralından, niteleyen sıfat kuralından ya da elle
 * yazılmış zamir tablosundan; öbek ve kalıp elle (caseAgreementData).
 * Şıklarda isim hep doğru, yalnızca niteleyenin eki yanlış: öğretilen şey
 * sıfatın isme uyması.
 */
export function buildAgreementQuestion(item: AgreementItem, t: Messages): QuizQuestion | null {
  const solved = solveAgreement(item);
  if (!solved || solved.distractors.length < 2) return null;
  const copy = t.grammar.caseAgreement;
  const ending = copy.ending[item.case][solved.gender === 'f' ? 'f' : 'mn'];
  const animateNote = item.case === 'accusative' && solved.gender === 'm' ? ` ${solved.animate ? copy.animate : copy.inanimate}` : '';
  return {
    id: nextQuestionId('agr'),
    type: 'adjective',
    word: solved.noun,
    options: shuffle([solved.answer, ...shuffle(solved.distractors).slice(0, 3)]),
    correctAnswer: solved.answer,
    contextSentence: `${solved.template} (${solved.nominative})`,
    explanation: copy.explain(copy.caseName[item.case], solved.nominative, solved.answer, ending) + animateNote,
  };
}

/** Hâllerde sıfat konu testinde her hâlden en az kaç soru. */
export const CASE_AGREEMENT_QUIZ_MIN_PER_CASE = 2;

/** Her hâlden CASE_AGREEMENT_QUIZ_MIN_PER_CASE öbek, kalanı rastgele; aynı öbek iki kez gelmez. */
export function pickAgreementItems(): AgreementItem[] {
  const items = shuffle(AGREEMENT_ITEMS);
  const cases: AgreementCase[] = ['accusative', 'genitive', 'dative', 'locative', 'instrumental'];
  const chosen = cases.flatMap((agreementCase) => items.filter((item) => item.case === agreementCase).slice(0, CASE_AGREEMENT_QUIZ_MIN_PER_CASE));
  const rest = items.filter((item) => !chosen.includes(item)).slice(0, GRAMMAR_QUIZ_LENGTH - chosen.length);
  return [...chosen, ...rest];
}

function caseAgreementQuestions(t: Messages): QuizQuestion[] {
  return pickAgreementItems().flatMap((item) => buildAgreementQuestion(item, t) ?? []);
}

/** Zamir konu testinde her türden kaç soru (toplam GRAMMAR_QUIZ_LENGTH). */
export const PRONOUN_QUIZ_MIX: Record<PronounKind, number> = { short: 5, long: 5, order: 2 };

/**
 * Gelecek zaman sorusu iki türlüdür:
 * - `auxiliary`: "Ona ___ raditi" — kişiye göre kısa biçim (ću/ćeš/će…);
 *   şıklar öteki kişilerin kısa biçimleri.
 * - `fused`: "___ sutra. (mi)" — fiil başta, kaynaşık biçim (radićemo);
 *   şıklar öteki kişilerin kaynaşık biçimleri + aynı kişinin şimdiki zamanı
 *   (radimo: "zaman karıştı" tuzağı).
 * Dönüşlü fiiller yardımcı türünde sorulmaz (klitik sırası: "ću se"); hteti ve
 * moći hiç sorulmaz ("ja ću hteti" A1'de tuhaf).
 */
export type FutureKind = 'auxiliary' | 'fused';
const FUTURE_SKIP_IDS = new Set(['verbs_024', 'verbs_026']);

/**
 * Kısa kalıpta ("Ona ___ raditi sutra.", "___ sutra. (mi)") sorulan fiiller:
 * tümleçsiz de doğal duranlar, elle seçildi. Kural yok, bilinçli: geçişlilik
 * veride tutulmuyor ve "Kupovaćemo sutra" doğalken "Tešićemo sutra" değil.
 * Listede olmayan fiil (morati, tešiti, čekati…) kısa kalıpta sorulmaz;
 * sınavda kendi örnek cümlesiyle sorulur (`buildFutureExamQuestion`).
 */
const FUTURE_FRAME_VERB_IDS: ReadonlySet<string> = new Set([
  'verbs_003', // Ići
  'verbs_006', // Spavati
  'verbs_007', // Raditi
  'verbs_013', // Učiti
  'verbs_014', // Čitati
  'verbs_015', // Pisati
  'verbs_034', // Putovati
  'verbs_039', // Kuvati
  'verbs_040', // Plivati
  'actions_001', // Trčati
  'actions_002', // Hodati
  'actions_003', // Šetati
  'actions_004', // Voziti
  'actions_005', // Leteti
  'verbs_020', // Igrati se
  'verbs_021', // Doći
  'verbs_022', // Videti se
  'actions_023', // Pevati
  'actions_024', // Plesati
  'actions_025', // Crtati
  'actions_026', // Svirati
  'actions_027', // Odmarati se
  'actions_029', // Ostati
  'actions_030', // Vratiti se
  'actions_033', // Otići
  'actions_046', // Vežbati
  'actions_047', // Studirati
  'actions_048', // Doručkovati
  'actions_049', // Ručati
  'actions_050', // Večerati
  'moreverbs_027', // Kupati se
  'moreverbs_010', // Seliti se
  'moreverbs_007', // Slaviti
  'actions_010', // Čistiti
  'moreverbs_013', // Usisavati
  'moreverbs_014', // Peglati
  'moreverbs_044', // Kasniti
  'directions_029', // Stići
  'directions_034', // Pešačiti
  'routine_027', // Izlaziti
  'actions_008', // Tuširati se
  'verbs_019', // Kupovati
]);

export function canAskFuture(word: VocabularyItem, kind: FutureKind): boolean {
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id);
  if (!entry || FUTURE_SKIP_IDS.has(word.id)) return false;
  if (kind === 'auxiliary' && entry.infinitive.includes(' ')) return false;
  return fusedFuture(entry.wordId, entry.infinitive, 'ja') !== null;
}

/** Kısa kalıplı gelecek zaman sorusu sorulabilir mi: biçim kuralı + tümleçsiz doğallık listesi. */
export function canAskFutureFrame(word: VocabularyItem, kind: FutureKind): boolean {
  return FUTURE_FRAME_VERB_IDS.has(word.id) && canAskFuture(word, kind);
}

function buildFutureQuestion(word: VocabularyItem, t: Messages, kind: FutureKind): QuizQuestion | null {
  if (!canAskFutureFrame(word, kind)) return null;
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id)!;
  const personLabel = PERSONS[Math.floor(Math.random() * PERSONS.length)];
  const person = personLabel.person;
  const pronoun = personLabel.pronoun.split('/')[0];
  const infinitive = entry.infinitive.toLowerCase();

  let correctAnswer: string;
  let candidates: string[];
  let contextSentence: string;
  if (kind === 'auxiliary') {
    correctAnswer = futureAuxiliary(person);
    candidates = PERSONS.map((item) => futureAuxiliary(item.person));
    contextSentence = `${pronoun[0].toUpperCase()}${pronoun.slice(1)} ___ ${infinitive} sutra.`;
  } else {
    correctAnswer = fusedFuture(entry.wordId, entry.infinitive, person)!;
    candidates = [
      ...PERSONS.map((item) => fusedFuture(entry.wordId, entry.infinitive, item.person) ?? ''),
      entry.forms[person],
    ];
    contextSentence = `___ sutra. (${pronoun})`;
  }
  const distractors = shuffle(Array.from(new Set(candidates)).filter((form) => form && form !== correctAnswer)).slice(0, 3);
  if (distractors.length < 2) return null;

  return {
    id: nextQuestionId('fut'),
    type: 'future',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence,
    explanation: explainFuture(t, entry.wordId, entry.infinitive, person, kind),
  };
}

export interface QuizGenerationOptions {
  /**
   * Şıkların, çeviri kutucuklarının ve açıklamaların dili. Varsayılan Türkçe;
   * ekranlar `buildQuizOptions` üzerinden profildeki dili geçirir.
   */
  language?: AppLanguage;
  /**
   * Kiril okuma sorusu eklensin mi. Varsayılan false: alfabe tercihi Latin olan
   * kullanıcı Kiril'i hiç görmemiştir, ona bu soruyu sormak cezalandırma olur.
   * QuizScreen tercihi okuyup geçirir.
   */
  includeScriptMatch?: boolean;
  /**
   * Fiil çekimi sorusu eklensin mi. Yalnızca kelime havuzu çekimi olan fiil
   * içeriyorsa anlamlı — QuizScreen kategoriye bakıp karar verir.
   */
  includeConjugation?: boolean;
  /** İsim cinsiyeti sorusu eklensin mi (kelime havuzunda isim varsa). */
  includeGender?: boolean;
  /** Geçmiş zaman sorusu eklensin mi (kelime havuzunda çekimi olan fiil varsa). */
  includePastTense?: boolean;
  /** Akuzatif sorusu eklensin mi (kelime havuzunda yiyecek/eşya ismi varsa). */
  includeAccusative?: boolean;
  /** Lokativ sorusu eklensin mi (kelime havuzunda yer ismi varsa). */
  includeLocative?: boolean;
  /** Genitiv sorusu eklensin mi (kelime havuzunda yokluk/köken kalıbına uyan isim varsa). */
  includeGenitive?: boolean;
  /** İnstrumental sorusu eklensin mi (kelime havuzunda kişi ya da taşıt ismi varsa). */
  includeInstrumental?: boolean;
  /** Datif sorusu eklensin mi (kelime havuzunda kişi ismi varsa). */
  includeDative?: boolean;
  /**
   * Vokativ sorusu eklensin mi: yalnızca selamlaşmalar ve seslenilebilen kişiler
   * birlikteyse (28. ünite tekrarı). 1. ünitenin selamlaşmalarında vokativ
   * henüz öğretilmedi, aile ünitesinde selam kalıbı yok.
   */
  includeVocative?: boolean;
  /** Sıfat uyumu sorusu eklensin mi (kelime havuzunda sıfat varsa). */
  includeAdjective?: boolean;
  /**
   * Kelimeye bağlı olmayan konular (zamir, sayı + isim, olumsuzluk, hâllerde sıfat):
   * karışık quizde en fazla biri, bir kez. Yalnızca konunun dersi havuzun en geç
   * dersinden önce geldiyse açılır (bkz. buildQuizOptions, taughtRoutesForWords).
   */
  extraGrammar?: ExtraGrammarType[];
  /** Klavyeyle yazma sorusu. */
  includeTyping?: boolean;
  /** Cümle kurma (kelime sıralama) sorusu. */
  includeSentenceOrder?: boolean;
  /**
   * Genel (gramer dışı) soru tipleri — verilirse includeTyping /
   * includeSentenceOrder yerine bu liste kullanılır. Ders seviyeleri bunu
   * doldurur (bkz. utils/difficulty.ts).
   */
  generalTypes?: QuizQuestionType[];
  /** 4'lü eşleştirme bloğu olsun mu (varsayılan: evet). Seviye 4-5'te yok. */
  includeWordMatch?: boolean;
  /**
   * Çok aşamalı ders oturumu (dinleme → çeviri → dilbilgisi → konuşma → mini
   * quiz). Verilirse soru dağılımı ve tip bayrakları yok sayılır, sıra sabittir
   * (bkz. generateLessonFlow).
   */
  lessonFlow?: boolean;
  /** Konu testinde önceki hâller karışmasın (seviye testi konunun kendisini ölçer). */
  singleTopic?: boolean;
  /** Hâl soruları şıksız sorulsun (seviye 4-5, bkz. utils/difficulty.ts). */
  typeCases?: boolean;
  /** Dilbilgisi dersinin sonundaki konu testi (bkz. generateGrammarQuiz); verilirse kelime havuzu yok sayılır. */
  grammarQuiz?: GrammarRoute;
  /** Quiz sekmesindeki prezent quizi (bkz. generatePresentQuiz); verilirse kelime havuzu yok sayılır. */
  presentQuiz?: boolean;
  /** Diyalog dersinin alıştırması (bkz. generateDialogueQuiz); verilirse kelime havuzu yok sayılır. */
  dialogueId?: string;
  /** Hikâye dersinin alıştırması (bkz. generateStoryQuiz); verilirse kelime havuzu yok sayılır. */
  storyId?: string;
  /** Dinleyerek anlama modunun soruları (bkz. generateListeningStoryQuiz); verilirse kelime havuzu yok sayılır. */
  listeningStoryId?: string;
  /** false: dinleme ve konuşma soruları üretilmez ("Şu an dinleyemiyorum"). */
  audioEnabled?: boolean;
  /** Ders akışında konuşma adımı (false: ücretsiz planın günlük konuşma hakkı bitti). */
  speakingEnabled?: boolean;
  /**
   * Dikkat dağıtıcıların seçileceği havuz. Varsayılan: sorulan kelimelerin
   * kendisi. Zayıf kelime quizinde sorulan kelime az olabilir (4-5); şıklar
   * tüm kelime listesinden seçilmezse 4 şıklı soru kurulamaz.
   */
  distractorPool?: VocabularyItem[];
}

/**
 * Ekranların (kategori quizi, ders quizi, zayıf kelime quizi) ortak seçenek
 * üreticisi. Tek yerde olması bilinçli: `includePastTense` bir kez ekran ile
 * useQuiz arasındaki bir katmanda düşmüş ve geçmiş zaman soruları hiç
 * üretilmemişti — bayrakları katman katman elle taşımak bu hatayı davet ediyor.
 */
export interface QuizOptionSettings {
  language: AppLanguage;
  /** 1-5; seviyesiz quizler DEFAULT_QUIZ_LEVEL. */
  level?: number;
  /** false: "Şu an dinleyemiyorum" — dinleme soruları üretilmez. */
  audioEnabled?: boolean;
  distractorPool?: VocabularyItem[];
  /** false: ücretsiz planın günlük konuşma hakkı bitti — ders akışına konuşma adımı girmez. */
  speakingEnabled?: boolean;
  /** Kelime dersinin ilk oturumu: çok aşamalı akış (bkz. generateLessonFlow). */
  lessonFlow?: boolean;
  /** Dilbilgisi dersinin konu testi. */
  grammarQuiz?: GrammarRoute;
  /** Quiz sekmesindeki prezent quizi. */
  presentQuiz?: boolean;
  /** Diyalog dersinin alıştırması. */
  dialogueId?: string;
  /** Hikâye dersinin alıştırması. */
  storyId?: string;
  /** Dinleyerek anlama modunun soruları. */
  listeningStoryId?: string;
}

export function buildQuizOptions(
  words: VocabularyItem[],
  scriptPreference: ScriptPreference,
  {
    language,
    level = DEFAULT_QUIZ_LEVEL,
    audioEnabled = true,
    speakingEnabled = true,
    distractorPool,
    lessonFlow = false,
    grammarQuiz,
    presentQuiz,
    dialogueId,
    storyId,
    listeningStoryId,
  }: QuizOptionSettings,
): QuizGenerationOptions {
  if (grammarQuiz) return { language, grammarQuiz };
  if (presentQuiz) return { language, presentQuiz };
  if (dialogueId) return { language, audioEnabled, dialogueId };
  if (storyId) return { language, audioEnabled, storyId };
  if (listeningStoryId) return { language, audioEnabled, listeningStoryId };
  if (lessonFlow) return { language, lessonFlow, audioEnabled, speakingEnabled, distractorPool };
  const profile = levelProfile(level, audioEnabled);
  const grammar = profile.includeGrammar;
  const hasVerb = words.some((word) => hasConjugation(word.id));
  return {
    language,
    // Kiril okuma tanıma sorusu; üretim seviyelerinde (4-5) yeri yok.
    includeScriptMatch: scriptPreference !== 'latin' && level <= 3,
    includeConjugation: grammar && hasVerb,
    includePastTense: grammar && hasVerb,
    includeGender: grammar && words.some((word) => getNounGender(word.id, word.serbian, word.category) !== undefined),
    includeAccusative: grammar && words.some((word) => accusativeKind(word) !== null),
    includeLocative: grammar && words.some((word) => locativeKind(word) === 'place'),
    includeGenitive: grammar && words.some((word) => isMixedGenitiveKind(genitiveKind(word))),
    includeInstrumental: grammar && words.some((word) => isMixedInstrumentalKind(instrumentalKind(word))),
    includeDative: grammar && words.some((word) => dativeKind(word) === 'person'),
    includeVocative:
      grammar && words.some((word) => word.category === 'greetings') && words.some((word) => vocativeKind(word) !== null),
    includeAdjective: grammar && words.some((word) => isAdjective(word.id)),
    extraGrammar: grammar ? extraGrammarTypes(words) : [],
    generalTypes: profile.generalTypes,
    includeWordMatch: profile.includeWordMatch,
    typeCases: profile.typeGrammar,
    distractorPool,
  };
}

/**
 * Karışık quiz ve tekrarda kelimeye bağlı olmayan konular (backlog "Karışık quiz'e
 * eksik tipler"). Sayı, olumsuzluk ve hâllerde sıfat yine havuzun bir kelimesiyle
 * kurulur (kalıpta o isim / fiil varsa); zamir kelimeden bağımsızdır, bir kelimenin
 * yerini alır. Konu, dersi havuzun en geç dersinden önce geldiyse açılır.
 */
export type ExtraGrammarType = 'pronoun' | 'count' | 'negation' | 'case_agreement' | 'comparison';

export const EXTRA_GRAMMAR_ROUTE: Record<ExtraGrammarType, GrammarRoute> = {
  pronoun: 'Pronouns',
  count: 'Numbers',
  negation: 'Negation',
  case_agreement: 'CaseAgreement',
  comparison: 'Comparison',
};

function buildMixedPronounQuestion(t: Messages): QuizQuestion | null {
  const build = (id: PronounId, frame: PronounFrame) => buildPronounQuestion(id, frame, t);
  return pronounQuestions(shuffle([...PRONOUN_SHORT_FRAMES, ...PRONOUN_LONG_FRAMES]), 1, build)[0] ?? null;
}

function buildMixedCountQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  for (const frame of shuffle(COUNT_FRAMES.filter((item) => item.ids.includes(word.id)))) {
    for (const n of shuffle(frame.numbers)) {
      const question = buildCountQuestion(frame, word.id, n, t);
      if (question) return question;
    }
  }
  return null;
}

function buildMixedNegationQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const fromExample = buildNegativeExampleQuestion(word, t);
  if (fromExample) return fromExample;
  for (const frame of shuffle(NEGATION_FRAMES.filter((item) => item.verbId === word.id))) {
    const question = buildNegationQuestion(frame, t);
    if (question) return question;
  }
  return null;
}

function buildMixedAgreementQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  for (const item of shuffle(AGREEMENT_ITEMS.filter((entry) => entry.nounId === word.id))) {
    const question = buildAgreementQuestion(item, t);
    if (question) return question;
  }
  return null;
}

/** Havuzdaki kelime yalın sıfat (dobar) ya da karşılaştırma biçimi (bolji) olabilir. */
function comparisonItemsFor(word: VocabularyItem): ComparisonItem[] {
  const id = comparisonBaseId(word) ?? word.id;
  return COMPARISON_ITEMS.filter((item) => item.adjectiveId === id);
}

function buildMixedComparisonQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const [item] = shuffle(comparisonItemsFor(word));
  return item ? buildComparisonQuestion(item, t) : null;
}

const EXTRA_GRAMMAR_BUILDERS: Record<ExtraGrammarType, (word: VocabularyItem, t: Messages) => QuizQuestion | null> = {
  pronoun: (_word, t) => buildMixedPronounQuestion(t),
  count: buildMixedCountQuestion,
  negation: buildMixedNegationQuestion,
  case_agreement: buildMixedAgreementQuestion,
  comparison: buildMixedComparisonQuestion,
};

/** Havuzda öğretilmiş ve kurulabilen ek konular (zamir her havuzda kurulur). */
export function extraGrammarTypes(words: VocabularyItem[]): ExtraGrammarType[] {
  if (words.length === 0) return [];
  const taught = taughtRoutesForWords(words.map((word) => word.id));
  const fits: Record<ExtraGrammarType, (word: VocabularyItem) => boolean> = {
    pronoun: () => true,
    count: (word) => COUNT_FRAMES.some((frame) => frame.ids.includes(word.id)),
    negation: (word) => hasConjugation(word.id) || NEGATION_FRAMES.some((frame) => frame.verbId === word.id),
    case_agreement: (word) => AGREEMENT_ITEMS.some((item) => item.nounId === word.id),
    comparison: (word) => comparisonItemsFor(word).length > 0,
  };
  return (Object.keys(EXTRA_GRAMMAR_ROUTE) as ExtraGrammarType[]).filter(
    (type) => taught.has(EXTRA_GRAMMAR_ROUTE[type]) && words.some(fits[type]),
  );
}

/**
 * Soru dağılımı (12 soruluk quizde 8 tekli soru):
 *
 * 1. Gramer tipleri (geçmiş zaman, çekim, akuzatif, cinsiyet) önce ve yalnızca
 *    UYGUN kelimelere atanır. Eskiden tip kelimeye körlemesine atanıyor, fiil
 *    olmayan kelimeye düşen geçmiş zaman sorusu sessizce çoktan seçmeliye
 *    dönüyordu — gerçek sıklık kâğıttakinin çok altındaydı.
 * 2. Her gramer tipi en fazla GRAMMAR_QUOTA_PER_TYPE soru alır ve tur tur
 *    dağıtılır (önce her tipe 1, sonra 2.). Toplam gramer sorusu tekli
 *    soruların yarısını geçmez; kelime bilgisi quizin omurgası kalır.
 * 3. Geçmiş zaman sıranın başında: en yeni ve en az pratik edilen modül, ilk
 *    turda kotaya takılmasın diye öne alındı. Fiil quizinde sonuç: 2 geçmiş
 *    zaman + 2 çekim + 4 kelime sorusu.
 * 4. Kalan kelimeler genel tiplere döngüyle dağılır.
 */
const GRAMMAR_QUOTA_PER_TYPE = 2;

type GrammarType = 'past_tense' | 'conjugation' | 'adjective' | 'locative' | 'genitive' | 'instrumental' | 'dative' | 'vocative' | 'accusative' | 'gender';

const GRAMMAR_BUILDERS: Record<GrammarType, (word: VocabularyItem, t: Messages) => QuizQuestion | null> = {
  past_tense: buildPastTenseQuestion,
  conjugation: buildConjugationQuestion,
  adjective: buildAdjectiveQuestion,
  // Karışık quizde yalnızca yer isimleri: "o + lokativ" kalıbı her isme uyduğu için öteki tiplerin yerini kaplardı.
  locative: (word, t) => buildLocativeQuestion(word, t, { topics: false }),
  // Karışık quizde "Nema ___" yok: her yiyecek/eşya ismine uyduğu için akuzatif ve cinsiyetin yerini kaplardı.
  genitive: (word, t) => (isMixedGenitiveKind(genitiveKind(word)) ? buildGenitiveQuestion(word, t) : null),
  instrumental: (word, t) => (isMixedInstrumentalKind(instrumentalKind(word)) ? buildInstrumentalQuestion(word, t) : null),
  // Karışık quizde yalnızca kişi: "Idem prema ___" yer quizinde lokativin yerini kaplardı.
  dative: (word, t) => (dativeKind(word) === 'person' ? buildDativeQuestion(word, t) : null),
  vocative: buildVocativeQuestion,
  accusative: buildAccusativeQuestion,
  gender: buildGenderQuestion,
};

/**
 * Ders akışında hangi dilbilgisi sorulur. Müfredat sırasına bağlı: kural,
 * kendi dersi ÖNCE geldiyse sorulur. Çekim (u2_l2) fiil derslerinden, cinsiyet
 * (u4_l1) yiyecek/eşya derslerinden önce. Akuzatif eşya derslerinden SONRA
 * geldiği, sayılar ünitesi de cinsiyetten önce geldiği için onlarda aşama yok.
 * 7-10. ünitelerin isimleri (durumlar, aile, vücut, takvim, yerler) bütün
 * kurallardan sonra geliyor; onlarda da cinsiyet sorulur.
 */
const LESSON_GENDER_CATEGORIES = new Set([
  'food',
  'objects',
  'family',
  'body',
  'calendar',
  'places',
  'restaurant',
  'health',
  'shopping',
  'travel',
  'produce',
  'weather',
  'jobs',
  'home',
  'animals',
  'nature',
  'countries',
  'freetime',
  'city',
  'schoolwork',
  'wellbeing',
  'kitchen',
  'clothing',
  'technology',
  'journeys',
]);

function lessonGrammarType(words: VocabularyItem[]): 'conjugation' | 'adjective' | 'locative' | 'gender' | null {
  if (words.some((word) => hasConjugation(word.id))) return 'conjugation';
  // Sıfat dersleri (u9_l4-l6) sıfat uyumu dersinden (u9_adj) sonra gelir.
  if (words.some((word) => isAdjective(word.id))) return 'adjective';
  // İş yeri dersleri (u11_l9-l10) lokativ dersinden (u11_loc) sonra gelir; 10. ünitenin yerleri önce.
  if (words.some((word) => word.category === 'jobs' && word.tags.includes('place'))) return 'locative';
  if (words.some((word) => LESSON_GENDER_CATEGORIES.has(word.category))) return 'gender';
  return null;
}

const LESSON_GRAMMAR_QUESTIONS = 2;
const LESSON_LISTENING_QUESTIONS = 2;
const LESSON_QUIZ_SINGLES = 3;

/**
 * Kelime dersinin ilk oturumu — kartlarla tanıtımdan hemen sonra, sabit sırayla:
 * dinleme → çeviri (iki yön) → dilbilgisi (kural kartıyla) → konuşma → mini
 * quiz (eşleştirme + çoktan seçmeli). Tanıtım ile pratik aynı oturumda:
 * ders ancak bu oturum bitince tamamlanır. Yanlışlar yine sona eklenir
 * (oturum motoru), karıştırılmaz — aşama sırası öğretimin kendisi.
 */
export function generateLessonFlow(words: VocabularyItem[], options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const language = options.language ?? 'tr';
  const t = getMessages(language);
  const audio = options.audioEnabled ?? true;
  const pool = options.distractorPool ?? words;
  const groups: QuizQuestionGroup[] = [];
  if (words.length === 0) return groups;

  const push = (stage: LessonStage, question: QuizQuestion | null) => {
    if (question) groups.push({ type: question.type, questions: [question], stage });
  };
  // Aşamalar mümkün olduğunca farklı kelimeleri sorsun: sıradaki kelime döngüyle.
  const order = shuffle(words);
  let cursor = 0;
  const nextWord = () => order[cursor++ % order.length];
  /** Tipin uyduğu ilk kelimeyle kurar (ör. cümlesi sıralanabilir olan). */
  const firstFitting = (build: (word: VocabularyItem) => QuizQuestion | null) => {
    for (const word of shuffle(words)) {
      const question = build(word);
      if (question) return question;
    }
    return null;
  };

  if (audio) {
    for (let i = 0; i < Math.min(LESSON_LISTENING_QUESTIONS, words.length); i++) {
      // Sesteş kelime (taksi → Taksi) dinleme sorusu olmaz; sıradaki uygun kelime denenir.
      push('listening', buildPronunciationQuestion(nextWord(), pool, language) ?? firstFitting((word) => buildPronunciationQuestion(word, pool, language)));
    }
  }

  push('translation', firstFitting((word) => buildTileQuestion(word, 'translate_bank', pool, language)) ?? buildTypingQuestion(nextWord()));
  push('translation', firstFitting((word) => buildTileQuestion(word, 'reverse_bank', pool, language)));

  const grammarType = lessonGrammarType(words);
  if (grammarType) {
    let asked = 0;
    for (const word of shuffle(words)) {
      if (asked >= LESSON_GRAMMAR_QUESTIONS) break;
      const question = GRAMMAR_BUILDERS[grammarType](word, t);
      if (!question) continue;
      if (asked === 0) question.tip = t.lessonFlow.tips[grammarType];
      push('grammar', question);
      asked++;
    }
  }

  if (audio && options.speakingEnabled !== false) push('speaking', firstFitting(buildSpeakQuestion));

  const quizWords = orderForWordMatch(shuffle(words), language);
  if (quizWords.length >= WORD_MATCH_BLOCK_SIZE) {
    groups.push({ ...buildWordMatchGroup(quizWords.slice(0, WORD_MATCH_BLOCK_SIZE), language), stage: 'quiz' });
  }
  // Mini quiz tek tipten oluşmasın: iki yönde tanıma + doğru/yanlış.
  const quizBuilders = [
    (word: VocabularyItem) => buildMultipleChoiceQuestion(word, pool, 4, language),
    (word: VocabularyItem) => buildTranslateChoiceQuestion(word, pool, language),
    (word: VocabularyItem) => buildTrueFalseQuestion(word, pool, t),
  ];
  quizWords.slice(WORD_MATCH_BLOCK_SIZE, WORD_MATCH_BLOCK_SIZE + LESSON_QUIZ_SINGLES).forEach((word, index) => {
    push('quiz', quizBuilders[index % quizBuilders.length](word));
  });
  // 4'ten az kelimeli derste eşleştirme kurulamaz; mini quiz yine boş kalmasın.
  if (!groups.some((group) => group.stage === 'quiz')) push('quiz', buildMultipleChoiceQuestion(nextWord(), pool, 4, language));
  return groups;
}

/** Kelime tabanlı dilbilgisi tipinin konusu: ünite sınavı yalnızca öğretilmiş konuyu sorar (Ö6). */
export const GRAMMAR_TYPE_ROUTE: Record<GrammarType, GrammarRoute> = {
  past_tense: 'PastTense',
  conjugation: 'Conjugation',
  adjective: 'Adjective',
  locative: 'Locative',
  genitive: 'Genitive',
  instrumental: 'Instrumental',
  dative: 'Dative',
  vocative: 'Vocative',
  accusative: 'Accusative',
  gender: 'Gender',
};

const UNIT_EXAM_CASE_TYPES: ReadonlySet<string> = new Set(['accusative', 'locative', 'genitive', 'instrumental', 'dative', 'vocative']);

/**
 * Ünite sonu sınavının soruları (Ö6), kolaydan zora: tanıma (Sırpça → anlam), ters
 * tanıma, doğru/yanlış, cümlede boşluk, dilbilgisi (yalnız öğretilmiş konular, ünitenin
 * kelimeleriyle; hâlin adı söylenmez), yazma. Her kelime sınavda bir kez. Dilbilgisi
 * kurulamazsa yeri kelime sorusuyla dolar.
 */
export function unitExamQuestions(
  words: VocabularyItem[],
  taught: ReadonlySet<GrammarRoute>,
  language: AppLanguage,
  { length, grammarMax, perType }: { length: number; grammarMax: number; perType: number },
): QuizQuestion[] {
  const t = getMessages(language);
  const pool = words.length >= 4 ? words : INITIAL_VOCABULARY;
  const used = new Set<string>();
  const order = shuffle(words);

  const types = shuffle((Object.keys(GRAMMAR_BUILDERS) as GrammarType[]).filter((type) => taught.has(GRAMMAR_TYPE_ROUTE[type])));
  const grammar: QuizQuestion[] = [];
  for (let round = 0; round < perType; round++) {
    for (const type of types) {
      if (grammar.length >= grammarMax) break;
      for (const word of order) {
        if (used.has(word.id)) continue;
        const question = GRAMMAR_BUILDERS[type](word, t);
        if (!question) continue;
        used.add(word.id);
        grammar.push(UNIT_EXAM_CASE_TYPES.has(question.type) ? { ...question, hideCase: true } : question);
        break;
      }
    }
  }

  type Builder = (word: VocabularyItem) => QuizQuestion | null;
  const plan: [Builder, number][] = [
    [(word) => buildMultipleChoiceQuestion(word, pool, 4, language), 3],
    [(word) => buildTranslateChoiceQuestion(word, pool, language), 2],
    [(word) => buildTrueFalseQuestion(word, pool, t), 1],
    [(word) => buildFillBlankQuestion(word, pool, language), 2],
    [buildTypingQuestion, 1],
  ];
  const vocabulary = new Map<Builder, QuizQuestion[]>(plan.map(([build]) => [build, []]));
  const take = (build: Builder, count: number) => {
    const picked = vocabulary.get(build) ?? [];
    for (const word of order) {
      if (picked.length >= count) break;
      if (used.has(word.id)) continue;
      const question = build(word);
      if (!question || question.options.length === 1) continue;
      used.add(word.id);
      picked.push(question);
    }
  };
  // Kıt tipler önce (yazma ve boşluk her kelimeye uymaz), gösterim yine kolaydan zora.
  for (const index of [4, 3, 2, 1, 0]) take(plan[index][0], plan[index][1]);
  // Dilbilgisi az çıktıysa eksik tanıma ve ters tanımayla dolar.
  const count = () => grammar.length + [...vocabulary.values()].reduce((sum, items) => sum + items.length, 0);
  for (const index of [0, 1]) if (count() < length) take(plan[index][0], (vocabulary.get(plan[index][0])?.length ?? 0) + (length - count()));
  const shown = [
    ...(vocabulary.get(plan[0][0]) ?? []),
    ...(vocabulary.get(plan[1][0]) ?? []),
    ...(vocabulary.get(plan[2][0]) ?? []),
    ...(vocabulary.get(plan[3][0]) ?? []),
    ...grammar,
    ...(vocabulary.get(plan[4][0]) ?? []),
  ];
  return shown.slice(0, length);
}

/** Dilbilgisi dersinin sonundaki konu testinin uzunluğu. */
export const GRAMMAR_QUIZ_LENGTH = 12;

/**
 * Konu sınavının (Ö1) ham malzemesi: konunun hâl sorusu, uygun her kelime için
 * bir tane, karışık sırayla. Sınavın planı ve dönüşümleri utils/topicExam'de.
 */
export function topicExamPool(route: TopicExamRoute, t: Messages): QuizQuestion[] {
  const build: Record<TopicExamRoute, (word: VocabularyItem) => QuizQuestion | null> = {
    Accusative: (word) => buildAccusativeQuestion(word, t),
    Locative: (word) => buildLocativeQuestion(word, t),
    Genitive: (word) => buildGenitiveQuestion(word, t),
    Instrumental: (word) => buildInstrumentalQuestion(word, t),
    Dative: (word) => buildDativeQuestion(word, t),
    Vocative: (word) => buildVocativeQuestion(word, t),
    CaseAgreement: () => null,
    Conjugation: () => null,
    PastTense: () => null,
    Future: () => null,
    Negation: () => null,
    Plural: () => null,
    PluralCases: () => null,
    Adjective: (word) => buildAdjectiveQuestion(word, t),
    AdjectivePlural: () => null,
    Gender: (word) => buildGenderPronounQuestion(word, t),
    Pronouns: () => null,
    Numbers: () => null,
    Alphabet: () => null,
    Comparison: () => null,
  };
  if (isVerbExamRoute(route)) return verbExamPool(route, t);
  if (route === 'Plural' || route === 'PluralCases') return pluralExamPool(route === 'Plural' ? PLURAL_FRAMES : PLURAL_OBLIQUE_FRAMES, t);
  // Çoğul sıfat elle yazılmış çiftlerden (ADJECTIVE_PLURAL_ITEMS); bir sıfat birkaç çiftte geçer.
  if (route === 'AdjectivePlural') {
    return shuffle(ADJECTIVE_PLURAL_ITEMS)
      .map((item) => buildAdjectivePluralQuestion(item, t))
      .filter((question): question is QuizQuestion => question !== null);
  }
  if (route === 'Comparison') return comparisonPool(t);
  if (route === 'Negation') return negationExamPool(t);
  if (route === 'Pronouns') return pronounExamPool(t);
  if (route === 'Numbers') return countExamPool(t);
  if (route === 'Alphabet') return alphabetExam(t);
  // Sıfat + isim öbekleri kelimeden değil elle yazılmış öbek listesinden kurulur.
  if (route === 'CaseAgreement') {
    return shuffle(AGREEMENT_ITEMS)
      .map((item) => buildAgreementQuestion(item, t))
      .filter((question): question is QuizQuestion => question !== null);
  }
  return shuffle(INITIAL_VOCABULARY)
    .map((word) => build[route](word))
    .filter((question): question is QuizQuestion => question !== null);
}
// ---------------------------------------------------------------------------
// Fiil konu sınavları (Ö3): örnek cümleden çerçeve (utils/verbExam)
// ---------------------------------------------------------------------------

let subjectNouns: Map<string, Gender> | null = null;

/** Özne olabilecek tekil ismin cinsi ("majka" → f); çoğul-only isimler (vrata) dışarıda. */
function subjectNounGender(token: string): Gender | null {
  if (!subjectNouns) {
    subjectNouns = new Map();
    for (const word of INITIAL_VOCABULARY) {
      const noun = getNounGender(word.id, word.serbian, word.category);
      if (noun && !isPluralNoun(word.id)) subjectNouns.set(word.serbian.toLowerCase(), noun.gender);
    }
  }
  return subjectNouns.get(token) ?? null;
}

function examPresentFrame(word: VocabularyItem): { entry: VerbConjugation; frame: PresentFrame } | null {
  const entry = CONJUGATIONS.find((item) => item.wordId === word.id);
  if (!entry || !word.exampleSerbianFull) return null;
  const frame = presentFrame(word.exampleSerbianFull, entry.forms, subjectNounGender);
  return frame ? { entry, frame } : null;
}

/** Açıklama kalıbı cümleyi kendi noktasıyla bitirir: "Doğrusu: On je radio u banci." (iki nokta olmasın). */
const withoutFinalStop = (sentence: string) => sentence.replace(/[.!]$/, '');

const personPronoun = (person: Person) => PERSONS.find((item) => item.person === person)?.pronoun ?? person;

function otherForms(candidates: readonly string[], correct: string): string[] {
  return shuffle(Array.from(new Set(candidates)).filter((form) => form && form !== correct)).slice(0, 3);
}

const participleForm = (participle: Participle, gender: Gender, plural: boolean) => participle[`${gender}${plural ? 'Pl' : 'Sg'}`];
const participleForms = (participle: Participle) => [participle.mSg, participle.fSg, participle.nSg, participle.mPl, participle.fPl, participle.nPl];

/** Şimdiki zaman, örnek cümlede: "Ja ___ autobus na stanici." → čekam. */
function buildPresentExamQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const found = examPresentFrame(word);
  if (!found) return null;
  const { entry, frame } = found;
  const correctAnswer = entry.forms[frame.person];
  const distractors = otherForms(PERSONS.map((item) => entry.forms[item.person]), correctAnswer);
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('conjx'),
    type: 'conjugation',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: frame.frame,
    explanation: explainConjugation(entry, personPronoun(frame.person), correctAnswer, t),
  };
}

/** Geçmiş zaman, örnek cümlede: "Moja majka je ___ ručak." → kuvala. */
function buildPastExamQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const found = examPresentFrame(word);
  const past = found ? pastFrame(found.frame) : null;
  const participle = found ? getParticiple(found.entry.wordId, found.entry.infinitive) : null;
  if (!past || !participle) return null;
  const correctAnswer = participleForm(participle, past.gender, past.plural);
  const distractors = otherForms(participleForms(participle), correctAnswer);
  if (distractors.length < 2) return null;
  const label = t.grammar.pastTense.label[past.plural ? (`${past.gender}Pl` as const) : past.gender];
  return {
    id: nextQuestionId('pastx'),
    type: 'past_tense',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: past.frame,
    explanation: t.grammar.pastTense.explain(past.subject, label, withoutFinalStop(past.frame.replace('___', correctAnswer))),
  };
}

/**
 * Gelecek zamana dönüştürmede sorulmayan fiiller: durum fiillerinin geleceği
 * örnek cümlede tuhaf ("Ja ću voleti kafu", "Ja ću imati brata"); hteti ve moći
 * zaten gelecek zaman sorularında yok (FUTURE_SKIP_IDS).
 */
const FUTURE_TRANSFORM_SKIP_IDS = new Set(['verbs_002', 'verbs_009', 'verbs_010', 'verbs_023']);

/**
 * Örnek cümleden gelecek zaman: "Mi ___ večeru." → "ćemo jesti". Şıklar öteki
 * kişilerin yardımcı fiili + aynı mastar ve cümlenin şimdiki zaman biçimi ("jedemo":
 * zaman değişmedi tuzağı). Kurulamazsa null.
 */
function futureExamParts(word: VocabularyItem, t: Messages) {
  const found = examPresentFrame(word);
  const future = found ? futureFrame(found.frame) : null;
  if (!found || !future || !canAskFuture(word, 'auxiliary') || FUTURE_TRANSFORM_SKIP_IDS.has(word.id)) return null;
  const { entry, frame } = found;
  const infinitive = entry.infinitive.toLowerCase();
  const correctAnswer = `${futureAuxiliary(frame.person)} ${infinitive}`;
  const others = otherForms(PERSONS.map((item) => `${futureAuxiliary(item.person)} ${infinitive}`), correctAnswer).slice(0, 2);
  return {
    frame,
    target: future.frame,
    correctAnswer,
    distractors: [entry.forms[frame.person], ...others],
    rule: explainFuture(t, entry.wordId, entry.infinitive, frame.person, 'auxiliary'),
  };
}

function buildFutureExamQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  const parts = futureExamParts(word, t);
  if (!parts) return null;
  return {
    id: nextQuestionId('futx'),
    type: 'future',
    word,
    options: shuffle([parts.correctAnswer, ...parts.distractors]),
    correctAnswer: parts.correctAnswer,
    contextSentence: parts.target,
    explanation: parts.rule,
  };
}

/**
 * Konu sınavının dönüştürme sorusu (Ö3). Kaynak, kelimenin örnek cümlesi; hedef
 * aynı cümle başka özneyle ya da başka zamanda. Şıklar aynı fiilin öteki
 * biçimleri; gelecek zamanda biri kaynak cümlenin kendi biçimi ("zaman değişmedi" tuzağı).
 */
export function buildVerbTransform(route: VerbExamRoute, word: VocabularyItem, t: Messages): QuizQuestion | null {
  const found = examPresentFrame(word);
  if (!found) return null;
  const { entry, frame } = found;
  let target: string;
  let correctAnswer: string;
  let distractors: string[];
  let rule: string;
  let transformTo: TransformKind;
  if (route === 'Conjugation') {
    const swap = personSwapFrame(frame);
    if (!swap) return null;
    target = swap.frame;
    correctAnswer = entry.forms[swap.person];
    distractors = otherForms(PERSONS.map((item) => entry.forms[item.person]), correctAnswer);
    rule = explainConjugation(entry, swap.subject, correctAnswer, t);
    transformTo = 'person';
  } else if (route === 'PastTense') {
    const past = pastFrame(frame);
    const participle = getParticiple(entry.wordId, entry.infinitive);
    if (!past || !participle) return null;
    target = past.frame;
    correctAnswer = participleForm(participle, past.gender, past.plural);
    distractors = otherForms(participleForms(participle), correctAnswer);
    const label = t.grammar.pastTense.label[past.plural ? (`${past.gender}Pl` as const) : past.gender];
    rule = t.grammar.pastTense.explain(past.subject, label, withoutFinalStop(target.replace('___', correctAnswer)));
    transformTo = 'past';
  } else {
    const future = futureExamParts(word, t);
    if (!future) return null;
    ({ target, correctAnswer, distractors, rule } = future);
    transformTo = 'future';
  }
  if (distractors.length < 2) return null;
  return {
    id: nextQuestionId('transform'),
    type: 'transform',
    word,
    options: shuffle([correctAnswer, ...distractors]),
    correctAnswer,
    contextSentence: target,
    transformFrom: frame.sentence,
    transformTo,
    explanation: [t.topicExam.transformExplain(frame.sentence, target.replace('___', correctAnswer)), rule].join(' '),
  };
}

/**
 * Fiil sınavının havuzu: önce örnek cümleden kurulan sorular (doğal bağlam), sonra
 * kısa kalıplar ("ja ___", "Ona je ___"); her fiil bir kez. Gelecek zamanda kısa
 * kalıbın iki türü (kaynaşık "___ sutra. (mi)", yardımcı "Ona ___ raditi sutra.")
 * sırayla; kaynaşık biçim tek kelime olduğundan yazma becerisi çoğunlukla ondan gelir.
 */
function verbExamPool(route: VerbExamRoute, t: Messages): QuizQuestion[] {
  const verbs = shuffle(INITIAL_VOCABULARY.filter((word) => hasConjugation(word.id)));
  const built = (build: (word: VocabularyItem) => QuizQuestion | null) =>
    verbs.map(build).filter((question): question is QuizQuestion => question !== null);
  const framed = built((word) =>
    route === 'Conjugation' ? buildPresentExamQuestion(word, t) : route === 'PastTense' ? buildPastExamQuestion(word, t) : buildFutureExamQuestion(word, t),
  );
  const framedIds = new Set(framed.map((question) => question.word.id));
  const rest = verbs.filter((word) => !framedIds.has(word.id));
  const short =
    route === 'Future'
      ? rest
          .filter((word) => canAskFutureFrame(word, 'fused'))
          .map((word, index) => buildFutureQuestion(word, t, index % 2 === 0 || !canAskFutureFrame(word, 'auxiliary') ? 'fused' : 'auxiliary'))
          .filter((question): question is QuizQuestion => question !== null)
      : rest
          .map((word) => (route === 'Conjugation' ? buildConjugationQuestion(word, t) : buildPastTenseQuestion(word, t)))
          .filter((question): question is QuizQuestion => question !== null);
  return [...framed, ...short];
}

/** Genitiv konu testinde her kalıptan (yokluk, köken, kişi, gün) en az bu kadar soru. */
export const GENITIVE_QUIZ_MIN_PER_KIND = 2;
/** İnstrumental konu testinde her kalıptan en az bu kadar soru (ulaşımda yalnızca üç kelime var). */
export const INSTRUMENTAL_QUIZ_MIN_PER_KIND = 2;
/** Datif konu testinde iki kalıbın (kişi, yön) her birinden en az bu kadar soru. */
export const DATIVE_QUIZ_MIN_PER_KIND = 5;
/** Gelecek zaman konu testinde iki türün (yardımcı, kaynaşık) her birinden en az bu kadar soru. */
export const FUTURE_QUIZ_MIN_PER_KIND = 5;
/** Vokativ konu testinde aile ve öteki kişilerden en az bu kadar soru. */
export const VOCATIVE_QUIZ_MIN_PER_KIND = 4;
/** Lokativ konu testinde en az bu kadar soru yer ismiyle ("Gde?") sorulur. */
export const LOCATIVE_QUIZ_MIN_PLACES = 8;
/**
 * Kural testlerinde (alfabe hariç) bu kadar soru Doğru/Yanlış önermesine
 * çevrilir: aynı kural iki ayrı beceriyle sınanır — doğru biçimi seçmek ve
 * yanlış biçimi fark etmek ("mi govorim" neden yanlış?).
 */
const GRAMMAR_QUIZ_TRUE_FALSE = 4;
const ALPHABET_LETTER_QUESTIONS_PER_DIRECTION = 4;
/** Sıfat testinde düzensiz sıfatlardan (topao, težak, beo) en az bu kadar sorulur. */
const ADJECTIVE_QUIZ_MIN_EXCEPTIONS = 2;
/** Cinsiyet testinde istisnalardan en az bu kadar sorulur — kuralın yanıldığı yer tam da öğretilen şey. */
const GENDER_QUIZ_MIN_EXCEPTIONS = 3;

function letterQuestion(spec: LetterQuestionSpec, t: Messages): QuizQuestion {
  const { letter } = spec;
  const sound = t.language === 'en' ? letter.soundEn : letter.soundTr;
  const note = t.language === 'en' ? letter.noteEn : letter.noteTr;
  return {
    id: nextQuestionId('letter'),
    type: spec.direction === 'to_latin' ? 'letter_to_latin' : 'letter_to_cyrillic',
    word: letterAsWord(letter),
    options: spec.options,
    correctAnswer: spec.correctAnswer,
    contextSentence: spec.prompt,
    explanation: t.alphabetQuiz.explain(letter.cyrillic, letter.latin, sound, note),
  };
}

function alphabetQuiz(t: Messages, language: AppLanguage): QuizQuestion[] {
  const byGroup = (id: string) => ALPHABET_GROUPS.find((group) => group.id === id)?.letters ?? [];
  // Kiril → Latin: tuzak ve yeni harfler öncelikli ("zaten bildiğin" harfi sormak bir şey ölçmez).
  const hard = shuffle([...byGroup('false_friend'), ...byGroup('new')]);
  const toLatin = hard.slice(0, ALPHABET_LETTER_QUESTIONS_PER_DIRECTION);
  const toCyrillic = shuffle(ALPHABET_LETTERS.filter((letter) => !toLatin.includes(letter))).slice(
    0,
    ALPHABET_LETTER_QUESTIONS_PER_DIRECTION,
  );
  const questions = [
    ...toLatin.map((letter) => letterQuestion(buildLetterQuestionSpec(letter, 'to_latin', ALPHABET_LETTERS), t)),
    ...toCyrillic.map((letter) => letterQuestion(buildLetterQuestionSpec(letter, 'to_cyrillic', ALPHABET_LETTERS), t)),
  ];
  // Kalan sorular kelime okuma: harfleri bir arada okuyabilmek asıl hedef.
  const readable = shuffle(INITIAL_VOCABULARY.filter((word) => !word.serbian.includes(' ') && word.serbian.length >= 4));
  for (const word of readable.slice(0, GRAMMAR_QUIZ_LENGTH - questions.length)) {
    questions.push(buildScriptMatchQuestion(word, INITIAL_VOCABULARY, language));
  }
  return questions;
}

/** Kelimeleri sırayla dener, kurulabilen ilk `count` soruyu döner (her kelime en fazla bir kez). */
function firstQuestions(words: VocabularyItem[], count: number, build: (word: VocabularyItem) => QuizQuestion | null): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  for (const word of words) {
    if (questions.length >= count) break;
    const question = build(word);
    if (question) questions.push(question);
  }
  return questions;
}

/**
 * Dilbilgisi dersinin sonundaki GRAMMAR_QUIZ_LENGTH (12) soruluk konu testi: ders ne öğrettiyse onu
 * sorar. Kelime havuzu dersin kelimeleri değil tüm liste — dilbilgisi dersinin
 * kendi kelimesi yok, kural her uygun kelimede sınanır.
 */
/** Hâl modülleri müfredat sırasıyla (lessonData'daki grammarRoute sırası). */
const CASE_ROUTES = ['Accusative', 'Locative', 'Genitive', 'Instrumental', 'Dative'] as const;
type CaseRoute = (typeof CASE_ROUTES)[number];
const CASE_QUESTION_TYPES: ReadonlySet<QuizQuestionType> = new Set<QuizQuestionType>([
  'accusative',
  'locative',
  'genitive',
  'instrumental',
  'dative',
  'vocative',
]);
/**
 * Karışık quizdeki hâl sorusu: hâlin adı söylenmez; üretim seviyelerinde şık da
 * yoktur, biçim yazılır. Boşluklu iki kelimelik cevap yazdırılmaz (sıfat da çekilir).
 */
function asMixedCase(question: QuizQuestion, typed: boolean): QuizQuestion {
  if (typed && !question.correctAnswer.includes(' ')) return { ...question, hideCase: true, typed: true, options: [] };
  return { ...question, hideCase: true };
}

/** Hâl modülü testinde önceki hâllerden gelen soru sayısı (12 sorudan). */
export const GRAMMAR_QUIZ_EARLIER_CASES = 2;

const EARLIER_CASE_BUILDERS: Record<CaseRoute, (word: VocabularyItem, t: Messages) => QuizQuestion | null> = {
  Accusative: buildAccusativeQuestion,
  Locative: (word, t) => buildLocativeQuestion(word, t, { topics: false }),
  Genitive: (word, t) => GRAMMAR_BUILDERS.genitive(word, t),
  Instrumental: (word, t) => GRAMMAR_BUILDERS.instrumental(word, t),
  Dative: (word, t) => GRAMMAR_BUILDERS.dative(word, t),
};

/**
 * Tek hâlin testinde öğrenci o hâlin ekini ezberleyip geçebiliyordu. Lokativden
 * itibaren son GRAMMAR_QUIZ_EARLIER_CASES soru önceki hâllerden gelir ve hiçbir
 * soruda hâlin adı söylenmez: hangi hâlin gerektiğini cümleden çıkarmak gerekir.
 */
function mixEarlierCases(route: GrammarRoute, questions: QuizQuestion[], pool: VocabularyItem[], t: Messages): QuizQuestion[] {
  const index = (CASE_ROUTES as readonly string[]).indexOf(route);
  if (index <= 0) return questions;
  const earlier = CASE_ROUTES.slice(0, index);
  const used = new Set(questions.map((question) => question.word.id));
  const extra: QuizQuestion[] = [];
  for (const word of pool) {
    if (extra.length >= GRAMMAR_QUIZ_EARLIER_CASES) break;
    if (used.has(word.id)) continue;
    const question = EARLIER_CASE_BUILDERS[earlier[extra.length % earlier.length]](word, t);
    if (!question) continue;
    extra.push(question);
    used.add(word.id);
  }
  return [...questions.slice(0, questions.length - extra.length), ...extra].map((question) =>
    CASE_QUESTION_TYPES.has(question.type) ? { ...question, hideCase: true } : question,
  );
}

export function generateGrammarQuiz(route: GrammarRoute, options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const language = options.language ?? 'tr';
  const t = getMessages(language);
  const pool = shuffle(INITIAL_VOCABULARY);
  let questions: QuizQuestion[];

  switch (route) {
    case 'Alphabet':
      questions = alphabetQuiz(t, language);
      break;
    case 'Conjugation':
      questions = firstQuestions(pool, GRAMMAR_QUIZ_LENGTH, (word) => buildConjugationQuestion(word, t));
      break;
    case 'PastTense':
      questions = firstQuestions(pool, GRAMMAR_QUIZ_LENGTH, (word) => buildPastTenseQuestion(word, t));
      break;
    case 'Gender': {
      const exceptions = pool.filter((word) => GENDER_EXCEPTION_IDS.includes(word.id));
      const rest = pool.filter((word) => !GENDER_EXCEPTION_IDS.includes(word.id));
      questions = firstQuestions(
        [...exceptions.slice(0, GENDER_QUIZ_MIN_EXCEPTIONS), ...rest],
        GRAMMAR_QUIZ_LENGTH,
        (word) => buildGenderQuestion(word, t),
      );
      break;
    }
    case 'Adjective': {
      const exceptions = pool.filter((word) => ADJECTIVE_EXCEPTION_IDS.includes(word.id));
      const rest = pool.filter((word) => isAdjective(word.id) && !ADJECTIVE_EXCEPTION_IDS.includes(word.id));
      questions = firstQuestions(
        [...exceptions.slice(0, ADJECTIVE_QUIZ_MIN_EXCEPTIONS), ...rest],
        GRAMMAR_QUIZ_LENGTH,
        (word) => buildAdjectiveQuestion(word, t),
      );
      break;
    }
    case 'Accusative':
      questions = firstQuestions(pool, GRAMMAR_QUIZ_LENGTH, (word) => buildAccusativeQuestion(word, t));
      break;
    case 'Locative': {
      // Yer isimleri öne alınır: "Gde?" lokativin asıl işi, konu kalıbı ("o + lokativ") çeşitlilik için.
      const places = pool.filter((word) => locativeKind(word) === 'place');
      const rest = pool.filter((word) => locativeKind(word) !== 'place');
      questions = firstQuestions(
        [...places.slice(0, LOCATIVE_QUIZ_MIN_PLACES), ...rest, ...places.slice(LOCATIVE_QUIZ_MIN_PLACES)],
        GRAMMAR_QUIZ_LENGTH,
        (word) => buildLocativeQuestion(word, t),
      );
      break;
    }
    case 'Genitive': {
      // Her kalıp en az GENITIVE_QUIZ_MIN_PER_KIND kez: yalnızca "Nema ___" sormak genitivin yarısını öğretirdi.
      const kinds: GenitiveKind[] = ['thing', 'place', 'person', 'day'];
      const build = (word: VocabularyItem) => buildGenitiveQuestion(word, t);
      const first = kinds.flatMap((kind) =>
        firstQuestions(pool.filter((word) => genitiveKind(word) === kind), GENITIVE_QUIZ_MIN_PER_KIND, build),
      );
      const asked = new Set(first.map((question) => question.word.id));
      questions = [
        ...first,
        ...firstQuestions(pool.filter((word) => !asked.has(word.id)), GRAMMAR_QUIZ_LENGTH - first.length, build),
      ];
      break;
    }
    case 'Instrumental': {
      const kinds: InstrumentalKind[] = ['person', 'transport', 'tool', 'pairing', 'position'];
      const build = (word: VocabularyItem) => buildInstrumentalQuestion(word, t);
      const first = kinds.flatMap((kind) =>
        firstQuestions(pool.filter((word) => instrumentalKind(word) === kind), INSTRUMENTAL_QUIZ_MIN_PER_KIND, build),
      );
      const asked = new Set(first.map((question) => question.word.id));
      questions = [
        ...first,
        ...firstQuestions(pool.filter((word) => !asked.has(word.id)), GRAMMAR_QUIZ_LENGTH - first.length, build),
      ];
      break;
    }
    case 'Future': {
      // İki tür yarı yarıya, her fiil bir kez: yalnızca "ja ću ___" sormak kaynaşık biçimi hiç göstermezdi.
      const verbs = pool.filter((word) => canAskFutureFrame(word, 'fused'));
      const first = firstQuestions(verbs, FUTURE_QUIZ_MIN_PER_KIND, (word) => buildFutureQuestion(word, t, 'fused'));
      const asked = new Set(first.map((question) => question.word.id));
      questions = [
        ...first,
        ...firstQuestions(verbs.filter((word) => !asked.has(word.id)), GRAMMAR_QUIZ_LENGTH - first.length, (word) =>
          buildFutureQuestion(word, t, 'auxiliary'),
        ),
      ];
      break;
    }
    case 'Vocative': {
      // Aile ve öteki kişiler: yalnızca aileyi sormak -e / -u / -če ayrımlarını göstermezdi.
      const build = (word: VocabularyItem) => buildVocativeQuestion(word, t);
      const first = (['family', 'person'] as VocativeKind[]).flatMap((kind) =>
        firstQuestions(pool.filter((word) => vocativeKind(word) === kind), VOCATIVE_QUIZ_MIN_PER_KIND, build),
      );
      const asked = new Set(first.map((question) => question.word.id));
      questions = [
        ...first,
        ...firstQuestions(pool.filter((word) => !asked.has(word.id)), GRAMMAR_QUIZ_LENGTH - first.length, build),
      ];
      break;
    }
    case 'Pronouns':
      // Kısa ve uzun biçim yarı yarıya + iki sıra sorusu: asıl öğretilen, hangi yerde hangisinin geldiği.
      questions = [
        ...pronounQuestions(PRONOUN_SHORT_FRAMES, PRONOUN_QUIZ_MIX.short, (id, frame) => buildPronounQuestion(id, frame, t)),
        ...pronounQuestions(PRONOUN_LONG_FRAMES, PRONOUN_QUIZ_MIX.long, (id, frame) => buildPronounQuestion(id, frame, t)),
        ...pronounQuestions(PRONOUN_ORDER_FRAMES, PRONOUN_QUIZ_MIX.order, (id, frame) => buildPronounOrderQuestion(id, frame, t)),
      ];
      break;
    case 'Numbers':
      questions = countQuestions(t);
      break;
    case 'Negation':
      questions = negationQuestions(t);
      break;
    case 'Plural':
      questions = pluralQuestions(t);
      break;
    case 'PluralCases':
      questions = pluralObliqueQuestions(t);
      break;
    case 'AdjectivePlural':
      questions = adjectivePluralQuestions(t);
      break;
    case 'Comparison':
      questions = comparisonQuestions(t);
      break;
    case 'CaseAgreement':
      questions = caseAgreementQuestions(t);
      break;
    case 'Dative': {
      // Kişi ve yön yarı yarıya: yalnızca "Pomažem ___" sormak "prema"yı hiç göstermezdi.
      const build = (word: VocabularyItem) => buildDativeQuestion(word, t);
      const first = (['person', 'toward'] as DativeKind[]).flatMap((kind) =>
        firstQuestions(pool.filter((word) => dativeKind(word) === kind), DATIVE_QUIZ_MIN_PER_KIND, build),
      );
      const asked = new Set(first.map((question) => question.word.id));
      questions = [
        ...first,
        ...firstQuestions(pool.filter((word) => !asked.has(word.id)), GRAMMAR_QUIZ_LENGTH - first.length, build),
      ];
      break;
    }
  }
  if (!options.singleTopic) questions = mixEarlierCases(route, questions, pool, t);
  if (route !== 'Alphabet') {
    questions = shuffle(questions).map((question, index) =>
      index < GRAMMAR_QUIZ_TRUE_FALSE ? (toTrueFalse(question, t) ?? question) : question,
    );
  }
  return shuffle(questions).map((question) => ({ type: question.type, questions: [question] }));
}

/** Prezent quizinde her biçimden kaç soru: şıklı + doğru/yanlış + yazma. */
export const PRESENT_QUIZ_MIX = { choice: 4, trueFalse: 4, typing: 4 } as const;
/** Düzensiz fiillerden en az bu kadar — ezberlenmesi gereken asıl yer orası. */
export const PRESENT_QUIZ_MIN_IRREGULAR = 3;

/**
 * Quiz sekmesindeki şimdiki zaman quizi: 12 farklı fiil, önce tanıma (şıklı
 * çekim + doğru/yanlış önermesi, karışık), sonra üretim (biçimi yaz). Yazma
 * sonda: önce aynı biçimleri görmek, yazarken hatırlamayı kolaylaştırır.
 */
export function generatePresentQuiz(options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const t = getMessages(options.language ?? 'tr');
  const isIrregular = (word: VocabularyItem) =>
    CONJUGATIONS.find((entry) => entry.wordId === word.id)?.regularity !== 'regular';
  const verbs = shuffle(INITIAL_VOCABULARY.filter((word) => hasConjugation(word.id)));
  const irregular = verbs.filter(isIrregular);
  const picked = shuffle([
    ...irregular.slice(0, PRESENT_QUIZ_MIN_IRREGULAR),
    ...verbs.filter((word) => !irregular.slice(0, PRESENT_QUIZ_MIN_IRREGULAR).includes(word)),
  ].slice(0, PRESENT_QUIZ_MIX.choice + PRESENT_QUIZ_MIX.trueFalse + PRESENT_QUIZ_MIX.typing));

  const recognition: QuizQuestion[] = [];
  const typing: QuizQuestion[] = [];
  picked.forEach((word, index) => {
    if (index < PRESENT_QUIZ_MIX.typing) {
      const question = buildConjugationTypingQuestion(word, t);
      if (question) typing.push(question);
      return;
    }
    const choice = buildConjugationQuestion(word, t);
    if (!choice) return;
    const asTrueFalse = index < PRESENT_QUIZ_MIX.typing + PRESENT_QUIZ_MIX.trueFalse;
    recognition.push(asTrueFalse ? (toTrueFalse(choice, t) ?? choice) : choice);
  });
  return [...shuffle(recognition), ...typing].map((question) => ({ type: question.type, questions: [question] }));
}

// ---------------------------------------------------------------------------
// Okuma dersleri (diyalog, hikâye)
// ---------------------------------------------------------------------------

/** "Sıradaki cevap" sorusunda gösterilen önceki replik sayısı — tek replik bağlamı çoğu zaman yetmiyor. */
export const DIALOGUE_CONTEXT_LINES = 2;

/**
 * Okuma metninin cümlelerinden çeviri soruları: iki yönde kelime bankası +
 * (ses açıksa) dinle-diz, her biri FARKLI bir cümleyle. Fazla kutucuklar aynı
 * metnin başka cümlelerinden gelir — başka konudan bir kelime kolayca elenirdi.
 */
function readingTranslationGroups(lines: VocabularyItem[], language: AppLanguage, audio: boolean): QuizQuestionGroup[] {
  const groups: QuizQuestionGroup[] = [];
  const used = new Set<string>();
  const build = (type: TileType, stage: LessonStage) => {
    for (const line of shuffle(lines)) {
      if (used.has(line.id)) continue;
      const question = buildTileQuestion(line, type, lines, language);
      if (!question) continue;
      used.add(line.id);
      groups.push({ type, questions: [question], stage });
      return;
    }
  };
  build('translate_bank', 'translation');
  build('reverse_bank', 'translation');
  if (audio) build('listen_order', 'listening');
  return groups;
}

/**
 * Diyalog alıştırması: önce `replyDistractors` taşıyan her öğrenci repliği
 * için diyalog sırasıyla "sıradaki cevabı seç" (sıra korunur — sohbeti baştan
 * sona bir kez daha yürümek öğretimin kendisi), sonra çeviri soruları.
 */
export function generateDialogueQuiz(dialogue: Dialogue, options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const language = options.language ?? 'tr';
  const t = getMessages(language);
  const words = dialogue.lines.map((line, index) => readingLineAsWord(dialogueLineId(dialogue.id, index), line));
  const other = localized(dialogue, 'other', language);
  const groups: QuizQuestionGroup[] = [];

  dialogue.lines.forEach((line, index) => {
    if (index === 0 || line.role !== 'you' || !line.replyDistractors?.length) return;
    const context = dialogue.lines.slice(Math.max(0, index - DIALOGUE_CONTEXT_LINES), index);
    const question: QuizQuestion = {
      id: nextQuestionId('reply'),
      type: 'dialogue_reply',
      word: words[index],
      options: shuffle([line.serbian, ...line.replyDistractors]),
      correctAnswer: line.serbian,
      // İnceleme ekranı hangi replikten sonra sorulduğunu buradan gösterir.
      contextSentence: context[context.length - 1].serbian,
      passage: context.map((previous) => ({
        text: previous.serbian,
        speaker: previous.role === 'you' ? t.reading.you : other,
        isYou: previous.role === 'you',
      })),
      explanation: t.feedback.meaning(meaningOf(line, language)),
    };
    groups.push({ type: question.type, questions: [question], stage: 'dialogue' });
  });

  return [...groups, ...readingTranslationGroups(words, language, options.audioEnabled ?? true)];
}

/**
 * Hikâye alıştırması: anlama soruları hikâyedeki sırayla (metni baştan sona
 * izler), sonra çeviri soruları. Anlama sorusunda metnin tamamı gösterilir —
 * ölçülen şey metni anlamak, ezberlemek değil.
 */
export function generateStoryQuiz(story: Story, options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const language = options.language ?? 'tr';
  const t = getMessages(language);
  const words = story.sentences.map((sentence, index) => readingLineAsWord(storySentenceId(story.id, index), sentence));
  const passage = story.sentences.map((sentence) => ({ text: sentence.serbian }));

  const groups: QuizQuestionGroup[] = story.questions.map((item) => {
    const options = pick(language, item.optionsTr, item.optionsEn);
    const evidence = story.sentences[item.evidence];
    const question: QuizQuestion = {
      id: nextQuestionId('comprehension'),
      type: 'reading_comprehension',
      word: words[item.evidence],
      options: shuffle(options),
      correctAnswer: options[0],
      contextSentence: localized(item, 'prompt', language),
      passage,
      passageHighlight: item.evidence,
      explanation: t.reading.evidence(evidence.serbian, meaningOf(evidence, language)),
    };
    return { type: question.type, questions: [question], stage: 'comprehension' as const };
  });

  return [...groups, ...readingTranslationGroups(words, language, options.audioEnabled ?? true)];
}

/**
 * Dinleyerek anlama: hikâyenin anlama soruları, hikâyedeki sırayla. Metin
 * soruda GÖSTERİLMEZ (`passage` yok); soru ekranı hikâyenin tamamını yeniden
 * çalabilir (`listeningText`). Kanıt cümlesi cevaptan sonra açıklamada
 * görünür: "metin istenirse açılır" ilkesi. Çeviri adımı yok: çeviri soruları
 * metni gösterir ve dinlemeyi okumaya çevirirdi.
 */
export function generateListeningStoryQuiz(story: Story, options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  const language = options.language ?? 'tr';
  const t = getMessages(language);
  const words = story.sentences.map((sentence, index) => readingLineAsWord(storySentenceId(story.id, index), sentence));
  const listeningText = story.sentences.map((sentence) => sentence.serbian).join(' ');

  return story.questions.map((item) => {
    const choices = pick(language, item.optionsTr, item.optionsEn);
    const evidence = story.sentences[item.evidence];
    const question: QuizQuestion = {
      id: nextQuestionId('listening'),
      type: 'listening_comprehension',
      word: words[item.evidence],
      options: shuffle(choices),
      correctAnswer: choices[0],
      contextSentence: localized(item, 'prompt', language),
      listeningText,
      explanation: t.reading.evidence(evidence.serbian, meaningOf(evidence, language)),
    };
    return { type: question.type, questions: [question], stage: 'listening' as const };
  });
}

export function generateQuizGroups(words: VocabularyItem[], options: QuizGenerationOptions = {}): QuizQuestionGroup[] {
  if (options.grammarQuiz) return generateGrammarQuiz(options.grammarQuiz, options);
  if (options.presentQuiz) return generatePresentQuiz(options);
  if (options.dialogueId) {
    const dialogue = getDialogueById(options.dialogueId);
    return dialogue ? generateDialogueQuiz(dialogue, options) : [];
  }
  if (options.storyId) {
    const story = getStoryById(options.storyId);
    return story ? generateStoryQuiz(story, options) : [];
  }
  if (options.listeningStoryId) {
    const story = getListeningStory(options.listeningStoryId);
    return story ? generateListeningStoryQuiz(story, options) : [];
  }
  if (options.lessonFlow) return generateLessonFlow(words, options);
  const drawCount = Math.min(QUESTIONS_PER_QUIZ, words.length);
  const language = options.language ?? 'tr';
  const drawn = orderForWordMatch(shuffle(words), language).slice(0, drawCount);

  const t = getMessages(language);
  const wantsWordMatch = options.includeWordMatch ?? true;
  const wordMatchWords = wantsWordMatch ? drawn.slice(0, Math.min(WORD_MATCH_BLOCK_SIZE, drawn.length)) : [];
  const singleWords = drawn.slice(wordMatchWords.length);

  const groups: QuizQuestionGroup[] = [];
  if (wordMatchWords.length === WORD_MATCH_BLOCK_SIZE) {
    groups.push(buildWordMatchGroup(wordMatchWords, language));
  } else if (wordMatchWords.length > 0) {
    // Kategori 4'ten az kelime içeriyorsa (pratikte olmaz) word_match atlanır.
    singleWords.unshift(...wordMatchWords);
  }

  const pool = options.distractorPool ?? words;

  const grammarTypes: GrammarType[] = [];
  if (options.includePastTense) grammarTypes.push('past_tense');
  if (options.includeConjugation) grammarTypes.push('conjugation');
  if (options.includeAdjective) grammarTypes.push('adjective');
  if (options.includeLocative) grammarTypes.push('locative');
  if (options.includeAccusative) grammarTypes.push('accusative');
  if (options.includeGender) grammarTypes.push('gender');
  // En sonda: en yeni modüller, mevcut tiplerin kotasını ilk turda yemesin.
  // Kendi aralarında karışık sırada: aile quizinde dört hâlin hepsi uyar ama
  // kota (8 tekli sorunun yarısı) dördüne yetmez; sabit sırada sonuncusu
  // (datif) hiç sorulmuyordu.
  const newestCases: GrammarType[] = [];
  if (options.includeGenitive) newestCases.push('genitive');
  if (options.includeInstrumental) newestCases.push('instrumental');
  if (options.includeDative) newestCases.push('dative');
  grammarTypes.push(...shuffle(newestCases));
  // Vokativ yalnızca kendi ünitesinin tekrarında açılır; orada konunun kendisi, kotada önce gelir.
  if (options.includeVocative) grammarTypes.unshift('vocative');

  const grammarCap = Math.floor(singleWords.length / 2);
  const questionByWord = new Map<string, QuizQuestion>();
  // Ek konulardan rastgele biri, bir kez ve önce: kotanın sonunda kalsa neredeyse hiç sorulmazdı.
  const [extra] = shuffle(options.extraGrammar ?? []);
  if (extra && grammarCap > 0) {
    for (const word of shuffle(singleWords)) {
      const question = EXTRA_GRAMMAR_BUILDERS[extra](word, t);
      if (question) {
        questionByWord.set(word.id, question);
        break;
      }
    }
  }
  for (let round = 0; round < GRAMMAR_QUOTA_PER_TYPE; round++) {
    for (const type of grammarTypes) {
      if (questionByWord.size >= grammarCap) break;
      for (const word of singleWords) {
        if (questionByWord.has(word.id)) continue;
        const question = GRAMMAR_BUILDERS[type](word, t);
        if (question) {
          // Karışık quizde hâlin adı söylenmez; şıklarda öteki hâllerin biçimleri de var.
          questionByWord.set(word.id, CASE_QUESTION_TYPES.has(question.type) ? asMixedCase(question, options.typeCases ?? false) : question);
          break;
        }
      }
    }
  }

  const typeCycle: QuizQuestionType[] = options.generalTypes
    ? [...options.generalTypes]
    : ['multiple_choice', 'pronunciation', 'fill_blank', 'true_false', 'translate_choice'];
  if (!options.generalTypes && options.includeTyping) typeCycle.push('typing');
  if (!options.generalTypes && options.includeSentenceOrder) typeCycle.push('sentence_order');
  if (options.includeScriptMatch) typeCycle.push('script_match');

  const generalWords = singleWords.filter((word) => !questionByWord.has(word.id));
  const assignedTypes = shuffle(generalWords.map((_, index) => typeCycle[index % typeCycle.length]));

  generalWords.forEach((word, index) => {
    const preferredType = assignedTypes[index];
    let question: QuizQuestion | null = null;

    if (preferredType === 'fill_blank') {
      question = buildFillBlankQuestion(word, pool, language);
    } else if (preferredType === 'pronunciation') {
      question = buildPronunciationQuestion(word, pool, language);
    } else if (preferredType === 'script_match') {
      question = buildScriptMatchQuestion(word, pool, language);
    } else if (preferredType === 'typing') {
      question = buildTypingQuestion(word);
    } else if (preferredType === 'dictation') {
      question = buildDictationQuestion(word);
    } else if (preferredType === 'true_false') {
      question = buildTrueFalseQuestion(word, pool, t);
    } else if (preferredType === 'translate_choice') {
      question = buildTranslateChoiceQuestion(word, pool, language);
    } else if (
      preferredType === 'sentence_order' ||
      preferredType === 'translate_bank' ||
      preferredType === 'reverse_bank' ||
      preferredType === 'listen_order'
    ) {
      question = buildTileQuestion(word, preferredType, pool, language);
    }

    // Tip bu kelimeye uygun değilse (ör. cloze kurulamıyor) ya da tip zaten
    // multiple_choice ise buraya düşer.
    questionByWord.set(word.id, question ?? buildMultipleChoiceQuestion(word, pool, 4, language));
  });

  for (const word of singleWords) {
    const question = questionByWord.get(word.id);
    if (question) groups.push({ type: question.type, questions: [question] });
  }

  // word_match zaten TEK bir grup (4 soru bir arada) olduğu için düz shuffle
  // bloğu bozmadan sırayı karıştırır — "shuffle question types" gereksinimi.
  return shuffle(groups);
}

// ---------------------------------------------------------------------------
// Sonuç özeti
// ---------------------------------------------------------------------------

export function summarizeQuiz(categoryId: string, totalQuestions: number, records: QuizAnswerRecord[]): QuizResultSummary {
  const correctCount = records.filter((r) => r.outcome === 'correct').length;
  const incorrectCount = records.filter((r) => r.outcome === 'incorrect').length;
  const skippedCount = records.filter((r) => r.outcome === 'skipped').length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const isPerfect = totalQuestions > 0 && correctCount === totalQuestions;
  const baseXp = records.reduce((sum, r) => sum + r.xpAwarded, 0);
  const perfectBonusXp = isPerfect ? PERFECT_QUIZ_BONUS_XP : 0;

  return {
    categoryId,
    totalQuestions,
    correctCount,
    incorrectCount,
    skippedCount,
    accuracy,
    xpEarned: baseXp + perfectBonusXp,
    perfectBonusXp,
    isPerfect,
    answers: records,
  };
}

export function outcomeFromAnswer(question: QuizQuestion, selectedAnswer: string): AnswerOutcome {
  if (question.type === 'typing' || question.type === 'dictation') {
    return isAcceptedGrade(gradeTypedAnswer(selectedAnswer, question.correctAnswer)) ? 'correct' : 'incorrect';
  }
  if (question.type === 'conjugation_typing' || question.typed) {
    return isAcceptedGrade(gradeConjugatedForm(selectedAnswer, question.correctAnswer)) ? 'correct' : 'incorrect';
  }
  return selectedAnswer === question.correctAnswer ? 'correct' : 'incorrect';
}

// ---------------------------------------------------------------------------
// Quiz geçmişi — kalıcı kayıt (quiz_history tablosu)
// ---------------------------------------------------------------------------

interface QuizHistoryRow {
  id: string;
  quiz_type: string;
  category_id: string;
  questions_total: number;
  questions_correct: number;
  incorrect_count: number;
  skipped_count: number;
  accuracy: number;
  xp_earned: number;
  is_perfect: number;
  time_started: number;
  time_taken: number;
}

function toQuizHistoryEntry(row: QuizHistoryRow): QuizHistoryEntry {
  return {
    id: row.id,
    quizType: row.quiz_type,
    categoryId: row.category_id,
    questionsTotal: row.questions_total,
    questionsCorrect: row.questions_correct,
    incorrectCount: row.incorrect_count,
    skippedCount: row.skipped_count,
    accuracy: row.accuracy,
    xpEarned: row.xp_earned,
    isPerfect: fromSqlBool(row.is_perfect),
    timeStarted: toDate(row.time_started),
    timeTaken: row.time_taken,
  };
}

/** Quiz bitince kalıcı kayıt düşer — geçmiş/istatistik için. */
export async function recordQuizHistory(summary: QuizResultSummary, timeTakenSeconds: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO quiz_history
       (id, quiz_type, category_id, questions_total, questions_correct, incorrect_count,
        skipped_count, accuracy, xp_earned, is_perfect, time_started, time_taken)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    `quiz_${summary.categoryId}_${Date.now()}`,
    QUIZ_TYPE,
    summary.categoryId,
    summary.totalQuestions,
    summary.correctCount,
    summary.incorrectCount,
    summary.skippedCount,
    summary.accuracy,
    summary.xpEarned,
    toSqlBool(summary.isPerfect),
    toMillis(new Date(Date.now() - timeTakenSeconds * 1000)),
    timeTakenSeconds,
  );
}

export async function getQuizHistoryByCategory(categoryId: string): Promise<QuizHistoryEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<QuizHistoryRow>(
    'SELECT * FROM quiz_history WHERE category_id = ? ORDER BY time_started DESC',
    categoryId,
  );
  return rows.map(toQuizHistoryEntry);
}

export async function getAllQuizHistory(): Promise<QuizHistoryEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<QuizHistoryRow>('SELECT * FROM quiz_history ORDER BY time_started DESC');
  return rows.map(toQuizHistoryEntry);
}

/** Silinen quiz kayıtlarının XP toplamı (settings) — toplam XP silmeyle azalmasın. */
export const KEY_ARCHIVED_XP = 'gamification.archivedXp';

/**
 * 90 günden eski quiz geçmişi kayıtlarını siler (bkz. RootNavigator açılış
 * temizliği). Silinen XP aynı transaction'da arşive eklenir: toplam XP
 * quiz geçmişinden türetildiği için aksi hâlde seviye zamanla düşerdi.
 */
export async function cleanOldQuizHistory(maxAgeDays: number = QUIZ_HISTORY_MAX_AGE_DAYS): Promise<void> {
  const cutoff = toMillis(new Date(Date.now() - maxAgeDays * 24 * 60 * 60 * 1000));
  await runInTransaction(async (db) => {
    const row = await db.getFirstAsync<{ total: number | null }>(
      'SELECT SUM(xp_earned) AS total FROM quiz_history WHERE time_started < ?',
      cutoff,
    );
    const removedXp = row?.total ?? 0;
    if (removedXp === 0) return;
    const archived = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', KEY_ARCHIVED_XP);
    await db.runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      KEY_ARCHIVED_XP,
      String(Number(archived?.value ?? '0') + removedXp),
    );
    await db.runAsync('DELETE FROM quiz_history WHERE time_started < ?', cutoff);
  });
}

// ---------------------------------------------------------------------------
// Olumsuzluk ve soru konu sınavı (Ö3, son adım)
// ---------------------------------------------------------------------------

/**
 * Örnek cümleden olumsuzluk dönüşümüne girmeyen fiiller: imati'nin olumsuzu nesneyi
 * genitife çeker ("Imam sestru" → "Nemam sestre"); cümlenin başka yeri de değişirdi.
 * imati elle yazılmış kalıplarda ("Mi ___ novca.") sorulur. odspavati (routine_016)
 * tamamlanmış görünüşlü: "Posle ručka ne odspavam pola sata" doğal değil.
 */
const NEGATIVE_EXAMPLE_SKIP_IDS = new Set([IMATI_ID, 'routine_016']);

/**
 * Örnek cümlenin olumsuzu: "Ja čekam autobus na stanici." → "Ja ___ autobus na
 * stanici." = ne čekam. Şıklar ve açıklama elle yazılmış kalıplarla aynı kuraldan
 * (bitişik *nečekam, *nisam čekam, yanlış kişi). Kaynak cümle `transformFrom`'da:
 * sınav onu dönüştürme sorusuna çevirebilir (toNegativeTransform).
 */
export function buildNegativeExampleQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  if (NEGATIVE_EXAMPLE_SKIP_IDS.has(word.id)) return null;
  const found = examPresentFrame(word);
  const negative = found ? negativeFrame(found.frame) : null;
  if (!found || !negative) return null;
  const question = buildNegationQuestion({ kind: 'negative', verbId: word.id, person: found.frame.person, sentence: negative.frame }, t);
  return question ? { ...question, transformFrom: found.frame.sentence } : null;
}

/** Olumsuzluk sınavının dönüştürme sorusu: yalnız örnek cümleden kurulanlar (kaynağı olumlu tam cümle). */
export function toNegativeTransform(question: QuizQuestion, t: Messages): QuizQuestion | null {
  const from = question.transformFrom;
  if (question.type !== 'negation' || !from || !question.contextSentence) return null;
  const target = question.contextSentence.replace('___', question.correctAnswer);
  return {
    ...question,
    id: nextQuestionId('transform'),
    type: 'transform',
    transformTo: 'negative',
    explanation: [t.topicExam.transformExplain(from, target), question.explanation].filter(Boolean).join(' '),
  };
}

const NEGATION_KIND_BY_SENTENCE = new Map(NEGATION_FRAMES.map((frame) => [frame.sentence, frame.kind]));

/** Olumsuzluk sınavında sorunun kalıp türü; örnek cümleden kurulan her zaman olumsuz. */
export function negationExamKind(question: QuizQuestion): NegationKind | null {
  if (question.type !== 'negation') return null;
  if (question.transformFrom) return 'negative';
  return NEGATION_KIND_BY_SENTENCE.get(question.contextSentence ?? '') ?? null;
}

/** Sınavda bir kez: fiil + kalıp türü (biti "nisam" ve "Jesi li" sorularında ayrı ayrı geçebilir). */
export const negationExamKey = (question: QuizQuestion) => `${question.word.id}:${negationExamKind(question) ?? question.type}`;

/**
 * Havuz: elle yazılmış kalıplar (olumsuz, li, da li, soru kelimesi) ile örnek
 * cümlelerin olumsuzu sırayla karışık. Örnek cümleler çok daha fazla; sırayla
 * dizilmese soru kurma kalıpları sınavda neredeyse hiç çıkmazdı.
 */
function negationExamPool(t: Messages): QuizQuestion[] {
  const nonNull = (question: QuizQuestion | null): question is QuizQuestion => question !== null;
  const frames = (negative: boolean) =>
    shuffle(NEGATION_FRAMES.filter((frame) => (frame.kind === 'negative') === negative))
      .map((frame) => buildNegationQuestion(frame, t))
      .filter(nonNull);
  const examples = shuffle(INITIAL_VOCABULARY.filter((word) => hasConjugation(word.id)))
    .map((word) => buildNegativeExampleQuestion(word, t))
    .filter(nonNull);
  // Yarısı soru kurma (li, da li, soru kelimesi), yarısı olumsuz (elle kalıp ve örnek cümle sırayla).
  return interleave(frames(false), interleave(frames(true), examples));
}

function interleave<T>(first: readonly T[], second: readonly T[]): T[] {
  const out: T[] = [];
  for (let index = 0; index < Math.max(first.length, second.length); index++) {
    if (index < first.length) out.push(first[index]);
    if (index < second.length) out.push(second[index]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Çoğul konu sınavları (Ö4): çoğul yalın + akuzatif, çoğulda datif-lokativ / instrumental
// ---------------------------------------------------------------------------

/**
 * Havuz: her (kalıp, isim) çifti, karışık; sınav her ismi bir kez alır. Şıklar
 * `examPluralDistractors`'tan: kalıpta doğru cümle veren tekil biçim yok
 * ("Vidim sto."), çünkü sınavın bağlam / önerme / hata bulma sorusunda yönerge
 * "çoğul" demez. Yetecek şık kalmayan çift (dişilde akuzatif kalıbı) düşer.
 */
function pluralExamPool(frames: readonly PluralFrame[], t: Messages): QuizQuestion[] {
  return shuffle(frames.flatMap((frame) => frame.ids.map((id) => ({ frame, id }))))
    .map(({ frame, id }) => buildPluralQuestion(frame, id, t, examPluralDistractors))
    .filter((question): question is QuizQuestion => question !== null);
}

// ---------------------------------------------------------------------------
// Zamir ve sayı konu sınavları (Ö5)
// ---------------------------------------------------------------------------

/**
 * Zamir sınavında birim kalıp cümlesidir: "Volim ___." bir kez (te, ga ya da vas ile).
 * Yedi zamir ve 21 kalıp var; birim zamir olsaydı sınav yedi soruda tükenirdi.
 */
export const pronounExamKey = (question: QuizQuestion) => question.contextSentence ?? question.word.id;

const PRONOUN_LONG_BY_SENTENCE = new Map(PRONOUN_LONG_FRAMES.map((frame) => [frame.sentence, frame]));
const PRONOUN_ORDER_SENTENCES_SET = new Set(PRONOUN_ORDER_FRAMES.map((frame) => frame.sentence));

/**
 * Zamir sınavında yazdırılabilir mi (üretim). Kısa kalıpta hayır: "Volim ___." boşluğuna
 * vurgulu "tebe" de doğru olur (şıklı soruda o biçim bilerek yok). Edattan sonra akuzatifte
 * hayır: "za me" eski ama geçerli. "sa mnom" da hayır: "sa mnome" de standart. Sıra
 * kalıbında evet: "ti ga" tek doğru sıra.
 */
export function pronounTypeable(question: QuizQuestion): boolean {
  const sentence = question.contextSentence ?? '';
  if (PRONOUN_ORDER_SENTENCES_SET.has(sentence)) return true;
  const frame = PRONOUN_LONG_BY_SENTENCE.get(sentence);
  if (!frame || frame.case === 'accusative') return false;
  return !(frame.case === 'instrumental' && question.word.id === 'pronoun_ja');
}

/**
 * Klitik sırası için cümle kurma (Ö5): "Daješ li mi ga?" kutucukları karışık gelir.
 * Fazla kutucuk yok; ilk kelime büyük harfle başladığı için başlangıç belli, kalan
 * dizilişlerden yalnız biri doğru (klitikler ikinci yerde, li → datif → akuzatif).
 * Kutucuklar tesadüfen doğru sırada gelirse yeniden karıştırılır.
 */
export function buildPronounSentenceOrder(entry: PronounOrderSentence, t: Messages): QuizQuestion | null {
  const sentence = orderSentence(entry);
  const tokens = tokenizeSentence(sentence);
  const correctAnswer = joinTokens(tokens);
  let options = shuffle(tokens);
  for (let attempt = 0; attempt < 10 && joinTokens(options) === correctAnswer; attempt++) options = shuffle(tokens);
  if (joinTokens(options) === correctAnswer) return null;
  return {
    id: nextQuestionId('sentence_order'),
    type: 'sentence_order',
    word: {
      ...pronounAsWord(entry.recipient),
      exampleSerbianFull: sentence,
      exampleTurkishFull: entry.turkish,
      exampleEnglishFull: entry.english,
    },
    options,
    correctAnswer,
    explanation: explainOrderSentence(t, entry),
  };
}

/** Sıra kalıbı sorusu mu ("Poklon? Dajem ___ sutra."): sınavda üretimi cümle kurmadır. */
export const isPronounOrderQuestion = (question: QuizQuestion) => PRONOUN_ORDER_SENTENCES_SET.has(question.contextSentence ?? '');

/**
 * Sınavda sıra kalıbının üretimi: aynı alıcıyla öznesiz cümle kurma. Kalıp cümlesi
 * kurdurulmaz: "Mama mu ga daje sutra." başka sıralarla da doğru.
 */
export function pronounSentenceOrder(question: QuizQuestion, t: Messages, used: Set<string>): QuizQuestion | null {
  if (!isPronounOrderQuestion(question)) return null;
  // Aynı cümle bir sınavda iki kez kurulmaz; alıcının cümlesi kullanıldıysa yazma yoluna düşer ("ti ga").
  const matches = PRONOUN_ORDER_SENTENCES.filter(
    (entry) => `pronoun_${entry.recipient}` === question.word.id && !used.has(orderSentence(entry)),
  );
  if (matches.length === 0) return null;
  const entry = matches[Math.floor(Math.random() * matches.length)];
  const built = buildPronounSentenceOrder(entry, t);
  if (built) used.add(orderSentence(entry));
  return built;
}

/**
 * Havuz: her kalıp bir kez önde, zamiri o ana kadar en az kullanılan izinli zamir
 * (eşitlikte rastgele); ardından kalıpların öteki zamirleri yedek olarak. Kısa, uzun ve
 * sıra kalıpları karışık, böylece sınavın her becerisinde üçü de çıkabilir.
 */
function pronounExamPool(t: Messages): QuizQuestion[] {
  type Entry = { sentence: string; exclude: PronounId[]; build: (id: PronounId) => QuizQuestion | null };
  const entries: Entry[] = shuffle([
    ...PRONOUN_SHORT_FRAMES.map((frame) => ({ ...frame, build: (id: PronounId) => buildPronounQuestion(id, frame, t) })),
    ...PRONOUN_LONG_FRAMES.map((frame) => ({ ...frame, build: (id: PronounId) => buildPronounQuestion(id, frame, t) })),
    ...PRONOUN_ORDER_FRAMES.map((frame) => ({ ...frame, build: (id: PronounId) => buildPronounOrderQuestion(id, frame, t) })),
  ]);
  const usage = new Map<PronounId, number>(ASKED_PRONOUN_IDS.map((id) => [id, 0]));
  const first: QuizQuestion[] = [];
  const spare: QuizQuestion[] = [];
  for (const entry of entries) {
    const allowed = shuffle(ASKED_PRONOUN_IDS.filter((id) => canAskInFrame(id, entry)));
    allowed.sort((a, b) => (usage.get(a) ?? 0) - (usage.get(b) ?? 0));
    let placed = false;
    for (const id of allowed) {
      const question = entry.build(id);
      if (!question) continue;
      if (placed) spare.push(question);
      else {
        first.push(question);
        usage.set(id, (usage.get(id) ?? 0) + 1);
        placed = true;
      }
    }
  }
  // Bir sıra kalıbı en önde: üretimde cümle kurmaya döner (hata bulma onu almaz, bkz. topicExamService).
  const orderIndex = first.findIndex(isPronounOrderQuestion);
  if (orderIndex > 0) first.unshift(...first.splice(orderIndex, 1));
  return [...first, ...shuffle(spare)];
}

const isTeenCount = (n: number) => n % 100 >= 11 && n % 100 <= 14;

/**
 * Sayı sınavı havuzu: isim başına bir (kalıp, sayı); biçimler sırayla dönüşür
 * (5+, 2-4, 5+, 2-4, 1) ki sınavın her becerisinde çoğul genitif de 2-4 de çıksın.
 * Başta bir fiyat (dinar / evro) ve bir 11-14 tuzağı.
 */
function countExamPool(t: Messages): QuizQuestion[] {
  const triples = shuffle(
    COUNT_FRAMES.flatMap((frame) => frame.ids.flatMap((id) => frame.numbers.map((n) => ({ frame, id, n })))),
  );
  const usedIds = new Set<string>();
  const out: QuizQuestion[] = [];
  const takeFirst = (match: (triple: (typeof triples)[number]) => boolean): boolean => {
    for (const triple of triples) {
      if (usedIds.has(triple.id) || !match(triple)) continue;
      const question = buildCountQuestion(triple.frame, triple.id, triple.n, t);
      if (!question) continue;
      usedIds.add(triple.id);
      out.push(question);
      return true;
    }
    return false;
  };
  takeFirst(({ frame }) => frame.key.startsWith('price_'));
  takeFirst(({ n }) => isTeenCount(n));
  const cycle: CountForm[] = ['genitive_plural', 'paucal', 'genitive_plural', 'paucal', 'nominative'];
  for (let step = 0; ; step++) {
    const before = out.length;
    // Sıradaki biçim tükendiyse öteki biçimlerden biri: havuz yine de bütün isimleri dener.
    const form = cycle[step % cycle.length];
    if (!takeFirst(({ n }) => countForm(n) === form) && !takeFirst(() => true)) break;
    if (out.length === before) break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Kiril alfabesi konu sınavı (Ö5): harf, okuma, yazma, hata bulma
// ---------------------------------------------------------------------------

/** Tuzak ve yeni harfler (küçük Kiril → küçük Latin): açıklama kelimedeki bu harfleri söyler. */
const TRICKY_LETTERS: ReadonlyMap<string, string> = new Map(
  ALPHABET_GROUPS.filter((group) => group.id !== 'same').flatMap((group) =>
    group.letters.map((letter) => [letter.cyrillic.toLowerCase(), letter.latin.toLowerCase()] as const),
  ),
);

/** "вода" → "в = v, д = d" (yalnız tuzak ve yeni harfler, her biri bir kez). */
export function trickyLetterNote(cyrillic: string): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const letter of Array.from(cyrillic.toLowerCase())) {
    const latin = TRICKY_LETTERS.get(letter);
    if (!latin || seen.has(letter)) continue;
    seen.add(letter);
    parts.push(`${letter} = ${latin}`);
  }
  return parts.join(', ');
}

/** Okuma: Kiril kelime → Latin yazımı; şıklar tipik yanlış okumalar ("вода" → boda). */
export function buildScriptReadQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  if (!isScriptExamWord(word)) return null;
  const distractors = shuffle(readingDistractors(word.serbian)).slice(0, 3);
  if (distractors.length < 2) return null;
  const cyrillic = cyrillicOf(word.serbian);
  return {
    id: nextQuestionId('script'),
    type: 'script_match',
    word,
    options: shuffle([word.serbian, ...distractors]),
    correctAnswer: word.serbian,
    contextSentence: cyrillic,
    explanation: t.topicExam.scriptExplain(cyrillic, word.serbian, trickyLetterNote(cyrillic)),
  };
}

/** Yazma: Latin kelime → doğru Kiril yazımı; şıklar bir harfi benzeriyle değişmiş ("бода"). */
export function buildScriptWriteQuestion(word: VocabularyItem, t: Messages): QuizQuestion | null {
  if (!isScriptExamWord(word)) return null;
  const distractors = shuffle(writingDistractors(word.serbian)).slice(0, 3);
  if (distractors.length < 2) return null;
  const cyrillic = cyrillicOf(word.serbian);
  return {
    id: nextQuestionId('script'),
    type: 'script_write',
    word,
    options: shuffle([cyrillic, ...distractors]),
    correctAnswer: cyrillic,
    contextSentence: word.serbian,
    explanation: t.topicExam.scriptExplain(cyrillic, word.serbian, trickyLetterNote(cyrillic)),
  };
}

/** Kiril sınavının planı (15): hâl planındaki önerme ve dönüştürme bu konuda yok. */
export const ALPHABET_EXAM_SPLIT = { toLatin: 3, toCyrillic: 2, read: 5, write: 4, spot: 1 } as const;

/**
 * Sınav, kolaydan zora: harf tanıma (Kiril → Latin tuzak / yeni harf, Latin → Kiril),
 * kelime okuma, kelime yazma, hata bulma (dört "voda = вода" çiftinden biri yanlış
 * yazılmış). Her kelime ve harf bir kez.
 */
export function alphabetExam(t: Messages): QuizQuestion[] {
  const split = ALPHABET_EXAM_SPLIT;
  const hard = shuffle(ALPHABET_GROUPS.filter((group) => group.id !== 'same').flatMap((group) => group.letters));
  const letters = [
    ...hard.slice(0, split.toLatin).map((letter) => letterQuestion(buildLetterQuestionSpec(letter, 'to_latin', ALPHABET_LETTERS), t)),
    ...hard
      .slice(split.toLatin, split.toLatin + split.toCyrillic)
      .map((letter) => letterQuestion(buildLetterQuestionSpec(letter, 'to_cyrillic', ALPHABET_LETTERS), t)),
  ].map((question) => ({ ...question, examSkill: 'recognition' as const, hideCase: false }));

  const words = shuffle(INITIAL_VOCABULARY.filter(isScriptExamWord));
  const used = new Set<string>();
  const take = (count: number, build: (word: VocabularyItem) => QuizQuestion | null): QuizQuestion[] => {
    const out: QuizQuestion[] = [];
    for (const word of words) {
      if (out.length >= count) break;
      if (used.has(word.id)) continue;
      const question = build(word);
      if (!question) continue;
      used.add(word.id);
      out.push(question);
    }
    return out;
  };
  // Kıt olan önce: hata bulma dört kelime, okuma tuzak harfli kelime ister.
  const spot = take(split.spot, (word) => {
    const target = buildScriptWriteQuestion(word, t);
    if (!target) return null;
    const fillers = words.filter((other) => other.id !== word.id && !used.has(other.id)).slice(0, 3);
    if (fillers.length < 3) return null;
    const wrongSpelling = target.options.find((option) => option !== target.correctAnswer);
    if (!wrongSpelling) return null;
    const pair = (latin: string, cyrillic: string) => `${latin} = ${cyrillic}`;
    const wrong = pair(word.serbian, wrongSpelling);
    const right = pair(word.serbian, target.correctAnswer);
    fillers.forEach((filler) => used.add(filler.id));
    const difference = firstDifference(target.correctAnswer, wrongSpelling);
    const swap = difference ? t.topicExam.scriptSwap(difference[0], latinOf(difference[0]).toLowerCase(), difference[1], latinOf(difference[1]).toLowerCase()) : '';
    return {
      ...target,
      id: `${target.id}_spot`,
      type: 'error_spot',
      options: shuffle([wrong, ...fillers.map((filler) => pair(filler.serbian, cyrillicOf(filler.serbian)))]),
      correctAnswer: wrong,
      contextSentence: undefined,
      scriptSpot: true,
      explanation: [t.topicExam.scriptSpotExplain(wrong, right), swap].filter(Boolean).join(' '),
    };
  });
  const read = take(split.read, (word) => buildScriptReadQuestion(word, t));
  const write = take(split.write, (word) => buildScriptWriteQuestion(word, t));
  return [
    ...letters,
    ...read.map((question) => ({ ...question, examSkill: 'context' as const, hideCase: true })),
    ...write.map((question) => ({ ...question, examSkill: 'production' as const })),
    ...spot.map((question) => ({ ...question, examSkill: 'error_spot' as const })),
  ];
}
