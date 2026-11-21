import type { RoleplayChoice, RoleplayNode, RoleplayScene, RoleplayText } from '@/types/roleplay';

/**
 * Rol yapma sahneleri (kafe, market, taksi, yol sorma, doktor, otel, telefon).
 * Elle yazıldı. Yalnızca öğretilmiş dilbilgisi: şimdiki zaman, olumsuzluk ve
 * soru (nisam, ne mogu, Imate li…?), akuzatif / genitif / lokativ / datif /
 * instrumental tekil, sayı + isim, vokativ, kalıp emirler (izvolite, idite).
 * Yabancıyla "vi", arkadaşla "ti".
 *
 * Yanlış seçenekler bilinçli olarak YAKIN seçilir: soruyu yanlış anlamak
 * (kaç gece yerine kaç kişi), sağ / sol, sayıyı karıştırmak. Kaba seçenekler
 * emir kipi ve "molim"siz kısa cevaplardır; geri bildirim kibar biçimi verir.
 */

const say = (serbian: string, turkish: string, english: string): RoleplayText => ({ serbian, turkish, english });

const good = (next: string, serbian: string, turkish: string, english: string): RoleplayChoice => ({
  kind: 'good',
  next,
  serbian,
  turkish,
  english,
});

const wrong = (serbian: string, turkish: string, english: string, feedbackTr: string, feedbackEn: string): RoleplayChoice => ({
  kind: 'wrong',
  serbian,
  turkish,
  english,
  feedbackTr,
  feedbackEn,
});

const rude = (serbian: string, turkish: string, english: string, feedbackTr: string, feedbackEn: string): RoleplayChoice => ({
  kind: 'rude',
  serbian,
  turkish,
  english,
  feedbackTr,
  feedbackEn,
});

const node = (id: string, line: RoleplayText, choices: RoleplayChoice[] = []): RoleplayNode => ({ id, line, choices });

export const ROLEPLAY_SCENES: RoleplayScene[] = [
  {
    id: 'rp_cafe',
    titleTr: 'Kafede',
    titleEn: 'At the Café',
    sceneTr: 'Bir kafeye oturdun. Garson masana geliyor.',
    sceneEn: 'You sit down in a café. The waiter comes to your table.',
    otherTr: 'Garson',
    otherEn: 'Waiter',
    icon: 'cafe-outline',
    start: 'order',
    nodes: [
      node('order', say('Dobar dan! Izvolite, šta želite?', 'İyi günler! Buyurun, ne istersiniz?', 'Good afternoon! What would you like?'), [
        good('food', 'Jednu kafu sa mlekom, molim.', 'Bir sütlü kahve, lütfen.', 'A coffee with milk, please.'),
        good('tea', 'Imate li čaj?', 'Çayınız var mı?', 'Do you have tea?'),
        rude(
          'Daj kafu.',
          'Kahve ver.',
          'Give me coffee.',
          '"Daj" emirdir ve "ti" ile söylenir; garsona kaba kaçar. Kibarca: "Jednu kafu, molim."',
          '"Daj" is an order, and it uses "ti"; it sounds rude to a waiter. Politely: "Jednu kafu, molim."',
        ),
      ]),
      node('food', say('Može. Želite li nešto da jedete?', 'Olur. Bir şey yemek ister misiniz?', 'Sure. Would you like something to eat?'), [
        good('more', 'Da, jedno parče torte, molim.', 'Evet, bir dilim pasta, lütfen.', 'Yes, a piece of cake, please.'),
        good('more', 'Ne, hvala. Samo kafu.', 'Hayır, teşekkürler. Sadece kahve.', 'No, thank you. Just the coffee.'),
        wrong(
          'Hvala, doviđenja!',
          'Teşekkürler, hoşça kalın!',
          'Thank you, goodbye!',
          'Kahven daha gelmedi. Garson yiyecek bir şey isteyip istemediğini soruyor (Želite li nešto da jedete?).',
          'Your coffee hasn’t even come yet. The waiter is asking whether you want something to eat (Želite li nešto da jedete?).',
        ),
      ]),
      node('tea', say('Imamo. Crni ili zeleni?', 'Var. Siyah mı, yeşil mi?', 'We do. Black or green?'), [
        good('more', 'Zeleni, molim.', 'Yeşil, lütfen.', 'Green, please.'),
        good('more', 'Crni, sa limunom.', 'Siyah, limonlu.', 'Black, with lemon.'),
        wrong(
          'Da, imam.',
          'Evet, bende var.',
          'Yes, I have.',
          'Garson bir şey sormuyor, seçenek sunuyor: crni (siyah) mı, zeleni (yeşil) mi?',
          'The waiter isn’t asking a yes/no question but offering a choice: crni (black) or zeleni (green)?',
        ),
      ]),
      node('more', say('Izvolite. Još nešto?', 'Buyurun. Başka bir şey?', 'Here you are. Anything else?'), [
        good('pay', 'Ne, hvala. Koliko košta?', 'Hayır, teşekkürler. Ne kadar?', 'No, thank you. How much is it?'),
        good('pay', 'Račun, molim vas.', 'Hesap, lütfen.', 'The bill, please.'),
        rude(
          'Ne.',
          'Hayır.',
          'No.',
          'Tek başına "Ne" kuru ve kaba kaçar. "Ne, hvala" (hayır, teşekkürler) de.',
          'A bare "Ne" sounds curt. Say "Ne, hvala" (no, thank you).',
        ),
      ]),
      node('pay', say('To je trista dinara.', 'Üç yüz dinar.', 'That’s three hundred dinars.'), [
        good('bye', 'Izvolite. Hvala!', 'Buyurun. Teşekkürler!', 'Here you are. Thank you!'),
        wrong(
          'Dobar dan!',
          'İyi günler!',
          'Good afternoon!',
          'Selamlaşma zamanı değil, ödeme zamanı: parayı verirken "Izvolite" (buyurun) denir.',
          'It’s not time to greet but to pay: you say "Izvolite" (here you are) as you hand over the money.',
        ),
      ]),
      node('bye', say('Hvala vama. Prijatno!', 'Asıl biz teşekkür ederiz. Afiyet olsun!', 'Thank you. Enjoy!')),
    ],
  },
  {
    id: 'rp_market',
    titleTr: 'Markette',
    titleEn: 'At the Market',
    sceneTr: 'Mahalledeki küçük markettesin. Satıcı seni karşılıyor.',
    sceneEn: 'You are in the small shop in your neighbourhood. The shop assistant greets you.',
    otherTr: 'Satıcı',
    otherEn: 'Shop assistant',
    icon: 'basket-outline',
    start: 'start',
    nodes: [
      node('start', say('Dobar dan! Šta vam treba?', 'İyi günler! Neye ihtiyacınız var?', 'Good afternoon! What do you need?'), [
        good('apples', 'Kilogram jabuka, molim.', 'Bir kilo elma, lütfen.', 'A kilo of apples, please.'),
        good('bread', 'Imate li hleb?', 'Ekmeğiniz var mı?', 'Do you have bread?'),
        rude(
          'Hoću jabuke. Brzo!',
          'Elma istiyorum. Çabuk!',
          'I want apples. Quickly!',
          '"Brzo!" (çabuk!) kaba kaçar. "Molim" eklemek yeter: "Kilogram jabuka, molim."',
          '"Brzo!" (quickly!) sounds rude. Adding "molim" is enough: "Kilogram jabuka, molim."',
        ),
      ]),
      node('apples', say('Izvolite. Crvene ili zelene?', 'Buyurun. Kırmızı mı, yeşil mi?', 'Here you go. Red or green?'), [
        good('more', 'Crvene, molim.', 'Kırmızı, lütfen.', 'Red ones, please.'),
        good('more', 'Zelene, molim.', 'Yeşil, lütfen.', 'Green ones, please.'),
        wrong(
          'Kilogram, molim.',
          'Bir kilo, lütfen.',
          'A kilo, please.',
          'Miktarı zaten söyledin; şimdi renk soruluyor: crvene (kırmızı) mı, zelene (yeşil) mi?',
          'You already said how much; now she is asking about the colour: crvene (red) or zelene (green)?',
        ),
      ]),
      node('bread', say('Nemamo više hleba, izvinite. Imamo kifle.', 'Ekmeğimiz kalmadı, kusura bakmayın. Poğaçamız var.', 'We’re out of bread, sorry. We have rolls.'), [
        good('more', 'Dobro, dve kifle, molim.', 'Peki, iki poğaça, lütfen.', 'All right, two rolls, please.'),
        good('more', 'Nema problema. Samo mleko, onda.', 'Sorun değil. O zaman sadece süt.', 'No problem. Just milk, then.'),
        wrong(
          'Hvala, imam hleb.',
          'Teşekkürler, ekmeğim var.',
          'Thanks, I have bread.',
          'Ekmek dükkânda bitti, sende değil: "Nemamo više hleba" = ekmeğimiz kalmadı. Poğaça (kifle) ister misin?',
          'The shop is out of bread: "Nemamo više hleba" = we have no more bread. Would you like rolls (kifle)?',
        ),
      ]),
      node('more', say('Još nešto?', 'Başka bir şey?', 'Anything else?'), [
        good('pay', 'Ne, to je sve. Koliko košta?', 'Hayır, bu kadar. Ne kadar?', 'No, that’s all. How much is it?'),
        wrong(
          'Da, imam.',
          'Evet, var.',
          'Yes, I have.',
          '"Još nešto?" = "Başka bir şey?" Cevap: "Ne, to je sve" (hayır, bu kadar) ya da istediğin şey.',
          '"Još nešto?" = "Anything else?" The answer is "Ne, to je sve" (no, that’s all) or what you want.',
        ),
      ]),
      node('pay', say('Ukupno dvesta pedeset dinara. Kartica ili gotovina?', 'Toplam iki yüz elli dinar. Kart mı, nakit mi?', 'Two hundred and fifty dinars in total. Card or cash?'), [
        good('bye', 'Karticom, molim.', 'Kartla, lütfen.', 'By card, please.'),
        good('bye', 'Plaćam gotovinom.', 'Nakit ödüyorum.', 'I’ll pay cash.'),
        wrong(
          'Dvesta pedeset kilograma?',
          'İki yüz elli kilo mu?',
          'Two hundred and fifty kilos?',
          'Fiyat dinar cinsinden; şimdi ödeme şekli soruluyor: "Karticom" (kartla) ya da "gotovinom" (nakit).',
          'The price is in dinars; now she is asking how you pay: "Karticom" (by card) or "gotovinom" (cash).',
        ),
      ]),
      node('bye', say('Hvala, doviđenja!', 'Teşekkürler, hoşça kalın!', 'Thank you, goodbye!')),
    ],
  },
  {
    id: 'rp_taxi',
    titleTr: 'Takside',
    titleEn: 'In a Taxi',
    sceneTr: 'Bir taksiye bindin. Şoför nereye gideceğini soruyor.',
    sceneEn: 'You get into a taxi. The driver asks where you are going.',
    otherTr: 'Taksici',
    otherEn: 'Taxi driver',
    icon: 'car-outline',
    start: 'where',
    nodes: [
      node('where', say('Dobar dan! Kuda idete?', 'İyi günler! Nereye gidiyorsunuz?', 'Good afternoon! Where are you going?'), [
        good('luggage', 'Na aerodrom, molim.', 'Havalimanına, lütfen.', 'To the airport, please.'),
        good('center', 'U centar, molim.', 'Merkeze, lütfen.', 'To the centre, please.'),
        rude(
          'Vozi!',
          'Sür!',
          'Drive!',
          '"Vozi!" emirdir ve kaba kaçar. Nereye gittiğini söyle: "Na aerodrom, molim."',
          '"Vozi!" is an order and sounds rude. Say where you are going: "Na aerodrom, molim."',
        ),
      ]),
      node('luggage', say('Može. Imate li prtljag?', 'Olur. Bagajınız var mı?', 'Sure. Do you have luggage?'), [
        good('arrived', 'Da, jedan kofer.', 'Evet, bir valiz.', 'Yes, one suitcase.'),
        good('arrived', 'Ne, samo ranac.', 'Hayır, sadece sırt çantası.', 'No, just a backpack.'),
        wrong(
          'Da, na aerodrom.',
          'Evet, havalimanına.',
          'Yes, to the airport.',
          'Şoför bagajın olup olmadığını soruyor (prtljag): "Da, jedan kofer" (evet, bir valiz) ya da "Ne".',
          'The driver is asking whether you have luggage (prtljag): "Da, jedan kofer" (yes, one suitcase) or "Ne".',
        ),
      ]),
      node('center', say('U redu. Gde tačno u centru?', 'Tamam. Merkezde tam olarak nereye?', 'All right. Where exactly in the centre?'), [
        good('arrived', 'Kod pozorišta, molim.', 'Tiyatronun yanına, lütfen.', 'By the theatre, please.'),
        good('arrived', 'Na Trgu Republike.', 'Cumhuriyet Meydanı’nda.', 'On Republic Square.'),
        wrong(
          'U centar, molim.',
          'Merkeze, lütfen.',
          'To the centre, please.',
          'Bunu zaten söyledin; şoför merkezde tam olarak nereyi istediğini soruyor (Gde tačno?), örneğin "Kod pozorišta".',
          'You already said that; the driver wants to know exactly where in the centre (Gde tačno?), for example "Kod pozorišta".',
        ),
      ]),
      node('arrived', say('Evo, stigli smo. To je osamsto dinara.', 'İşte, geldik. Sekiz yüz dinar.', 'Here we are. That’s eight hundred dinars.'), [
        good('bye', 'Izvolite. Hvala!', 'Buyurun. Teşekkürler!', 'Here you are. Thank you!'),
        good('card', 'Mogu li da platim karticom?', 'Kartla ödeyebilir miyim?', 'Can I pay by card?'),
        rude(
          'Previše je! Neću da platim.',
          'Çok fazla! Ödemeyeceğim.',
          'That’s too much! I won’t pay.',
          'Fiyat yüksek gelse de "Neću da platim" (ödemeyeceğim) kaba. Kibarca sorabilirsin: "Mogu li da dobijem račun?" (fiş alabilir miyim?).',
          'Even if the price seems high, "Neću da platim" (I won’t pay) is rude. You can ask politely: "Mogu li da dobijem račun?" (can I have a receipt?).',
        ),
      ]),
      node('card', say('Naravno, izvolite. Srećan put!', 'Tabii, buyurun. İyi yolculuklar!', 'Of course, here you are. Have a good trip!')),
      node('bye', say('Hvala vama. Srećan put!', 'Asıl biz teşekkür ederiz. İyi yolculuklar!', 'Thank you. Have a good trip!')),
    ],
  },
  {
    id: 'rp_directions',
    titleTr: 'Yol Sorma',
    titleEn: 'Asking the Way',
    sceneTr: 'Sokakta haritaya bakıyorsun. Biri yanına geliyor.',
    sceneEn: 'You are looking at a map in the street. Someone comes up to you.',
    otherTr: 'Yoldan geçen',
    otherEn: 'Passer-by',
    icon: 'navigate-outline',
    start: 'help',
    nodes: [
      node('help', say('Dobar dan. Mogu li da vam pomognem?', 'İyi günler. Size yardım edebilir miyim?', 'Good afternoon. Can I help you?'), [
        good('station', 'Da, molim vas. Gde je autobuska stanica?', 'Evet, lütfen. Otogar nerede?', 'Yes, please. Where is the bus station?'),
        good('pharmacy', 'Izvinite, tražim apoteku.', 'Affedersiniz, eczane arıyorum.', 'Excuse me, I’m looking for a pharmacy.'),
        wrong(
          'Dobro sam, hvala.',
          'İyiyim, teşekkürler.',
          'I’m fine, thank you.',
          'Sana nasıl olduğun sorulmadı, yardım teklif ediliyor. "Da, molim vas" deyip ne aradığını söyle.',
          'Nobody asked how you are; they are offering help. Say "Da, molim vas" and what you are looking for.',
        ),
      ]),
      node('station', say('Idite pravo, pa levo. Stanica je pored pošte.', 'Düz gidin, sonra sola. Otogar postanenin yanında.', 'Go straight on, then left. The station is next to the post office.'), [
        good('thanks', 'Pravo, pa levo. Hvala!', 'Düz, sonra sola. Teşekkürler!', 'Straight on, then left. Thank you!'),
        good('slower', 'Izvinite, ne razumem. Možete li da ponovite sporije?', 'Affedersiniz, anlamıyorum. Daha yavaş tekrar eder misiniz?', 'Sorry, I don’t understand. Could you repeat that more slowly?'),
        wrong(
          'Desno? Hvala.',
          'Sağa mı? Teşekkürler.',
          'Right? Thank you.',
          'Dikkat: "levo" sol, "desno" sağ demek. Tarif: pravo (düz), pa levo (sonra sola).',
          'Careful: "levo" is left, "desno" is right. The way is: pravo (straight on), pa levo (then left).',
        ),
      ]),
      node('slower', say('Pravo... pa levo. Pored pošte.', 'Düz... sonra sola. Postanenin yanında.', 'Straight on... then left. Next to the post office.'), [
        good('thanks', 'Sada razumem. Hvala vam!', 'Şimdi anladım. Teşekkür ederim!', 'Now I understand. Thank you!'),
        wrong(
          'Levo, pa pravo?',
          'Sola, sonra düz mü?',
          'Left, then straight on?',
          'Sıra ters: önce pravo (düz), sonra levo (sola).',
          'The order is the other way round: first pravo (straight on), then levo (left).',
        ),
      ]),
      node('pharmacy', say('Apoteka je blizu, preko puta banke.', 'Eczane yakın, bankanın karşısında.', 'The pharmacy is close, across from the bank.'), [
        good('thanks', 'Preko puta banke. Hvala vam!', 'Bankanın karşısında. Teşekkür ederim!', 'Across from the bank. Thank you!'),
        good('far', 'Da li je to daleko?', 'Uzak mı?', 'Is it far?'),
        wrong(
          'Banka? Ne treba mi banka.',
          'Banka mı? Bankaya ihtiyacım yok.',
          'A bank? I don’t need a bank.',
          'Banka yalnızca bir işaret: eczane bankanın karşısında (preko puta banke).',
          'The bank is only a landmark: the pharmacy is across from it (preko puta banke).',
        ),
      ]),
      node('far', say('Ne, samo pet minuta peške.', 'Hayır, yürüyerek sadece beş dakika.', 'No, only five minutes on foot.'), [
        good('thanks', 'Odlično, hvala vam!', 'Harika, teşekkür ederim!', 'Great, thank you!'),
        wrong(
          'Koliko košta?',
          'Ne kadar?',
          'How much is it?',
          'Burada fiyat yok: "pet minuta peške" yürüyerek beş dakika demek. Teşekkür etmen yeter.',
          'There is no price here: "pet minuta peške" means five minutes on foot. Just say thank you.',
        ),
      ]),
      node('thanks', say('Nema na čemu. Prijatan dan!', 'Rica ederim. İyi günler!', 'You’re welcome. Have a nice day!')),
    ],
  },
  {
    id: 'rp_doctor',
    titleTr: 'Doktorda',
    titleEn: 'At the Doctor’s',
    sceneTr: 'Kendini iyi hissetmiyorsun ve doktora geldin.',
    sceneEn: 'You don’t feel well and have come to the doctor.',
    otherTr: 'Doktor',
    otherEn: 'Doctor',
    icon: 'medkit-outline',
    start: 'what',
    nodes: [
      node('what', say('Dobar dan. Izvolite, sedite. Šta vas boli?', 'İyi günler. Buyurun, oturun. Neyiniz ağrıyor?', 'Good afternoon. Please sit down. What hurts?'), [
        good('since', 'Boli me glava.', 'Başım ağrıyor.', 'I have a headache.'),
        good('throat', 'Boli me grlo i imam temperaturu.', 'Boğazım ağrıyor ve ateşim var.', 'I have a sore throat and a temperature.'),
        wrong(
          'Dobro sam, hvala.',
          'İyiyim, teşekkürler.',
          'I’m fine, thank you.',
          '"Šta vas boli?" = "Neyiniz ağrıyor?" Cevap örneği: "Boli me glava" (başım ağrıyor).',
          '"Šta vas boli?" = "What hurts?" For example: "Boli me glava" (I have a headache).',
        ),
      ]),
      node('since', say('Od kada vas boli?', 'Ne zamandan beri ağrıyor?', 'Since when has it been hurting?'), [
        good('advice', 'Od juče.', 'Dünden beri.', 'Since yesterday.'),
        good('advice', 'Već tri dana.', 'Üç gündür.', 'For three days now.'),
        wrong(
          'Boli me glava.',
          'Başım ağrıyor.',
          'I have a headache.',
          'Bunu söyledin; doktor ne zamandan beri (od kada) ağrıdığını soruyor: "Od juče" (dünden beri).',
          'You already said that; the doctor is asking since when (od kada): "Od juče" (since yesterday).',
        ),
      ]),
      node('throat', say('Otvorite usta, molim. Grlo je crveno.', 'Ağzınızı açın, lütfen. Boğazınız kırmızı.', 'Open your mouth, please. Your throat is red.'), [
        good('advice', 'Da li je to ozbiljno?', 'Ciddi mi?', 'Is it serious?'),
        good('advice', 'Da li mi treba lek?', 'İlaca ihtiyacım var mı?', 'Do I need medicine?'),
        rude(
          'Nemam vremena za to.',
          'Buna vaktim yok.',
          'I don’t have time for this.',
          'Doktor seni muayene ediyor; acele etmek kaba kaçar. Merak ettiğini sor: "Da li je to ozbiljno?"',
          'The doctor is examining you; rushing the doctor is rude. Ask what you want to know: "Da li je to ozbiljno?"',
        ),
      ]),
      node('advice', say('Nije ništa ozbiljno. Pijte puno vode i odmarajte se. Evo recepta.', 'Ciddi bir şey değil. Bol su için ve dinlenin. İşte reçeteniz.', 'It’s nothing serious. Drink plenty of water and rest. Here is your prescription.'), [
        good('bye', 'Hvala vam puno.', 'Çok teşekkür ederim.', 'Thank you very much.'),
        good('pharmacy', 'Gde je najbliža apoteka?', 'En yakın eczane nerede?', 'Where is the nearest pharmacy?'),
        wrong(
          'Dobro, pijem puno kafe.',
          'Tamam, bol kahve içiyorum.',
          'OK, I drink a lot of coffee.',
          '"Pijte puno vode" = bol su için. Su (voda), kahve (kafa) değil.',
          '"Pijte puno vode" = drink plenty of water. Water (voda), not coffee (kafa).',
        ),
      ]),
      node('pharmacy', say('Odmah preko puta. Brzo ozdravite!', 'Hemen karşıda. Geçmiş olsun!', 'Right across the street. Get well soon!')),
      node('bye', say('Nema na čemu. Brzo ozdravite!', 'Rica ederim. Geçmiş olsun!', 'You’re welcome. Get well soon!')),
    ],
  },
  {
    id: 'rp_hotel',
    titleTr: 'Otelde',
    titleEn: 'At the Hotel',
    sceneTr: 'Akşam bir otele vardın. Resepsiyondaki görevli seni karşılıyor.',
    sceneEn: 'You arrive at a hotel in the evening. The receptionist greets you.',
    otherTr: 'Resepsiyon',
    otherEn: 'Receptionist',
    icon: 'bed-outline',
    start: 'welcome',
    nodes: [
      node('welcome', say('Dobro veče! Izvolite?', 'İyi akşamlar! Buyurun?', 'Good evening! How can I help?'), [
        good('passport', 'Dobro veče. Imam rezervaciju.', 'İyi akşamlar. Rezervasyonum var.', 'Good evening. I have a reservation.'),
        good('nights', 'Imate li slobodnu sobu za večeras?', 'Bu gece için boş odanız var mı?', 'Do you have a free room for tonight?'),
        rude(
          'Sobu. Odmah.',
          'Oda. Hemen.',
          'A room. Now.',
          'Emir gibi kısa ve kaba. Kibarca: "Imate li slobodnu sobu?" ya da rezervasyonun varsa "Imam rezervaciju."',
          'Short like an order, and rude. Politely: "Imate li slobodnu sobu?" or, if you booked, "Imam rezervaciju."',
        ),
      ]),
      node('passport', say('Može vaš pasoš, molim?', 'Pasaportunuzu alabilir miyim, lütfen?', 'May I have your passport, please?'), [
        good('room', 'Izvolite.', 'Buyurun.', 'Here you are.'),
        wrong(
          'Nemam rezervaciju.',
          'Rezervasyonum yok.',
          'I don’t have a reservation.',
          'Az önce rezervasyonun olduğunu söyledin; görevli pasaportunu istiyor: "Izvolite" deyip ver.',
          'You just said you have a reservation; the receptionist wants your passport: hand it over with "Izvolite".',
        ),
      ]),
      node('nights', say('Imamo jednu sobu. Za koliko noći?', 'Bir odamız var. Kaç gece için?', 'We have one room. For how many nights?'), [
        good('room', 'Za dve noći.', 'İki gece için.', 'For two nights.'),
        good('room', 'Samo za jednu noć.', 'Sadece bir gece için.', 'Just for one night.'),
        wrong(
          'Za dve osobe.',
          'İki kişi için.',
          'For two people.',
          'Kaç kişi değil, kaç gece (noć) soruluyor: "Za dve noći" (iki gece için).',
          'Not how many people but how many nights (noć): "Za dve noći" (for two nights).',
        ),
      ]),
      node('room', say('Vaša soba je broj dvadeset dva, na drugom spratu. Doručak je od sedam do deset.', 'Odanız yirmi iki numara, ikinci katta. Kahvaltı yediden ona kadar.', 'Your room is number twenty-two, on the second floor. Breakfast is from seven to ten.'), [
        good('lift', 'Hvala. Gde je lift?', 'Teşekkürler. Asansör nerede?', 'Thank you. Where is the lift?'),
        good('bye', 'Odlično, hvala vam.', 'Harika, teşekkür ederim.', 'Great, thank you.'),
        wrong(
          'Soba broj dvanaest?',
          'On iki numaralı oda mı?',
          'Room number twelve?',
          'Oda numarası yirmi iki (dvadeset dva); on iki "dvanaest" olurdu.',
          'The room number is twenty-two (dvadeset dva); twelve would be "dvanaest".',
        ),
      ]),
      node('lift', say('Lift je levo. Prijatan boravak!', 'Asansör solda. İyi konaklamalar!', 'The lift is on the left. Enjoy your stay!')),
      node('bye', say('Prijatan boravak!', 'İyi konaklamalar!', 'Enjoy your stay!')),
    ],
  },
  {
    id: 'rp_phone',
    titleTr: 'Telefonda',
    titleEn: 'On the Phone',
    sceneTr: 'Arkadaşın Milan’ı arıyorsun. Telefonu açıyor.',
    sceneEn: 'You are calling your friend Milan. He picks up.',
    otherTr: 'Milan',
    otherEn: 'Milan',
    icon: 'call-outline',
    start: 'hello',
    nodes: [
      node('hello', say('Halo?', 'Alo?', 'Hello?'), [
        good('tonight', 'Zdravo, Milane! Kako si?', 'Merhaba Milan! Nasılsın?', 'Hi, Milan! How are you?'),
        wrong(
          'Doviđenja!',
          'Hoşça kal!',
          'Goodbye!',
          'Telefonu açan birine "doviđenja" (hoşça kal) denmez; "Zdravo" ya da "Halo" ile başla.',
          'You don’t say "doviđenja" (goodbye) to someone who just picked up; start with "Zdravo" or "Halo".',
        ),
      ]),
      node('tonight', say('Dobro sam, hvala! A ti? Šta radiš večeras?', 'İyiyim, sağ ol! Ya sen? Bu akşam ne yapıyorsun?', 'I’m fine, thanks! And you? What are you doing tonight?'), [
        good('cinema', 'Dobro sam. Ništa posebno.', 'İyiyim. Özel bir şey yok.', 'I’m fine. Nothing special.'),
        good('cinema', 'Učim srpski. Zašto?', 'Sırpça çalışıyorum. Neden?', 'I’m studying Serbian. Why?'),
        wrong(
          'Hvala, ne pijem kafu.',
          'Sağ ol, kahve içmem.',
          'Thanks, I don’t drink coffee.',
          'Milan kahve önermiyor; bu akşam ne yaptığını soruyor (Šta radiš večeras?).',
          'Milan isn’t offering coffee; he is asking what you are doing tonight (Šta radiš večeras?).',
        ),
      ]),
      node('cinema', say('Hoćeš li da idemo u bioskop?', 'Sinemaya gidelim mi?', 'Do you want to go to the cinema?'), [
        good('time', 'Da, rado! Kada?', 'Evet, seve seve! Ne zaman?', 'Yes, gladly! When?'),
        good('tomorrow', 'Ne mogu večeras, izvini. Možda sutra?', 'Bu akşam olmaz, kusura bakma. Belki yarın?', 'I can’t tonight, sorry. Maybe tomorrow?'),
        rude(
          'Ne. Ćao.',
          'Hayır. Hadi bay.',
          'No. Bye.',
          'Yalnızca "Ne" deyip kapatmak kaba kaçar. Özür dileyip başka zaman öner: "Ne mogu večeras, izvini."',
          'Just saying "Ne" and hanging up is rude. Apologise and suggest another time: "Ne mogu večeras, izvini."',
        ),
      ]),
      node('time', say('U osam, ispred bioskopa.', 'Sekizde, sinemanın önünde.', 'At eight, in front of the cinema.'), [
        good('bye', 'Dogovoreno. Vidimo se!', 'Anlaştık. Görüşürüz!', 'Deal. See you!'),
        wrong(
          'U sedam? Dobro.',
          'Yedide mi? Tamam.',
          'At seven? OK.',
          'Saat sekiz (u osam); yedi "sedam" olurdu.',
          'The time is eight (u osam); seven would be "sedam".',
        ),
      ]),
      node('tomorrow', say('Važi, može sutra. Čujemo se!', 'Olur, yarın olabilir. Konuşuruz!', 'OK, tomorrow works. Talk soon!')),
      node('bye', say('Vidimo se! Ćao!', 'Görüşürüz! Hadi bay!', 'See you! Bye!')),
    ],
  },
];

export function getRoleplaySceneById(id: string): RoleplayScene | undefined {
  return ROLEPLAY_SCENES.find((scene) => scene.id === id);
}
