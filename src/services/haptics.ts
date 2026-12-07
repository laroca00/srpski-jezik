import * as Haptics from 'expo-haptics';
import { playAnswerSound } from '@services/answerSounds';

/**
 * Dokunsal geri bildirim tek yerden. Kurallar (HIG playing-haptics.md):
 * anlamlı olay başına bir kez, görselle aynı anda, hiçbir zaman tek geri
 * bildirim olarak değil. Sistemde titreşim kapalıysa ya da cihaz desteklemiyorsa
 * çağrı sessizce düşer; uygulama akışını asla bozmaz.
 */
function safe(run: () => Promise<void>): void {
  run().catch(() => undefined);
}

/** Sekme değişimi, seçim adımı: en hafif "tık". */
export function tapFeedback(): void {
  safe(() => Haptics.selectionAsync());
}

/** Eşikli yüzeyin basılıp bırakılması: hafif darbe. */
export function pressFeedback(): void {
  safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

/**
 * Cevap kontrolü: doğru / yanlış bildirim titreşimi ve sesi. Bütün cevap
 * kontrolleri buradan geçtiği için ses de buraya bağlı; ayarı answerSounds'ta.
 */
export function answerFeedback(correct: boolean): void {
  playAnswerSound(correct);
  safe(() =>
    Haptics.notificationAsync(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error),
  );
}

/**
 * Bir kez yaşanan kutlama (ünitenin madalyonu açıldı): başarı titreşimi, ses
 * yok (cevap sesiyle karışmasın). Görsel kutlamayla aynı anda çağrılır.
 */
export function celebrationFeedback(): void {
  safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}
