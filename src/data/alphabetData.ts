import { SCRIPT_PAIRS } from '@utils/transliterate';
import type { AlphabetGroup, AlphabetLetter, LetterGroup } from '@/types/alphabet';

/**
 * Harf içeriği. Kiril karşılıkları burada TEKRAR YAZILMAZ — tek doğruluk
 * kaynağı transliterate.ts'teki çift tablosudur, buradan sadece Latin kimliğiyle
 * çekilir. Böylece iki dosyanın birbirinden kayma ihtimali yok.
 */
interface LetterContent {
  latin: string;
  /** Türkçe konuşana göre okunuş; İngilizce konuşan için ayrıca yazılır (soundEn) — çeviri değil, farklı ipucu. */
  soundTr: string;
  soundEn: string;
  noteTr?: string;
  noteEn?: string;
  exampleLatin: string;
  exampleTr: string;
  exampleEn: string;
  group: LetterGroup;
}

const CYRILLIC_BY_LATIN = new Map(SCRIPT_PAIRS.map((pair) => [pair.latin, pair.cyrillic]));

const CONTENT: LetterContent[] = [
  { latin: 'A', soundTr: 'a', soundEn: 'a (as in father)', exampleLatin: 'Auto', exampleTr: 'Araba', exampleEn: 'Car', group: 'same' },
  { latin: 'B', soundTr: 'b', soundEn: 'b', exampleLatin: 'Banana', exampleTr: 'Muz', exampleEn: 'Banana', group: 'new' },
  {
    latin: 'C',
    soundTr: 'ts',
    soundEn: 'ts (as in cats)',
    noteTr: "Türkçedeki 'c' DEĞİL. Dilin ucuyla 't' ve 's' sesini birleştir: ts.",
    noteEn: 'Never "k" or "s" — always "ts", even at the start of a word.',
    exampleLatin: 'Novac',
    exampleTr: 'Para',
    exampleEn: 'Money',
    group: 'new',
  },
  {
    latin: 'Č',
    soundTr: 'ç (kalın)',
    soundEn: 'ch (hard, as in church)',
    noteTr: "Türkçedeki normal 'ç'. İnce kardeşi Ć ile karıştırma.",
    noteEn: 'The ordinary English "ch". Don’t confuse it with its softer sibling Ć.',
    exampleLatin: 'Čaj',
    exampleTr: 'Çay',
    exampleEn: 'Tea',
    group: 'new',
  },
  {
    latin: 'Ć',
    soundTr: 'ç (ince)',
    soundEn: 'ch (soft)',
    noteTr: "Č'den daha yumuşak ve ince — 'ç' ile 'ty' arası bir ses.",
    noteEn: 'Softer and lighter than Č — somewhere between "ch" and "ty".',
    exampleLatin: 'Ćao',
    exampleTr: 'Selam',
    exampleEn: 'Hi',
    group: 'new',
  },
  { latin: 'D', soundTr: 'd', soundEn: 'd', exampleLatin: 'Dan', exampleTr: 'Gün', exampleEn: 'Day', group: 'new' },
  {
    latin: 'Dž',
    soundTr: 'c (kalın)',
    soundEn: 'j (hard, as in jam)',
    noteTr: "Tek harf sayılır, Kiril'de tek karakter: Џ. Türkçedeki normal 'c'.",
    noteEn: 'Counts as one letter, and it’s a single character in Cyrillic: Џ.',
    exampleLatin: 'Džem',
    exampleTr: 'Reçel',
    exampleEn: 'Jam',
    group: 'new',
  },
  {
    latin: 'Đ',
    soundTr: 'c (ince)',
    soundEn: 'j (soft)',
    noteTr: "Dž'nin yumuşak hâli — 'c' ile 'dy' arası.",
    noteEn: 'The soft version of Dž — somewhere between "j" and "dy".',
    exampleLatin: 'Doviđenja',
    exampleTr: 'Hoşça kalın',
    exampleEn: 'Goodbye',
    group: 'new',
  },
  { latin: 'E', soundTr: 'e', soundEn: 'e (as in bed)', exampleLatin: 'Evo', exampleTr: 'İşte', exampleEn: 'Here it is', group: 'same' },
  { latin: 'F', soundTr: 'f', soundEn: 'f', exampleLatin: 'Frižider', exampleTr: 'Buzdolabı', exampleEn: 'Refrigerator', group: 'new' },
  { latin: 'G', soundTr: 'g', soundEn: 'g (as in go)', exampleLatin: 'Godina', exampleTr: 'Yıl', exampleEn: 'Year', group: 'new' },
  {
    latin: 'H',
    soundTr: 'h',
    soundEn: 'h (rougher, as in loch)',
    noteTr: "Kiril yazımı Х, Latin 'X'e benzer ama 'h' okunur.",
    noteEn: 'Its Cyrillic form Х looks like a Latin "X" but reads as "h".',
    exampleLatin: 'Hleb',
    exampleTr: 'Ekmek',
    exampleEn: 'Bread',
    group: 'false_friend',
  },
  {
    latin: 'I',
    soundTr: 'i',
    soundEn: 'ee (as in see)',
    noteTr: "Kiril yazımı И, ters çevrilmiş 'N' gibi görünür ama 'i' okunur.",
    noteEn: 'Its Cyrillic form И looks like a reversed "N" but reads as "i".',
    exampleLatin: 'Imati',
    exampleTr: 'Sahip olmak',
    exampleEn: 'To have',
    group: 'false_friend',
  },
  {
    latin: 'J',
    soundTr: 'y',
    soundEn: 'y (as in yes)',
    noteTr: "Türkçedeki 'j' DEĞİL — 'y' okunur. Kiril'de de Ј olarak aynı görünür.",
    noteEn: 'Not the English "j" — it reads as "y". It looks the same in Cyrillic: Ј.',
    exampleLatin: 'Jabuka',
    exampleTr: 'Elma',
    exampleEn: 'Apple',
    group: 'same',
  },
  { latin: 'K', soundTr: 'k', soundEn: 'k', exampleLatin: 'Kafa', exampleTr: 'Kahve', exampleEn: 'Coffee', group: 'same' },
  { latin: 'L', soundTr: 'l', soundEn: 'l', exampleLatin: 'Lampa', exampleTr: 'Lamba', exampleEn: 'Lamp', group: 'new' },
  {
    latin: 'Lj',
    soundTr: 'ly',
    soundEn: 'ly (as in million)',
    noteTr: "Tek harf, Kiril'de tek karakter: Љ. 'l' ve 'y' bitişik söylenir.",
    noteEn: 'One letter, a single character in Cyrillic: Љ. Say "l" and "y" together.',
    exampleLatin: 'Ljubav',
    exampleTr: 'Aşk',
    exampleEn: 'Love',
    group: 'new',
  },
  { latin: 'M', soundTr: 'm', soundEn: 'm', exampleLatin: 'Mleko', exampleTr: 'Süt', exampleEn: 'Milk', group: 'same' },
  {
    latin: 'N',
    soundTr: 'n',
    soundEn: 'n',
    noteTr: "Kiril yazımı Н, Latin 'H'ye benzer ama 'n' okunur.",
    noteEn: 'Its Cyrillic form Н looks like a Latin "H" but reads as "n".',
    exampleLatin: 'Nož',
    exampleTr: 'Bıçak',
    exampleEn: 'Knife',
    group: 'false_friend',
  },
  {
    latin: 'Nj',
    soundTr: 'ny',
    soundEn: 'ny (as in canyon)',
    noteTr: "Tek harf, Kiril'de tek karakter: Њ. 'n' ve 'y' bitişik söylenir.",
    noteEn: 'One letter, a single character in Cyrillic: Њ. Say "n" and "y" together.',
    exampleLatin: 'Knjiga',
    exampleTr: 'Kitap',
    exampleEn: 'Book',
    group: 'new',
  },
  { latin: 'O', soundTr: 'o', soundEn: 'o (as in more)', exampleLatin: 'Olovka', exampleTr: 'Kalem', exampleEn: 'Pencil', group: 'same' },
  { latin: 'P', soundTr: 'p', soundEn: 'p', exampleLatin: 'Pet', exampleTr: 'Beş', exampleEn: 'Five', group: 'new' },
  {
    latin: 'R',
    soundTr: 'r',
    soundEn: 'r (rolled)',
    noteTr: "Kiril yazımı Р, Latin 'P'ye benzer ama 'r' okunur. En sık yapılan ikinci hata.",
    noteEn: 'Its Cyrillic form Р looks like a Latin "P" but reads as "r". The second most common mistake.',
    exampleLatin: 'Riba',
    exampleTr: 'Balık',
    exampleEn: 'Fish',
    group: 'false_friend',
  },
  {
    latin: 'S',
    soundTr: 's',
    soundEn: 's',
    noteTr: "Kiril yazımı С, Latin 'C'ye benzer ama 's' okunur.",
    noteEn: 'Its Cyrillic form С looks like a Latin "C" but reads as "s".',
    exampleLatin: 'Sir',
    exampleTr: 'Peynir',
    exampleEn: 'Cheese',
    group: 'false_friend',
  },
  { latin: 'Š', soundTr: 'ş', soundEn: 'sh', exampleLatin: 'Šećer', exampleTr: 'Şeker', exampleEn: 'Sugar', group: 'new' },
  { latin: 'T', soundTr: 't', soundEn: 't', exampleLatin: 'Torba', exampleTr: 'Çanta', exampleEn: 'Bag', group: 'same' },
  {
    latin: 'U',
    soundTr: 'u',
    soundEn: 'oo (as in food)',
    noteTr: "Kiril yazımı У, Latin 'Y'ye benzer ama 'u' okunur.",
    noteEn: 'Its Cyrillic form У looks like a Latin "Y" but reads as "u".',
    exampleLatin: 'Učiti',
    exampleTr: 'Öğrenmek',
    exampleEn: 'To learn',
    group: 'false_friend',
  },
  {
    latin: 'V',
    soundTr: 'v',
    soundEn: 'v',
    noteTr: "Kiril yazımı В, Latin 'B'ye benzer ama 'v' okunur. EN SIK yapılan hata.",
    noteEn: 'Its Cyrillic form В looks like a Latin "B" but reads as "v". The MOST common mistake.',
    exampleLatin: 'Voda',
    exampleTr: 'Su',
    exampleEn: 'Water',
    group: 'false_friend',
  },
  {
    latin: 'Z',
    soundTr: 'z',
    soundEn: 'z',
    noteTr: "Kiril yazımı З, '3' rakamına benzer ama 'z' okunur.",
    noteEn: 'Its Cyrillic form З looks like the number "3" but reads as "z".',
    exampleLatin: 'Zdravo',
    exampleTr: 'Merhaba',
    exampleEn: 'Hello',
    group: 'false_friend',
  },
  {
    latin: 'Ž',
    soundTr: 'j',
    soundEn: 'zh (as in measure)',
    noteTr: "Türkçedeki 'j' sesi (jandarma). Kiril yazımı Ж.",
    noteEn: 'The "s" sound in "measure" or "pleasure". Cyrillic form: Ж.',
    exampleLatin: 'Živeti',
    exampleTr: 'Yaşamak',
    exampleEn: 'To live',
    group: 'new',
  },
];

function toLetter(content: LetterContent): AlphabetLetter {
  const cyrillic = CYRILLIC_BY_LATIN.get(content.latin);
  if (!cyrillic) {
    throw new Error(`alphabetData: "${content.latin}" transliterate.ts çift tablosunda yok`);
  }
  return {
    latin: content.latin,
    cyrillic,
    soundTr: content.soundTr,
    soundEn: content.soundEn,
    noteTr: content.noteTr,
    noteEn: content.noteEn,
    exampleLatin: content.exampleLatin,
    exampleTr: content.exampleTr,
    exampleEn: content.exampleEn,
  };
}

/** 30 harf, abeceda (Latin alfabetik) sırasında. */
export const ALPHABET_LETTERS: AlphabetLetter[] = CONTENT.map(toLetter);

const GROUP_META: Record<LetterGroup, { titleTr: string; titleEn: string; descriptionTr: string; descriptionEn: string }> = {
  same: {
    titleTr: 'Zaten biliyorsun',
    titleEn: 'You already know these',
    descriptionTr: 'Kiril yazımı Latin harfe benziyor ve aynı sesi veriyor. Bunları ezberlemene gerek yok.',
    descriptionEn: 'The Cyrillic form looks like the Latin letter and makes the same sound. No need to memorise these.',
  },
  false_friend: {
    titleTr: 'Dikkat — tuzak harfler',
    titleEn: 'Careful — false friends',
    descriptionTr: 'Bildiğin bir harfe benziyorlar ama BAŞKA bir ses veriyorlar. Kiril okurken hataların çoğu buradan çıkar.',
    descriptionEn: 'They look like a letter you know but make a DIFFERENT sound. Most Cyrillic reading mistakes come from here.',
  },
  new: {
    titleTr: 'Yeni harfler',
    titleEn: 'New letters',
    descriptionTr: 'Tamamen yeni şekiller. Bir kez öğrenince tuzak yok — göründükleri gibi okunurlar.',
    descriptionEn: 'Completely new shapes. Once you learn them there are no traps — they read the way they look.',
  },
};

const GROUP_ORDER: LetterGroup[] = ['same', 'false_friend', 'new'];

/** Harfleri öğrenme sırasına göre gruplar: önce bedava olanlar, sonra tuzaklar, sonra yeniler. */
export const ALPHABET_GROUPS: AlphabetGroup[] = GROUP_ORDER.map((id) => ({
  id,
  ...GROUP_META[id],
  letters: CONTENT.filter((content) => content.group === id).map(toLetter),
}));
