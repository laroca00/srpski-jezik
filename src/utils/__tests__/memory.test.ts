import { activeLapses, difficultyFactor, forecastReviews, memoryStrength, nextConfidence, rankForPractice, reviewIntervalDays } from '@utils/memory';
import { AUDIO_TYPES, levelProfile, clampLevel, levelWithDative } from '@utils/difficulty';

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;

describe('hafıza gücü', () => {
  it('tekrardan hemen sonra 1, vadede 0.5, vadenin iki katında 0', () => {
    const interval = reviewIntervalDays(3) * DAY;
    expect(memoryStrength(3, NOW, NOW)).toBe(1);
    expect(memoryStrength(3, NOW - interval, NOW)).toBeCloseTo(0.5);
    expect(memoryStrength(3, NOW - 2 * interval, NOW)).toBe(0);
    expect(memoryStrength(3, NOW - 10 * interval, NOW)).toBe(0);
  });

  it('yüksek güvenli kelime daha yavaş zayıflar', () => {
    expect(memoryStrength(5, NOW - 3 * DAY, NOW)).toBeGreaterThan(memoryStrength(1, NOW - 3 * DAY, NOW));
  });

  it('kutular 1-6: doğru bir ileri, yanlış iki geri, sınırlarda kalır', () => {
    expect(nextConfidence(6, true)).toBe(6);
    expect(nextConfidence(3, true)).toBe(4);
    expect(nextConfidence(6, false)).toBe(4);
    expect(nextConfidence(2, false)).toBe(1);
    expect(nextConfidence(1, false)).toBe(1);
  });

  it('tekrar merdiveni 1 · 2 · 4 · 7 · 14 · 30 gün', () => {
    expect([1, 2, 3, 4, 5, 6].map((box) => reviewIntervalDays(box))).toEqual([1, 2, 4, 7, 14, 30]);
    // Kutu dışı değerler sınıra çekilir (eski kayıtlarda 0 ya da 7 olamaz ama korunaklı).
    expect(reviewIntervalDays(0)).toBe(1);
    expect(reviewIntervalDays(9)).toBe(30);
  });

  it('zorlanılan kelime daha sık gelir; en fazla yarıya iner, 1 günün altına düşmez', () => {
    expect(reviewIntervalDays(6, 1)).toBe(24);
    expect(reviewIntervalDays(6, 2)).toBe(20);
    expect(reviewIntervalDays(6, 4)).toBe(15);
    expect(reviewIntervalDays(6, 10)).toBe(15);
    expect(reviewIntervalDays(1, 4)).toBe(1);
    expect(difficultyFactor(0)).toBe(1);
  });

  it('art arda doğrular zorluk cezasını eritir', () => {
    expect(activeLapses(3, 0)).toBe(3);
    expect(activeLapses(3, 2)).toBe(1);
    expect(activeLapses(3, 5)).toBe(0);
  });

  it('aynı kutuda zor kelimenin hafızası daha hızlı zayıflar', () => {
    const lastSeen = NOW - 5 * DAY;
    expect(memoryStrength(4, lastSeen, NOW, 4)).toBeLessThan(memoryStrength(4, lastSeen, NOW, 0));
  });

  it('tekrar takvimi: vadesi geçmiş bugüne, sonrası yarın/hafta', () => {
    const tomorrow = NOW;
    const forecast = forecastReviews([tomorrow - 3 * DAY, tomorrow - 1, tomorrow, tomorrow + DAY / 2, tomorrow + 3 * DAY, tomorrow + 8 * DAY], tomorrow);
    expect(forecast).toEqual({ today: 2, tomorrow: 2, thisWeek: 3 });
  });

  it('pratik en zayıf hafızadan başlar; zayıf kelime öne çekilir', () => {
    const ranked = rankForPractice(
      [
        { wordId: 'taze', confidence: 3, lastReviewedAt: NOW, weak: false },
        { wordId: 'unutulmus', confidence: 1, lastReviewedAt: NOW - 5 * DAY, weak: false },
        { wordId: 'orta', confidence: 2, lastReviewedAt: NOW - 2 * DAY, weak: false },
        { wordId: 'zayif_taze', confidence: 3, lastReviewedAt: NOW - 3 * DAY, weak: true },
      ],
      NOW,
      3,
    );
    expect(ranked[0]).toBe('unutulmus');
    expect(ranked).not.toContain('taze');
    expect(ranked).toContain('zayif_taze');
  });
});

describe('ders seviyeleri', () => {
  it('seviye 1-5 arasına sıkıştırılır', () => {
    expect(clampLevel(0)).toBe(1);
    expect(clampLevel(9)).toBe(5);
  });

  it('seviye yükseldikçe tanıma soruları kaybolur, üretim artar', () => {
    expect(levelProfile(1).generalTypes).toContain('multiple_choice');
    expect(levelProfile(5).generalTypes).not.toContain('multiple_choice');
    expect(levelProfile(5).generalTypes).toContain('typing');
    expect(levelProfile(1).includeGrammar).toBe(false);
    expect(levelProfile(4).includeWordMatch).toBe(false);
  });

  it('ses kapalıyken hiçbir seviyede dinleme sorusu kalmaz, liste boş kalmaz', () => {
    for (let level = 1; level <= 5; level++) {
      const types = levelProfile(level, false).generalTypes;
      expect(types.length).toBeGreaterThan(0);
      expect(types.some((type) => AUDIO_TYPES.has(type))).toBe(false);
    }
  });
});

describe('seviye yönelme eki', () => {
  it('rakamın okunuşuna uyar', () => {
    expect([2, 3, 4, 5].map(levelWithDative)).toEqual(["2'ye", "3'e", "4'e", "5'e"]);
  });
});
