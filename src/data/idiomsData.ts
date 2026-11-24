/**
 * Sırpça deyimler ve atasözleri, Türkçe ve İngilizce karşılıklarıyla. Bir kısmı Türkçeyle
 * birebir aynı (Osmanlı'dan ya da ortak Balkan mirasından): `same` ile işaretli, ekranda
 * "Türkçede de aynısı" rozeti çıkar. Ötekilerde imge farklı, anlam aynı (söğüt üzüm
 * verince = balık kavağa çıkınca). Kimlikler değişmez (ses `idiom_<id>`). Ekavski, Latin.
 */
export interface Idiom {
  id: string;
  serbian: string;
  literalTr: string;
  literalEn: string;
  /** Türkçedeki karşılığı (aynı deyim ya da aynı anlamdaki deyim). */
  equivalentTr: string;
  equivalentEn: string;
  /** Türkçede neredeyse kelimesi kelimesine aynısı var. */
  same?: boolean;
}

export const IDIOMS: Idiom[] = [
  {
    id: 'idiom_01',
    serbian: 'Vuk dlaku menja, ali ćud nikada.',
    literalTr: 'Kurt tüyünü değiştirir ama huyunu asla.',
    literalEn: 'The wolf changes its fur but never its nature.',
    equivalentTr: 'Kurt tüyünü değiştirir, huyunu değiştirmez.',
    equivalentEn: 'A leopard never changes its spots.',
    same: true,
  },
  {
    id: 'idiom_02',
    serbian: 'Ko drugome jamu kopa, sam u nju pada.',
    literalTr: 'Başkasına çukur kazan, kendisi içine düşer.',
    literalEn: 'Who digs a pit for another falls into it himself.',
    equivalentTr: 'Başkasına kuyu kazan, kendisi düşer.',
    equivalentEn: 'He who digs a pit for others falls in himself.',
    same: true,
  },
  {
    id: 'idiom_03',
    serbian: 'Gde si bio kad je Bog delio pamet?',
    literalTr: 'Tanrı akıl dağıtırken neredeydin?',
    literalEn: 'Where were you when God was handing out brains?',
    equivalentTr: 'Akıl dağıtılırken neredeydin?',
    equivalentEn: 'Were you behind the door when brains were handed out?',
    same: true,
  },
  {
    id: 'idiom_04',
    serbian: 'Gladan sam kao vuk.',
    literalTr: 'Kurt gibi açım.',
    literalEn: 'I am hungry as a wolf.',
    equivalentTr: 'Kurt gibi acıktım.',
    equivalentEn: 'I could eat a horse.',
    same: true,
  },
  {
    id: 'idiom_05',
    serbian: 'Kad na vrbi rodi grožđe.',
    literalTr: 'Söğüt ağacı üzüm verince.',
    literalEn: 'When grapes grow on a willow.',
    equivalentTr: 'Balık kavağa çıkınca.',
    equivalentEn: 'When pigs fly.',
  },
  {
    id: 'idiom_06',
    serbian: 'Pala mi je sekira u med.',
    literalTr: 'Baltam bala düştü.',
    literalEn: 'My axe fell into honey.',
    equivalentTr: 'Kuş başıma kondu.',
    equivalentEn: 'I struck it lucky.',
  },
  {
    id: 'idiom_07',
    serbian: 'Ni luk jeo, ni luk mirisao.',
    literalTr: 'Ne soğan yedi ne soğan kokladı.',
    literalEn: 'Neither ate onion nor smelled onion.',
    equivalentTr: 'Hiçbir şeyden haberi yok, tertemiz.',
    equivalentEn: 'Innocent as a lamb.',
  },
  {
    id: 'idiom_08',
    serbian: 'Prodaje maglu.',
    literalTr: 'Sis satıyor.',
    literalEn: 'He is selling fog.',
    equivalentTr: 'Palavra sıkıyor.',
    equivalentEn: 'He is selling hot air.',
  },
  {
    id: 'idiom_09',
    serbian: 'Na sedmom sam nebu.',
    literalTr: 'Yedinci gökteyim.',
    literalEn: 'I am in the seventh sky.',
    equivalentTr: 'Yedinci kat göklerdeyim.',
    equivalentEn: 'I am on cloud nine.',
  },
  {
    id: 'idiom_10',
    serbian: 'Kao da je pao s Marsa.',
    literalTr: 'Mars’tan düşmüş gibi.',
    literalEn: 'As if he fell from Mars.',
    equivalentTr: 'Aydan mı geldi?',
    equivalentEn: 'As if he came from another planet.',
  },
  {
    id: 'idiom_11',
    serbian: 'Ko rano rani, dve sreće grabi.',
    literalTr: 'Erken kalkan iki şans kapar.',
    literalEn: 'Who rises early grabs two lucks.',
    equivalentTr: 'Erken kalkan yol alır.',
    equivalentEn: 'The early bird catches the worm.',
  },
  {
    id: 'idiom_12',
    serbian: 'Bolje vrabac u ruci nego golub na grani.',
    literalTr: 'Eldeki serçe daldaki güvercinden iyidir.',
    literalEn: 'Better a sparrow in the hand than a pigeon on the branch.',
    equivalentTr: 'Eldeki bir kuş, daldaki iki kuştan iyidir.',
    equivalentEn: 'A bird in the hand is worth two in the bush.',
  },
  {
    id: 'idiom_13',
    serbian: 'Svaka ptica svome jatu leti.',
    literalTr: 'Her kuş kendi sürüsüne uçar.',
    literalEn: 'Every bird flies to its own flock.',
    equivalentTr: 'Benzer benzeri çeker.',
    equivalentEn: 'Birds of a feather flock together.',
  },
  {
    id: 'idiom_14',
    serbian: 'Bez muke nema nauke.',
    literalTr: 'Zahmet olmadan bilgi olmaz.',
    literalEn: 'Without toil there is no learning.',
    equivalentTr: 'Emek olmadan yemek olmaz.',
    equivalentEn: 'No pain, no gain.',
  },
];
