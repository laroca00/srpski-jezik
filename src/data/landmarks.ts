import type { ImageSourcePropType } from 'react-native';

/**
 * Ana Sayfa hero kartının arka planındaki simge yapı fotoğrafları (25 Kasım,
 * sahibin isteği ve onayıyla Wikimedia Commons'tan; 720 px'e küçültüldü,
 * katedral sağdan kırpıldı). Hepsi CC BY-SA: fotoğrafçı adı ve lisans
 * Ayarlar > Gizlilik ve yasal'da gösterilir (LegalSection). Genex Kulesi
 * fotoğrafı cephedeki reklam afişi (marka + gerçek kişi) yüzünden alınmadı.
 */
export interface Landmark {
  id: string;
  name: string;
  image: ImageSourcePropType;
  author: string;
  license: string;
  sourceUrl: string;
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'hram-svetog-save',
    name: 'Hram Svetog Save',
    image: require('../../assets/landmarks/hram-svetog-save.jpg'),
    author: 'Petar Milošević',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Church_of_Saint_Sava_(Belgrade,_Serbia).jpg',
  },
  {
    id: 'avala',
    name: 'Avalski toranj',
    image: require('../../assets/landmarks/avala.jpg'),
    author: 'Vladimir Stanković',
    license: 'CC BY-SA 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Avala_Tower.jpg',
  },
  {
    id: 'pobednik',
    name: 'Pobednik, Kalemegdan',
    image: require('../../assets/landmarks/pobednik.jpg'),
    author: 'Zvezdazvezdica',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pobednik_kalemegdan_05.jpg',
  },
];

/** Ünite sırasına göre dönen fotoğraf (0 tabanlı ünite indeksi). */
export function landmarkForUnit(index: number): Landmark {
  const safe = Number.isFinite(index) && index >= 0 ? Math.floor(index) : 0;
  return LANDMARKS[safe % LANDMARKS.length];
}
