import type { ScriptPreference } from '@/types/alphabet';

/** settings tablosu anahtarı — tercih diğer ayarlarla aynı yerde yaşar. */
export const SCRIPT_PREFERENCE_KEY = 'script.preference';

/**
 * Varsayılan Latin: A1 öğrencisi Kiril'i henüz bilmiyor, uygulamayı ilk açtığında
 * okuyamadığı bir alfabeyle karşılaşmamalı. Kiril'e geçiş bilinçli bir seçim.
 */
export const DEFAULT_SCRIPT_PREFERENCE: ScriptPreference = 'latin';

/** Seçenekler ve her birinin örnek yazımı; etiketler arayüz dilinde sözlükten gelir (t.script). */
export const SCRIPT_OPTIONS: { value: ScriptPreference; sample: string }[] = [
  { value: 'latin', sample: 'Zdravo' },
  { value: 'cyrillic', sample: 'Здраво' },
  { value: 'both', sample: 'Zdravo / Здраво' },
];

/** Kayıttan gelen serbest biçimli string'i güvenli şekilde daraltır. */
export function parseScriptPreference(raw: string | null | undefined): ScriptPreference {
  return raw === 'latin' || raw === 'cyrillic' || raw === 'both' ? raw : DEFAULT_SCRIPT_PREFERENCE;
}
