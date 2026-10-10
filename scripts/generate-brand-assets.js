#!/usr/bin/env node
/**
 * Uygulama ikonu, splash ve Play Store görsellerini tek bir tasarımdan üretir.
 * Tasarım HTML/SVG olarak burada yaşar, PNG'ye Edge headless ile basılır —
 * böylece ikon değiştiğinde tüm boyutlar birbirinden kaymadan yeniden üretilir.
 *
 * Kullanım: node scripts/generate-brand-assets.js
 * Gereken: Microsoft Edge (Windows'ta kurulu gelir). Çıktılar:
 *   src/assets/images/{icon,android-icon-*,splash-icon,favicon}.png
 *   docs/store/graphics/{play-icon-512,feature-graphic-1024x500}.png
 *
 * Renkler design/colors.ts ile aynı (emerald600, bone, brass); o dosya TS
 * olduğu için buradan import edilemiyor, değişirse burası da güncellenmeli.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const EDGE_CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const edge = EDGE_CANDIDATES.find((p) => fs.existsSync(p));
if (!edge) {
  console.error('Edge bulunamadı; EDGE_CANDIDATES listesine yol ekle.');
  process.exit(1);
}

const EMERALD = '#1C4B3A';
const EMERALD_DEEP = '#0E3A2C';
const BONE = '#F7F3EA';
const BRASS = '#A88B4F';

const fontUrl = (weight) =>
  'file:///' +
  path
    .join(root, `node_modules/@expo-google-fonts/playfair-display/${weight}/PlayfairDisplay_${weight}.ttf`)
    .replace(/\\/g, '/');
const interUrl = (weight) =>
  'file:///' +
  path.join(root, `node_modules/@expo-google-fonts/inter/${weight}/Inter_${weight}.ttf`).replace(/\\/g, '/');

/**
 * Marka işareti: "Ћ" (yalnızca Sırpçada olan Kiril harf) + altında pirinç
 * çizgi — Ana Sayfa başlığının altındaki vurgu çizgisinin karşılığı.
 * `scale` işaretin tuvale oranı; adaptive ikonda güvenli alan (%66 çap) için küçük.
 */
function mark({ size, scale, glyph = BONE, rule = BRASS }) {
  const g = size * scale;
  return `
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <div style="font-family:Playfair;font-weight:700;font-size:${g}px;line-height:${g * 0.78}px;color:${glyph};
                  transform:translateY(${-g * 0.02}px)">Ћ</div>
      <div style="width:${g * 0.34}px;height:${g * 0.055}px;border-radius:${g}px;background:${rule};margin-top:${g * 0.12}px"></div>
    </div>`;
}

const background = (size) => `
  <div style="position:absolute;inset:0;background:radial-gradient(circle at 30% 22%, ${EMERALD} 0%, ${EMERALD} 45%, ${EMERALD_DEEP} 100%);"></div>`;

function page(width, height, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:Playfair;font-weight:700;src:url('${fontUrl('700Bold')}')}
    @font-face{font-family:Inter;font-weight:500;src:url('${interUrl('500Medium')}')}
    @font-face{font-family:Inter;font-weight:600;src:url('${interUrl('600SemiBold')}')}
    html,body{margin:0;padding:0;background:transparent;width:${width}px;height:${height}px;overflow:hidden}
    .c{position:relative;width:${width}px;height:${height}px;overflow:hidden}
  </style></head><body><div class="c">${body}</div></body></html>`;
}

const featureGraphic = page(
  1024,
  500,
  `${background(1024)}
   <div style="position:absolute;left:96px;top:0;bottom:0;width:240px">${mark({ size: 240, scale: 0.9 })}</div>
   <div style="position:absolute;left:384px;top:0;bottom:0;right:64px;display:flex;flex-direction:column;justify-content:center">
     <div style="font-family:Playfair;font-weight:700;font-size:84px;line-height:1.05;color:${BONE}">Srpski Jezik</div>
     <div style="width:72px;height:6px;border-radius:3px;background:${BRASS};margin:28px 0 26px"></div>
     <div style="font-family:Inter;font-weight:500;font-size:34px;color:${BONE};opacity:.86;letter-spacing:.5px">Latinica · Ћирилица · A1</div>
   </div>`,
);

const jobs = [
  // Tam ikon (iOS, eski Android, Expo Go): kare, köşeler platformca yuvarlanır.
  { out: 'src/assets/images/icon.png', w: 1024, h: 1024, html: page(1024, 1024, background() + mark({ size: 1024, scale: 0.56 })) },
  // Adaptive ikon: ön plan şeffaf, işaret güvenli alanın içinde kalmalı.
  { out: 'src/assets/images/android-icon-foreground.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.4 })) },
  { out: 'src/assets/images/android-icon-background.png', w: 1024, h: 1024, html: page(1024, 1024, background()) },
  // Tematik ikon + bildirim ikonu: tek renk, şeffaf zemin (sistem boyar).
  { out: 'src/assets/images/android-icon-monochrome.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.4, glyph: '#FFFFFF', rule: '#FFFFFF' })) },
  // Splash zemini app.json'da #1B1A17 (ink); işaret onun üstünde.
  { out: 'src/assets/images/splash-icon.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.7 })) },
  { out: 'src/assets/images/favicon.png', w: 48, h: 48, html: page(48, 48, background() + mark({ size: 48, scale: 0.6 })) },
  // Play Console: yüksek çözünürlüklü ikon (512, 32-bit, şeffaflık yok) ve tanıtım görseli.
  { out: 'docs/store/graphics/play-icon-512.png', w: 512, h: 512, html: page(512, 512, background() + mark({ size: 512, scale: 0.56 })) },
  { out: 'docs/store/graphics/feature-graphic-1024x500.png', w: 1024, h: 500, html: featureGraphic },
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-'));
for (const job of jobs) {
  const htmlPath = path.join(tmp, path.basename(job.out, '.png') + '.html');
  fs.writeFileSync(htmlPath, job.html);
  const outPath = path.join(root, job.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  execFileSync(edge, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-device-scale-factor=1',
    `--window-size=${job.w},${job.h}`,
    ...(job.transparent ? ['--default-background-color=00000000'] : []),
    `--screenshot=${outPath}`,
    'file:///' + htmlPath.replace(/\\/g, '/'),
  ], { stdio: 'ignore' });
  console.log('✓', job.out);
}
fs.rmSync(tmp, { recursive: true, force: true });
