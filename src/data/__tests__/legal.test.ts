import documents from '../legalDocuments.json';
import { getLegalDocument, LEGAL_DOCUMENT_IDS } from '@data/legal';
import { TRIAL_DAYS } from '@utils/premium';

describe('yasal metinler', () => {
  it('her belge iki dilde ve bölüm sayıları eşit', () => {
    for (const id of LEGAL_DOCUMENT_IDS) {
      expect(documents[id].tr.sections.length).toBeGreaterThan(0);
      expect(documents[id].tr.sections.length).toBe(documents[id].en.sections.length);
    }
  });

  it('bütün yer tutucular doldurulur ({{...}} kalmaz)', () => {
    for (const id of LEGAL_DOCUMENT_IDS) {
      for (const language of ['tr', 'en'] as const) {
        const text = getLegalDocument(id, language).sections.map((section) => section.heading + section.body).join('\n');
        expect(text).not.toMatch(/\{\{/);
      }
    }
  });

  it('abonelik koşulları uygulamadaki deneme süresi ve fiyatla aynı', () => {
    const tr = getLegalDocument('subscription', 'tr').sections.map((section) => section.body).join('\n');
    const en = getLegalDocument('subscription', 'en').sections.map((section) => section.body).join('\n');
    expect(tr).toContain(`${TRIAL_DAYS} günlük ücretsiz deneme`);
    expect(tr).toContain('4,99 €');
    expect(en).toContain(`${TRIAL_DAYS}-day free trial`);
    expect(en).toContain('€4.99');
  });

  it('gizlilik politikası silme ve dışa aktarma yolunu anlatır', () => {
    const privacy = getLegalDocument('privacy', 'tr').sections.map((section) => section.body).join('\n');
    expect(privacy).toContain('Verilerimi dışa aktar');
    expect(privacy).toContain('Tüm verileri sıfırla');
  });
});
