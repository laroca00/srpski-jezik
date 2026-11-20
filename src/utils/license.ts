import nacl from 'tweetnacl';

/**
 * Pro aktivasyon kodu (hocalar ve test kullanıcıları için). Sunucu yok:
 * kod sahibin özel anahtarıyla Ed25519 imzalanır (scripts/pro-codes.mjs),
 * uygulama yalnızca açık anahtarla doğrular. Kodu taklit etmek özel anahtar
 * olmadan mümkün değil; iptal edilemez, süresi dolar.
 *
 * Biçim: `v1.<yük>.<imza>`, ikisi de base64url. Yük UTF-8 JSON:
 * { n: ad, e: "YYYY-MM-DD" son gün (dahil), i: kod kimliği }.
 */
export interface License {
  /** Kod kimin için üretildi (ör. "Ayşe Hoca"). */
  name: string;
  /** Kod kimliği: hangi kodun kullanıldığını ayırt etmek için. */
  id: string;
  /** Son gün, yerel "YYYY-MM-DD" (o gün dahil geçerli). */
  lastDay: string;
}

export type LicenseResult = { ok: true; license: License } | { ok: false; reason: 'format' | 'signature' | 'expired' };

const PREFIX = 'v1.';

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** base64url (dolgusuz) → bayt. Geçersiz karakterde null. Hermes'te atob'a güvenmemek için elle. */
export function base64UrlToBytes(text: string): Uint8Array | null {
  const clean = text.replace(/=+$/, '');
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    const value = B64.indexOf(char);
    if (value < 0) return null;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

/** UTF-8 bayt → metin (TextDecoder her ortamda yok). Bozuk dizide null. */
export function utf8Decode(bytes: Uint8Array): string | null {
  let out = '';
  for (let i = 0; i < bytes.length; ) {
    const byte = bytes[i];
    let code: number;
    let extra: number;
    if (byte < 0x80) [code, extra] = [byte, 0];
    else if (byte >= 0xc0 && byte < 0xe0) [code, extra] = [byte & 0x1f, 1];
    else if (byte >= 0xe0 && byte < 0xf0) [code, extra] = [byte & 0x0f, 2];
    else if (byte >= 0xf0 && byte < 0xf8) [code, extra] = [byte & 0x07, 3];
    else return null;
    for (let k = 1; k <= extra; k++) {
      const next = bytes[i + k];
      if (next === undefined || (next & 0xc0) !== 0x80) return null;
      code = (code << 6) | (next & 0x3f);
    }
    out += String.fromCodePoint(code);
    i += extra + 1;
  }
  return out;
}

/** Kodu bir linkten ya da yapıştırılan metinden ayıklar (srpskijezik://pro?k=… ya da çıplak kod). */
export function extractLicenseToken(input: string): string | null {
  const trimmed = input.trim();
  const fromLink = /[?&]k=([A-Za-z0-9._-]+)/.exec(trimmed);
  const token = fromLink ? fromLink[1] : trimmed;
  return token.startsWith(PREFIX) ? token : null;
}

function isLicensePayload(value: unknown): value is { n: string; e: string; i: string } {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.n === 'string' &&
    typeof record.i === 'string' &&
    typeof record.e === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.e)
  );
}

/**
 * Kodu doğrular. `today` yerel "YYYY-MM-DD"; son gün dahil geçerli. Tarih
 * dize olarak karşılaştırılır (sabit biçim), saat dilimi hesabı gerekmez.
 */
export function verifyLicense(token: string, publicKey: Uint8Array, today: string): LicenseResult {
  if (!token.startsWith(PREFIX)) return { ok: false, reason: 'format' };
  const parts = token.slice(PREFIX.length).split('.');
  if (parts.length !== 2) return { ok: false, reason: 'format' };
  const payloadBytes = base64UrlToBytes(parts[0]);
  const signature = base64UrlToBytes(parts[1]);
  if (!payloadBytes || !signature || signature.length !== nacl.sign.signatureLength) {
    return { ok: false, reason: 'format' };
  }
  if (!nacl.sign.detached.verify(payloadBytes, signature, publicKey)) return { ok: false, reason: 'signature' };

  const text = utf8Decode(payloadBytes);
  let parsed: unknown;
  try {
    parsed = text === null ? null : JSON.parse(text);
  } catch {
    return { ok: false, reason: 'format' };
  }
  if (!isLicensePayload(parsed)) return { ok: false, reason: 'format' };
  if (parsed.e < today) return { ok: false, reason: 'expired' };
  return { ok: true, license: { name: parsed.n, id: parsed.i, lastDay: parsed.e } };
}

/** Son günü arayüz diline göre yazar ("31 Ocak 2027"). Yerel tarih: saat dilimi kayması olmasın. */
export function formatLicenseDay(lastDay: string, locale: string): string {
  const [year, month, day] = lastDay.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}
