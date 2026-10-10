/**
 * Yasal metinlerde geçen kimlik ve iletişim bilgileri. YAYINDAN ÖNCE
 * doldurulmalı: Play Console gizlilik politikası URL'si ve geliştirici
 * iletişim adresi ister, KVKK/GDPR veri sorumlusunun adını ve başvuru yolunu
 * ister. Boş değerler uygulamada köşeli parantezli yer tutucu olarak görünür
 * (bkz. data/legalDocuments.ts) — bilinçli: eksik bilgiyle yayına çıkılmasın.
 */
export const LEGAL_CONFIG = {
  /** Veri sorumlusu / geliştirici (kişi ya da şirket adı). */
  controllerName: '',
  /** Gizlilik ve veri talepleri için e-posta. */
  contactEmail: '',
  /** Yayımlanmış gizlilik politikasının adresi (Play Console bunu ister). */
  privacyPolicyUrl: '',
  /** Uyuşmazlıklarda uygulanacak hukuk. */
  governingLaw: { tr: 'Türkiye Cumhuriyeti', en: 'the Republic of Türkiye' },
  /** Metinlerin yürürlük tarihi (YYYY-MM-DD). */
  effectiveDate: '2026-09-29',
};
