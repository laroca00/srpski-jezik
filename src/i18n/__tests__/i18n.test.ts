import { tr } from '@/i18n/tr';
import { en } from '@/i18n/en';

/**
 * Tip sistemi (`en: Messages`) çoğu eksik anahtarı yakalar, ama
 * `Record<number, string>` gibi alanlarda anahtar kümesini denetlemez: seviye
 * adlarından biri İngilizcede unutulsa tsc geçer, ekranda boş kalırdı.
 */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('arayüz sözlükleri', () => {
  it('İngilizce sözlük Türkçeyle birebir aynı anahtarlara sahip', () => {
    expect(keyPaths(en).sort()).toEqual(keyPaths(tr).sort());
  });

  it('diziler (gün kısaltmaları, övgüler) aynı uzunlukta', () => {
    expect(en.weekly.weekdaysShort).toHaveLength(tr.weekly.weekdaysShort.length);
    expect(en.feedback.praise).toHaveLength(tr.feedback.praise.length);
  });

  it('boş metin yok', () => {
    // Yüzde işaretinin yeri dile göre değişir; ön ek ya da son ekten biri bilerek boştur.
    const INTENTIONALLY_EMPTY = new Set(['format.percentAffix.prefix', 'format.percentAffix.suffix']);
    const empty = keyPaths(en).filter((path) => {
      if (INTENTIONALLY_EMPTY.has(path)) return false;
      const value = path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], en);
      return typeof value === 'string' && value.trim() === '';
    });
    expect(empty).toEqual([]);
  });

  it('İngilizce tekil/çoğul ayrımı yapılır', () => {
    expect(en.home.reviewDue(1)).toBe('1 word due for review');
    expect(en.home.reviewDue(3)).toBe('3 words due for review');
  });

  it('yüzde işaretinin yeri dile göre değişir', () => {
    expect(tr.format.percent(80)).toBe('%80');
    expect(en.format.percent(80)).toBe('80%');
  });
});
