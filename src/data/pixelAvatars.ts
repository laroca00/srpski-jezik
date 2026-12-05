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
  // 3 Aralık gece turu (Aralık kuyruğu C2): on yeni karakter. Zeminler yan yana tekrarlanmaz.
  {
    // Futbolcu: kısa siyah saç, beyaz şeritli kırmızı forma (kulüp arması yok).
    id: 'px-footballer',
    nameTr: 'Futbolcu',
    nameEn: 'Footballer',
    ground: 'brass',
    palette: { ...BASE, s: '#C68B59', c: '#B8705A', h: '#231A16', r: '#C62828' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '...khhhhhhhhk...',
      ...face('...k', 'k...'),
      '....kkkkkkkk....',
      '......kssk......',
      '..krrrwkkwrrrk..',
      '.krrwrrrrrrwrrk.',
      '.krrwrrrrrrwrrk.',
      '.krrwrrrrrrwrrk.',
    ],
  },
  {
    // Trompetçi (trubač, Guča): bıyıklı, mavi ceket, göğsünde pirinç trompet.
    id: 'px-trubac',
    nameTr: 'Trompetçi (trubač)',
    nameEn: 'Trumpeter (trubač)',
    ground: 'wine',
    palette: { ...BASE, h: '#2A1E1A', q: '#2F4A7A', y: '#E0B23A', Y: '#B8862A' },
    rows: [
      '................',
      '................',
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      ...face('..kh', 'hk..', ['ssssssss', 'sesssses', 'sesssses', 'chhhhhhc', 'sssmmsss']),
      '....kkkkkkkk....',
      '......kssk......',
      '..kqqqqqqqqqqk..',
      '.kqqqqqqqqqqqqk.',
      '.kyyyyyyyyyyYYk.',
      '.kqqqqqqqqqqqqk.',
    ],
  },
  {
    // Öğretmen: topuz saç, beyaz yakalı mor hırka.
    id: 'px-teacher',
    nameTr: 'Öğretmen',
    nameEn: 'Teacher',
    ground: 'emerald',
    palette: { ...BASE, s: '#F5D5B8', h: '#8A5A2B', v: '#6A4C93' },
    rows: [
      '......kkkk......',
      '.....khhhhk.....',
      '....kkhhhhkk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      ...face('..kh', 'hk..'),
      '...kkkkkkkkkk...',
      '......kssk......',
      '..kvvvwsswvvvk..',
      '.kvvvvwwwwvvvvk.',
      '.kvvvvvvvvvvvvk.',
      '.kvvvvvvvvvvvvk.',
    ],
  },
  {
    // Guslar: şubara (kürk başlık), ak sakal, kırmızı yelek; sağında gusle.
    id: 'px-guslar',
    nameTr: 'Guslar (gusle çalan)',
    nameEn: 'Guslar (gusle player)',
    ground: 'slate',
    palette: { ...BASE, s: '#E8B990', K: '#3B2F2A', g: '#E6E6E6', v: '#B7352B', n: '#7A4E2D', N: '#5B3A22' },
    rows: [
      '................',
      '....kkkkkkkk....',
      '...kKKKKKKKKk...',
      '...kKKKKKKKKk...',
      '...kkkkkkkkkk.N.',
      ...face('...k', 'k.n.', ['ssssssss', 'sesssses', 'sesssses', 'sgsmmsgs', 'gggggggg']),
      '...kggggggggk.n.',
      '....kggggggk..n.',
      '..kvvwwwwwwvvkn.',
      '.kvvvwwwwwwvkNNk',
      '.kvvvwwwwwwvkNNk',
      '.kvvvwwwwwwvvkk.',
    ],
  },
  {
    // Kolo oyuncusu: çiçek tacı, uzun saç, nakışlı beyaz bluz, koyu yelek.
    id: 'px-kolo',
    nameTr: 'Kolo oyuncusu',
    nameEn: 'Kolo dancer',
    ground: 'clay',
    palette: { ...BASE, h: '#5A3A22', r: '#D63A3A', y: '#F2C94C', G: '#3E8E4E', v: '#2E2A33' },
    rows: [
      '................',
      '....kkkkkkkk....',
      '...kryGryGryk...',
      '..khhhhhhhhhhk..',
      '..khhhhhhhhhhk..',
      ...face('..kh', 'hk..'),
      '..khkkkkkkkkhk..',
      '..kh..kssk..hk..',
      '..kkvvwwwwvvkk..',
      '.kvvvwrwwrwvvvk.',
      '.kvvvwwrrwwvvvk.',
      '.kvvvwrwwrwvvvk.',
    ],
  },
  {
    // Basketbolcu: kırmızı saç bandı, kolsuz mavi forma.
    id: 'px-basketball',
    nameTr: 'Basketbolcu',
    nameEn: 'Basketball player',
    ground: 'brass',
    palette: { ...BASE, s: '#7B4A2F', c: '#9C5B4A', m: '#4A2018', h: '#1A1412', r: '#C62828', b: '#2B5DA8' },
    rows: [
      '................',
      '................',
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '...krrrrrrrrk...',
      ...face('...k', 'k...'),
      '....kkkkkkkk....',
      '......kssk......',
      '..ksswbbbbwssk..',
      '.ksssbbbbbbsssk.',
      '.ksssbbwwbbsssk.',
      '.ksssbbwwbbsssk.',
    ],
  },
  {
    // Ressam: yana yatık bordo bere, boya lekeli gri önlük.
    id: 'px-painter',
    nameTr: 'Ressam',
    nameEn: 'Painter',
    ground: 'emerald',
    palette: { ...BASE, s: '#E0AC7E', B: '#7A1F2B', h: '#3A2A20', g: '#D8D4CC', r: '#D63A3A', y: '#F2C94C', b: '#2B6CB0' },
    rows: [
      '................',
      '....kkkkkkk.....',
      '...kBBBBBBBk....',
      '..kBBBBBBBBBBk..',
      '...khhhhhhhhk...',
      ...face('...k', 'k...'),
      '....kkkkkkkk....',
      '......kssk......',
      '..kggggggggggk..',
      '.kgggrgggggyggk.',
      '.kgggggbggggggk.',
      '.kggyggggggrggk.',
    ],
  },
  {
    // Doktor: beyaz önlük, mavi gömlek, boynunda steteskop.
    id: 'px-doctor',
    nameTr: 'Doktor',
    nameEn: 'Doctor',
    ground: 'wine',
    palette: { ...BASE, s: '#A86F48', c: '#B5654E', m: '#5A2A22', h: '#1E1916', p: '#5B8FD6', G: '#8E939C' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '...khhhhhhhhk...',
      ...face('...k', 'k...'),
      '....kkkkkkkk....',
      '......kssk......',
      '..kwwwkppkwwwk..',
      '.kwwwwkppkwwwwk.',
      '.kwwwwwkkwwwwwk.',
      '.kwwwwwwGwwwwwk.',
    ],
  },
  {
    // Köy kızı: mavi benekli beyaz marama (başörtüsü) çenede bağlı, kırmızı elbise.
    id: 'px-village-girl',
    nameTr: 'Maramalı köy kızı',
    nameEn: 'Village girl in a marama',
    ground: 'slate',
    palette: { ...BASE, h: '#6B3E26', o: '#2B6CB0', r: '#C0392B' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '....kwwwwwwk....',
      '...kwowwwwowk...',
      '..kwwwwwowwwwk..',
      ...face('..kw', 'wk..', ['hhhhhhhh', 'sesssses', 'sesssses', 'cssmmssc', 'ssssssss']),
      '..kwkkkkkkkkwk..',
      '......kwwk......',
      ...bust('w', 'r').slice(2),
    ],
  },
  {
    // Sokak kedisi: siyah-beyaz (smokin), yeşil gözler; tekir değil.
    id: 'px-street-cat',
    nameTr: 'Sokak kedisi',
    nameEn: 'Street cat',
    ground: 'clay',
    palette: { ...BASE, K: '#3A3A44', o: '#F2A0B0', g: '#7BC86C', n: '#E88AA0', c: '#E8B4BC' },
    rows: [
      '................',
      '...k........k...',
      '...kk......kk...',
      '...kok....kok...',
      '...kkkkkkkkkk...',
      '...kKKKwwKKKk...',
      '...kKgKwwKgKk...',
      '...kKkKwwKkKk...',
      '...kcwwnnwwck...',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '.....kKwwKk.....',
      '...kKKwwwwKKk...',
      '..kKKKwwwwKKKk..',
      '..kKKKwwwwKKKk..',
      '..kKKKwwwwKKKk..',
    ],
  },
];

export function getPixelAvatar(id: string | null | undefined): PixelAvatarSpec | undefined {
  return PIXEL_AVATARS.find((avatar) => avatar.id === id);
}
