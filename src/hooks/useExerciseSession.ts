import { useCallback, useEffect, useRef, useState } from 'react';
import type { VocabularyItem } from '@/types/vocabulary';
import type { QuizAnswerRecord, QuizQuestion, QuizQuestionGroup, QuizResultSummary } from '@/types/quiz';
import {
  generateQuizGroups,
  outcomeFromAnswer,
  recordQuizHistory,
  summarizeQuiz,
  type QuizGenerationOptions,
} from '@services/quizService';
import { recordWordOutcomes } from '@services/wordStatsService';
import { recordQuizReviews } from '@services/progressService';
import { recordLearningSignals } from '@services/learningSignalsService';
import { recordMistakeBook } from '@services/mistakeBookService';
import { disableAudioExercises } from '@services/audioPreferenceService';
import { calculateAnswerXp } from '@utils/xpCalculator';
import { describeFeedback, type ExerciseFeedback } from '@utils/exerciseFeedback';
import { answerFeedback } from '@services/haptics';
import { AUDIO_TYPES } from '@utils/difficulty';
import {
  advanceSession,
  answerCurrent,
  createSession,
  currentItem,
  dropRemaining,
  sessionProgress,
  type SessionItem,
  type SessionState,
} from '@utils/session';
import { useGamificationContext } from '@context/GamificationContext';
import { useLocale } from '@context/LocaleContext';
import { INITIAL_VOCABULARY } from '@data/initialData';

/** Kelime istatistiği ve tekrar kaydı yalnızca listedeki kelimelere yazılır (harf soruları kelime değil). */
const VOCABULARY_IDS = new Set(INITIAL_VOCABULARY.map((word) => word.id));

/**
 * Can kaynağı:
 * - 'global': ders/kategori quizi — kullanıcının kalıcı canları harcanır.
 * - 'local':  ünite sınavı — kendi 3 canı var, kalıcı canlara dokunmaz.
 * - 'none':   pratik — can yok, yanlışlar oturumu bitirmez.
 */
export type HeartsMode = 'global' | 'local' | 'none';

export interface SessionResult {
  summary: QuizResultSummary;
  outcome: 'won' | 'out_of_hearts';
}

interface UseExerciseSessionParams {
  categoryId: string;
  words: VocabularyItem[];
  options: QuizGenerationOptions;
  /** Hazır soru grupları (hata defteri quizi); verilirse words/options'tan soru üretilmez. */
  groups?: QuizQuestionGroup[];
  heartsMode: HeartsMode;
  /** heartsMode 'local' için başlangıç canı. */
  localHearts?: number;
  /**
   * Konu sınavı (Ö1): kontrol edince geri bildirim, ses ve titreşim YOK, doğrudan
   * sıradaki soru; yanlış yeniden sorulmaz. Ses de cevabı ele verirdi.
   */
  exam?: boolean;
  onFinish: (result: SessionResult) => void;
}

export function useExerciseSession({ categoryId, words, options, groups, heartsMode, localHearts = 3, exam = false, onFinish }: UseExerciseSessionParams) {
  const { hearts: globalHearts, spendHeart, refresh, completeActivity } = useGamificationContext();
  const { t, language } = useLocale();

  // Sorular yalnızca ilk render'da üretilir; sonraki render'larda sabit kalmalı.
  const [state, setState] = useState<SessionState>(() =>
    createSession(
      groups ?? generateQuizGroups(words, options),
      heartsMode === 'none' ? null : heartsMode === 'local' ? localHearts : globalHearts,
      { retryWrong: !exam },
    ),
  );
  const [answer, setAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ExerciseFeedback | null>(null);
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);
  const [finished, setFinished] = useState(false);

  const questionStart = useRef(0);
  const sessionStart = useRef(0);
  useEffect(() => {
    sessionStart.current = Date.now();
  }, []);
  useEffect(() => {
    questionStart.current = Date.now();
  }, [state.position]);

  // Son can yanlış cevapla gidince motor anında 'out_of_hearts' olur ve
  // currentItem null döner — ama kullanıcı o sorunun geri bildirimini ve
  // "Devam"ı hâlâ görmeli. Panel açıkken soru durumdan bağımsız gösterilir;
  // yoksa ekran bomboş kalıp çıkış yolu olmuyordu (cihazda yakalandı).
  const item: SessionItem | null = feedback ? (state.items[state.position] ?? null) : currentItem(state);
  const question: QuizQuestion | null = item?.group.questions[0] ?? null;

  const makeRecord = useCallback(
    (target: QuizQuestion, correct: boolean, selected: string | undefined, combo: number, isRetry: boolean): QuizAnswerRecord => {
      const timeTakenMs = Date.now() - questionStart.current;
      return {
        questionId: target.id,
        wordId: target.word.id,
        type: target.type,
        serbian: target.word.serbian,
        correctAnswer: target.correctAnswer,
        prompt: target.contextSentence ?? (target.claim ? `${target.word.serbian} = ${target.claim}` : undefined),
        selectedAnswer: selected,
        outcome: correct ? 'correct' : 'incorrect',
        // Tekrar sorusu XP vermez: yanlış yapıp ikinci denemede bilmek ilk
        // denemede bilmekle aynı ödülü almamalı.
        xpAwarded: correct && !isRetry ? calculateAnswerXp(combo, timeTakenMs) : 0,
        timeTakenMs,
        isRetry,
        explanation: target.explanation,
        examSkill: target.examSkill,
      };
    },
    [],
  );

  const finish = useCallback(
    (finalState: SessionState, allRecords: QuizAnswerRecord[]) => {
      if (finished) return;
      setFinished(true);
      const outcome = finalState.status === 'out_of_hearts' ? 'out_of_hearts' : 'won';
      const firstAttempts = allRecords.filter((record) => !record.isRetry);
      const timeTakenSeconds = Math.round((Date.now() - sessionStart.current) / 1000);
      const summary: QuizResultSummary = {
        ...summarizeQuiz(categoryId, firstAttempts.length, firstAttempts),
        mistakes: finalState.mistakes,
        maxCombo: finalState.maxCombo,
        timeTakenSeconds,
        outcome,
      };

      // Can bitse de kelime istatistikleri ve tekrar kaydı işlenir — yanlış
      // yapılan kelime tam da pratiğe girmesi gereken kelime. Quiz geçmişine
      // (XP kaynağı) yalnızca bitirilen oturum yazılır.
      const wordRecords = allRecords.filter((record) => VOCABULARY_IDS.has(record.wordId));
      Promise.all([
        outcome === 'won' ? recordQuizHistory(summary, timeTakenSeconds) : Promise.resolve(),
        recordWordOutcomes(wordRecords),
        recordQuizReviews(wordRecords.map((record) => ({ wordId: record.wordId, correct: record.outcome === 'correct' }))),
        recordLearningSignals(allRecords, language),
        recordMistakeBook(
          allRecords,
          finalState.items.flatMap((sessionItem) => sessionItem.group.questions),
        ),
      ])
        // Seri yalnızca bitirilen oturumla uzar; can bitince oturum "yapılmış" sayılmaz.
        .then(() => (outcome === 'won' ? completeActivity() : refresh()))
        .catch((error) => console.error('Oturum kaydedilemedi:', error));

      onFinish({ summary, outcome });
    },
    [categoryId, completeActivity, finished, language, onFinish, refresh],
  );

  /** Kontrol Et. */
  const check = useCallback(() => {
    if (!item || !question || answer === null || feedback) return;
    const correct = outcomeFromAnswer(question, answer) === 'correct';
    const next = answerCurrent(state, correct);
    const record = makeRecord(question, correct, answer, next.combo, item.isRetry);
    if (exam) {
      // Sınav: panel yok, işaret yok; sıradaki soruya geç, son soruda bitir.
      const advanced = advanceSession(next);
      const allRecords = [...records, record];
      setState(advanced);
      setRecords(allRecords);
      setAnswer(null);
      if (advanced.status === 'won') finish(advanced, allRecords);
      return;
    }
    const described = describeFeedback(t, question, answer);
    // Panelle aynı anda: yazım toleransıyla "doğru" sayılan cevap da başarı titreşimi alır.
    answerFeedback(described.correct);
    setFeedback(described);
    setState(next);
    setRecords((current) => [...current, record]);
    if (!correct && heartsMode === 'global') {
      spendHeart().catch((error) => console.warn('Can düşülemedi:', error));
    }
  }, [answer, exam, feedback, finish, heartsMode, item, makeRecord, question, records, spendHeart, state, t]);

  /** Devam — can bittiyse ya da kuyruk bittiyse oturumu kapatır. */
  const next = useCallback(() => {
    if (state.status === 'out_of_hearts') {
      finish(state, records);
      return;
    }
    const advanced = advanceSession(state);
    setState(advanced);
    setAnswer(null);
    setFeedback(null);
    if (advanced.status === 'won') finish(advanced, records);
  }, [finish, records, state]);

  /**
   * Eşleştirme bloğu kendi içinde tamamlanır (yanlış sürükleme can götürmez,
   * yalnızca kutucuk geri sekiyor); bittiğinde 4 kelime doğru sayılır ve
   * doğrudan ilerlenir — geri bildirim paneline gerek yok.
   */
  const completeMatch = useCallback(() => {
    if (!item) return;
    let combo = state.combo;
    const matchRecords = item.group.questions.map((target) => {
      combo += 1;
      return makeRecord(target, true, target.correctAnswer, combo, item.isRetry);
    });
    const advanced = advanceSession(answerCurrent(state, true));
    const allRecords = [...records, ...matchRecords];
    setState(advanced);
    setRecords(allRecords);
    setAnswer(null);
    setFeedback(null);
    if (advanced.status === 'won') finish(advanced, allRecords);
  }, [finish, item, makeRecord, records, state]);

  /** "Şu an dinleyemiyorum": kalan dinleme soruları düşer, 1 saat boyunca üretilmez. */
  const disableAudio = useCallback(() => {
    const dropped = dropRemaining(state, (group) => AUDIO_TYPES.has(group.type));
    setState(dropped);
    setAnswer(null);
    setFeedback(null);
    disableAudioExercises().catch((error) => console.warn('Ses tercihi kaydedilemedi:', error));
    if (dropped.status === 'won') finish(dropped, records);
  }, [finish, records, state]);

  return {
    item,
    question,
    answer,
    setAnswer,
    feedback,
    check,
    next,
    completeMatch,
    disableAudio,
    progress: sessionProgress(state),
    hearts: state.hearts,
    combo: state.combo,
    status: state.status,
    finished,
  };
}
