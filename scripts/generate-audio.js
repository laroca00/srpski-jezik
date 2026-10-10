#!/usr/bin/env node
/**
 * Google Cloud Text-to-Speech ile A1 kelime dağarcığındaki her Sırpça kelime
 * için bir MP3 dosyası üretir.
 *
 * BU SCRIPT'İ KİMSE OTOMATİK ÇALIŞTIRMAZ — kendi Google Cloud API anahtarınla
 * elle çalıştırman gerekir:
 *
 *   1. Google Cloud Console'da bir proje aç, "Cloud Text-to-Speech API"yi
 *      etkinleştir, bir API anahtarı oluştur (Faturalandırma açık olmalı —
 *      TTS ücretsiz kotanın üzerinde ücretli bir API'dir).
 *   2. Proje köküne bir .env dosyası oluştur (bkz. .env.example) ve
 *      GOOGLE_TTS_API_KEY=<senin-anahtarın> satırını ekle. .env dosyasını
 *      ASLA git'e commitleme (.gitignore'da zaten hariç tutuluyor).
 *   3. Node 18+ ile çalıştır:  node scripts/generate-audio.js
 *
 * NOT: Google Cloud TTS'in sr-RS (Sırpça) için native bir sesi olmayabilir —
 * script önce mevcut sesleri sorgular, hiç yoksa açıkça uyarıp durur (yanlış
 * bir dilde/aksanla ses üretmez). Bulursa ilk uygun sesi kullanır; çıktıyı
 * MUTLAKA dinleyip kalitesini kendin doğrula.
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const VOCAB_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'vocabularyData.json');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'assets', 'audio');
const LANGUAGE_CODE = 'sr-RS';
const SAMPLE_RATE_HERTZ = 22050;
const REQUEST_DELAY_MS = 120;

function loadEnvFile() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pickVoice(apiKey) {
  const url = `https://texttospeech.googleapis.com/v1/voices?languageCode=${LANGUAGE_CODE}&key=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ses listesi alınamadı: ${response.status} ${await response.text()}`);
  }
  const data = await response.json();
  const voices = data.voices ?? [];
  if (voices.length === 0) {
    throw new Error(
      `Google Cloud TTS'te "${LANGUAGE_CODE}" için hiç ses bulunamadı. ` +
        'Google Cloud desteklenen diller listesini kontrol et (https://cloud.google.com/text-to-speech/docs/voices) ' +
        've gerekirse farklı bir dil kodu / sağlayıcı (ör. Azure, ElevenLabs) değerlendir.',
    );
  }
  // Prefer bir Wavenet/Neural2 ses varsa (daha doğal), yoksa ilk sesi al.
  const preferred = voices.find((v) => /wavenet|neural/i.test(v.name)) ?? voices[0];
  return preferred.name;
}

async function synthesize(apiKey, voiceName, text) {
  const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: LANGUAGE_CODE, name: voiceName },
      audioConfig: { audioEncoding: 'MP3', sampleRateHertz: SAMPLE_RATE_HERTZ },
    }),
  });
  if (!response.ok) {
    throw new Error(`Sentezleme başarısız: ${response.status} ${await response.text()}`);
  }
  const data = await response.json();
  return Buffer.from(data.audioContent, 'base64');
}

async function main() {
  loadEnvFile();
  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  if (!apiKey) {
    console.error('HATA: GOOGLE_TTS_API_KEY tanımlı değil. .env dosyanı kontrol et (bkz. .env.example).');
    process.exit(1);
  }

  if (!fs.existsSync(VOCAB_PATH)) {
    console.error(`HATA: ${VOCAB_PATH} bulunamadı.`);
    process.exit(1);
  }
  const vocabData = JSON.parse(fs.readFileSync(VOCAB_PATH, 'utf8'));
  const words = vocabData.vocabulary ?? [];

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  console.log(`"${LANGUAGE_CODE}" için uygun ses aranıyor...`);
  const voiceName = await pickVoice(apiKey);
  console.log(`Kullanılacak ses: ${voiceName}`);

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const [index, word] of words.entries()) {
    const outPath = path.join(OUTPUT_DIR, `${word.id}.mp3`);
    if (fs.existsSync(outPath)) {
      skipped += 1;
      continue;
    }

    try {
      const audioBuffer = await synthesize(apiKey, voiceName, word.serbian);
      fs.writeFileSync(outPath, audioBuffer);
      generated += 1;
      console.log(`[${index + 1}/${words.length}] OK  ${word.id} ("${word.serbian}")`);
    } catch (error) {
      failed += 1;
      console.error(`[${index + 1}/${words.length}] HATA ${word.id} ("${word.serbian}"): ${error.message}`);
    }

    await sleep(REQUEST_DELAY_MS);
  }

  console.log('\n--- Özet ---');
  console.log(`Üretilen: ${generated}, Atlanan (zaten vardı): ${skipped}, Hatalı: ${failed}`);
  console.log(`Dosyalar: ${OUTPUT_DIR}`);
  console.log(
    '\nSonraki adım: bu dosyaları bir cloud storage bucket\'ına (Firebase Storage / GCS / S3) yükle, ' +
      'sonra "node scripts/apply-audio-urls.js --base-url https://.../audio" ile vocabularyData.json\'a audio_url\'leri işle.',
  );
}

main().catch((error) => {
  console.error('Beklenmeyen hata:', error);
  process.exit(1);
});
