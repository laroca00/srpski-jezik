import { PHRASEBOOK } from './phrasebookData';
import { IDIOMS } from './idiomsData';
import { TURKISMS } from './turkismsData';
import { pick } from '@utils/localize';
import type { DrillItem } from '@utils/drill';
import type { AppLanguage } from '@/types/profile';

/** Hızlı testin kaynakları: başvuru ekranları. Cevap arayüz dilinde. */
export type DrillSource = 'phrasebook' | 'idioms' | 'turkisms';

export function drillItems(source: DrillSource, language: AppLanguage): DrillItem[] {
  switch (source) {
    case 'phrasebook':
      return PHRASEBOOK.flatMap((section) => section.phrases).map((p) => ({ id: p.id, serbian: p.serbian, answer: pick(language, p.turkish, p.english) }));
    case 'idioms':
      return IDIOMS.map((i) => ({ id: i.id, serbian: i.serbian, answer: pick(language, i.equivalentTr, i.equivalentEn) }));
    case 'turkisms':
      return TURKISMS.flatMap((section) => section.words).map((w) => ({ id: w.id, serbian: w.serbian, answer: pick(language, w.meaningTr, w.meaningEn) }));
  }
}

/** Ses kimliği: ekranlardaki AudioButton ile aynı (gömülü klip anahtarı). */
export function drillAudioId(source: DrillSource, id: string): string {
  if (source === 'phrasebook') return `phrase_${id}`;
  if (source === 'turkisms') return `turkism_${id}`;
  return id;
}
