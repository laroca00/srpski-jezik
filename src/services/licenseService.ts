import { getSetting, saveSetting } from './settingsService';
import { PRO_LICENSE_PUBLIC_KEY } from '@/config/license';
import { extractLicenseToken, verifyLicense, type LicenseResult } from '@utils/license';

/**
 * Pro aktivasyon kodunun saklanması. Kod `premium.` önekli anahtarda durur:
 * "Verileri Sıfırla" premium.* anahtarlarını silmez (satın alınmış hak gibi,
 * hocaya verilmiş hak da öğrenme verisi değildir).
 */
const KEY_LICENSE = 'premium.licenseToken';

/** Kayıtlı kodu doğrular; kayıt yoksa null. Süresi dolmuş kod silinmez, durumu ekranda gösterilir. */
export async function readLicense(today: string): Promise<LicenseResult | null> {
  const token = await getSetting(KEY_LICENSE);
  return token ? verifyLicense(token, PRO_LICENSE_PUBLIC_KEY, today) : null;
}

/**
 * Link ya da yapıştırılan metinden kodu ayıklar, doğrular ve yalnızca geçerliyse
 * kaydeder: geçersiz bir kod, çalışan eski kodun üstüne yazılmasın.
 */
export async function activateLicense(input: string, today: string): Promise<LicenseResult> {
  const token = extractLicenseToken(input);
  if (!token) return { ok: false, reason: 'format' };
  const result = verifyLicense(token, PRO_LICENSE_PUBLIC_KEY, today);
  if (result.ok) await saveSetting(KEY_LICENSE, token);
  return result;
}

export async function removeLicense(): Promise<void> {
  await saveSetting(KEY_LICENSE, '');
}
