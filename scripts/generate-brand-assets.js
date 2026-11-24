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
 * İşaret (24 Kasım): konuşma balonu içinde "Ć" ve pirinç aksan; clay zemin. Sahip
 * kilim baklavası konseptini istemedi; yön logo-designer ile seçildi (balon = dil,
 * Ć = Latin Sırpçanın kendine özgü harfi). Degrade yok, düz renk.
 * Renkler design/colors.ts ile aynı (clay, bone, ink, brass, emerald600); o dosya TS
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

const BONE = '#F3F4F7';
const BRASS = '#B97A0E';
const CLAY = '#C2452D';
const INK = '#14172B';

const font = (pkg, file) =>
  'file:///' + path.join(root, `node_modules/@expo-google-fonts/${pkg}/${file}`).replace(/\\/g, '/');

/** 512'lik tasarım tuvalinde işaretin kare çerçevesi (balon + kuyruk + aksan, ortalı). */
const MARK_VIEWBOX = '66 77 380 380';
const BUBBLE = '<rect x="84" y="86" width="344" height="294" rx="84"/><path d="M134 340V448L238 372Z"/>';
const LETTER = '<path d="M308 211A70 70 0 1 0 308 305" fill="none" stroke-width="52"/>';
const ACCENT = '<path d="M274 110H322L280 152H232Z"/>';

/**
 * Marka işareti. `scale` işaretin tuvale oranı; adaptive ikonda güvenli alanın
 * (%66 çap) içinde kalsın diye küçük. `mono` verilirse balon o tek renk, harf ve
 * aksan balondan oyulur (tematik ikon, sistem boyar).
 */
function mark({ size, scale, mono }) {
  const w = size * scale;
  const art = mono
    ? `<defs><mask id="cut"><g fill="#fff">${BUBBLE}</g><g stroke="#000">${LETTER}</g><g fill="#000">${ACCENT}</g></mask></defs>` +
      `<rect x="0" y="0" width="512" height="512" fill="${mono}" mask="url(#cut)"/>`
    : `<g fill="${BONE}">${BUBBLE}</g><g stroke="${INK}">${LETTER}</g><g fill="${BRASS}">${ACCENT}</g>`;
  return `
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;line-height:0">
      <svg width="${w}" height="${w}" viewBox="${MARK_VIEWBOX}" xmlns="http://www.w3.org/2000/svg">${art}</svg>
    </div>`;
}

const background = (color = CLAY) => `<div style="position:absolute;inset:0;background:${color}"></div>`;

function page(width, height, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:Display;font-weight:800;src:url('${font('sofia-sans-condensed', '800ExtraBold/SofiaSansCondensed_800ExtraBold.ttf')}')}
    @font-face{font-family:Body;font-weight:600;src:url('${font('sofia-sans', '600SemiBold/SofiaSans_600SemiBold.ttf')}')}
    @font-face{font-family:Cyr;font-weight:600;src:url('${font('inter', '600SemiBold/Inter_600SemiBold.ttf')}')}
    html,body{margin:0;padding:0;background:transparent;width:${width}px;height:${height}px;overflow:hidden}
    .c{position:relative;width:${width}px;height:${height}px;overflow:hidden}
  </style></head><body><div class="c">${body}</div></body></html>`;
}

const featureGraphic = page(
  1024,
  500,
  `${background()}
   <div style="position:absolute;left:80px;top:0;bottom:0;width:300px">${mark({ size: 300, scale: 1 })}</div>
   <div style="position:absolute;left:420px;top:0;bottom:0;right:56px;display:flex;flex-direction:column;justify-content:center">
     <div style="font-family:Display;font-weight:800;font-size:104px;line-height:1;color:${BONE}">Fića</div>
     <div style="font-family:Body;font-weight:600;font-size:34px;color:${BONE};opacity:.9;margin-top:20px">Latinica i <span style="font-family:Cyr">ћирилица</span>, A1</div>
   </div>`,
);

const jobs = [
  // Tam ikon (iOS, eski Android, Expo Go): kare, köşeler platformca yuvarlanır.
  { out: 'src/assets/images/icon.png', w: 1024, h: 1024, html: page(1024, 1024, background() + mark({ size: 1024, scale: 0.76 })) },
  // Adaptive ikon: ön plan şeffaf, işaret güvenli alanın içinde kalmalı.
  { out: 'src/assets/images/android-icon-foreground.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.52 })) },
  { out: 'src/assets/images/android-icon-background.png', w: 1024, h: 1024, html: page(1024, 1024, background()) },
  // Tematik ikon + bildirim ikonu: tek renk, şeffaf zemin (sistem boyar).
  { out: 'src/assets/images/android-icon-monochrome.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.52, mono: '#FFFFFF' })) },
  // Splash zemini app.json'da marka yeşili (#0F7355); işaret onun üstünde.
  { out: 'src/assets/images/splash-icon.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.5 })) },
  { out: 'src/assets/images/favicon.png', w: 48, h: 48, html: page(48, 48, background() + mark({ size: 48, scale: 0.84 })) },
  // Play Console: yüksek çözünürlüklü ikon (512, 32-bit, şeffaflık yok) ve tanıtım görseli.
  { out: 'docs/store/graphics/play-icon-512.png', w: 512, h: 512, html: page(512, 512, background() + mark({ size: 512, scale: 0.76 })) },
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
