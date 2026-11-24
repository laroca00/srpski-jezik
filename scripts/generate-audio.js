#!/usr/bin/env node
/**
 * Kelime (ve isteğe bağlı örnek cümle) seslerini Azure nöral TTS ile üretir, uygulamaya
 * gömer ve src/data/audioManifest.ts'i yazar. Karar ve gerekçe: docs/dev/architecture.md
 * "Ses Stratejisi" (24 Kasım: hibrit; gömülü klip önce, cihaz TTS'i yedek).
 *
 * Elle çalıştırılır, kendi Azure anahtarınla:
 *   1. Azure Portal'da "Speech" kaynağı aç (F0 ücretsiz katman: ayda 500 bin karakter
 *      nöral; 2000 kelime + 2000 cümle ≈ 100 bin karakter).
 *   2. .env'e ekle (git'e girmez):  AZURE_TTS_KEY=...  AZURE_TTS_REGION=westeurope
 *   3. node scripts/generate-audio.js              (yalnızca kelimeler)
 *      node scripts/generate-audio.js --sentences  (örnek cümleler de)
 *      node scripts/generate-audio.js --limit 20   (deneme: ilk 20 eksik klip)
 *      node scripts/generate-audio.js --manifest   (API'ye gitmeden manifesti yeniden yaz)
 *
 * Yalnızca eksik ya da metni değişmiş klipler üretilir (metin hash'i scripts/audio-state.json).
 * Çıktıyı dinleyip doğrula: nöral ses de yanlış vurgu yapabilir.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const VOCAB_PATH = path.join(ROOT, 'src', 'data', 'vocabularyData.json');
const OUT_DIR = path.join(ROOT, 'src', 'assets', 'audio');
const STATE_PATH = path.join(__dirname, 'audio-state.json');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'audioManifest.ts');
// Veri Latin yazımlı: Latin Sırpça sesler. İki ses dönüşümlü, kulak tek sese alışmasın.
const VOICES = ['sr-Latn-RS-NicholasNeural', 'sr-Latn-RS-SophieNeural'];
// 16 kHz / 32 kbps mono: kelime başına ~4 KB, 2000 kelime ~8 MB.
const OUTPUT_FORMAT = 'audio-16khz-32kbitrate-mono-mp3';
const REQUEST_DELAY_MS = 150;

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
}

const hash = (text) => crypto.createHash('sha1').update(text).digest('hex').slice(0, 12);
const voiceFor = (id) => VOICES[parseInt(hash(id).slice(0, 2), 16) % VOICES.length];
const escapeXml = (text) => text.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

/** Üretilecek klipler: kimlik AudioButton'daki ses kimliğiyle aynı. */
function clipList(withSentences) {
  const { vocabulary } = JSON.parse(fs.readFileSync(VOCAB_PATH, 'utf8'));
  const clips = vocabulary.map((word) => ({ id: word.id, text: word.serbian, rate: '-10%' }));
  if (withSentences) {
    clips.push(...vocabulary.map((word) => ({ id: `${word.id}_sentence`, text: word.exampleSerbianFull, rate: '-5%' })));
  }
  return clips;
}

async function synthesize(clip, key, region) {
  const voice = voiceFor(clip.id);
  const ssml =
    `<speak version="1.0" xml:lang="sr-Latn-RS"><voice name="${voice}">` +
    `<prosody rate="${clip.rate}">${escapeXml(clip.text)}</prosody></voice></speak>`;
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': OUTPUT_FORMAT,
      'User-Agent': 'srpski-audio-script',
    },
    body: ssml,
  });
  if (!response.ok) throw new Error(`${clip.id}: HTTP ${response.status} ${await response.text()}`);
  return Buffer.from(await response.arrayBuffer());
}

function writeManifest(state) {
  const ids = Object.keys(state)
    .filter((id) => fs.existsSync(path.join(OUT_DIR, `${id}.mp3`)))
    .sort();
  const lines = ids.map((id) => `  ${JSON.stringify(id)}: require('../assets/audio/${id}.mp3'),`);
  fs.writeFileSync(
    MANIFEST_PATH,
    [
      '// Bu dosyayı scripts/generate-audio.js üretir; elle düzenlenmez.',
      "// Anahtar AudioButton'daki ses kimliği: kelime için `word.id`, örnek cümle için `${word.id}_sentence`.",
      "// Klibi olan ses uygulamaya gömülü dosyadan çalar (çevrimdışı, nöral ses); olmayan cihaz TTS'ine düşer.",
      '',
      ids.length ? 'export const AUDIO_CLIPS: Readonly<Record<string, number>> = {' : 'export const AUDIO_CLIPS: Readonly<Record<string, number>> = {};',
      ...(ids.length ? [...lines, '};'] : []),
      '',
    ].join('\n'),
  );
  console.log(`Manifest: ${ids.length} klip → ${path.relative(ROOT, MANIFEST_PATH)}`);
}

async function main() {
  loadEnv();
  const args = process.argv.slice(2);
  const withSentences = args.includes('--sentences');
  const limitIndex = args.indexOf('--limit');
  const limit = limitIndex >= 0 ? Number(args[limitIndex + 1]) : Infinity;
  const state = fs.existsSync(STATE_PATH) ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) : {};

  if (args.includes('--manifest')) return writeManifest(state);

  const key = process.env.AZURE_TTS_KEY;
  const region = process.env.AZURE_TTS_REGION;
  if (!key || !region) {
    console.error('AZURE_TTS_KEY ve AZURE_TTS_REGION .env içinde olmalı (bkz. dosya başı).');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pending = clipList(withSentences).filter(
    (clip) => state[clip.id] !== hash(clip.text) || !fs.existsSync(path.join(OUT_DIR, `${clip.id}.mp3`)),
  );
  const batch = pending.slice(0, limit);
  console.log(`${pending.length} klip eksik ya da değişmiş; ${batch.length} üretilecek.`);

  let done = 0;
  for (const clip of batch) {
    try {
      fs.writeFileSync(path.join(OUT_DIR, `${clip.id}.mp3`), await synthesize(clip, key, region));
      state[clip.id] = hash(clip.text);
      done++;
      if (done % 50 === 0) {
        fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 1));
        console.log(`  ${done}/${batch.length}`);
      }
    } catch (error) {
      console.error('  ✗', error.message);
      if (/HTTP 40[13]/.test(error.message)) break; // anahtar/bölge yanlış: devam etmenin anlamı yok
    }
    await new Promise((resolve) => setTimeout(resolve, REQUEST_DELAY_MS));
  }
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 1));
  console.log(`${done} klip üretildi.`);
  writeManifest(state);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
