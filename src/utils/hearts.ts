import type { Messages } from '@/i18n';

/**
 * Can (kalp) sistemi — saf, veritabanına dokunmaz. Kalıcı kayıt heartsService'te.
 *
 * - En fazla MAX_HEARTS can. Ders ve kategori quizinde her yanlış cevap 1 can götürür.
 * - Eksik can her HEART_REFILL_MS'de bir dolar. Dolum "çapası" (anchor) son
 *   dolumun zamanıdır; can tamken çapa anlamsızdır ve ilk kayıpta başlatılır.
 *   Yani 5 candan 4'e düşen kullanıcı dolumu tam 4 saat sonra alır, "saat
 *   başında" değil.
 * - Pratik oturumunu bitirmek +1 can verir (bkz. PRACTICE_HEART_REWARD):
 *   can bitince uygulama kilitlenmez, kullanıcı tekrar yaparak geri kazanır.
 *
 * Sunucu yok, zaman cihazın saatinden okunur; saati ileri almak hile yapar.
 * Tek kişilik, çevrimdışı bir uygulamada bu bilinçli olarak kabul edildi.
 */
export const MAX_HEARTS = 5;
export const HEART_REFILL_MS = 4 * 60 * 60 * 1000;
export const PRACTICE_HEART_REWARD = 1;

export interface HeartsState {
  hearts: number;
  /** Bir sonraki dolumun sayıldığı başlangıç anı (epoch ms). Can tamken kullanılmaz. */
  anchor: number;
}

export interface ResolvedHearts {
  state: HeartsState;
  /** Bir sonraki canın geleceği an; can tamsa null. */
  nextRefillAt: number | null;
}

export function fullHearts(now: number): HeartsState {
  return { hearts: MAX_HEARTS, anchor: now };
}

/** Geçen süreye göre dolumları uygular. Saat geri alınmışsa (now < anchor) hiçbir şey dolmaz. */
export function resolveHearts(state: HeartsState, now: number): ResolvedHearts {
  if (state.hearts >= MAX_HEARTS) {
    return { state: { hearts: MAX_HEARTS, anchor: state.anchor }, nextRefillAt: null };
  }
  const elapsed = Math.max(0, now - state.anchor);
  const refills = Math.floor(elapsed / HEART_REFILL_MS);
  const hearts = Math.min(MAX_HEARTS, state.hearts + refills);
  if (hearts >= MAX_HEARTS) {
    return { state: { hearts: MAX_HEARTS, anchor: now }, nextRefillAt: null };
  }
  const anchor = state.anchor + refills * HEART_REFILL_MS;
  return { state: { hearts, anchor }, nextRefillAt: anchor + HEART_REFILL_MS };
}

export function loseHeart(state: HeartsState, now: number): HeartsState {
  const { state: current } = resolveHearts(state, now);
  if (current.hearts <= 0) return current;
  // Tam candan düşülüyorsa dolum sayacı ŞİMDİ başlar.
  const anchor = current.hearts >= MAX_HEARTS ? now : current.anchor;
  return { hearts: current.hearts - 1, anchor };
}

export function gainHearts(state: HeartsState, now: number, amount: number): HeartsState {
  const { state: current } = resolveHearts(state, now);
  const hearts = Math.min(MAX_HEARTS, current.hearts + amount);
  return { hearts, anchor: hearts >= MAX_HEARTS ? now : current.anchor };
}

/** "3 sa 12 dk" / "12 dk" / "1 dk" — geri sayım etiketi. */
export function formatRefillCountdown(t: Messages, ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  return t.format.countdown(Math.floor(totalMinutes / 60), totalMinutes % 60);
}

/** Can durumu (Dersler'in can alt sayfası, quiz ana sayfası): sınırsız, dolu ya da dolum bekliyor. */
export type HeartsStatus = { kind: 'unlimited' } | { kind: 'full' } | { kind: 'refilling'; msLeft: number };

/**
 * Gösterilecek can durumu. Premium'da can sayılmaz; can tamsa ya da dolum anı
 * bilinmiyorsa "dolu"; aksi hâlde bir sonraki cana kalan süre (geçmişte
 * kalmışsa 0: tazeleme gelene kadar "1 dk" gösterilir).
 */
export function heartsStatus(hearts: number, nextHeartAt: number | null, now: number, unlimited: boolean): HeartsStatus {
  if (unlimited) return { kind: 'unlimited' };
  if (hearts >= MAX_HEARTS || nextHeartAt === null) return { kind: 'full' };
  return { kind: 'refilling', msLeft: Math.max(0, nextHeartAt - now) };
}
