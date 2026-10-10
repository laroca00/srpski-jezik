#!/usr/bin/env node
/**
 * Uygulamadaki yasal metinleri (src/data/legalDocuments.json) yayımlanabilir
 * HTML'e çevirir: docs/legal/<belge>.html. Play Console gizlilik politikası
 * için herkese açık bir URL ister; bu dosyalar oraya (ör. GitHub Pages)
 * yüklenir. Metin tek kaynaktan gelir, uygulamadaki sürümle kaymaz.
 *
 * Kullanım: node scripts/export-legal.js
 * Yer tutucu değerleri src/config/legal.ts ve src/utils/premium.ts'ten okunur;
 * boş kalan alan varsa uyarı basar ve çıktıda köşeli parantezli bırakır.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const documents = JSON.parse(read('src/data/legalDocuments.json'));
const config = read('src/config/legal.ts');
const premium = read('src/utils/premium.ts');

function stringField(source, name) {
  const match = source.match(new RegExp(`${name}:\\s*'([^']*)'`));
  return match ? match[1] : '';
}
function numberConst(source, name) {
  const match = source.match(new RegExp(`${name}\\s*=\\s*([0-9.]+)`));
  return match ? Number(match[1]) : NaN;
}
const prices = premium.match(/PLAN_PRICES_EUR[^=]*=\s*\{\s*monthly:\s*([0-9.]+),\s*yearly:\s*([0-9.]+)/);

const common = {
  controllerName: stringField(config, 'controllerName'),
  contactEmail: stringField(config, 'contactEmail'),
  trialDays: String(numberConst(premium, 'TRIAL_DAYS')),
  freeLessons: String(numberConst(premium, 'FREE_DAILY_LESSONS')),
};
const effectiveDate = stringField(config, 'effectiveDate');
const formatEuro = (value, language) => (language === 'tr' ? `${value.toFixed(2).replace('.', ',')} €` : `€${value.toFixed(2)}`);
const missing = {
  tr: { controllerName: '[veri sorumlusunun adı]', contactEmail: '[iletişim e-postası]' },
  en: { controllerName: '[data controller name]', contactEmail: '[contact e-mail]' },
};

function valuesFor(language) {
  return {
    ...common,
    controllerName: common.controllerName || missing[language].controllerName,
    contactEmail: common.contactEmail || missing[language].contactEmail,
    governingLaw: language === 'tr' ? 'Türkiye Cumhuriyeti' : 'the Republic of Türkiye',
    monthlyPrice: formatEuro(Number(prices[1]), language),
    yearlyPrice: formatEuro(Number(prices[2]), language),
  };
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);

function renderLanguage(doc, language) {
  const values = valuesFor(language);
  const sections = doc.sections
    .map((section) => {
      const paragraphs = escapeHtml(fill(section.body, values)).split('\n').join('<br>');
      return `<h2>${escapeHtml(fill(section.heading, values))}</h2>\n<p>${paragraphs}</p>`;
    })
    .join('\n');
  const updated = language === 'tr' ? `Yürürlük tarihi: ${effectiveDate}` : `Effective date: ${effectiveDate}`;
  return `<section lang="${language}" id="${language}">\n<h1>${escapeHtml(doc.title)}</h1>\n<p class="meta">${updated}</p>\n${sections}\n</section>`;
}

const FILE_NAMES = { privacy: 'privacy-policy', terms: 'terms-of-service', subscription: 'subscription-terms', dataNotice: 'data-protection-notice' };
const outDir = path.join(root, 'docs', 'legal');
fs.mkdirSync(outDir, { recursive: true });

for (const [id, doc] of Object.entries(documents)) {
  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(doc.en.title)} · Srpski Jezik</title>
<style>
  body { font-family: -apple-system, system-ui, sans-serif; max-width: 720px; margin: 0 auto; padding: 24px 16px 64px; line-height: 1.6; color: #1B1A17; background: #F7F3EA; }
  h1 { font-size: 28px; margin-bottom: 4px; } h2 { font-size: 18px; margin-top: 28px; }
  .meta { color: #5C574C; font-size: 14px; } nav a { margin-right: 12px; color: #1C4B3A; }
  section + section { border-top: 1px solid #E4DDCC; margin-top: 48px; padding-top: 8px; }
</style>
</head>
<body>
<nav><a href="#tr">Türkçe</a><a href="#en">English</a></nav>
${renderLanguage(doc.tr, 'tr')}
${renderLanguage(doc.en, 'en')}
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, `${FILE_NAMES[id]}.html`), html);
  console.log(`docs/legal/${FILE_NAMES[id]}.html yazıldı`);
}

const empty = ['controllerName', 'contactEmail'].filter((key) => !common[key]);
if (empty.length > 0) {
  console.warn(`\nUYARI: src/config/legal.ts içinde boş alanlar var: ${empty.join(', ')} — yayından önce doldur.`);
}
