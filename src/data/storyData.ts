import type { Story } from '@/types/reading';

/**
 * Kısa okuma parçaları: her ünitenin kelimeleriyle yazılmış 7 cümlelik bir
 * hikâye + anlama soruları. Tek kelime ve tek cümle düzeyindeki okuma
 * sorularının ölçemediği şeyi ölçer: birkaç cümleyi bir arada takip etmek.
 *
 * Hikâyeler öğretilecek dilbilgisini önceden kullanabilir (u4'te akuzatif
 * "jabuku", u2'de "kafu"): bağlam içinde görmek kuralı öğretmeden önce
 * tanıdık kılar. Anlama soruları arayüz dilindedir — sorulan şey Sırpça
 * metni anlamak, Sırpça soru okumak değil.
 */
export const STORIES: Story[] = [
  {
    id: 's_ana',
    titleTr: 'Belgradlı Ana',
    titleEn: 'Ana from Belgrade',
    icon: 'person-outline',
    sentences: [
      { serbian: 'Zdravo! Ja sam Ana.', turkish: 'Merhaba! Ben Ana.', english: 'Hello! I’m Ana.' },
      { serbian: 'Živim u Beogradu.', turkish: 'Belgrad’da yaşıyorum.', english: 'I live in Belgrade.' },
      { serbian: 'Radim u banci.', turkish: 'Bankada çalışıyorum.', english: 'I work at a bank.' },
      {
        serbian: 'Imam brata, on se zove Marko.',
        turkish: 'Bir erkek kardeşim var, adı Marko.',
        english: 'I have a brother, and his name is Marko.',
      },
      {
        serbian: 'Marko je student i živi u Novom Sadu.',
        turkish: 'Marko öğrenci ve Novi Sad’da yaşıyor.',
        english: 'Marko is a student and lives in Novi Sad.',
      },
      {
        serbian: 'Ja pijem kafu, a Marko pije čaj.',
        turkish: 'Ben kahve içerim, Marko ise çay içer.',
        english: 'I drink coffee, and Marko drinks tea.',
      },
      { serbian: 'Vidimo se!', turkish: 'Görüşürüz!', english: 'See you!' },
    ],
    questions: [
      {
        promptTr: 'Ana nerede yaşıyor?',
        promptEn: 'Where does Ana live?',
        optionsTr: ['Belgrad’da', 'Novi Sad’da', 'Niş’te'],
        optionsEn: ['In Belgrade', 'In Novi Sad', 'In Niš'],
        evidence: 1,
      },
      {
        promptTr: 'Ana nerede çalışıyor?',
        promptEn: 'Where does Ana work?',
        optionsTr: ['Bankada', 'Okulda', 'Hastanede'],
        optionsEn: ['At a bank', 'At a school', 'At a hospital'],
        evidence: 2,
      },
      {
        promptTr: 'Marko kim?',
        promptEn: 'Who is Marko?',
        optionsTr: ['Ana’nın erkek kardeşi', 'Ana’nın babası', 'Ana’nın öğretmeni'],
        optionsEn: ['Ana’s brother', 'Ana’s father', 'Ana’s teacher'],
        evidence: 3,
      },
      {
        promptTr: 'Marko ne içiyor?',
        promptEn: 'What does Marko drink?',
        optionsTr: ['Çay', 'Kahve', 'Su'],
        optionsEn: ['Tea', 'Coffee', 'Water'],
        evidence: 5,
      },
    ],
  },
  {
    id: 's_marko_day',
    titleTr: 'Marko’nun Bir Günü',
    titleEn: 'Marko’s Day',
    icon: 'time-outline',
    sentences: [
      { serbian: 'Marko ustaje u šest sati.', turkish: 'Marko saat altıda kalkar.', english: 'Marko gets up at six o’clock.' },
      {
        serbian: 'Ujutru pije kafu i jede hleb.',
        turkish: 'Sabahleyin kahve içer ve ekmek yer.',
        english: 'In the morning he drinks coffee and eats bread.',
      },
      { serbian: 'Radi osam sati dnevno.', turkish: 'Günde sekiz saat çalışır.', english: 'He works eight hours a day.' },
      { serbian: 'U podne ruča u gradu.', turkish: 'Öğlen şehirde yemek yer.', english: 'At noon he has lunch in town.' },
      { serbian: 'Uveče gleda televiziju.', turkish: 'Akşamları televizyon izler.', english: 'In the evening he watches TV.' },
      {
        serbian: 'Danas je petak, a sutra je subota.',
        turkish: 'Bugün cuma, yarın cumartesi.',
        english: 'Today is Friday, and tomorrow is Saturday.',
      },
      { serbian: 'Sutra Marko ne radi!', turkish: 'Yarın Marko çalışmıyor!', english: 'Tomorrow Marko isn’t working!' },
    ],
    questions: [
      {
        promptTr: 'Marko saat kaçta kalkıyor?',
        promptEn: 'What time does Marko get up?',
        optionsTr: ['Altıda', 'Sekizde', 'Dokuzda'],
        optionsEn: ['At six', 'At eight', 'At nine'],
        evidence: 0,
      },
      {
        promptTr: 'Marko günde kaç saat çalışıyor?',
        promptEn: 'How many hours a day does Marko work?',
        optionsTr: ['Sekiz', 'Altı', 'On'],
        optionsEn: ['Eight', 'Six', 'Ten'],
        evidence: 2,
      },
      {
        promptTr: 'Marko akşamları ne yapıyor?',
        promptEn: 'What does Marko do in the evening?',
        optionsTr: ['Televizyon izliyor', 'Kitap okuyor', 'Uyuyor'],
        optionsEn: ['He watches TV', 'He reads a book', 'He sleeps'],
        evidence: 4,
      },
      {
        promptTr: 'Yarın hangi gün?',
        promptEn: 'What day is tomorrow?',
        optionsTr: ['Cumartesi', 'Cuma', 'Pazar'],
        optionsEn: ['Saturday', 'Friday', 'Sunday'],
        evidence: 5,
      },
    ],
  },
  {
    id: 's_grandma',
    titleTr: 'Büyükannemde Kahvaltı',
    titleEn: 'Breakfast at Grandma’s',
    icon: 'cafe-outline',
    sentences: [
      {
        serbian: 'Subota je i ja sam kod bake.',
        turkish: 'Günlerden cumartesi ve büyükannemdeyim.',
        english: 'It’s Saturday and I’m at my grandma’s.',
      },
      {
        serbian: 'Baka pravi doručak: jaja, sir i hleb.',
        turkish: 'Büyükannem kahvaltı hazırlıyor: yumurta, peynir ve ekmek.',
        english: 'Grandma is making breakfast: eggs, cheese and bread.',
      },
      {
        serbian: 'Ja pijem čaj sa medom, a deda pije kafu.',
        turkish: 'Ben ballı çay içiyorum, dedem ise kahve içiyor.',
        english: 'I drink tea with honey, and Grandpa drinks coffee.',
      },
      {
        serbian: 'Deda ne voli šećer u kafi.',
        turkish: 'Dedem kahvesinde şeker sevmez.',
        english: 'Grandpa doesn’t like sugar in his coffee.',
      },
      { serbian: 'Posle doručka jedemo voće.', turkish: 'Kahvaltıdan sonra meyve yiyoruz.', english: 'After breakfast we eat fruit.' },
      {
        serbian: 'Baka jede jabuku, a ja jedem bananu.',
        turkish: 'Büyükannem elma yiyor, ben ise muz yiyorum.',
        english: 'Grandma eats an apple, and I eat a banana.',
      },
      { serbian: 'Sve je vrlo ukusno!', turkish: 'Her şey çok lezzetli!', english: 'Everything is very tasty!' },
    ],
    questions: [
      {
        promptTr: 'Bugün hangi gün?',
        promptEn: 'What day is it today?',
        optionsTr: ['Cumartesi', 'Pazar', 'Cuma'],
        optionsEn: ['Saturday', 'Sunday', 'Friday'],
        evidence: 0,
      },
      {
        promptTr: 'Dede ne içiyor?',
        promptEn: 'What does Grandpa drink?',
        optionsTr: ['Kahve', 'Çay', 'Süt'],
        optionsEn: ['Coffee', 'Tea', 'Milk'],
        evidence: 2,
      },
      {
        promptTr: 'Dede neyi sevmiyor?',
        promptEn: 'What doesn’t Grandpa like?',
        optionsTr: ['Kahvede şekeri', 'Ballı çayı', 'Peyniri'],
        optionsEn: ['Sugar in his coffee', 'Tea with honey', 'Cheese'],
        evidence: 3,
      },
      {
        promptTr: 'Anlatıcı hangi meyveyi yiyor?',
        promptEn: 'Which fruit does the narrator eat?',
        optionsTr: ['Muz', 'Elma', 'Portakal'],
        optionsEn: ['A banana', 'An apple', 'An orange'],
        evidence: 5,
      },
    ],
  },
  {
    id: 's_key',
    titleTr: 'Anahtar Nerede?',
    titleEn: 'Where’s the Key?',
    icon: 'key-outline',
    sentences: [
      {
        serbian: 'Jutro je i Ana kasni na posao.',
        turkish: 'Sabah oldu ve Ana işe geç kalıyor.',
        english: 'It’s morning and Ana is late for work.',
      },
      { serbian: 'Ona ne može da nađe ključ.', turkish: 'Anahtarını bulamıyor.', english: 'She can’t find her key.' },
      { serbian: 'Ključ nije u torbi.', turkish: 'Anahtar çantada değil.', english: 'The key isn’t in her bag.' },
      {
        serbian: 'Nije ni na stolu, ni pored telefona.',
        turkish: 'Ne masada, ne de telefonun yanında.',
        english: 'It’s not on the table or next to the phone.',
      },
      { serbian: 'Onda Ana otvara frižider.', turkish: 'Sonra Ana buzdolabını açıyor.', english: 'Then Ana opens the fridge.' },
      {
        serbian: 'Ključ je tamo, pored mleka!',
        turkish: 'Anahtar orada, sütün yanında!',
        english: 'The key is there, next to the milk!',
      },
      {
        serbian: 'Ana se smeje i brzo ide na posao.',
        turkish: 'Ana gülüyor ve hızla işe gidiyor.',
        english: 'Ana laughs and hurries off to work.',
      },
    ],
    questions: [
      {
        promptTr: 'Ana neden acele ediyor?',
        promptEn: 'Why is Ana in a hurry?',
        optionsTr: ['İşe geç kalıyor', 'Otobüs geliyor', 'Hasta'],
        optionsEn: ['She’s late for work', 'The bus is coming', 'She’s sick'],
        evidence: 0,
      },
      {
        promptTr: 'Ana ne arıyor?',
        promptEn: 'What is Ana looking for?',
        optionsTr: ['Anahtarını', 'Telefonunu', 'Cüzdanını'],
        optionsEn: ['Her key', 'Her phone', 'Her wallet'],
        evidence: 1,
      },
      {
        promptTr: 'Anahtar nerede çıkıyor?',
        promptEn: 'Where does the key turn up?',
        optionsTr: ['Buzdolabında', 'Çantada', 'Masada'],
        optionsEn: ['In the fridge', 'In her bag', 'On the table'],
        evidence: 4,
      },
      {
        promptTr: 'Anahtar neyin yanında?',
        promptEn: 'What is the key next to?',
        optionsTr: ['Sütün', 'Telefonun', 'Ekmeğin'],
        optionsEn: ['The milk', 'The phone', 'The bread'],
        evidence: 5,
      },
    ],
  },
  {
    id: 's_yesterday',
    titleTr: 'Dün',
    titleEn: 'Yesterday',
    icon: 'calendar-outline',
    sentences: [
      { serbian: 'Juče je bila subota.', turkish: 'Dün cumartesiydi.', english: 'Yesterday was Saturday.' },
      { serbian: 'Marko je spavao do devet.', turkish: 'Marko dokuza kadar uyudu.', english: 'Marko slept until nine.' },
      {
        serbian: 'Onda je pio kafu i čitao knjigu.',
        turkish: 'Sonra kahve içti ve kitap okudu.',
        english: 'Then he drank coffee and read a book.',
      },
      {
        serbian: 'Popodne je išao na pijacu sa sestrom.',
        turkish: 'Öğleden sonra kız kardeşiyle pazara gitti.',
        english: 'In the afternoon he went to the market with his sister.',
      },
      {
        serbian: 'Sestra je kupila jabuke, a Marko je kupio sir.',
        turkish: 'Kız kardeşi elma aldı, Marko ise peynir aldı.',
        english: 'His sister bought apples, and Marko bought cheese.',
      },
      { serbian: 'Uveče su gledali film.', turkish: 'Akşam film izlediler.', english: 'In the evening they watched a film.' },
      { serbian: 'Bio je to lep dan.', turkish: 'Güzel bir gündü.', english: 'It was a nice day.' },
    ],
    questions: [
      {
        promptTr: 'Marko saat kaça kadar uyudu?',
        promptEn: 'Until what time did Marko sleep?',
        optionsTr: ['Dokuza kadar', 'Sekize kadar', 'Öğlene kadar'],
        optionsEn: ['Until nine', 'Until eight', 'Until noon'],
        evidence: 1,
      },
      {
        promptTr: 'Marko öğleden sonra nereye gitti?',
        promptEn: 'Where did Marko go in the afternoon?',
        optionsTr: ['Pazara', 'Okula', 'Hastaneye'],
        optionsEn: ['To the market', 'To school', 'To the hospital'],
        evidence: 3,
      },
      {
        promptTr: 'Marko ne aldı?',
        promptEn: 'What did Marko buy?',
        optionsTr: ['Peynir', 'Elma', 'Ekmek'],
        optionsEn: ['Cheese', 'Apples', 'Bread'],
        evidence: 4,
      },
      {
        promptTr: 'Akşam ne yaptılar?',
        promptEn: 'What did they do in the evening?',
        optionsTr: ['Film izlediler', 'Kitap okudular', 'Yemek yaptılar'],
        optionsEn: ['They watched a film', 'They read books', 'They cooked'],
        evidence: 5,
      },
    ],
  },
  {
    // 8. ünite: aile, takvim, hava, kıyafet + renk sıfatı (crvenu haljinu).
    id: 's_sunday',
    titleTr: 'Ailemle Bir Pazar',
    titleEn: 'A Sunday with My Family',
    icon: 'home-outline',
    sentences: [
      { serbian: 'Danas je nedelja i ne radim.', turkish: 'Bugün pazar ve çalışmıyorum.', english: 'Today is Sunday and I am not working.' },
      {
        serbian: 'Moji roditelji, brat i sestra dolaze kod bake.',
        turkish: 'Annemle babam, erkek ve kız kardeşim büyükanneme geliyor.',
        english: 'My parents, my brother and my sister are coming to grandma’s.',
      },
      {
        serbian: 'Napolju pada kiša, ali kod bake je toplo.',
        turkish: 'Dışarıda yağmur yağıyor ama büyükannemin evi sıcak.',
        english: 'It is raining outside, but it is warm at grandma’s.',
      },
      {
        serbian: 'Baka kuva supu, a deda čita novine.',
        turkish: 'Büyükannem çorba pişiriyor, dedem gazete okuyor.',
        english: 'Grandma is cooking soup and grandpa is reading the paper.',
      },
      {
        serbian: 'Moja sestra nosi novu crvenu haljinu.',
        turkish: 'Kız kardeşim yeni kırmızı elbisesini giyiyor.',
        english: 'My sister is wearing a new red dress.',
      },
      { serbian: 'Posle ručka gledamo stare slike.', turkish: 'Öğle yemeğinden sonra eski fotoğraflara bakıyoruz.', english: 'After lunch we look at old photos.' },
      { serbian: 'Volim nedelju sa porodicom.', turkish: 'Ailemle geçen pazarı seviyorum.', english: 'I love Sunday with my family.' },
    ],
    questions: [
      {
        promptTr: 'Bugün hangi gün?',
        promptEn: 'What day is it today?',
        optionsTr: ['Pazar', 'Cumartesi', 'Pazartesi'],
        optionsEn: ['Sunday', 'Saturday', 'Monday'],
        evidence: 0,
      },
      {
        promptTr: 'Hava nasıl?',
        promptEn: 'What is the weather like?',
        optionsTr: ['Yağmurlu', 'Güneşli', 'Karlı'],
        optionsEn: ['Rainy', 'Sunny', 'Snowy'],
        evidence: 2,
      },
      {
        promptTr: 'Büyükanne ne yapıyor?',
        promptEn: 'What is grandma doing?',
        optionsTr: ['Çorba pişiriyor', 'Gazete okuyor', 'Televizyon izliyor'],
        optionsEn: ['Cooking soup', 'Reading the paper', 'Watching TV'],
        evidence: 3,
      },
      {
        promptTr: 'Kız kardeşin elbisesi ne renk?',
        promptEn: 'What color is the sister’s dress?',
        optionsTr: ['Kırmızı', 'Mavi', 'Beyaz'],
        optionsEn: ['Red', 'Blue', 'White'],
        evidence: 4,
      },
    ],
  },
  {
    // 10. ünite: yerler + yeni fiiller (putuje, traži, sedi, čeka, misli).
    id: 's_new_city',
    titleTr: 'Yeni Şehirde',
    titleEn: 'In a New City',
    icon: 'business-outline',
    sentences: [
      {
        serbian: 'Moja prijateljica Mila putuje u Novi Sad.',
        turkish: 'Arkadaşım Mila Novi Sad’a gidiyor.',
        english: 'My friend Mila is travelling to Novi Sad.',
      },
      { serbian: 'Ona ima novi posao u banci.', turkish: 'Bankada yeni bir işi var.', english: 'She has a new bank job.' },
      { serbian: 'Prvo traži stan blizu reke.', turkish: 'Önce nehrin yakınında bir daire arıyor.', english: 'First she is looking for a flat near the river.' },
      {
        serbian: 'Posle posla sedi u kafiću i čeka prijatelje.',
        turkish: 'İşten sonra kafede oturup arkadaşlarını bekliyor.',
        english: 'After work she sits in a cafe and waits for her friends.',
      },
      { serbian: 'Subotom ide u muzej ili u park.', turkish: 'Cumartesileri müzeye ya da parka gidiyor.', english: 'On Saturdays she goes to the museum or the park.' },
      { serbian: 'Grad je mali, ali je veoma lep.', turkish: 'Şehir küçük ama çok güzel.', english: 'The city is small but very beautiful.' },
      { serbian: 'Mila misli da će ostati ovde.', turkish: 'Mila burada kalacağını düşünüyor.', english: 'Mila thinks she will stay here.' },
    ],
    questions: [
      {
        promptTr: 'Mila nereye gidiyor?',
        promptEn: 'Where is Mila travelling to?',
        optionsTr: ['Novi Sad’a', 'Belgrad’a', 'Niş’e'],
        optionsEn: ['To Novi Sad', 'To Belgrade', 'To Niš'],
        evidence: 0,
      },
      {
        promptTr: 'Mila nerede çalışıyor?',
        promptEn: 'Where does Mila work?',
        optionsTr: ['Bankada', 'Postanede', 'Okulda'],
        optionsEn: ['At a bank', 'At the post office', 'At a school'],
        evidence: 1,
      },
      {
        promptTr: 'Mila cumartesileri nereye gidiyor?',
        promptEn: 'Where does Mila go on Saturdays?',
        optionsTr: ['Müzeye ya da parka', 'Sinemaya', 'Denize'],
        optionsEn: ['To the museum or the park', 'To the cinema', 'To the sea'],
        evidence: 4,
      },
      {
        promptTr: 'Şehir nasıl?',
        promptEn: 'What is the city like?',
        optionsTr: ['Küçük ama güzel', 'Büyük ve pahalı', 'Eski ve soğuk'],
        optionsEn: ['Small but beautiful', 'Big and expensive', 'Old and cold'],
        evidence: 5,
      },
    ],
  },
];

const STORY_BY_ID = new Map(STORIES.map((story) => [story.id, story]));

export function getStoryById(id: string): Story | undefined {
  return STORY_BY_ID.get(id);
}
