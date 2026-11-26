import type { ImageSourcePropType } from 'react-native';

/**
 * Ana Sayfa hero kartının arka planındaki simge yapı fotoğrafları, Wikimedia
 * Commons'tan. İlk üçü 25 Kasım; 26 Kasım'da sahibin isteğiyle eski
 * Yugoslavya'nın tamamından 29 yapı eklendi (önce Sırbistan, sonra Bosna,
 * Hırvatistan, Slovenya, Karadağ, Makedonya). Hepsi 0,78 dikey orana yapıya
 * odaklanarak kırpılıp 720 px'e küçültüldü. CC BY-SA ya da kamu malı: fotoğrafçı
 * adı ve lisans Ayarlar > Gizlilik ve yasal'da gösterilir (LegalSection).
 * Alınmayanlar: Genex Kulesi (cephede reklam afişi, marka + gerçek kişi),
 * Tromostovje (kalabalıkta tanınır yüzler), gündüz Sebilj (Coca-Cola şemsiyesi).
 * Sıra ünite sırasıdır; araya ekleme yapmak ünitelerin fotoğrafını kaydırır.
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
  {
    id: 'skupstina',
    name: 'Dom Narodne skupštine, Beograd',
    image: require('../../assets/landmarks/skupstina.jpg'),
    author: 'Eticangaaa',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:House_of_the_National_Assembly,_Belgrade,_February_2025.jpg',
  },
  {
    id: 'saborna-crkva',
    name: 'Saborna crkva, Beograd',
    image: require('../../assets/landmarks/saborna-crkva.jpg'),
    author: 'Nemezis',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beograd_Saborna_crkva_1.JPG',
  },
  {
    id: 'beogradjanka',
    name: 'Beograđanka, Beograd',
    image: require('../../assets/landmarks/beogradjanka.jpg'),
    author: 'Filip Maljković (Dungodung)',
    license: 'CC BY-SA 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beogradjanka,_Belgrade,_Serbia.jpg',
  },
  {
    id: 'most-na-adi',
    name: 'Most na Adi, Beograd',
    image: require('../../assets/landmarks/most-na-adi.jpg'),
    author: 'Nikola',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Novi_most.jpg',
  },
  {
    id: 'petrovaradin',
    name: 'Sat na Petrovaradinskoj tvrđavi',
    image: require('../../assets/landmarks/petrovaradin.jpg'),
    author: 'Dickelbers',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Serbia_-_Petrovaradin_-_clock_tower.JPG',
  },
  {
    id: 'novi-sad-katedrala',
    name: 'Crkva imena Marijinog, Novi Sad',
    image: require('../../assets/landmarks/novi-sad-katedrala.jpg'),
    author: 'Tournasol7',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Name_of_Mary_church_in_Novi_Sad_(5).jpg',
  },
  {
    id: 'subotica',
    name: 'Gradska kuća, Subotica',
    image: require('../../assets/landmarks/subotica.jpg'),
    author: 'Sunce Niš',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Градска_кућа_у_Суботици_-_централни_детаљни_приказ.jpg',
  },
  {
    id: 'studenica',
    name: 'Manastir Studenica',
    image: require('../../assets/landmarks/studenica.jpg'),
    author: 'DjordjeMarkovic',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Manastir_Studenica,_Bogorodičina_crkva_sa_ulaznim_portalom.jpg',
  },
  {
    id: 'zica',
    name: 'Manastir Žiča',
    image: require('../../assets/landmarks/zica.jpg'),
    author: 'Vera Bukvic',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Manastir_Žiča.jpg',
  },
  {
    id: 'manasija',
    name: 'Manastir Manasija',
    image: require('../../assets/landmarks/manasija.jpg'),
    author: 'Ivanbuki',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:DJI_0259-12.jpg',
  },
  {
    id: 'golubac',
    name: 'Golubačka tvrđava',
    image: require('../../assets/landmarks/golubac.jpg'),
    author: 'Ynhockey',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Golubac_Fortress_01.jpg',
  },
  {
    id: 'gracanica',
    name: 'Manastir Gračanica',
    image: require('../../assets/landmarks/gracanica.jpg'),
    author: 'Sasobtmk',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gracanica_monastery.JPG',
  },
  {
    id: 'decani',
    name: 'Manastir Visoki Dečani',
    image: require('../../assets/landmarks/decani.jpg'),
    author: 'Pudelek (Marcin Szala)',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Manastir_Visoki_Dečani_(Манастир_Високи_Дечани)_-_by_Pudelek..jpg',
  },
  {
    id: 'visegrad',
    name: 'Most Mehmed-paše Sokolovića, Višegrad',
    image: require('../../assets/landmarks/visegrad.jpg'),
    author: 'Branevgd',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bridge_on_the_Drina,_januar_2018.jpg',
  },
  {
    id: 'mostar',
    name: 'Stari most, Mostar',
    image: require('../../assets/landmarks/mostar.jpg'),
    author: 'Berthold Werner',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mostar_Stari_Most_BW_2024-10-01_13-03-49.jpg',
  },
  {
    id: 'vijecnica',
    name: 'Vijećnica, Sarajevo',
    image: require('../../assets/landmarks/vijecnica.jpg'),
    author: 'Julian Lupyan',
    license: 'Public domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sarajevo_City_Hall.jpg',
  },
  {
    id: 'sebilj',
    name: 'Sebilj, Sarajevo',
    image: require('../../assets/landmarks/sebilj.jpg'),
    author: 'Milan Suvajac',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sarajevo_Bascarsija_Sebilj_2007-08-16.jpg',
  },
  {
    id: 'dubrovnik',
    name: 'Zidine Dubrovnika',
    image: require('../../assets/landmarks/dubrovnik.jpg'),
    author: 'Miroslav.vajdic',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dubrovnik_s_24.jpg',
  },
  {
    id: 'zagreb-katedrala',
    name: 'Zagrebačka katedrala',
    image: require('../../assets/landmarks/zagreb-katedrala.jpg'),
    author: 'Bernard Gagnon',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zagreb_Cathedral_02.jpg',
  },
  {
    id: 'split',
    name: 'Dioklecijanova palata, Split',
    image: require('../../assets/landmarks/split.jpg'),
    author: 'Dennis G. Jarvis',
    license: 'CC BY-SA 2.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Croatia-01239_-_The_Peristil_(9551533404).jpg',
  },
  {
    id: 'pula',
    name: 'Arena, Pula',
    image: require('../../assets/landmarks/pula.jpg'),
    author: 'Olgierd Rudak',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pula_Arena_(2024-10-10_1).jpg',
  },
  {
    id: 'sibenik',
    name: 'Katedrala svetog Jakova, Šibenik',
    image: require('../../assets/landmarks/sibenik.jpg'),
    author: 'Berthold Werner',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Šibenik_BW_2024-09-30_12-11-31.jpg',
  },
  {
    id: 'bled',
    name: 'Bledsko ostrvo',
    image: require('../../assets/landmarks/bled.jpg'),
    author: 'Scotch Mist',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Slovenia_2026_432_Lake_Bled_-_Bled_Island_Church.jpg',
  },
  {
    id: 'predjama',
    name: 'Predjamski dvorac',
    image: require('../../assets/landmarks/predjama.jpg'),
    author: 'Lettkemann',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Höhlenburg_Predjama_in_Slovenien.jpg',
  },
  {
    id: 'ostrog',
    name: 'Manastir Ostrog',
    image: require('../../assets/landmarks/ostrog.jpg'),
    author: 'Diego Delso',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Monasterio_de_Ostrog,_Montenegro,_2014-04-14,_DD_14.JPG',
  },
  {
    id: 'kotor',
    name: 'Kotor',
    image: require('../../assets/landmarks/kotor.jpg'),
    author: 'Ggia',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:20090719_Crkva_Gospa_od_Zdravlja_Kotor_Bay_Montenegro.jpg',
  },
  {
    id: 'sveti-stefan',
    name: 'Sveti Stefan',
    image: require('../../assets/landmarks/sveti-stefan.jpg'),
    author: 'Marcin Konsek',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sveti_Stefan_(06).jpg',
  },
  {
    id: 'ohrid',
    name: 'Sveti Jovan Kaneo, Ohrid',
    image: require('../../assets/landmarks/ohrid.jpg'),
    author: 'kallerna',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Church_of_St._John_at_Kaneo_6.jpg',
  },
  {
    id: 'skoplje-most',
    name: 'Kameni most, Skoplje',
    image: require('../../assets/landmarks/skoplje-most.jpg'),
    author: 'Делфина',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:08_Skopje.jpg',
  },
];

/** Ünite sırasına göre dönen fotoğraf (0 tabanlı ünite indeksi). */
export function landmarkForUnit(index: number): Landmark {
  const safe = Number.isFinite(index) && index >= 0 ? Math.floor(index) : 0;
  return LANDMARKS[safe % LANDMARKS.length];
}
