/**
 * Seçilebilir piksel karakterler (2 Aralık, sahibin isteği: "pixel karakterler
 * seçilebilir olsun"). Uygulama için elle çizildi; hazır galerilerdeki görseller
 * lisanssız olduğu için alınmadı. 16 × 16 ilmek, chibi büst, siyah dış hat.
 *
 * Her satır 16 karakter; her harf bir renk ("." boş). Renkler çizimin kendisi
 * (resim verisi), arayüz rengi değil: bu yüzden tema token'ı yerine burada
 * sabit. Zemin (dairenin rengi) temadan gelir. Kimlikler kalıcıdır (profilde
 * saklanır); sıra değişebilir, kimlik değişmez.
 */

import type { AvatarTone } from './avatars';

export interface PixelAvatarSpec {
  id: string;
  /** Erişilebilirlik ve seçicide okunacak ad. */
  nameTr: string;
  nameEn: string;
  /** Dairenin zemini (tema token'ı). */
  ground: AvatarTone;
  rows: readonly string[];
  palette: Readonly<Record<string, string>>;
}

export const PIXEL_GRID = 16;

/** Ortak renkler; karakter kendi paletinde ezebilir. */
const BASE: Record<string, string> = {
  k: '#1E1E26', // dış hat, göz
  s: '#F2C9A0', // ten
  c: '#E58F84', // yanak
  m: '#B5473A', // ağız
  w: '#F4F2EC', // beyaz (gömlek, şapka)
};

// Yüzün iç 8 ilmeği (göz, yanak, ağız): gövdeyle birleştirilir.
const FACE = ['ssssssss', 'sesssses', 'sesssses', 'cssmmssc', 'ssssssss'];
const face = (left: string, right: string, rows: readonly string[] = FACE) =>
  rows.map((row) => `${left}${row.replace(/e/g, 'k')}${right}`);

/** Yalnızca başı olan karakterlerde ortak çene, boyun ve omuzlar. */
const bust = (shirt: string, trim: string) => [
  '....kkkkkkkk....',
  '......kssk......',
  `..k${trim}${shirt.repeat(8)}${trim}k..`,
  `.k${trim}${trim}${shirt.repeat(8)}${trim}${trim}k.`,
  `.k${trim}${shirt.repeat(10)}${trim}k.`,
  `.k${trim}${shirt.repeat(10)}${trim}k.`,
];

export const PIXEL_AVATARS: readonly PixelAvatarSpec[] = [
  {
    // Şajkača'lı genç: Sırp köylü başlığı, kırmızı yelek.
    id: 'px-sajkaca',
    nameTr: 'Şajkača\'lı genç',
    nameEn: 'Lad in a šajkača',
    ground: 'emerald',
    palette: { ...BASE, H: '#5A5F3C', h: '#6B3E26', v: '#B7352B' },
    rows: [
      '................',
      '....kkkkkkkk....',
      '...kHHHHHHHHk...',
      '..kHHHHHHHHHHk..',
      '...khhhhhhhhk...',
      ...face('...k', 'k...'),
      ...bust('w', 'v').slice(0, 2),
      '..kvwwwwwwwwvk..',
      '.kvvwwwwwwwwvvk.',
      '.kvvwwwwwwwwvvk.',
      '.kvvwwwwwwwwvvk.',
    ],
  },
  {
    // Örgülü kız: koyu saç iki yanda örgü, çiçekli elbise.
    id: 'px-braids',
    nameTr: 'Örgülü kız',
    nameEn: 'Girl with braids',
    ground: 'clay',
    palette: { ...BASE, h: '#4A2A1A', p: '#3E6BA8', y: '#F2C94C' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      ...face('..kh', 'hk..'),
      '..khkkkkkkkkhk..',
      '..kh..kssk..hk..',
      '..kkppppppppkk..',
      '.kppyppppppyppk.',
      '.kppppppppppppk.',
      '.kppppyppyppppk.',
    ],
  },
  {
    // Nine (baka): kırmızı başörtüsü, koyu elbise.
    id: 'px-baka',
    nameTr: 'Nine',
    nameEn: 'Grandma',
    ground: 'slate',
    palette: { ...BASE, f: '#C0392B', y: '#F2C94C', q: '#3D3550' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....kffffffk....',
      '...kffyffyffk...',
      '..kffffffffffk..',
      ...face('..kf', 'fk..'),
      '..kfkkkkkkkkfk..',
      '....kfksskfk....',
      '..kqqqqqqqqqqk..',
      '.kqqqqqqqqqqqqk.',
      '.kqqqqqqqqqqqqk.',
      '.kqqqqqqqqqqqqk.',
    ],
  },
  {
    // Dede: kel tepe, kır saç ve kocaman bıyık.
    id: 'px-deda',
    nameTr: 'Dede',
    nameEn: 'Grandpa',
    ground: 'brass',
    palette: { ...BASE, g: '#C9CDD2', b: '#5B4636' },
    rows: [
      '................',
      '................',
      '....kkkkkkkk....',
      '...kssssssssk...',
      '..kgssssssssgk..',
      ...face('..kg', 'gk..', ['ssssssss', 'sesssses', 'sesssses', 'sggggggs', 'ssgssgss']),
      ...bust('b', 'b'),
    ].slice(0, PIXEL_GRID),
  },
  {
    // Gözlüklü öğrenci: kısa kahverengi saç, yeşil kazak.
    id: 'px-student',
    nameTr: 'Gözlüklü öğrenci',
    nameEn: 'Student with glasses',
    ground: 'wine',
    // Gözlük: iki ayrı mavi çerçeve, ortasında göz (siyah bant maske gibi duruyordu).
    palette: { ...BASE, h: '#5A3A22', j: '#2F8F6B', o: '#2B6CB0', i: '#1E1E26' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '...khhhhhhhhk...',
      ...face('...k', 'k...', ['ooossooo', 'oiossoio', 'ooossooo', 'cssmmssc', 'ssssssss']),
      ...bust('j', 'j'),
    ].slice(0, PIXEL_GRID),
  },
  {
    // Aşçı: uzun beyaz şapka, kırmızı boyun fuları.
    id: 'px-chef',
    nameTr: 'Aşçı',
    nameEn: 'Chef',
    ground: 'slate',
    palette: { ...BASE, h: '#7A4A2A', r: '#C0392B', s: '#D9A27A' },
    rows: [
      '....kkkkkkkk....',
      '...kwwwwwwwwk...',
      '...kwwwwwwwwk...',
      '....kwwwwwwk....',
      '...khhhhhhhhk...',
      ...face('...k', 'k...'),
      '....kkkkkkkk....',
      '......kssk......',
      '..kwwwwrrwwwwk..',
      '.kwwwwwrrwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
    ],
  },
  {
    // Kedi: gri tekir, sarı gözler.
    id: 'px-cat',
    nameTr: 'Kedi',
    nameEn: 'Cat',
    ground: 'emerald',
    palette: { ...BASE, f: '#8E939C', o: '#F2A0B0', y: '#F2C94C', n: '#E88AA0', l: '#6B7079' },
    rows: [
      '................',
      '...k........k...',
      '...kk......kk...',
      '...kok....kok...',
      '...kkkkkkkkkk...',
      '...kffllllffk...',
      '...kfyfffyffk...',
      '...kfkfffkffk...',
      '...kcffnnffck...',
      '...kffffffffk...',
      '....kkkkkkkk....',
      '.....kffffk.....',
      '...kffffffffk...',
      '..kfffllllfffk..',
      '..kffffffffffk..',
      '..kffffffffffk..',
    ],
  },
  {
    // Köpek: sarkık kahverengi kulaklar, çıkık dil.
    id: 'px-dog',
    nameTr: 'Köpek',
    nameEn: 'Dog',
    ground: 'clay',
    palette: { ...BASE, b: '#7A4E2D', d: '#D9A066', t: '#E88AA0' },
    rows: [
      '................',
      '................',
      '....kkkkkkkk....',
      '...kddddddddk...',
      '.kbkddddddddkbk.',
      '.kbkdkddddkdkbk.',
      '.kbkdkddddkdkbk.',
      '.kbkddddddddkbk.',
      '..kkdddkkdddkk..',
      '...kddkttkddk...',
      '....kkkkkkkk....',
      '......kddk......',
      '..kbbbbbbbbbbk..',
      '.kbbddddddddbbk.',
      '.kbddddddddddbk.',
      '.kbddddddddddbk.',
    ],
  },
];

export function getPixelAvatar(id: string | null | undefined): PixelAvatarSpec | undefined {
  return PIXEL_AVATARS.find((avatar) => avatar.id === id);
}
