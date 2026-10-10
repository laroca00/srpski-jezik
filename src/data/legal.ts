import documents from './legalDocuments.json';
import { LEGAL_CONFIG } from '@/config/legal';
import { FREE_DAILY_LESSONS, formatEuro, PLAN_PRICES_EUR, TRIAL_DAYS } from '@utils/premium';
import type { AppLanguage } from '@/types/profile';

/**
 * Yasal metinler JSON'da tutulur: uygulama buradan gösterir, `scripts/export-legal.js`
 * aynı dosyadan Play Console'a verilecek yayımlanabilir sürümü üretir — iki
 * kopya birbirinden kaymasın diye tek kaynak.
 */
export type LegalDocumentId = 'privacy' | 'terms' | 'subscription' | 'dataNotice';

export const LEGAL_DOCUMENT_IDS: LegalDocumentId[] = ['privacy', 'terms', 'subscription', 'dataNotice'];

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocument {
  title: string;
  sections: LegalSection[];
}

const MISSING: Record<AppLanguage, { controllerName: string; contactEmail: string }> = {
  tr: { controllerName: '[veri sorumlusunun adı]', contactEmail: '[iletişim e-postası]' },
  en: { controllerName: '[data controller name]', contactEmail: '[contact e-mail]' },
};

export function legalPlaceholders(language: AppLanguage): Record<string, string> {
  return {
    controllerName: LEGAL_CONFIG.controllerName || MISSING[language].controllerName,
    contactEmail: LEGAL_CONFIG.contactEmail || MISSING[language].contactEmail,
    governingLaw: LEGAL_CONFIG.governingLaw[language],
    trialDays: String(TRIAL_DAYS),
    monthlyPrice: formatEuro(PLAN_PRICES_EUR.monthly, language),
    yearlyPrice: formatEuro(PLAN_PRICES_EUR.yearly, language),
    freeLessons: String(FREE_DAILY_LESSONS),
  };
}

export function fillPlaceholders(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);
}

export function getLegalDocument(id: LegalDocumentId, language: AppLanguage): LegalDocument {
  const source = documents[id][language];
  const values = legalPlaceholders(language);
  return {
    title: source.title,
    sections: source.sections.map((section) => ({
      heading: fillPlaceholders(section.heading, values),
      body: fillPlaceholders(section.body, values),
    })),
  };
}
