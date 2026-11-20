/**
 * Kendi reklam sayfamızın (AdMob olmayan sürüm) süre ve içerik kuralları.
 * Süre dolmadan kapatılırsa can verilmez: AdMob'un ödüllü reklamıyla aynı
 * sözleşme. Bekleme boşa gitmesin diye sayfa örnek cümleler döndürür.
 */
export const HOUSE_AD_SLIDE_SECONDS = 15;

/** Kalan saniye (0'ın altına inmez). */
export function houseAdRemaining(startedAt: number, now: number, totalSeconds: number): number {
  const elapsed = Math.floor((now - startedAt) / 1000);
  return Math.max(0, totalSeconds - elapsed);
}

/** Şu an gösterilecek cümlenin sırası; cümleler bitince başa döner. */
export function houseAdSlideIndex(startedAt: number, now: number, slideCount: number): number {
  if (slideCount <= 0) return 0;
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000));
  return Math.floor(elapsed / HOUSE_AD_SLIDE_SECONDS) % slideCount;
}

/** "1:05" biçimi. */
export function formatSeconds(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
