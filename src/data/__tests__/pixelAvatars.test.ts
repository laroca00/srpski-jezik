import { PIXEL_AVATARS, PIXEL_GRID, getPixelAvatar } from '@data/pixelAvatars';
import { AVATARS, isAvatarId } from '@data/avatars';
import { PROFILE_AVATAR_KEY, profileFromSettings } from '@services/profileService';

/**
 * Piksel karakterlerin doğrulaması (Aralık kuyruğu C1). Kimlik listeleri elle
 * yazıldı: kimlikler profilde saklanır, değişmemeli; yeni karakter sona eklenir.
 */

// 2 Aralık'taki sekiz karakter, sırasıyla.
const ORIGINAL_PIXEL_IDS = ['px-sajkaca', 'px-braids', 'px-baka', 'px-deda', 'px-student', 'px-chef', 'px-cat', 'px-dog'];
// Eski kilim avatarları: seçiciden kalktılar ama profillerde kayıtlı olabilirler.
const LEGACY_KILIM_IDS = [
  'rhombus-emerald',
  'cross-clay',
  'star-slate',
  'checker-wine',
  'rhombus-brass',
  'cross-emerald',
  'star-wine',
  'checker-slate',
];
const GROUND_TONES = ['emerald', 'brass', 'clay', 'slate', 'wine', 'ink'];

describe('piksel karakterler', () => {
  it('ızgara 16 × 16', () => {
    expect(PIXEL_GRID).toBe(16);
    for (const avatar of PIXEL_AVATARS) {
      expect({ id: avatar.id, rows: avatar.rows.length }).toEqual({ id: avatar.id, rows: 16 });
      avatar.rows.forEach((row, index) => {
        expect({ id: avatar.id, index, length: [...row].length }).toEqual({ id: avatar.id, index, length: 16 });
      });
    }
  });

  it('kullanılan her harf paletinde, palet renkleri #RRGGBB', () => {
    for (const avatar of PIXEL_AVATARS) {
      const used = new Set(avatar.rows.join('').replace(/\./g, ''));
      const missing = [...used].filter((letter) => !(letter in avatar.palette));
      expect({ id: avatar.id, missing }).toEqual({ id: avatar.id, missing: [] });
      for (const [letter, hex] of Object.entries(avatar.palette)) {
        expect({ id: avatar.id, letter, ok: /^#[0-9A-Fa-f]{6}$/.test(hex) }).toEqual({ id: avatar.id, letter, ok: true });
      }
    }
  });

  it('dış hat siyah (k) her karakterde var; boş hücre yalnız "."', () => {
    for (const avatar of PIXEL_AVATARS) {
      expect(avatar.rows.join('')).toContain('k');
      expect(avatar.rows.join('')).not.toMatch(/\s/);
    }
  });

  it('kimlikler benzersiz, px- önekli; ilk sekizi yerinde ve sırasıyla', () => {
    const ids = PIXEL_AVATARS.map((avatar) => avatar.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^px-[a-z0-9-]+$/);
    expect(ids.slice(0, ORIGINAL_PIXEL_IDS.length)).toEqual(ORIGINAL_PIXEL_IDS);
  });

  it('iki dilde ad, boş değil; zemin tonu bilinen bir ton', () => {
    for (const avatar of PIXEL_AVATARS) {
      expect(avatar.nameTr.trim()).not.toBe('');
      expect(avatar.nameEn.trim()).not.toBe('');
      expect(GROUND_TONES).toContain(avatar.ground);
    }
  });

  it('seçici piksel karakterleri gösterir; getPixelAvatar kimlikle bulur', () => {
    expect(AVATARS).toBe(PIXEL_AVATARS);
    for (const avatar of PIXEL_AVATARS) expect(getPixelAvatar(avatar.id)).toBe(avatar);
    expect(getPixelAvatar('px-yok')).toBeUndefined();
    expect(getPixelAvatar(null)).toBeUndefined();
  });

  it('isAvatarId piksel karakterleri ve eski kilim kimliklerini tanır, gerisini tanımaz', () => {
    for (const id of [...ORIGINAL_PIXEL_IDS, ...PIXEL_AVATARS.map((avatar) => avatar.id), ...LEGACY_KILIM_IDS]) {
      expect({ id, ok: isAvatarId(id) }).toEqual({ id, ok: true });
    }
    for (const id of ['px-yok', 'rhombus-pink', '', 'PX-CAT', ' px-cat', null, undefined]) {
      expect({ id, ok: isAvatarId(id) }).toEqual({ id, ok: false });
    }
  });

  it('profilde bilinmeyen kimlik null, bilinen kimlik aynen kalır', () => {
    expect(profileFromSettings({ [PROFILE_AVATAR_KEY]: 'px-yok' }).avatar).toBeNull();
    expect(profileFromSettings({ [PROFILE_AVATAR_KEY]: '' }).avatar).toBeNull();
    expect(profileFromSettings({}).avatar).toBeNull();
    expect(profileFromSettings({ [PROFILE_AVATAR_KEY]: 'px-cat' }).avatar).toBe('px-cat');
    expect(profileFromSettings({ [PROFILE_AVATAR_KEY]: 'star-wine' }).avatar).toBe('star-wine');
  });
});
