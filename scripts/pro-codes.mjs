#!/usr/bin/env node
/* global Buffer */
/**
 * Pro aktivasyon kodu üretir (bkz. src/utils/license.ts).
 *
 *   node scripts/pro-codes.mjs --init
 *       Özel anahtarı bir kez üretir (~/.srpski-signing/pro-license.seed) ve
 *       uygulamaya konacak açık anahtarı yazar. Anahtar varsa dokunmaz.
 *
 *   node scripts/pro-codes.mjs "Ayşe Hoca" 2027-01-31 [kimlik]
 *       Ayşe Hoca için 31 Ocak 2027 dahil geçerli kod ve link üretir.
 *
 * Özel anahtar repoya GİRMEZ; kaybolursa yeni anahtar üretilir ve uygulamadaki
 * açık anahtar değişir (eski kodlar yeni sürümde geçersiz olur).
 */
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const nacl = require('tweetnacl');

const dir = join(homedir(), '.srpski-signing');
const seedPath = join(dir, 'pro-license.seed');

function loadKeys() {
  if (!existsSync(seedPath)) {
    console.error(`Anahtar yok: ${seedPath}. Önce: node scripts/pro-codes.mjs --init`);
    process.exit(1);
  }
  const seed = Buffer.from(readFileSync(seedPath, 'utf8').trim(), 'base64url');
  return nacl.sign.keyPair.fromSeed(new Uint8Array(seed));
}

const args = process.argv.slice(2);

if (args[0] === '--init') {
  if (existsSync(seedPath)) {
    console.log('Anahtar zaten var, değiştirilmedi.');
  } else {
    mkdirSync(dir, { recursive: true });
    writeFileSync(seedPath, randomBytes(32).toString('base64url') + '\n', { mode: 0o600 });
    console.log(`Özel anahtar yazıldı: ${seedPath}`);
  }
  const { publicKey } = loadKeys();
  console.log(`Açık anahtar (src/config/license.ts → PRO_LICENSE_PUBLIC_KEY):\n${Buffer.from(publicKey).toString('base64url')}`);
  process.exit(0);
}

const [name, lastDay, idArg] = args;
if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(lastDay ?? '')) {
  console.error('Kullanım: node scripts/pro-codes.mjs "Ad Soyad" YYYY-AA-GG [kimlik]');
  process.exit(1);
}

const { secretKey } = loadKeys();
const id = idArg ?? randomBytes(3).toString('hex');
const payload = Buffer.from(JSON.stringify({ n: name, e: lastDay, i: id }), 'utf8');
const signature = nacl.sign.detached(new Uint8Array(payload), secretKey);
const token = `v1.${payload.toString('base64url')}.${Buffer.from(signature).toString('base64url')}`;

console.log(`Kime: ${name}\nSon gün: ${lastDay}\nKimlik: ${id}\n`);
console.log(`Kod (Ayarlar → Pro aktivasyonu alanına yapıştırılır):\n${token}\n`);
console.log(`Link (telefonda dokununca uygulama açılır ve Pro etkinleşir):\nfica://pro?k=${token}`);
