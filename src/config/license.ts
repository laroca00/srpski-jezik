import { base64UrlToBytes } from '@utils/license';

/**
 * Pro aktivasyon kodlarını doğrulayan açık anahtar (Ed25519). Eşi olan özel
 * anahtar repoda değil, sahibin makinesinde: ~/.srpski-signing/pro-license.seed
 * (scripts/pro-codes.mjs). Açık anahtarın uygulamada durması güvenlidir: kod
 * doğrulanabilir ama üretilemez.
 */
const PRO_LICENSE_PUBLIC_KEY_B64 = 'OaFJSefhTtImdqpSAYa-2k0gNzxSmHvfz-eHAWL7lg4';

const decoded = base64UrlToBytes(PRO_LICENSE_PUBLIC_KEY_B64);
if (!decoded || decoded.length !== 32) {
  throw new Error('Pro aktivasyon açık anahtarı bozuk');
}

export const PRO_LICENSE_PUBLIC_KEY: Uint8Array = decoded;
