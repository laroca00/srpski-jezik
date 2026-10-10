#!/usr/bin/env node
/**
 * generate-audio.js ile üretilen MP3'leri bir cloud storage bucket'ına
 * yükledikten sonra, vocabularyData.json'daki her kelimenin `audio_url`
 * alanını doldurur.
 *
 * Kullanım:
 *   node scripts/apply-audio-urls.js --base-url https://storage.googleapis.com/<bucket>/audio
 *
 * Sonuç: her kelime için audio_url = `${baseUrl}/${word.id}.mp3`
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const VOCAB_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'vocabularyData.json');

function parseArgs() {
  const args = process.argv.slice(2);
  const baseUrlIndex = args.indexOf('--base-url');
  if (baseUrlIndex === -1 || !args[baseUrlIndex + 1]) {
    console.error('Kullanım: node scripts/apply-audio-urls.js --base-url <https://.../audio>');
    process.exit(1);
  }
  return { baseUrl: args[baseUrlIndex + 1].replace(/\/$/, '') };
}

function main() {
  const { baseUrl } = parseArgs();

  const vocabData = JSON.parse(fs.readFileSync(VOCAB_PATH, 'utf8'));
  let updated = 0;

  for (const word of vocabData.vocabulary ?? []) {
    word.audio_url = `${baseUrl}/${word.id}.mp3`;
    updated += 1;
  }

  fs.writeFileSync(VOCAB_PATH, `${JSON.stringify(vocabData, null, 2)}\n`, 'utf8');
  console.log(`${updated} kelimenin audio_url alanı "${baseUrl}/<id>.mp3" ile güncellendi.`);
  console.log(
    'NOT: realmService.seedDatabaseIfEmpty() sadece Vocabulary koleksiyonu BOŞSA seed eder. ' +
      'Bu JSON değişikliğinin cihazda zaten seed edilmiş bir kurulumda etkili olması için ' +
      '(uygulamayı silip yeniden kurmak yerine) realmService.ts\'e küçük bir "içerik sürümü değiştiyse ' +
      'yeniden seed et" kontrolü eklenmesi gerekir — bu script sadece kaynak JSON\'u günceller.',
  );
}

main();
