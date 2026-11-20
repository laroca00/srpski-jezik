#!/usr/bin/env node
/**
 * docs/store/listing.md'deki mağaza metinlerinin karakter sayısını Play
 * sınırlarına göre denetler: ad 30, kısa açıklama 80, tam açıklama 4000,
 * sürüm notu 500. Sınır aşılırsa 1 ile çıkar.
 */
const fs = require('fs');
const path = require('path');

const text = fs.readFileSync(path.join(__dirname, '..', 'docs', 'store', 'listing.md'), 'utf8').replace(/\r\n/g, '\n');
const rules = [
  [/\*\*(Uygulama adı|App name)\*\*\n```\n([\s\S]*?)\n```/g, 30],
  [/\*\*(Kısa açıklama|Short description)\*\*\n```\n([\s\S]*?)\n```/g, 80],
  [/\*\*(Tam açıklama|Full description)\*\*\n```\n([\s\S]*?)\n```/g, 4000],
  [/\*\*(tr-TR|en-US)\*\*\n```\n([\s\S]*?)\n```/g, 500],
];

let failed = false;
for (const [pattern, limit] of rules) {
  for (const match of text.matchAll(pattern)) {
    const length = [...match[2]].length;
    const ok = length <= limit;
    if (!ok) failed = true;
    console.log(`${ok ? 'ok  ' : 'FAZLA'} ${match[1].padEnd(18)} ${String(length).padStart(4)} / ${limit}`);
  }
}
process.exit(failed ? 1 : 0);
