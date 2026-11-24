/**
 * Tanıdık kelimeler: Sırpçaya Türkçeden geçmiş kelimeler (turcizmi). Türk öğrenci ilk
 * günden yüzlerce Sırpça kelimeyi "zaten biliyor"; bu ekran o güveni verir. Ayrı bölümde
 * sahte dostlar: aynı kökten gelip anlamı kaymış kelimeler (merak = keyif, top = top
 * (silah), rakija = meyve rakısı). Konuşma dilinde kalıp standartta başka kelime
 * kullanılanlar notla işaretli (duvar → zid, pendžer → prozor).
 * Kimlikler değişmez (ses klibi anahtarı `turkism_<id>`). Ekavski, Latin.
 */
import type { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

export interface Turkism {
  id: string;
  serbian: string;
  /** Türkçedeki kaynak kelime. */
  origin: string;
  meaningTr: string;
  meaningEn: string;
  noteTr?: string;
  noteEn?: string;
}

export interface TurkismSection {
  id: string;
  titleTr: string;
  titleEn: string;
  icon: IconName;
  falseFriends?: boolean;
  words: Turkism[];
}

export const TURKISMS: TurkismSection[] = [
  {
    id: 'home',
    titleTr: 'Ev ve eşya',
    titleEn: 'Home and things',
    icon: 'home-outline',
    words: [
      { id: 'home_01', serbian: 'jastuk', origin: 'yastık', meaningTr: 'yastık', meaningEn: 'pillow' },
      { id: 'home_02', serbian: 'jorgan', origin: 'yorgan', meaningTr: 'yorgan', meaningEn: 'quilt' },
      { id: 'home_03', serbian: 'ćilim', origin: 'kilim', meaningTr: 'kilim', meaningEn: 'woven rug' },
      { id: 'home_04', serbian: 'kašika', origin: 'kaşık', meaningTr: 'kaşık', meaningEn: 'spoon' },
      { id: 'home_05', serbian: 'tava', origin: 'tava', meaningTr: 'tava', meaningEn: 'frying pan' },
      { id: 'home_06', serbian: 'tepsija', origin: 'tepsi', meaningTr: 'tepsi', meaningEn: 'baking tray' },
      { id: 'home_07', serbian: 'čekić', origin: 'çekiç', meaningTr: 'çekiç', meaningEn: 'hammer' },
      { id: 'home_08', serbian: 'boja', origin: 'boya', meaningTr: 'renk, boya', meaningEn: 'colour, paint' },
      {
        id: 'home_09',
        serbian: 'duvar',
        origin: 'duvar',
        meaningTr: 'duvar',
        meaningEn: 'wall',
        noteTr: 'Konuşma dili; standart kelime zid.',
        noteEn: 'Colloquial; the standard word is zid.',
      },
      {
        id: 'home_10',
        serbian: 'pendžer',
        origin: 'pencere',
        meaningTr: 'pencere',
        meaningEn: 'window',
        noteTr: 'Eski ve yöresel; standart kelime prozor.',
        noteEn: 'Old and regional; the standard word is prozor.',
      },
    ],
  },
  {
    id: 'clothes',
    titleTr: 'Giyim',
    titleEn: 'Clothes',
    icon: 'shirt-outline',
    words: [
      { id: 'clothes_01', serbian: 'čarapa', origin: 'çorap', meaningTr: 'çorap', meaningEn: 'sock' },
      { id: 'clothes_02', serbian: 'džep', origin: 'cep', meaningTr: 'cep', meaningEn: 'pocket' },
      { id: 'clothes_03', serbian: 'čizme', origin: 'çizme', meaningTr: 'çizme', meaningEn: 'boots' },
      { id: 'clothes_04', serbian: 'papuče', origin: 'pabuç', meaningTr: 'terlik', meaningEn: 'slippers' },
    ],
  },
  {
    id: 'food',
    titleTr: 'Yemek',
    titleEn: 'Food',
    icon: 'restaurant-outline',
    words: [
      { id: 'food_01', serbian: 'šećer', origin: 'şeker', meaningTr: 'şeker', meaningEn: 'sugar' },
      { id: 'food_02', serbian: 'kajmak', origin: 'kaymak', meaningTr: 'kaymak', meaningEn: 'clotted cream' },
      { id: 'food_03', serbian: 'burek', origin: 'börek', meaningTr: 'börek', meaningEn: 'filled pastry' },
      { id: 'food_04', serbian: 'baklava', origin: 'baklava', meaningTr: 'baklava', meaningEn: 'baklava' },
      { id: 'food_05', serbian: 'ćevapi', origin: 'kebap', meaningTr: 'ızgara köfte', meaningEn: 'grilled minced-meat rolls' },
      { id: 'food_06', serbian: 'sarma', origin: 'sarma', meaningTr: 'lahana sarması', meaningEn: 'stuffed cabbage rolls' },
    ],
  },
  {
    id: 'town',
    titleTr: 'Şehir',
    titleEn: 'Town',
    icon: 'business-outline',
    words: [
      { id: 'town_01', serbian: 'komšija', origin: 'komşu', meaningTr: 'komşu', meaningEn: 'neighbour' },
      { id: 'town_02', serbian: 'sokak', origin: 'sokak', meaningTr: 'sokak', meaningEn: 'street, alley' },
      { id: 'town_03', serbian: 'čaršija', origin: 'çarşı', meaningTr: 'çarşı, şehir merkezi', meaningEn: 'old town centre, bazaar' },
      { id: 'town_04', serbian: 'kapija', origin: 'kapı', meaningTr: 'dış kapı, avlu kapısı', meaningEn: 'gate' },
      { id: 'town_05', serbian: 'avlija', origin: 'avlu', meaningTr: 'avlu', meaningEn: 'courtyard' },
      { id: 'town_06', serbian: 'bašta', origin: 'bahçe', meaningTr: 'bahçe', meaningEn: 'garden' },
      { id: 'town_07', serbian: 'ćošak', origin: 'köşe', meaningTr: 'köşe', meaningEn: 'corner' },
      { id: 'town_08', serbian: 'bakšiš', origin: 'bahşiş', meaningTr: 'bahşiş', meaningEn: 'tip' },
    ],
  },
  {
    id: 'people',
    titleTr: 'İnsan ve konuşma',
    titleEn: 'People and talk',
    icon: 'people-outline',
    words: [
      { id: 'people_01', serbian: 'ajde', origin: 'haydi', meaningTr: 'haydi', meaningEn: 'come on, let’s go' },
      { id: 'people_02', serbian: 'bre', origin: 'bre', meaningTr: 'be, yahu (seslenme)', meaningEn: 'hey, man (for emphasis)' },
      { id: 'people_03', serbian: 'budala', origin: 'budala', meaningTr: 'budala', meaningEn: 'fool' },
      { id: 'people_04', serbian: 'dert', origin: 'dert', meaningTr: 'dert', meaningEn: 'sorrow, worry' },
      { id: 'people_05', serbian: 'pare', origin: 'para', meaningTr: 'para', meaningEn: 'money', noteTr: 'Konuşma dili; standart kelime novac.', noteEn: 'Colloquial; the standard word is novac.' },
    ],
  },
  {
    id: 'false',
    titleTr: 'Sahte dostlar',
    titleEn: 'False friends',
    icon: 'alert-circle-outline',
    falseFriends: true,
    words: [
      {
        id: 'false_01',
        serbian: 'merak',
        origin: 'merak',
        meaningTr: 'keyif, zevk',
        meaningEn: 'pleasure, delight',
        noteTr: '"Merak etmek" değil: "Pravi merak!" = "Tam keyif!"',
        noteEn: 'Not curiosity: "Pravi merak!" means "Pure pleasure!"',
      },
      {
        id: 'false_02',
        serbian: 'top',
        origin: 'top',
        meaningTr: 'top (silah)',
        meaningEn: 'cannon',
        noteTr: 'Oyun topu lopta.',
        noteEn: 'A ball to play with is lopta.',
      },
      {
        id: 'false_03',
        serbian: 'rakija',
        origin: 'rakı',
        meaningTr: 'meyve rakısı (erik, ayva…)',
        meaningEn: 'fruit brandy (plum, quince…)',
        noteTr: 'Anasonlu değil; en yaygını šljivovica (erik).',
        noteEn: 'No aniseed; the most common is šljivovica (plum).',
      },
      {
        id: 'false_04',
        serbian: 'kafana',
        origin: 'kahvehane',
        meaningTr: 'meyhane, lokanta',
        meaningEn: 'tavern',
        noteTr: 'Kahveden çok yemek, içki ve canlı müzik.',
        noteEn: 'More food, drinks and live music than coffee.',
      },
      {
        id: 'false_05',
        serbian: 'sevdah',
        origin: 'sevda',
        meaningTr: 'hasret, hüzünlü aşk; Bosna şarkı türü',
        meaningEn: 'longing; a Bosnian song genre',
      },
    ],
  },
];
