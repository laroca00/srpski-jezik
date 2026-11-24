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
 * Görsel dil "Ćilim" (docs/dev/design.md): düz koyu kiremit zemin, üstünde tek
 * büyük Pirot kilimi baklavası ve göbeğinde Sofia Sans Condensed "Ћ". Degrade yok.
 * Renkler design/colors.ts ile aynı (emerald600, bone, brass, clay); o dosya TS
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

const EMERALD = '#0F7355';
const BONE = '#F3F4F7';
const BRASS = '#B97A0E';
const CLAY = '#C2452D';
/** İkon zemini: kilimlerin koyu kiremit tonu; uygulama içi marka yeşili göbekte kalıyor. */
const MADDER = '#8C2F1E';

const font = (pkg, file) =>
  'file:///' + path.join(root, `node_modules/@expo-google-fonts/${pkg}/${file}`).replace(/\\/g, '/');

/**
 * Bir basamaklı baklava: 7x7 hücre, merkeze uzaklığa göre halka renkleri
 * (dış → göbek). Uygulamadaki KilimBand ile aynı geometri.
 */
function diamond(x, y, cell, tones) {
  const n = 7;
  const c = (n - 1) / 2;
  let rects = '';
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const d = Math.abs(col - c) + Math.abs(row - c);
      if (d > c) continue;
      const tone = tones[(c - d) % tones.length];
      rects += `<rect x="${x + col * cell}" y="${y + row * cell}" width="${cell + 0.5}" height="${cell + 0.5}" fill="${tone}"/>`;
    }
  }
  return rects;
}

/**
 * Marka işareti (23 Kasım'dan beri): tuvali kaplayan TEK basamaklı kilim
 * baklavası, göbeğinde "Ћ" (yalnızca Sırpçada olan Kiril harf). 11x11 hücre,
 * merkeze Manhattan uzaklığına göre halkalar: dış kenar pirinç, ardından kemik
 * beyazı, göbek marka yeşili. Önceki işaret (harf + altında üç küçük baklava)
 * telefon ekranındaki boyutta seçilmiyordu; tek büyük biçim uzaktan tanınıyor.
 * `scale` baklavanın tuvale oranı; adaptive ikonda köşeler güvenli alanın
 * (%66 çap) içinde kalsın diye küçük. `mono` verilirse halkalar ve harf o tek
 * renk, göbek boş (tematik ikon).
 */
function mark({ size, scale, mono }) {
  const n = 11;
  const c = (n - 1) / 2;
  const w = size * scale;
  const cell = w / n;
  const ringColor = (d) => {
    if (d === c) return mono || BRASS;
    if (d === c - 1) return mono || BONE;
    return mono ? null : EMERALD;
  };
  let rects = '';
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const d = Math.abs(col - c) + Math.abs(row - c);
      if (d > c) continue;
      const fill = ringColor(d);
      if (!fill) continue;
      rects += `<rect x="${col * cell}" y="${row * cell}" width="${cell + 0.5}" height="${cell + 0.5}" fill="${fill}"/>`;
    }
  }
  const glyph = cell * 5;
  return `
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;">
      <div style="position:relative;width:${w}px;height:${w}px;line-height:0">
        <svg width="${w}" height="${w}" viewBox="0 0 ${w} ${w}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:Display;font-weight:800;font-size:${glyph}px;line-height:1;color:${mono || BONE};padding-top:${glyph * 0.06}px">Ћ</div>
      </div>
    </div>`;
}

const background = (color = MADDER) => `<div style="position:absolute;inset:0;background:${color}"></div>`;

function page(width, height, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:Display;font-weight:800;src:url('${font('sofia-sans-condensed', '800ExtraBold/SofiaSansCondensed_800ExtraBold.ttf')}')}
    @font-face{font-family:Body;font-weight:600;src:url('${font('sofia-sans', '600SemiBold/SofiaSans_600SemiBold.ttf')}')}
    @font-face{font-family:Cyr;font-weight:600;src:url('${font('inter', '600SemiBold/Inter_600SemiBold.ttf')}')}
    html,body{margin:0;padding:0;background:transparent;width:${width}px;height:${height}px;overflow:hidden}
    .c{position:relative;width:${width}px;height:${height}px;overflow:hidden}
  </style></head><body><div class="c">${body}</div></body></html>`;
}

// Kilim bandı: tuval genişliğinde yan yana baklavalar (tanıtım görselinin alt kenarı).
function band(width, height) {
  const cell = height / 7;
  const step = cell * 7;
  let rects = '';
  for (let x = 0; x < width; x += step) rects += diamond(x, 0, cell, [BRASS, CLAY, BONE, BRASS]);
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

const featureGraphic = page(
  1024,
  500,
  `${background(EMERALD)}
   <div style="position:absolute;left:80px;top:0;bottom:56px;width:260px">${mark({ size: 260, scale: 0.92 })}</div>
   <div style="position:absolute;left:380px;top:0;bottom:56px;right:56px;display:flex;flex-direction:column;justify-content:center">
     <div style="font-family:Display;font-weight:800;font-size:104px;line-height:1;color:${BONE}">Fića</div>
     <div style="font-family:Body;font-weight:600;font-size:34px;color:${BONE};opacity:.9;margin-top:20px">Latinica i <span style="font-family:Cyr">ћирилица</span>, A1</div>
   </div>
   <div style="position:absolute;left:0;right:0;bottom:0;height:56px;line-height:0">${band(1024, 56)}</div>`,
);

const jobs = [
  // Tam ikon (iOS, eski Android, Expo Go): kare, köşeler platformca yuvarlanır.
  { out: 'src/assets/images/icon.png', w: 1024, h: 1024, html: page(1024, 1024, background() + mark({ size: 1024, scale: 0.84 })) },
  // Adaptive ikon: ön plan şeffaf, işaret güvenli alanın içinde kalmalı.
  { out: 'src/assets/images/android-icon-foreground.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.62 })) },
  { out: 'src/assets/images/android-icon-background.png', w: 1024, h: 1024, html: page(1024, 1024, background()) },
  // Tematik ikon + bildirim ikonu: tek renk, şeffaf zemin (sistem boyar).
  { out: 'src/assets/images/android-icon-monochrome.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.62, mono: '#FFFFFF' })) },
  // Splash zemini app.json'da marka yeşili (#0F7355); işaret onun üstünde.
  { out: 'src/assets/images/splash-icon.png', w: 1024, h: 1024, transparent: true, html: page(1024, 1024, mark({ size: 1024, scale: 0.6 })) },
  { out: 'src/assets/images/favicon.png', w: 48, h: 48, html: page(48, 48, background() + mark({ size: 48, scale: 0.9 })) },
  // Play Console: yüksek çözünürlüklü ikon (512, 32-bit, şeffaflık yok) ve tanıtım görseli.
  { out: 'docs/store/graphics/play-icon-512.png', w: 512, h: 512, html: page(512, 512, background() + mark({ size: 512, scale: 0.84 })) },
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
