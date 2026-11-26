import type { QuizQuestionGroup } from '@/types/quiz';
import { shuffle } from './randomizers';

/**
 * Duolingo tarzı oturum motoru — saf durum geçişleri, UI ve veritabanı yok.
 *
 * Eski quiz 12 soruyu sırayla sorup bitiyordu; yanlış yapılan kelime bir daha
 * görülmüyordu. Burada:
 * - Yanlış cevaplanan soru, şıkları karıştırılmış bir kopyasıyla kuyruğun
 *   SONUNA eklenir. Oturum ancak her soru en az bir kez doğru bilinince biter.
 * - İlerleme çubuğu yalnızca doğru cevapta dolar (temizlenen özgün soru / hedef).
 * - Can sayılıyorsa (hearts !== null) her yanlış 1 can götürür; can biterse
 *   oturum 'out_of_hearts' ile kapanır. Pratik oturumlarında hearts = null.
 * - Doğruluk yalnızca İLK denemeden hesaplanır: tekrar sorusunu doğru bilmek
 *   ilerletir ama "baştan bildim" sayılmaz.
 */
export type SessionStatus = 'playing' | 'won' | 'out_of_hearts';

export interface SessionItem {
  /** Özgün sorunun kimliği; tekrar kopyaları aynı anahtarı taşır. */
  key: string;
  group: QuizQuestionGroup;
  isRetry: boolean;
}

export interface SessionState {
  items: SessionItem[];
  position: number;
  /** İlerleme paydası: temizlenmesi gereken özgün soru sayısı. */
  goal: number;
  clearedKeys: string[];
  /** Anahtar → ilk denemede doğru mu. */
  firstTry: Record<string, boolean>;
  hearts: number | null;
  mistakes: number;
  combo: number;
  maxCombo: number;
  status: SessionStatus;
  /**
   * Yanlış soru kuyruğun sonuna yeniden eklenir mi. Konu sınavında hayır (Ö1): sınav
   * ölçer, öğretmez; her soru bir kez sorulur, yanlış da "cevaplandı" sayılır.
   */
  retryWrong: boolean;
}

export function createSession(groups: QuizQuestionGroup[], hearts: number | null, { retryWrong = true }: { retryWrong?: boolean } = {}): SessionState {
  return {
    retryWrong,
    items: groups.map((group, index) => ({ key: `item_${index}`, group, isRetry: false })),
    position: 0,
    goal: groups.length,
    clearedKeys: [],
    firstTry: {},
    hearts,
    mistakes: 0,
    combo: 0,
    maxCombo: 0,
    status: groups.length === 0 ? 'won' : 'playing',
  };
}

export function currentItem(state: SessionState): SessionItem | null {
  return state.status === 'playing' ? (state.items[state.position] ?? null) : null;
}

/** Tekrar kopyası: aynı soru, yeni kimlik, karıştırılmış şıklar — ezberlenmiş konumdan cevap verilemesin. */
export function cloneForRetry(group: QuizQuestionGroup, attempt: number): QuizQuestionGroup {
  return {
    ...group,
    questions: group.questions.map((question) => ({
      ...question,
      id: `${question.id}_r${attempt}`,
      // word_match'te şıklar 4 kelimenin ortak listesidir; orada da karıştırmak zararsız.
      options: question.options.length > 1 ? shuffle(question.options) : question.options,
    })),
  };
}

/**
 * Mevcut sorunun sonucunu işler. İlerletmez — kullanıcı geri bildirim panelini
 * görüp "Devam"a basınca `advanceSession` çağrılır.
 */
export function answerCurrent(state: SessionState, correct: boolean): SessionState {
  const item = currentItem(state);
  if (!item) return state;

  const firstTry = item.key in state.firstTry ? state.firstTry : { ...state.firstTry, [item.key]: correct };

  if (correct) {
    const combo = state.combo + 1;
    return {
      ...state,
      firstTry,
      clearedKeys: state.clearedKeys.includes(item.key) ? state.clearedKeys : [...state.clearedKeys, item.key],
      combo,
      maxCombo: Math.max(state.maxCombo, combo),
    };
  }

  if (!state.retryWrong) {
    return {
      ...state,
      firstTry,
      clearedKeys: state.clearedKeys.includes(item.key) ? state.clearedKeys : [...state.clearedKeys, item.key],
      mistakes: state.mistakes + 1,
      combo: 0,
    };
  }

  const attempt = state.items.filter((other) => other.key === item.key).length;
  const hearts = state.hearts === null ? null : Math.max(0, state.hearts - 1);
  return {
    ...state,
    firstTry,
    items: [...state.items, { key: item.key, group: cloneForRetry(item.group, attempt), isRetry: true }],
    hearts,
    mistakes: state.mistakes + 1,
    combo: 0,
    status: hearts === 0 ? 'out_of_hearts' : state.status,
  };
}

export function advanceSession(state: SessionState): SessionState {
  if (state.status !== 'playing') return state;
  const position = state.position + 1;
  return { ...state, position, status: position >= state.items.length ? 'won' : 'playing' };
}

/**
 * Kalan soruların bir kısmını düşürür ("Şu an dinleyemiyorum" — ses soruları).
 * Mevcut soru da dâhildir. Hiç temizlenmemiş ve kuyrukta başka kopyası
 * kalmamış özgün sorular hedeften düşülür; yoksa ilerleme çubuğu asla dolmaz.
 */
export function dropRemaining(state: SessionState, shouldDrop: (group: QuizQuestionGroup) => boolean): SessionState {
  if (state.status !== 'playing') return state;
  const done = state.items.slice(0, state.position);
  const remaining = state.items.slice(state.position);
  const kept = remaining.filter((item) => !shouldDrop(item.group));
  const survivingKeys = new Set([...kept.map((item) => item.key), ...state.clearedKeys]);
  const droppedKeys = new Set(
    remaining.filter((item) => !survivingKeys.has(item.key)).map((item) => item.key),
  );
  const items = [...done, ...kept];
  return {
    ...state,
    items,
    goal: state.goal - droppedKeys.size,
    status: state.position >= items.length ? 'won' : 'playing',
  };
}

/** 0-1 arası — yalnızca doğru cevapla dolar. */
export function sessionProgress(state: SessionState): number {
  return state.goal > 0 ? Math.min(1, state.clearedKeys.length / state.goal) : 1;
}

/** İlk denemede doğru bilinen özgün soruların oranı (0-100). */
export function firstTryAccuracy(state: SessionState): number {
  if (state.goal <= 0) return 100;
  const correct = Object.values(state.firstTry).filter(Boolean).length;
  return Math.round((correct / state.goal) * 100);
}
