import nacl from 'tweetnacl';
import { base64UrlToBytes, extractLicenseToken, utf8Decode, verifyLicense } from '@utils/license';

// Jest Node'da çalışır ama tsconfig Node tiplerini içermiyor; testin kullandığı kadarı.
interface NodeBuffer extends ArrayLike<number> {
  toString(encoding: 'base64url' | 'utf8'): string;
  equals(other: ArrayLike<number>): boolean;
}
declare const Buffer: { from(data: string | Uint8Array, encoding?: 'utf8' | 'base64url'): NodeBuffer };

/**
 * Kodlar scripts/pro-codes.mjs ile aynı biçimde, testin kendi anahtarıyla
 * üretilir. Base64url ve UTF-8 kodlaması Node'un Buffer'ıyla yapılır:
 * uygulamadaki elle yazılmış çözücülerden bağımsız bir doğruluk kaynağı.
 */
const keys = nacl.sign.keyPair.fromSeed(new Uint8Array(32).fill(7));
const otherKeys = nacl.sign.keyPair.fromSeed(new Uint8Array(32).fill(9));

function makeToken(payload: object, secretKey = keys.secretKey): string {
  const bytes = new Uint8Array(Buffer.from(JSON.stringify(payload), 'utf8'));
  const signature = nacl.sign.detached(bytes, secretKey);
  return `v1.${Buffer.from(bytes).toString('base64url')}.${Buffer.from(signature).toString('base64url')}`;
}

const valid = { n: 'Ayşe Hoca', e: '2027-01-31', i: 't01' };

describe('Pro aktivasyon kodu', () => {
  it('geçerli kod adı, kimliği ve son günü verir', () => {
    expect(verifyLicense(makeToken(valid), keys.publicKey, '2026-11-20')).toEqual({
      ok: true,
      license: { name: 'Ayşe Hoca', id: 't01', lastDay: '2027-01-31' },
    });
  });

  it('son gün dahil geçerli, ertesi gün süresi dolmuş', () => {
    expect(verifyLicense(makeToken(valid), keys.publicKey, '2027-01-31').ok).toBe(true);
    expect(verifyLicense(makeToken(valid), keys.publicKey, '2027-02-01')).toEqual({ ok: false, reason: 'expired' });
  });

  it('başka anahtarla imzalanmış kod reddedilir', () => {
    expect(verifyLicense(makeToken(valid, otherKeys.secretKey), keys.publicKey, '2026-11-20')).toEqual({
      ok: false,
      reason: 'signature',
    });
  });

  it('yükü değiştirilmiş kod reddedilir (tarih uzatma denemesi)', () => {
    const [, , signature] = makeToken(valid).split('.');
    const forgedPayload = Buffer.from(JSON.stringify({ ...valid, e: '2099-12-31' }), 'utf8').toString('base64url');
    expect(verifyLicense(`v1.${forgedPayload}.${signature}`, keys.publicKey, '2026-11-20')).toEqual({
      ok: false,
      reason: 'signature',
    });
  });

  it('bozuk biçimler "format" hatası verir', () => {
    expect(verifyLicense('abc', keys.publicKey, '2026-11-20')).toEqual({ ok: false, reason: 'format' });
    expect(verifyLicense('v1.abc', keys.publicKey, '2026-11-20')).toEqual({ ok: false, reason: 'format' });
    expect(verifyLicense('v1.@@@.###', keys.publicKey, '2026-11-20')).toEqual({ ok: false, reason: 'format' });
    // İmzalı ama alanları eksik yük
    expect(verifyLicense(makeToken({ n: 'X' }), keys.publicKey, '2026-11-20')).toEqual({ ok: false, reason: 'format' });
  });

  it('linkten ya da yapıştırılan metinden kod ayıklanır', () => {
    const token = makeToken(valid);
    expect(extractLicenseToken(`srpskijezik://pro?k=${token}`)).toBe(token);
    expect(extractLicenseToken(`  ${token}\n`)).toBe(token);
    expect(extractLicenseToken('merhaba')).toBeNull();
  });

  it('base64url ve UTF-8 çözücüleri Node ile aynı sonucu verir', () => {
    const text = 'Đorđe Čolić — Ћирилица 🙂';
    const bytes = Buffer.from(text, 'utf8');
    const decoded = base64UrlToBytes(bytes.toString('base64url'));
    expect(decoded && Buffer.from(decoded).equals(bytes)).toBe(true);
    expect(utf8Decode(new Uint8Array(bytes))).toBe(text);
    expect(utf8Decode(Uint8Array.from([0xc3]))).toBeNull();
  });
});
