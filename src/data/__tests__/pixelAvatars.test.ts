import { PIXEL_AVATARS, PIXEL_GRID, getPixelAvatar } from '@data/pixelAvatars';
import { AVATARS, isAvatarId } from '@data/avatars';
import { profileFromSettings } from '@services/profileService';

/**
 * Piksel karakterlerin doğrulaması (Aralık kuyruğu C1). Kimlik listeleri elle
 * yazıldı: profilde saklandıkları için hiçbiri değişmemeli ya da silinmemeli.
 * Yeni karakter listenin SONUNA eklenir; bu tablo da elle uzatılır.
 */

// 2 Aralık'ta çizilen sekiz karakter ve 7 Aralık'ın on yenisi, sırasıyla.
const PIXEL_IDS = [
  'px-sajkaca',
  'px-braids',
  'px-baka',
  'px-deda',
  'px-student',
  'px-chef',
  'px-cat',
  'px-dog',
  'px-footballer',
  'px-musician',
  'px-teacher',
  'px-guslar',
  'px-kolo',
  'px-basketball',
  'px-painter',
  'px-doctor',
  'px-village-girl',
  'px-street-cat',
];

// Piksel karakterlerden önceki kilim avatarları: eski profillerde kayıtlı kalabilir.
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

const HEX = /^#[0-9A-Fa-f]{6}$/;

describe('piksel karakterler: ızgara ve palet', () => {
  it('ızgara 16 × 16', () => {
    expect(PIXEL_GRID).toBe(16);
  });

  it.each(PIXEL_AVATARS.map((avatar) => [avatar.id, avatar] as const))('%s: 16 satır, her satır 16 karakter', (_id, avatar) => {
    expect(avatar.rows).toHaveLength(16);
    avatar.rows.forEach((row, index) => {
      expect([index, row.length]).toEqual([index, 16]);
    });
  });

  it.each(PIXEL_AVATARS.map((avatar) => [avatar.id, avatar] as const))('%s: kullanılan her harf paletinde, renkler #RRGGBB', (_id, avatar) => {
    const used = new Set(avatar.rows.join('').replace(/\./g, ''));
    const missing = [...used].filter((letter) => !(letter in avatar.palette));
    expect(missing).toEqual([]);
    for (const color of Object.values(avatar.palette)) expect(color).toMatch(HEX);
  });

  it.each(PIXEL_AVATARS.map((avatar) => [avatar.id, avatar] as const))('%s: siyah dış hat var', (_id, avatar) => {
    expect(avatar.rows.join('')).toContain('k');
  });
});

describe('piksel karakterler: kimlik ve ad', () => {
  it('kimlikler yerinde ve sırası değişmemiş', () => {
    expect(PIXEL_AVATARS.slice(0, PIXEL_IDS.length).map((avatar) => avatar.id)).toEqual(PIXEL_IDS);
  });

  it('kimlikler benzersiz ve px- önekli', () => {
    const ids = PIXEL_AVATARS.map((avatar) => avatar.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith('px-')).toBe(true);
  });

  it('her karakterin iki dilde boş olmayan adı var, adlar dil içinde benzersiz', () => {
    for (const avatar of PIXEL_AVATARS) {
      expect(avatar.nameTr.trim()).not.toBe('');
      expect(avatar.nameEn.trim()).not.toBe('');
    }
    expect(new Set(PIXEL_AVATARS.map((avatar) => avatar.nameTr)).size).toBe(PIXEL_AVATARS.length);
    expect(new Set(PIXEL_AVATARS.map((avatar) => avatar.nameEn)).size).toBe(PIXEL_AVATARS.length);
  });

  it('yan yana iki karakterin zemini aynı değil, her zemin en az üç kez', () => {
    PIXEL_AVATARS.slice(1).forEach((avatar, index) => {
      expect([avatar.id, avatar.ground]).not.toEqual([avatar.id, PIXEL_AVATARS[index].ground]);
    });
    const counts = new Map<string, number>();
    for (const avatar of PIXEL_AVATARS) counts.set(avatar.ground, (counts.get(avatar.ground) ?? 0) + 1);
    for (const [, count] of counts) expect(count).toBeGreaterThanOrEqual(3);
  });

  it('seçicideki liste piksel karakterlerin kendisi', () => {
    expect(AVATARS).toBe(PIXEL_AVATARS);
  });

  it('getPixelAvatar kimlikle bulur, bilinmeyende undefined', () => {
    expect(getPixelAvatar('px-cat')?.nameEn).toBe('Cat');
    expect(getPixelAvatar('px-yok')).toBeUndefined();
    expect(getPixelAvatar(null)).toBeUndefined();
  });
});

describe('isAvatarId ve profil', () => {
  it.each([...PIXEL_IDS, ...LEGACY_KILIM_IDS])('%s geçerli', (id) => {
    expect(isAvatarId(id)).toBe(true);
  });

  it.each(['', 'px-', 'px-unknown', 'PX-CAT', 'rhombus', 'cat'])('"%s" geçersiz', (id) => {
    expect(isAvatarId(id)).toBe(false);
  });

  it('null ve undefined geçersiz', () => {
    expect(isAvatarId(null)).toBe(false);
    expect(isAvatarId(undefined)).toBe(false);
  });

  it.each([
    ['px-chef', 'px-chef'],
    ['star-wine', 'star-wine'],
    ['px-silinmis', null],
    ['', null],
  ])('profilde kayıtlı "%s" → %s', (stored, expected) => {
    expect(profileFromSettings({ 'profile.avatar': stored }).avatar).toBe(expected);
  });

  it('avatar hiç kaydedilmemişse null', () => {
    expect(profileFromSettings({}).avatar).toBeNull();
  });
});
